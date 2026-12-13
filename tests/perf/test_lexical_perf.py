"""A5: lexical retrieval is the only retrieval mode, and it performs.

Gated behind `BDF_PERF=1` because it needs the 40k-chunk fixture:

    BDF_PERF=1 PGDATABASE=bili_dy_fav_test python -m app.perf build
    BDF_PERF=1 PGDATABASE=bili_dy_fav_test pytest tests/perf -q

The four properties come straight from plan 1.3 A5:

1. a rare 3-char term must use `chunks_text_trgm_idx` (Bitmap Index Scan);
2. a common 3-char term must return in < 1 s after density truncation;
3. a 2-char query must return in < 3 s and not time out;
4. a multi-word query containing a space must still hit.

Property 1 is about the *plan*, 2-4 are about *latency*. A Seq Scan on a common term
is the correct plan, not a regression — that is why only the rare term asserts on the
index.
"""
from __future__ import annotations

import os
import time

import pytest

from app.db import fetch_all, fetch_one
from app.perf import COMMON3_TERM, COMMON_TERM, PREFIX, RARE_TERM, SPACE_TERMS
from app.search import lexical

pytestmark = pytest.mark.skipif(
    os.environ.get("BDF_PERF") != "1",
    reason="set BDF_PERF=1 and build the fixture (python -m app.perf build)",
)

RARE_BUDGET_S = 1.0
COMMON_BUDGET_S = 1.0
TWO_CHAR_BUDGET_S = 3.0


@pytest.fixture(scope="module", autouse=True)
def fixture_present():
    n = fetch_one(
        "SELECT count(*) AS n FROM bdf.chunks c JOIN bdf.items i ON i.id = c.item_id "
        "WHERE i.platform_item_id LIKE %s",
        (f"{PREFIX}%",),
    )["n"]
    if n < 40000:
        pytest.skip(f"perf fixture not built (only {n} chunks); run python -m app.perf build")
    return n


def _candidate_plan(terms: list[str]) -> str:
    """EXPLAIN the candidate-selection shape search_lexical builds.

    0009 rewrote the term filter from `ILIKE ALL (SELECT ... FROM unnest(...))` — a
    correlated SubPlan the planner can never turn into an index condition — into an
    explicit conjunction assembled with format()/%L. This mirrors that conjunction;
    `test_search_lexical_builds_an_indexable_predicate` is what keeps the two in sync.
    """
    pred = " AND ".join(["c.text ILIKE %s"] * len(terms))
    rows = fetch_all(
        f"""
        EXPLAIN (FORMAT TEXT)
        SELECT c.id
        FROM bdf.chunks c
        WHERE {pred}
        LIMIT 4000
        """,
        tuple(f"%{t}%" for t in terms),
    )
    return "\n".join(str(list(r.values())[0] if isinstance(r, dict) else r[0]) for r in rows)


def test_rare_term_uses_the_trgm_index():
    plan = _candidate_plan([RARE_TERM])
    assert "chunks_text_trgm_idx" in plan, f"rare term did not use the trgm index:\n{plan}"
    assert "Bitmap" in plan, f"expected a Bitmap Index Scan:\n{plan}"


def test_common_term_correctly_falls_back_to_seq_scan():
    """A Seq Scan here is the *right* plan — the term is in a third of the corpus."""
    plan = _candidate_plan([COMMON3_TERM])
    assert "Seq Scan" in plan, f"common term unexpectedly used an index:\n{plan}"


def test_search_lexical_builds_an_indexable_predicate():
    """Regression guard: the SubPlan form silently disables the trgm index.

    A plpgsql function's inner plan is invisible to EXPLAIN, so assert on the stored
    source instead. If someone reintroduces `ILIKE ALL (SELECT ...)`, every lexical
    query goes back to a full Seq Scan and nothing else in the suite would notice.
    """
    src = fetch_one(
        "SELECT prosrc AS s FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace "
        "WHERE n.nspname = 'bdf' AND p.proname = 'search_lexical'"
    )["s"]
    flat = " ".join(src.split())
    assert "ILIKE ALL (SELECT" not in flat, "search_lexical is back to the SubPlan form"
    assert "ILIKE ANY (SELECT" not in flat, "search_lexical OR pass is back to the SubPlan form"
    assert "string_agg(format('c.text ILIKE %L'" in flat, (
        "search_lexical no longer assembles an explicit AND/OR predicate"
    )


def test_rare_term_returns_its_hits():
    res = lexical.search(RARE_TERM, limit=20)
    assert len(res["hits"]) >= 1, "rare term found nothing"
    assert any(RARE_TERM in (h["snippet"] or "") or RARE_TERM in (h["title"] or "")
               for h in res["hits"]), "hits do not actually contain the rare term"


def test_common_three_char_term_under_one_second():
    t0 = time.perf_counter()
    res = lexical.search(COMMON3_TERM, limit=20)
    dt = time.perf_counter() - t0
    assert res["hits"], "common 3-char term found nothing"
    assert dt < COMMON_BUDGET_S, f"common term took {dt:.3f}s (budget {COMMON_BUDGET_S}s)"


def test_two_char_query_under_three_seconds():
    t0 = time.perf_counter()
    res = lexical.search(COMMON_TERM, limit=20)
    dt = time.perf_counter() - t0
    assert res["hits"], "2-char term found nothing"
    assert dt < TWO_CHAR_BUDGET_S, f"2-char query took {dt:.3f}s (budget {TWO_CHAR_BUDGET_S}s)"


def test_multi_word_query_with_space_still_hits():
    for q in SPACE_TERMS:
        res = lexical.search(q, limit=20)
        assert res["hits"], f"multi-word query {q!r} found nothing"
        assert res["mode_used"] == "lexical_only"


def test_vector_and_hybrid_are_refused():
    """A6 rides along here: the P2 modes must stay 400, not silently degrade."""
    from app.search.lexical import ModeNotAllowed

    for mode in ("vector", "hybrid"):
        with pytest.raises(ModeNotAllowed):
            lexical.search("显存", mode=mode)


def test_auto_behaves_exactly_like_lexical():
    a = lexical.search(COMMON3_TERM, mode="auto", limit=20)
    b = lexical.search(COMMON3_TERM, mode="lexical", limit=20)
    assert [h["chunk_id"] for h in a["hits"]] == [h["chunk_id"] for h in b["hits"]]
    assert a["mode_used"] == b["mode_used"] == "lexical_only"
