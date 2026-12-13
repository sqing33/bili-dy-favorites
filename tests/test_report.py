"""Daily / weekly report pipeline (plan §9.6 / M3.5).

Covers the four properties that are easy to get wrong: the period maths, the
idempotency key, item_id validation against real rows, and the 45 s degradation that
must still produce a six-section report.
"""
from __future__ import annotations

import time
from datetime import date, datetime, timedelta, timezone

import pytest

from app.pipeline import report as R

PERIOD_START = date(2026, 1, 5)          # a Monday
PERIOD_END = date(2026, 1, 5)
WEEK_START = date(2026, 1, 5)
WEEK_END = date(2026, 1, 11)


def _fake_llm(payload: dict):
    return lambda prompt, deadline_s: (payload, "test-model")


@pytest.fixture()
def period_items(migrated):
    """Three items whose first_seen_at lands inside PERIOD_START..WEEK_END."""
    from app.db import execute, fetch_one
    from app.models import NormalizedItem
    from app.store import repo

    execute(
        "DELETE FROM bdf.reports WHERE kind IN ('daily','weekly') AND period_start IN (%s,%s)",
        (PERIOD_START, WEEK_START),
    )
    ids: list[str] = []
    for n in range(3):
        item = NormalizedItem(
            platform="bilibili" if n % 2 == 0 else "douyin",
            platform_item_id=f"bdf-report-test-{n}",
            part_id="",
            content_type="video",
            url=f"https://example.invalid/report/{n}",
            title=f"报告测试条目 {n}",
            author_name="tester",
            published_at=datetime(2026, 1, 5, 3, 0, tzinfo=timezone.utc),
            duration_ms=(n + 1) * 600_000,
            description="report fixture",
            stats={},
            extra={},
        )
        ids.append(str(repo.upsert_item(item)["id"]))

    # inside the daily period, which is also inside the weekly one
    lo, hi = R.period_bounds(PERIOD_START, PERIOD_END)
    mid = lo + (hi - lo) / 2
    fetch_one(
        "UPDATE bdf.items SET first_seen_at=%s, state='ready' WHERE id = ANY(%s::uuid[]) RETURNING id",
        (mid, ids),
    )
    repo.sync_tags(ids[0], ["报告测试标签"], source="rule")
    try:
        yield ids
    finally:
        execute(
            "DELETE FROM bdf.reports WHERE kind IN ('daily','weekly') AND period_start IN (%s,%s)",
            (PERIOD_START, WEEK_START),
        )
        execute("DELETE FROM bdf.items WHERE id = ANY(%s::uuid[])", (ids,))


# --------------------------------------------------------------------- period
def test_daily_period_is_the_previous_local_day():
    now = datetime(2026, 3, 10, 9, 0, tzinfo=R.SHANGHAI)
    assert R.resolve_period("daily", now=now) == (date(2026, 3, 9), date(2026, 3, 9))


def test_weekly_period_is_the_previous_iso_week():
    now = datetime(2026, 3, 11, 9, 0, tzinfo=R.SHANGHAI)   # Wednesday
    start, end = R.resolve_period("weekly", now=now)
    assert start == date(2026, 3, 2) and end == date(2026, 3, 8)
    assert start.weekday() == 0 and end.weekday() == 6


def test_period_can_be_pinned_by_payload():
    assert R.resolve_period("daily", {"date": "2026-01-05"}) == (PERIOD_START, PERIOD_START)
    assert R.resolve_period("weekly", {"date": "2026-01-07"}) == (WEEK_START, WEEK_END)
    assert R.resolve_period("weekly", {"period_start": "2026-01-05"}) == (WEEK_START, WEEK_END)


def test_period_bounds_are_half_open_shanghai_days():
    lo, hi = R.period_bounds(date(2026, 1, 5), date(2026, 1, 5))
    assert lo.utcoffset() == timedelta(hours=8)
    assert (hi - lo) == timedelta(days=1)
    assert lo.astimezone(timezone.utc).hour == 16  # 00:00 +08 == 16:00 UTC the day before


def test_idempotency_key_shape():
    assert R.idempotency_key("daily", PERIOD_START) == "report:daily:2026-01-05"
    assert R.idempotency_key("weekly", WEEK_START) == "report:weekly:2026-01-05"


def test_llm_budget_is_45_seconds():
    assert R.LLM_DEADLINE_S == 45.0


