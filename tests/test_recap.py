"""Offline regressions for /recap, shared report jobs and scheduled incremental sync."""
from datetime import date, datetime, time
from unittest.mock import Mock, call
from zoneinfo import ZoneInfo

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from app import db, main, queue, scheduler, sync_runs
from app.pipeline import report
from app.store import repo

MONDAY = datetime(2026, 6, 15, 9, 0, tzinfo=report.SHANGHAI)
PLAN = {"platform": "bilibili", "enabled": True, "run_at": "09:00", "folder_ids": ["42"]}
FOLDER = {"platform": "bilibili", "platform_collection_id": "42", "name": "摄影"}


@pytest.fixture(autouse=True)
def clock(monkeypatch):
    def unexpected(*args, **kwargs):
        pytest.fail("unexpected database, queue or model call")

    monkeypatch.setattr(db, "pool", unexpected)
    monkeypatch.setattr(queue, "enqueue_job", unexpected)
    monkeypatch.setattr(report, "_chat_json", unexpected)
    monkeypatch.setattr(report, "now_shanghai", lambda: MONDAY)
    monkeypatch.setattr(repo, "list_collections", lambda platform=None: [FOLDER] if platform != "douyin" else [])
    monkeypatch.setattr(repo, "list_account_states", lambda: [])
    monkeypatch.setattr(repo, "get_account_state", lambda platform: {"state": "OK"})
    monkeypatch.setattr(report, "find_report", lambda *_: None)
    service = scheduler.Scheduler()
    service.enabled = True
    service.report_cron = "0 9 * * *"
    service.backup_cron = service.overview_cron = ""
    monkeypatch.setattr(scheduler, "get_scheduler", lambda: service)
    return service


@pytest.fixture
def client():
    # No lifespan: never start the scheduler or its PG leadership connection.
    return TestClient(main.app)


def test_defaults_and_page_empty_state(client, monkeypatch):
    monkeypatch.setattr(db, "fetch_all", lambda *_: [])
    settings = client.get("/api/v1/sync-schedules").json()
    assert [p["platform"] for p in settings["schedules"]] == ["bilibili", "douyin"]
    assert all(not p["enabled"] and p["folder_ids"] is None for p in settings["schedules"])
    html = client.get("/recap").text
    assert "还没有这期日报" in html and "模型网关" in html and 'href="/recap"' in html
    assert 'value="42"' in html and "摄影" in html and "0 9 * * *" in html


def test_existing_markdown_and_disabled_scheduler(client, clock, monkeypatch):
    clock.enabled = False
    monkeypatch.setattr(db, "fetch_all", lambda *_: [])
    monkeypatch.setattr(report, "find_report", lambda *_: dict(
        id="previous", period_start=MONDAY.date(), stats={}, content_md="旧版内容 <em>测试</em>"))
    html = client.get("/recap?period=2026-06-15").text
    assert "旧版内容 &lt;em&gt;测试&lt;/em&gt;" in html and "调度器已关闭" in html
    assert "重新生成" not in html


def test_owner_required(client, monkeypatch):
    monkeypatch.setattr(main, "_require_owner", Mock(side_effect=HTTPException(401)))
    assert client.get("/recap", follow_redirects=False).headers["location"] == "/login?next=/recap"
    assert client.get("/api/v1/sync-schedules").status_code == 401
    assert client.post("/api/v1/sync-schedules", json=PLAN).status_code == 401
    assert client.post("/api/v1/reports/generate", json={"kind": "daily"}).status_code == 401


@pytest.mark.parametrize("changes", [{"platform": "unknown"}, {"platform": "douyin"},
                                     {"folder_ids": []}, {"folder_ids": ["missing"]},
                                     {"run_at": "24:00"}, {"run_at": "09:60"}])
def test_bad_schedule_never_falls_back_to_all(client, changes):
    assert client.post("/api/v1/sync-schedules", json={**PLAN, **changes}).status_code == 422


