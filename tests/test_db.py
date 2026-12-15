"""Integration tests against the real local Postgres."""
from __future__ import annotations

import uuid

import pytest

from app.db import fetch_all, fetch_one
from app.search.lexical import ModeNotAllowed, search
from app.store import repo


def test_schema_objects(migrated):
    tables = fetch_one(
        "SELECT count(*) AS n FROM information_schema.tables "
        "WHERE table_schema='bdf' AND table_type='BASE TABLE'"
    )["n"]
    views = fetch_one("SELECT count(*) AS n FROM information_schema.views WHERE table_schema='bdf'")["n"]
    funcs = fetch_one(
        "SELECT count(*) AS n FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='bdf'"
    )["n"]
    assert tables == 24, f"expected 24 tables, got {tables}"
    assert views == 2
    assert funcs >= 15
    exts = fetch_all("SELECT extname FROM pg_extension WHERE extname='pg_trgm'")
    assert exts, "pg_trgm must be installed"


def test_migrations_idempotent(migrated):
    from app.store import migrate as mig

    assert mig.migrate() == []  # nothing left to apply
    st = mig.status()
    assert all(r["applied"] for r in st)


def test_seed_and_search(seeded):
    counts = repo.count_items()
    assert counts["total"] >= 4
    res = search("显存", limit=5)
    assert res["mode_used"] == "lexical_only"
    assert res["degraded"] is None
    assert res["hits"], "expected lexical hits for 显存"
    h = res["hits"][0]
    assert h["title"]
    assert "显存" in h["snippet"] or "显存" in h["title"]


def test_search_multiword_and_fallback(seeded):
    # multi-word AND
    r = search("碰撞 判定", limit=10)
    assert r["hits"]
    # no match at all -> empty, not an error
    r2 = search("完全不存在的词组zzz", limit=5)
    assert r2["hits"] == []


def test_search_modes(seeded):
    for mode in ("vector", "hybrid"):
        assert search("显存", mode=mode)["hits"]
    with pytest.raises(ModeNotAllowed):
        search("显存", mode="unsupported")
    assert search("显存", mode="auto")["mode_used"] == "lexical_only"


def test_job_lifecycle(migrated):
    key = f"test:{uuid.uuid4()}"
    job = repo.create_job(dedupe_key=key, type_="maintenance", queue="index", stage="test")
    assert job and job["status"] == "queued"
    # dedupe: same key while active -> no second row
    assert repo.create_job(dedupe_key=key, type_="maintenance", queue="index") is None
    claimed = repo.claim_one(str(job["id"]))
    assert claimed and claimed["status"] == "running" and claimed["attempt"] == 1
    assert repo.renew_lease(str(job["id"])) is True
    repo.finish_job(str(job["id"]))
    row = fetch_one("SELECT status, attempt FROM bdf.jobs WHERE id=%s", (job["id"],))
    assert row["status"] == "done"


def test_block_job_does_not_consume_attempt(migrated):
    key = f"test-block:{uuid.uuid4()}"
    job = repo.create_job(dedupe_key=key, type_="maintenance", queue="index")
    repo.claim_one(str(job["id"]))
    repo.block_job(str(job["id"]), "AUTH_EXPIRED", "AUTH_EXPIRED")
    row = fetch_one("SELECT status, attempt FROM bdf.jobs WHERE id=%s", (job["id"],))
    assert row["status"] == "blocked"
    assert row["attempt"] == 0, "block_job must roll back the claim increment"


def test_fail_job_retry_then_failed(migrated):
    key = f"test-fail:{uuid.uuid4()}"
    job = repo.create_job(dedupe_key=key, type_="maintenance", queue="index", max_attempts=2)
    repo.claim_one(str(job["id"]))
    assert repo.fail_job(str(job["id"]), "E1", "boom", retry_in_s=1) == "retry_wait"
    row = fetch_one("SELECT status, attempt FROM bdf.jobs WHERE id=%s", (job["id"],))
    assert row["status"] == "retry_wait" and row["attempt"] == 1
    # retry_wait is not claimable until due_at passes
    assert repo.claim_one(str(job["id"])) is None
    fetch_one("UPDATE bdf.jobs SET due_at=now() WHERE id=%s RETURNING id", (job["id"],))
    assert repo.claim_one(str(job["id"])) is not None
    assert repo.fail_job(str(job["id"]), "E2", "boom") == "failed"
    row = fetch_one("SELECT status, attempt FROM bdf.jobs WHERE id=%s", (job["id"],))
    assert row["status"] == "failed" and row["attempt"] == 2


def test_queue_isolation(migrated):
    """claim_jobs must never hand a media job to the index queue."""
    jm = repo.create_job(dedupe_key=f"iso-m:{uuid.uuid4()}", type_="understand.item", queue="media")
    ji = repo.create_job(dedupe_key=f"iso-i:{uuid.uuid4()}", type_="card.build", queue="index")
    got = repo.claim_jobs("index", limit=10)
    ids = {str(g["id"]) for g in got}
    assert str(ji["id"]) in ids
    assert str(jm["id"]) not in ids


def test_queue_health(migrated):
    h = repo.queue_health("index")
    assert set(h) >= {"queued", "running", "retry_wait", "failed"}


def test_daily_quota_is_atomic(migrated):
    from app.db import conn

    bucket = f"test-{uuid.uuid4()}"
    results = []
    with conn() as c:
        for _ in range(8):
            with c.cursor() as cur:
                cur.execute("SELECT bdf.consume_daily_quota(%s,%s,%s) AS ok", ("bilibili", bucket, 3))
                results.append(cur.fetchone()["ok"])
            c.commit()
    assert sum(1 for r in results if r) == 3
    used = fetch_one(
        "SELECT used FROM bdf.daily_usage WHERE platform='bilibili' AND bucket=%s", (bucket,)
    )
    assert used["used"] == 3


def test_stage_runs_jsonb_query(migrated, seeded):
    row = fetch_one("SELECT item_id FROM bdf.item_platform_state LIMIT 1")
    repo.set_stage(str(row["item_id"]), "asr", "ok", metrics={"chunks": 1})
    hits = fetch_all(
        "SELECT item_id FROM bdf.item_platform_state WHERE stage_runs @> %s::jsonb",
        ('[{"stage":"asr","status":"ok"}]',),
    )
    assert hits


def test_settings_and_consent(migrated):
    repo.put_setting("test_key", {"a": 1})
    assert repo.get_setting("test_key") == {"a": 1}


def test_escape_like_blocks_wildcards(migrated):
    row = fetch_one("SELECT bdf.escape_like(%s) AS e", ("100%_x",))
    assert row["e"] == "100\\%\\_x"


def test_query_terms_splits_chinese_punctuation(migrated):
    row = fetch_one("SELECT bdf.query_terms(%s) AS t", ("显存，占用；很高",))
    assert row["t"] == ["显存", "占用", "很高"]