# -------------------------------------------------------------------- report
def test_daily_report_has_six_sections_and_frontmatter(period_items, monkeypatch):
    monkeypatch.setattr(R, "_chat_json", _fake_llm({
        "title": "测试日报",
        "overview": "这是概览。",
        "highlights": [{"item_id": period_items[0], "why": "值得看"}],
        "themes": [{"name": "测试主题", "note": "说明", "item_ids": period_items[:2]}],
        "actions": ["先看第一条"],
    }))
    row = R.build_report("daily", PERIOD_START, PERIOD_END)

    md = row["content_md"]
    assert row["kind"] == "daily" and row["degraded"] is False
    assert md.startswith("---\n")
    front = md.split("---", 2)[1]
    assert "title: 测试日报" in front
    assert "type: report/daily" in front
    assert "period_start: 2026-01-05" in front
    assert "period_end: 2026-01-05" in front
    assert "generated_at: " in front
    assert "tags:" in front
    headings = [l for l in md.splitlines() if l.startswith("## ")]
    assert headings == [f"## {s}" for s in R.SECTIONS]
    assert row["stats"]["new_count"] == 3
    assert row["stats"]["idempotency_key"] == "report:daily:2026-01-05"
    assert row["stats"]["narration"]["highlights"][0]["item_id"] == period_items[0]
    # statistics that §9.6 requires
    assert set(row["stats"]["platforms"]) == {"bilibili", "douyin"}
    assert row["stats"]["duration_ms"] == sum((n + 1) * 600_000 for n in range(3))
    assert row["stats"]["top_tags"][0]["tag"] == "报告测试标签"


def test_fabricated_item_ids_are_dropped(period_items, monkeypatch):
    fake_id = "00000000-0000-0000-0000-000000000000"
    monkeypatch.setattr(R, "_chat_json", _fake_llm({
        "title": "t",
        "overview": "o",
        "highlights": [
            {"item_id": period_items[1], "why": "真实"},
            {"item_id": fake_id, "why": "伪造"},
            {"item_id": "not-a-uuid", "why": "也是伪造"},
        ],
        "themes": [{"name": "主题", "item_ids": [period_items[0], fake_id]}],
        "actions": [],
    }))
    row = R.build_report("daily", PERIOD_START, PERIOD_END)

    kept = [h["item_id"] for h in row["stats"]["narration"]["highlights"]]
    assert kept == [period_items[1]]
    assert row["stats"]["narration"]["dropped_item_ids"] == 3
    assert fake_id not in row["content_md"]
    assert "not-a-uuid" not in row["content_md"]
    assert row["stats"]["narration"]["themes"][0]["item_ids"] == [period_items[0]]


def test_second_run_is_idempotent(period_items, monkeypatch):
    calls = {"n": 0}

    def _counting(prompt, deadline_s):
        calls["n"] += 1
        return ({"title": "t", "overview": "o", "highlights": [], "themes": [], "actions": []}, "m")

    monkeypatch.setattr(R, "_chat_json", _counting)
    first = R.build_report("daily", PERIOD_START, PERIOD_END)
    second = R.build_report("daily", PERIOD_START, PERIOD_END)

    assert str(first["id"]) == str(second["id"])
    assert calls["n"] == 1, "an idempotent re-run must not call the LLM again"

    from app.db import fetch_one

    n = fetch_one(
        "SELECT count(*)::int AS n FROM bdf.reports WHERE kind='daily' AND period_start=%s",
        (PERIOD_START,),
    )["n"]
    assert n == 1


def test_force_rebuilds_the_same_row(period_items, monkeypatch):
    monkeypatch.setattr(R, "_chat_json", _fake_llm({"title": "a", "overview": "o"}))
    first = R.build_report("daily", PERIOD_START, PERIOD_END)
    monkeypatch.setattr(R, "_chat_json", _fake_llm({"title": "b", "overview": "o"}))
    second = R.build_report("daily", PERIOD_START, PERIOD_END, force=True)

    assert str(first["id"]) == str(second["id"])
    assert "title: b" in second["content_md"]

    from app.db import fetch_one

    n = fetch_one(
        "SELECT count(*)::int AS n FROM bdf.reports WHERE kind='daily' AND period_start=%s",
        (PERIOD_START,),
    )["n"]
    assert n == 1