def test_save_schedule_deduplicates_and_can_disable(client, monkeypatch):
    save = Mock()
    monkeypatch.setattr(db, "execute", save)
    for ids, enabled in [(["42", "42"], True), (None, False)]:
        data = dict(PLAN, folder_ids=ids, enabled=enabled)
        assert client.post("/api/v1/sync-schedules", json=data).status_code == 200
        assert save.call_args.args[1] == ("bilibili", enabled, time(9), ["42"] if ids else None)


@pytest.mark.parametrize("zone,window,allowed,blocked", [
    ("Asia/Shanghai", "08:30-23:30", ["08:30", "23:29"], ["08:29", "23:30"]),
    ("Asia/Shanghai", "22:00-06:00", ["22:00", "05:59"], ["21:59", "06:00"]),
    ("UTC", "08:30-23:30", ["00:30", "15:29"], ["00:29", "15:30"]),
])
def test_douyin_schedule_window(client, clock, monkeypatch, zone, window, allowed, blocked):
    clock.tz = ZoneInfo(zone)
    monkeypatch.setattr(scheduler.get_settings(), "collect_window", window)
    save = Mock()
    monkeypatch.setattr(db, "execute", save)
    url = "/api/v1/sync-schedules"
    for at in blocked:
        body = dict(platform="douyin", enabled=True, run_at=at)
        res = client.post(url, json=body)
        assert res.status_code == 422 and "上海时间" in res.json()["detail"]
        save.assert_not_called()
    for at in allowed:
        assert client.post(url, json=dict(body, run_at=at)).is_success
        assert save.call_args.args[1] == ("douyin", True, time.fromisoformat(at), None)
    assert client.post(url, json=dict(body, enabled=False)).is_success
    assert client.post(url, json=dict(body, platform="bilibili")).is_success


def test_changed_window_skips_old_plan_and_explains_why(client, clock, monkeypatch):
    clock.tz = ZoneInfo("UTC")
    monkeypatch.setattr(scheduler.get_settings(), "collect_window", "22:00-06:00")
    plan = dict(platform="douyin", enabled=True, run_at=time(1), folder_ids=None,
                last_triggered=MONDAY, last_result="WINDOW_CLOSED", last_run_id=None)
    fetch = Mock(side_effect=[[plan], [], [], [plan]])
    monkeypatch.setattr(db, "fetch_all", fetch)
    save, start = Mock(), Mock()
    monkeypatch.setattr(db, "execute", save)
    monkeypatch.setattr(sync_runs, "start_sync", start)
    result = clock.sync_once(MONDAY)["douyin"]
    assert fetch.call_args.args[1][1] == time(1)
    assert result == {"result": "WINDOW_CLOSED", "run_id": None, "jobs_created": 0}
    assert save.call_args.args[1][:3] == ("WINDOW_CLOSED", None, 0)
    start.assert_not_called()
    html = client.get("/recap").text
    assert "上海时间 22:00（含）至次日 06:00（不含）" in html
    assert "所选时间对应上海时间 09:00" in html and "超出抖音采集窗口，已跳过" in html


def test_claim_once_and_skip_active_run(clock, monkeypatch):
    due = Mock(side_effect=[[PLAN, {"platform": "douyin", "folder_ids": None}], []])
    start = Mock(side_effect=[{"run_id": "new", "jobs_created": 1},
                              {"run_id": "active", "jobs_created": 0, "skipped": "已有批次"}])
    update = Mock()
    monkeypatch.setattr(db, "fetch_all", due)
    monkeypatch.setattr(db, "execute", update)
    monkeypatch.setattr(sync_runs, "start_sync", start)
    result = clock.sync_once(MONDAY)
    assert not clock.sync_once(MONDAY)
    assert "enabled AND run_at=%s" in due.call_args.args[0] and "last_triggered::date < %s" in due.call_args.args[0]
    assert due.call_args.args[1] == (MONDAY.replace(tzinfo=None), time(9), MONDAY.date())
    assert start.call_args_list == [call("bilibili", ["42"], mode="incremental", scheduled=True),
                                    call("douyin", None, mode="incremental", scheduled=True)]
    assert result["bilibili"]["run_id"] == "new"
    assert result["douyin"]["result"] == "skipped" and update.call_args.args[1][1] is None


