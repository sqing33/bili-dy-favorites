"""Owner-facing sync schedules and daily / weekly report archive."""
from __future__ import annotations

from datetime import date, datetime, time, timedelta
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse
from pydantic import BaseModel, Field

from . import db, scheduler
from .collect_window import SHANGHAI, in_collect_window, window_label
from .pipeline import report
from .store import repo

router = APIRouter()
Kind = Literal["daily", "weekly"]
PLATFORMS = ("bilibili", "douyin")
PAGE_SIZE = 15


def _owner(request: Request) -> bool:
    from .main import _require_owner

    return _require_owner(request)


class ScheduleBody(BaseModel):
    platform: Literal["bilibili", "douyin"]
    enabled: bool
    run_at: str = Field(pattern=r"^(?:[01][0-9]|2[0-3]):[0-5][0-9]$")
    folder_ids: list[str] | None = Field(default=None, min_length=1)


def _window_warning(run_at: time, clock: scheduler.Scheduler) -> str | None:
    now = clock.now()
    trigger = datetime.combine(now.date(), run_at, tzinfo=clock.tz)
    if trigger < now.replace(second=0, microsecond=0):
        trigger += timedelta(days=1)
    if not in_collect_window(trigger):
        return (f"所选时间对应上海时间 {trigger.astimezone(SHANGHAI):%H:%M}，"
                f"超出抖音采集窗口。请在{window_label()}内设置同步时间。")
    return None


@router.post("/api/v1/sync-schedules")
def save_schedule(body: ScheduleBody, _: bool = Depends(_owner)):
    run_at = time.fromisoformat(body.run_at)
    if body.platform == "douyin" and body.enabled:
        warning = _window_warning(run_at, scheduler.get_scheduler())
        if warning:
            raise HTTPException(422, warning)
    ids = list(dict.fromkeys(body.folder_ids)) if body.folder_ids else None
    if ids is not None:
        available = {c["platform_collection_id"] for c in repo.list_collections(body.platform)}
        if not set(ids) <= available:
            raise HTTPException(422, "收藏夹不可用，请重新选择。")
    db.execute(
        """INSERT INTO bdf.sync_schedules (platform, enabled, run_at, folder_ids)
           VALUES (%s,%s,%s,%s)
           ON CONFLICT (platform) DO UPDATE SET enabled=excluded.enabled,
             run_at=excluded.run_at, folder_ids=excluded.folder_ids""",
        (body.platform, body.enabled, run_at, ids))
    return {"ok": True}


@router.get("/api/v1/sync-schedules", dependencies=[Depends(_owner)])
def schedules():
    from .main import _result_state, _job_counts_many
    from .sync_runs import summaries

    clock = scheduler.get_scheduler()
    rows = {r["platform"]: r for r in db.fetch_all("SELECT * FROM bdf.sync_schedules")}
    accounts = {a["platform"]: a["state"] for a in repo.list_account_states()}
    counts = _job_counts_many([str(r["last_run_id"]) for r in rows.values() if r["last_run_id"]])
    results = summaries(counts)
    plans = []
    for platform in PLATFORMS:
        row = rows.get(platform) or {"platform": platform, "enabled": False, "run_at": time(9),
                                     "folder_ids": None, "last_triggered": None, "last_result": None,
                                     "last_run_id": None, "jobs_created": 0}
        if platform == "douyin":
            row["window"] = window_label()
            row["window_warning"] = _window_warning(row["run_at"], clock) if row["enabled"] else None
        row["run_at"] = row["run_at"].strftime("%H:%M")
        row["paused"] = scheduler.PAUSED_STATES.get(accounts.get(platform))
        stats = counts.get(str(row.get("last_run_id")))
        if stats:
            row["last_result"] = _result_state(stats, results[str(row["last_run_id"])])
            row["counts"] = stats
        plans.append(row)
    return {"scheduler_enabled": clock.enabled, "timezone": str(clock.tz),
            "report_cron": clock.report_cron, "schedules": plans}


class GenerateBody(BaseModel):
    kind: Kind
    period: date | None = None
    force: bool = False


@router.post("/api/v1/reports/generate")
def generate(body: GenerateBody, _: bool = Depends(_owner)):
    # Pin a closed Shanghai period before enqueueing, even across midnight.
    latest, _ = report.resolve_period(body.kind)
    start = body.period or latest
    # Weekly reports also need the preceding seven days for comparison.
    if start > latest or (body.kind == "weekly" and (start.weekday() or start.toordinal() <= 7)):
        raise HTTPException(422, "请选择已结束的日期或已结束周的周一。")
    result = scheduler.get_scheduler().enqueue_report(body.kind, anchor=start,
                                                      force=body.force, source="web")
    return JSONResponse({**result, "period": start.isoformat()},
                        status_code=202 if result["created"] else 200)


@router.get("/recap", response_class=HTMLResponse)
def page_recap(request: Request, kind: Kind = "daily", period: date | None = None,
               offset: int = Query(0, ge=0, le=1000000)):
    from .main import templates

    try:
        _owner(request)
    except HTTPException as exc:
        if exc.status_code == 401:
            return RedirectResponse("/login?next=/recap", status_code=303)
        raise

    history = db.fetch_all(
        """SELECT period_start, period_end, stats->>'new_count' AS new_count, degraded
           FROM bdf.reports WHERE kind=%s AND scope_key=''
           ORDER BY period_start DESC LIMIT %s OFFSET %s""", (kind, PAGE_SIZE + 1, offset))
    latest, _ = report.resolve_period(kind)
    selected = period or (history[0]["period_start"] if history else latest)
    if kind == "weekly" and (selected.weekday() or selected > date.max - timedelta(days=6)):
        raise HTTPException(422, "回顾周期无效。")
    start, end = report.resolve_period(kind, {"period_start": selected})
    current = report.find_report(kind, start, end)
    jobs = db.fetch_all(
        """SELECT * FROM (
             SELECT DISTINCT ON (dedupe_key) payload->>'period_start' AS period, status, created_at
             FROM bdf.jobs WHERE type='report.generate' AND payload->>'kind'=%s
               AND payload->>'period_start' IS NOT NULL
             ORDER BY dedupe_key, created_at DESC
           ) recent WHERE status NOT IN ('done','cancelled') ORDER BY created_at DESC LIMIT 10""",
        (kind,))
    folders = {p: {} for p in PLATFORMS}
    for c in repo.list_collections():
        if c["platform"] in folders:
            folders[c["platform"]][c["platform_collection_id"]] = c["name"]
    stats = current["stats"] if current else {}
    return templates.TemplateResponse(request, "recap.html", {
        "request": request, "page": "recap", "kind": kind, "latest": latest,
        "period": start, "history": history[:PAGE_SIZE], "has_more": len(history) > PAGE_SIZE,
        "offset": offset, "page_size": PAGE_SIZE, "jobs": jobs, "report": current,
        "stats": stats, "sources": {it["item_id"]: it for it in stats.get("items", [])},
        "folders": folders, **schedules(),
        "results": {**scheduler.PAUSED_STATES, "starting": "正在提交", "submitted": "已提交",
                    "WINDOW_CLOSED": "超出抖音采集窗口，已跳过",
                    "skipped": "已有同步，已跳过", "failed": "失败", "invalid_folders": "收藏夹不可用",
                    "queued": "排队中", "running": "同步中", "partial": "部分完成", "done": "完成"},
    })