def test_deadline_degrades_to_the_stats_template(period_items, monkeypatch):
    def _slow(prompt, deadline_s):
        time.sleep(1.5)
        return ({}, "slow")

    monkeypatch.setattr(R, "_chat_json", _slow)
    started = time.monotonic()
    row = R.build_report("daily", PERIOD_START, PERIOD_END, deadline_s=0.2)
    elapsed = time.monotonic() - started

    assert row["degraded"] is True
    assert row["model"] is None
    assert elapsed < 1.2, "the 45 s budget must abort the call, not wait for it"
    headings = [l for l in row["content_md"].splitlines() if l.startswith("## ")]
    assert headings == [f"## {s}" for s in R.SECTIONS]
    assert "degraded=true" in row["content_md"]


def test_gateway_failure_degrades_instead_of_raising(period_items, monkeypatch):
    def _boom(prompt, deadline_s):
        raise RuntimeError("gateway down")

    monkeypatch.setattr(R, "_chat_json", _boom)
    row = R.build_report("daily", PERIOD_START, PERIOD_END)
    assert row["degraded"] is True
    assert row["stats"]["new_count"] == 3


def test_weekly_report_carries_last_week_comparison(period_items, monkeypatch):
    monkeypatch.setattr(R, "_chat_json", _fake_llm({"title": "周报", "overview": "o"}))
    row = R.build_report("weekly", WEEK_START, WEEK_END)

    compare = row["stats"]["compare"]
    assert compare["period_start"] == "2025-12-29"
    assert compare["period_end"] == "2026-01-04"
    assert compare["new_count"] == 0
    assert compare["new_count_delta"] == "+3"
    assert "上期（2025-12-29 ~ 2026-01-04）" in row["content_md"]
    assert [l for l in row["content_md"].splitlines() if l.startswith("## ")] == [
        f"## {s}" for s in R.SECTIONS
    ]


def test_run_daily_job_uses_the_payload_period(period_items, monkeypatch):
    monkeypatch.setattr(R, "_chat_json", _fake_llm({"title": "t", "overview": "o"}))
    row = R.run_daily_job({"payload": {"period_start": "2026-01-05", "period_end": "2026-01-05"}})
    assert row["kind"] == "daily"
    assert row["period_start"] == PERIOD_START and row["period_end"] == PERIOD_END


def test_run_weekly_job_defaults_to_the_previous_week(monkeypatch):
    seen = {}

    def _spy(kind, start, end, **kw):
        seen.update(kind=kind, start=start, end=end)
        return {"kind": kind}

    monkeypatch.setattr(R, "build_report", _spy)
    R.run_weekly_job({"payload": {}})
    assert seen["kind"] == "weekly"
    assert seen["start"].weekday() == 0 and seen["end"].weekday() == 6
    assert (seen["end"] - seen["start"]).days == 6


# ------------------------------------------------------------------- vault
def test_reports_do_not_go_to_the_vault_by_default(period_items, monkeypatch, tmp_path):
    monkeypatch.delenv("REPORT_TO_VAULT", raising=False)
    monkeypatch.setenv("OBSIDIAN_VAULT_DIR", str(tmp_path / "vault"))
    monkeypatch.setattr(R, "_chat_json", _fake_llm({"title": "t", "overview": "o"}))

    R.build_report("daily", PERIOD_START, PERIOD_END)
    assert not (tmp_path / "vault").exists()


def test_report_to_vault_opt_in(period_items, monkeypatch, tmp_path):
    monkeypatch.setenv("OBSIDIAN_VAULT_DIR", str(tmp_path / "vault"))
    monkeypatch.setattr(R, "_chat_json", _fake_llm({"title": "t", "overview": "o"}))

    R.build_report("daily", PERIOD_START, PERIOD_END, to_vault=True)
    written = tmp_path / "vault" / "BiliDyKB" / "reports" / "daily" / "2026-01-05.md"
    assert written.exists()
    assert written.read_text(encoding="utf-8").startswith("---\n")


def test_build_prompt_contains_ids_and_loads_the_right_template(period_items):
    stats = R.collect_stats("daily", PERIOD_START, PERIOD_END)
    prompt = R.build_prompt("daily", stats)
    assert prompt.startswith("# 收藏夹日报生成")
    assert R.build_prompt("weekly", stats).startswith("# 收藏夹周报生成")
    for iid in period_items:
        assert iid in prompt
    assert "本期统计" in prompt and "本期条目" in prompt
    assert "highlights" in prompt and "item_id" in prompt
    assert "只能逐字复制" in prompt  # the anti-fabrication rule reaches the model