@pytest.mark.parametrize("reason", [*scheduler.PAUSED_STATES, "invalid_folders"])
def test_paused_or_stale_schedule_never_starts(clock, monkeypatch, reason):
    monkeypatch.setattr(db, "fetch_all", lambda *_: [dict(PLAN, folder_ids=["stale"])])
    monkeypatch.setattr(db, "execute", Mock())
    monkeypatch.setattr(repo, "get_account_state", lambda _: {"state": reason})
    start = Mock()
    monkeypatch.setattr(sync_runs, "start_sync", start)
    assert clock.sync_once(MONDAY)["bilibili"]["result"] == reason
    start.assert_not_called()


def test_cron_and_web_share_period_keys_and_force_retry(clock, client, monkeypatch):
    monkeypatch.setattr(clock, "sync_once", Mock(side_effect=RuntimeError("sync unavailable")))
    create = Mock(side_effect=[{"id": "day"}, {"id": "week"}, None, {"id": "retry"}])
    monkeypatch.setattr(repo, "create_job", create)
    queue_job = Mock()
    monkeypatch.setattr(queue, "enqueue_job", queue_job)
    cron = clock.cron_once(MONDAY)
    assert cron["report_daily"]["dedupe_key"] == "report:daily:2026-06-14"
    assert cron["report_weekly"]["dedupe_key"] == "report:weekly:2026-06-08"
    url = "/api/v1/reports/generate"
    assert client.post(url, json={"kind": "weekly"}).json()["reason"] == "already active"
    assert create.call_args.kwargs["dedupe_key"] == cron["report_weekly"]["dedupe_key"]
    monkeypatch.setattr(report, "find_report", lambda *_: {"id": "existing"})
    assert client.post(url, json={"kind": "daily"}).json()["report_id"] == "existing"
    assert client.post(url, json={"kind": "daily", "force": True}).status_code == 202
    assert create.call_args.kwargs["payload"] == dict(kind="daily", period_start="2026-06-14",
                                                    period_end="2026-06-14", force=True, source="web")
    assert queue_job.call_count == 3
    assert client.post(url, json={"kind": "weekly", "period": "2026-06-10"}).status_code == 422
    assert client.post(url, json={"kind": "daily", "period": "2026-06-15"}).status_code == 422


def test_weekly_read_download_sources_retry_and_sync_result(client, monkeypatch):
    start, end = date(2026, 6, 8), date(2026, 6, 14)
    row = dict(id="rep", period_start=start, period_end=end, degraded=True, content_md="# 本期回顾",
               stats={"title": "<本期回顾>", "new_count": 1, "items": [
                   dict(item_id="src", platform="bilibili", title="摄影教程", url="https://example.org/42")],
                      "top_items": [{"item_id": "src"}]})
    results = [[row], [{"period": "2026-06-01", "status": "failed"}],
               [dict(PLAN, run_at=time(9), last_run_id="run", last_triggered=MONDAY, last_result="submitted")]]
    monkeypatch.setattr(db, "fetch_all", Mock(side_effect=results))
    monkeypatch.setattr(main, "_job_counts_many", lambda _: {"run": dict(total=1, done=1, failed=0, blocked=0,
                                                                      cancelled=0, running=0, queued=0)})
    get = Mock(return_value=row)
    monkeypatch.setattr(report, "find_report", get)
    monkeypatch.setattr(repo, "get_report", lambda _: row)
    html = client.get("/recap?kind=weekly").text
    get.assert_called_once_with("weekly", start, end)
    assert "&lt;本期回顾&gt;" in html and "统计版" in html and "重试生成" in html and "生成失败" in html
    assert 'href="/items/src"' in html and 'href="https://example.org/42"' in html
    assert 'download="weekly-2026-06-08.md"' in html and "完成 1/1" in html
    assert client.get("/api/v1/reports/rep.md").text == row["content_md"]
