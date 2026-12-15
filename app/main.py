"""FastAPI application: JSON API + HTMX pages."""
from __future__ import annotations

import json
import logging
import os
import shutil
import subprocess
import time
from pathlib import Path
from typing import Any
from urllib.parse import quote, urlsplit, urlunsplit

import httpx
from fastapi import APIRouter, Body, Depends, FastAPI, Form, HTTPException, Query, Request
from fastapi.responses import (FileResponse, HTMLResponse, JSONResponse, PlainTextResponse, RedirectResponse,
                               Response, StreamingResponse)
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, Field

from . import auth, lan, ratelimit, scheduler, queue as q
from .config import get_settings
from .db import fetch_all, fetch_one, health as db_health
from .models import ms_to_label
from . import sync_runs
from .search import rag
from .search.lexical import ModeNotAllowed, search
from .store import repo

log = logging.getLogger("bdf.api")
_s = get_settings()

app = FastAPI(title="收藏夹知识库", docs_url="/api/docs", openapi_url="/api/openapi.json")
# 单实例调度器（§13 M0.5 / §10.4）：PG advisory lock 保证只有一个 api 实例真正跑，
# 另一个空转。也可以 `python -m app.scheduler` 独立跑，同一把锁，与 api 并存安全。
scheduler.install(app)
templates = Jinja2Templates(directory=str(Path(__file__).parent / "templates"))
_static = Path(__file__).parent / "static"
if _static.exists():
    app.mount("/static", StaticFiles(directory=str(_static)), name="static")

api = APIRouter(prefix="/api/v1")


# ------------------------------------------------------------------ LAN gate
@app.middleware("http")
async def lan_gate(request: Request, call_next):
    peer = request.client.host if request.client else None
    ok, reason = lan.check(peer, request.headers.get("host"))
    if not ok:
        log.warning("lan gate refused %s %s peer=%s host=%s reason=%s",
                    request.method, request.url.path, peer, request.headers.get("host"), reason)
        return JSONResponse({"detail": "forbidden", "reason": reason}, status_code=403)

    # Cross-site write guard for LAN browser clients (plan §12.5). Scripts without an
    # Origin header still pass here, but they must carry the session cookie or bearer token.
    if request.method not in ("GET", "HEAD", "OPTIONS") and not lan.is_loopback(peer):
        origin = request.headers.get("origin")
        if origin and origin != "null":
            origin_host = urlsplit(origin).hostname
            host_host = (request.headers.get("host") or "").rsplit(":", 1)[0]
            if origin_host and origin_host != host_host:
                log.warning("csrf origin mismatch origin=%s host=%s", origin, request.headers.get("host"))
                return JSONResponse({"detail": "forbidden", "reason": "origin_mismatch"}, status_code=403)

        # §12.5 X-CSRF-Token（双提交）。只对「用 session cookie 认证的浏览器写请求」生效：
        # - 脚本走 Authorization: Bearer internal_token，不受影响（它们本来就不受 CSRF 威胁）
        # - loopback 上面整段已经跳过，本机开发与测试不受影响
        # 与上面的 Origin 同源检查是叠加关系，不是替代。
        header = request.headers.get("authorization") or ""
        has_bearer = header.lower().startswith("bearer ")
        if request.cookies.get(_s.session_cookie) and not has_bearer:
            if not auth.verify_csrf(request.headers.get("x-csrf-token")):
                log.warning("csrf token missing/invalid path=%s", request.url.path)
                return JSONResponse({"detail": "forbidden", "reason": "csrf_token_invalid"},
                                    status_code=403)

    # Per-caller rate limits. Loopback is exempt so local scripts are not throttled.
    if not lan.is_loopback(peer):
        path = request.url.path
        bucket = "ask" if path.endswith("/ask") else "search" if path.endswith("/search") else (
            "login" if path.endswith("/auth/login") or path == "/login" else
            None if request.method in ("GET", "HEAD", "OPTIONS") else "write")
        if bucket:
            allowed, retry_after = ratelimit.hit(bucket, peer or "-")
            if not allowed:
                return JSONResponse({"detail": "rate limited", "retry_after": retry_after},
                                    status_code=429, headers={"Retry-After": str(int(retry_after) + 1)})

    response = await call_next(request)
    # 服务端渲染的 HTML 没有指纹文件名，浏览器启发式缓存会让用户继续看到旧导航
    # （实测：新增 /collect 后旧标签页不刷新就看不到入口）。HTML 一律要求回源校验；
    # 静态资源仍走原来的缓存策略。
    if response.headers.get("content-type", "").startswith("text/html"):
        response.headers.setdefault("Cache-Control", "no-cache")
    return response


@app.on_event("startup")
def _log_lan_state() -> None:
    info = lan.summary()
    if info["lan_mode"]:
        log.warning("LAN mode ON — allowlist=%s hosts=%s", info["allowed_cidrs"] or "EMPTY (all non-loopback refused)",
                    info["allowed_hosts"] or "-")
    else:
        log.info("LAN mode off — listening on %s", _s.app_bind)


# ------------------------------------------------------------------ helpers
def _is_loopback(request: Request) -> bool:
    return lan.is_loopback(request.client.host if request.client else None)


def _require_owner(request: Request) -> bool:
    """Session cookie or the single internal bearer token. Loopback is trusted."""
    if _is_loopback(request):
        return True
    cookie = request.cookies.get(_s.session_cookie)
    if auth.read_cookie(cookie):
        return True
    header = request.headers.get("authorization") or ""
    token = header[7:].strip() if header.lower().startswith("bearer ") else None
    if auth.check_internal_token(token):
        return True
    raise HTTPException(status_code=401, detail="unauthorized")


def _safe_next(value: str | None) -> str:
    """Only allow a same-site path as the post-login redirect.

    Rejects `//evil.example`, absolute URLs, and backslash tricks so `/login?next=`
    can be linked from any page without becoming an open redirect.
    """
    if not value or not value.startswith("/") or value.startswith("//") or "\\" in value:
        return "/"
    return value


def _fmt_ts(v) -> str:
    return ms_to_label(v) if isinstance(v, int) else ""


templates.env.filters["ms"] = _fmt_ts
templates.env.globals["PLAT_LABEL"] = {"bilibili": "B站", "douyin": "抖音"}

# Cache-bust the stylesheet. HTML is no-cache, but browsers happily keep an old
# app.css for days (this is how the collect page showed enabled-looking buttons
# after the disabled style was added). Version it by mtime at process start.
_APP_CSS = Path(__file__).parent / "static" / "app.css"
templates.env.globals["asset_version"] = str(int(_APP_CSS.stat().st_mtime)) if _APP_CSS.exists() else "0"


# ------------------------------------------------------------------ health
@app.get("/healthz")
def healthz():
    return {"ok": True}


@app.get("/readyz")
def readyz():
    db_ok, db_msg = db_health()
    r_ok, r_msg = q.health()
    return {"ok": db_ok, "db": {"ok": db_ok, "msg": db_msg}, "redis": {"ok": r_ok, "msg": r_msg}}


@app.get("/metrics")
def metrics():
    """Prometheus 文本格式（§13 M0.2 要求 /healthz /readyz /metrics 三件套）。

    手写 exposition 而不是引 prometheus_client：这里的指标全是「查一次库」的快照，
    没有需要累计的 counter/histogram，多一个运行时依赖不划算。
    """
    lines: list[str] = []

    def gauge(name: str, help_: str, value, labels: str = "") -> None:
        lines.append(f"# HELP {name} {help_}")
        lines.append(f"# TYPE {name} gauge")
        lines.append(f"{name}{labels} {value}")

    try:
        counts = repo.count_items()
        for state in ("total", "ready", "partial", "pending", "failed"):
            if state in counts:
                gauge("bdf_items", "条目数（按状态）", counts[state], f'{{state="{state}"}}')
        for qn in ("collect", "media", "index"):
            h = repo.queue_health(qn) or {}
            for k, v in h.items():
                if isinstance(v, (int, float)):
                    gauge("bdf_jobs", "队列任务数（按状态）", v, f'{{queue="{qn}",status="{k}"}}')
        for row in repo.quota_status_all():
            gauge("bdf_quota_used", "当日出站配额已用", row["used"],
                  f'{{platform="{row["platform"]}",bucket="{row["bucket"]}"}}')
        for acc in repo.list_account_states():
            gauge("bdf_account_paused", "账号是否处于 PAUSED_NEEDS_HUMAN",
                  1 if acc["state"] == "PAUSED_NEEDS_HUMAN" else 0,
                  f'{{platform="{acc["platform"]}"}}')
        open_risk = len(repo.list_risk_events(open_only=True, limit=500))
        gauge("bdf_risk_open", "未人工确认的风控事件数", open_risk)
        db_ok = 1 if db_health()[0] else 0
    except Exception as e:  # 指标端点不该把整页打挂
        log.warning("metrics collection failed: %s", str(e)[:200])
        db_ok = 0
    gauge("bdf_db_up", "数据库可达", db_ok)
    return PlainTextResponse("\n".join(lines) + "\n", media_type="text/plain; version=0.0.4")


@api.get("/status/summary")
def status_summary():
    counts = repo.count_items()
    jobs = {qn: repo.queue_health(qn) for qn in ("collect", "media", "index")}
    return {"items": counts, "queues": jobs,
            "configured": auth.is_configured(),
            "network": lan.summary()}


# ------------------------------------------------------------------ search / ask
@api.get("/search")
def api_search(
    q: str = Query(..., min_length=1),
    mode: str = "lexical",
    k: int = Query(20, ge=1, le=50),
    platform: str | None = None,
    collection_id: str | None = None,
    tag: str | None = None,
    date_from: str | None = None,
    date_to: str | None = None,
):
    import time

    t0 = time.monotonic()
    try:
        res = search(q, limit=k, mode=mode, platform=platform, collection_id=collection_id,
                     tag=tag, date_from=date_from, date_to=date_to)
    except ModeNotAllowed as e:
        raise HTTPException(400, detail={"code": "invalid_search_mode",
                                          "message": f"未知检索模式 {e.mode}"})
    res["took_ms"] = int((time.monotonic() - t0) * 1000)
    return res


class AskBody(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)
    scope: dict | None = None
    top_k: int = Field(8, ge=1, le=20)
    stream: bool = False


def _sse(event: str, data: dict) -> str:
    """一帧 SSE。data 一律单行 JSON（ensure_ascii=False 让中文可读）。"""
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


@api.post("/ask")
def api_ask(body: AskBody, _: bool = Depends(_require_owner)):
    if body.stream:
        # §9.5：stream=true 走 SSE，事件序列 meta -> citations -> delta* -> done/error。
        # 引用守卫在末尾的 done 里生效，客户端以 done 为准重渲染正文。
        def gen():
            try:
                for ev in rag.stream_answer(body.question, body.scope, body.top_k):
                    yield _sse(ev["event"], ev["data"])
            except Exception as e:  # 生成器里抛异常不会变成 HTTP 错误码，只能自己兜
                log.exception("ask stream failed")
                yield _sse("error", {"code": "ask_failed", "message": str(e)[:200]})

        return StreamingResponse(
            gen(), media_type="text/event-stream",
            headers={"Cache-Control": "no-cache", "Connection": "keep-alive",
                     "X-Accel-Buffering": "no"},
        )
    try:
        return rag.answer(body.question, body.scope, body.top_k)
    except ValueError as e:
        raise HTTPException(400, detail=str(e))
    except Exception as e:
        log.exception("ask failed")
        raise HTTPException(503, detail={"code": "ask_failed", "message": str(e)[:200]})


# ------------------------------------------------------------------ items
@api.get("/items")
def api_items(platform: str | None = None, state: str | None = None,
              collection_id: str | None = None, tag: str | None = None,
              tags: list[str] = Query(default=[]),
              date_from: str | None = None, date_to: str | None = None,
              limit: int = Query(50, ge=1, le=200), offset: int = 0):
    """9.5 list：每条带 folder / collection_id，支持按收藏夹与标签过滤。

    之前走 v_api_items，没有收藏夹字段也不支持 collection 过滤，MCP 的 list 工具
    只能返回 folder=null 并把 folder_ids 整个拒掉。
    """
    items = repo.list_items_api(
        platform=platform, state=state, collection_id=collection_id, tag=tag, tags=tags,
        date_from=date_from, date_to=date_to, limit=limit, offset=offset,
    )
    nxt = offset + len(items) if len(items) == limit else None
    return {"items": items, "count": len(items), "next_cursor": nxt}


@api.get("/items/{item_id}")
def api_item(item_id: str, include: str = "metadata,card", max_chars: int = 12000):
    item = repo.get_item(item_id)
    if not item:
        raise HTTPException(404, "item not found")
    wants = {x.strip() for x in include.split(",") if x.strip()}
    out: dict[str, Any] = {"item": item}
    row = fetch_one("SELECT published_revision FROM bdf.items WHERE id=%s", (item_id,))
    rev = (row or {}).get("published_revision") or 0
    if "card" in wants:
        out["card"] = repo.current_card(item_id)
    if "transcript" in wants:
        blocks = repo.list_blocks(item_id, rev, ["asr", "cc", "ai_subtitle"])
        out["transcript"] = [{"start_ms": b["start_ms"], "end_ms": b["end_ms"],
                              "time_label": ms_to_label(b["start_ms"]), "text": b["text"]}
                             for b in blocks][: max_chars // 40]
    if "ocr" in wants:
        out["ocr"] = [{"image_index": b["image_index"], "text": b["text"]}
                      for b in repo.list_blocks(item_id, rev, ["ocr"])]
    if "visual" in wants:
        out["visual"] = [json.loads(b["text"]) for b in repo.list_blocks(item_id, rev, ["visual"])
                         if b["text"].startswith("{")]
    if "comments" in wants:
        # 抖音采集器写 kind='comment' 的 block；没有就真的是空数组，不编数据。
        out["comments"] = [
            {"ordinal": b["ordinal"], "text": b["text"],
             "author": (b.get("meta") or {}).get("author"),
             "like": (b.get("meta") or {}).get("like"),
             "created_at": (b.get("meta") or {}).get("created_at")}
            for b in repo.list_item_comments(item_id, rev, 200)
        ]
    if "images" in wants:
        rows = repo.list_item_images(item_id, 200)
        out["images"] = [
            {"index": i, "asset_id": str(r["id"]), "kind": r["kind"], "mime": r["mime"],
             "width": r["width"], "height": r["height"], "bytes": r["bytes"],
             "url": f"/api/v1/items/{item_id}/media/image/{i}"}
            for i, r in enumerate(rows)
        ]
    return out


def _asset_path(item_id: str, index: int) -> Path:
    """按 list_item_images 的稳定顺序取第 index 张图的绝对路径。

    路径来自库（自己的采集器写的），但仍然做一次越界校验：媒体目录之外的路径
    一律拒绝，避免库里出现 ../ 之类的行就能读任意文件。
    """
    rows = repo.list_item_images(item_id, 200)
    if index < 0 or index >= len(rows):
        raise HTTPException(404, "image index out of range")
    raw = Path(rows[index]["path"])
    p = raw if raw.is_absolute() else (_s.data_dir / raw)
    try:
        resolved = p.resolve(strict=True)
    except OSError:
        raise HTTPException(404, "asset file missing") from None
    root = _s.data_dir.resolve()
    if root not in resolved.parents:
        log.warning("asset path escapes data_dir: %s", resolved)
        raise HTTPException(403, "asset path outside data dir")
    return resolved


@api.get("/items/{item_id}/media/image/{index}")
def api_item_media_image(item_id: str, index: int, _: bool = Depends(_require_owner)):
    """9.5 的 /media/image/{index}。FileResponse 自带 Range 支持（206）。"""
    path = _asset_path(item_id, index)
    return FileResponse(path, media_type=repo.list_item_images(item_id, 200)[index]["mime"]
                        or "application/octet-stream",
                        filename=path.name)


@api.get("/items/{item_id}/media/{kind}")
def api_item_media(item_id: str, kind: str, _: bool = Depends(_require_owner)):
    """9.5 的 /media/{kind}：video / audio / subtitle / cover / frame。"""
    if kind not in ("video", "audio", "subtitle", "cover", "frame", "image"):
        raise HTTPException(400, f"unsupported media kind {kind!r}")
    row = fetch_one(
        "SELECT * FROM bdf.assets WHERE item_id=%s AND kind=%s ORDER BY created_at LIMIT 1",
        (item_id, kind),
    )
    if not row:
        raise HTTPException(404, f"no {kind} asset for this item")
    raw = Path(row["path"])
    p = raw if raw.is_absolute() else (_s.data_dir / raw)
    try:
        resolved = p.resolve(strict=True)
    except OSError:
        raise HTTPException(404, "asset file missing") from None
    if _s.data_dir.resolve() not in resolved.parents:
        raise HTTPException(403, "asset path outside data dir")
    return FileResponse(resolved, media_type=row["mime"] or "application/octet-stream",
                        filename=resolved.name)


@api.get("/items/{item_id}/transcript")
def api_transcript(item_id: str, format: str = "json", offset: int = 0, limit: int = 200):
    row = fetch_one("SELECT published_revision FROM bdf.items WHERE id=%s", (item_id,))
    if not row:
        raise HTTPException(404, "item not found")
    blocks = repo.list_blocks(item_id, row["published_revision"] or 0,
                             ["asr", "cc", "ai_subtitle"])[offset : offset + limit]
    if format == "srt":
        lines = []
        for i, b in enumerate(blocks, 1):
            lines.append(str(i))
            lines.append(f"{_srt_ts(b['start_ms'])} --> {_srt_ts(b['end_ms'])}")
            lines.append(b["text"])
            lines.append("")
        return PlainTextResponse("\n".join(lines))
    if format == "vtt":
        lines = ["WEBVTT", ""]
        for b in blocks:
            lines.append(f"{_srt_ts(b['start_ms'])} --> {_srt_ts(b['end_ms'])}")
            lines.append(b["text"])
            lines.append("")
        return PlainTextResponse("\n".join(lines))
    return {"segments": [{"start_ms": b["start_ms"], "end_ms": b["end_ms"], "text": b["text"]} for b in blocks]}


def _srt_ts(ms: int | None) -> str:
    ms = ms or 0
    h, rem = divmod(ms // 1000, 3600)
    m, s = divmod(rem, 60)
    return f"{h:02d}:{m:02d}:{s:02d},{ms % 1000:03d}"


# ------------------------------------------------------------------ tags / jobs / reports
@api.get("/tags")
def api_tags(prefix: str = "", limit: int = Query(100, ge=1, le=500)):
    return {"tags": repo.list_tags(prefix, limit)}


@api.get("/jobs")
def api_jobs(status: str | None = None, limit: int = Query(100, ge=1, le=500)):
    return {"jobs": repo.list_jobs(status, limit)}


@api.post("/jobs/{job_id}/retry")
def api_job_retry(job_id: str, _: bool = Depends(_require_owner)):
    ok = repo.retry_job(job_id)
    if not ok:
        raise HTTPException(409, "job not retryable")
    return {"ok": True}


@api.post("/jobs/{job_id}/cancel")
def api_job_cancel(job_id: str, _: bool = Depends(_require_owner)):
    row = fetch_one(
        "UPDATE bdf.jobs SET status='cancelled', finished_at=now() WHERE id=%s AND status IN ('queued','retry_wait') RETURNING id",
        (job_id,),
    )
    if not row:
        raise HTTPException(409, "job not cancellable")
    return {"ok": True}


@api.post("/jobs/{job_id}/resume")
def api_job_resume(job_id: str, _: bool = Depends(_require_owner)):
    """恢复被 block 的任务（§9.5 / M2.6）。

    与 retry 的区别：block_job 已经把 attempt 退回过（§10.1 blocked 不消耗重试预算），
    所以 resume 不重置 attempt。典型场景是人工过完验证码之后把队列放回去。
    """
    if repo.resume_job(job_id):
        return {"ok": True, "resumed": 1}
    raise HTTPException(409, "job not resumable (only 'blocked' can be resumed)")


@api.post("/jobs/resume-blocked")
def api_jobs_resume_blocked(body: dict = Body(default={}), _: bool = Depends(_require_owner)):
    """批量恢复 blocked 任务。人工处理完风控后一次放回。"""
    n = repo.resume_blocked_jobs(platform=body.get("platform"), queue=body.get("queue"))
    return {"ok": True, "resumed": n}


class TagRenameBody(BaseModel):
    name: str = Field(min_length=1, max_length=64)


@api.patch("/tags/{tag}")
def api_tag_rename(tag: str, body: TagRenameBody, _: bool = Depends(_require_owner)):
    n = repo.rename_tag(tag, body.name)
    if not n:
        raise HTTPException(404, "tag not found")
    return {"ok": True, "affected": n, "name": body.name}


class TagMergeBody(BaseModel):
    sources: list[str] = Field(min_length=1)
    target: str = Field(min_length=1, max_length=64)


@api.post("/tags/merge")
def api_tag_merge(body: TagMergeBody, _: bool = Depends(_require_owner)):
    n = repo.merge_tags(body.sources, body.target)
    return {"ok": True, "affected": n, "target": body.target}


# ------------------------------------------------------------------ risk / accounts / quota (M2.2)
@api.get("/risk")
def api_risk(platform: str | None = None, open_only: bool = False,
             limit: int = Query(50, ge=1, le=500)):
    """风控事件。open_only=true 只看未人工确认的（/tasks 页的暂停原因数据源）。"""
    return {"events": repo.list_risk_events(platform, open_only=open_only, limit=limit)}


@api.post("/risk/{risk_id}/ack")
def api_risk_ack(risk_id: int, body: dict = Body(default={}), _: bool = Depends(_require_owner)):
    if not repo.ack_risk(risk_id, body.get("note")):
        raise HTTPException(409, "risk event not found or already acknowledged")
    return {"ok": True}


@api.get("/accounts")
def api_accounts():
    """账号态：UNKNOWN/OK/DEGRADED/PAUSED_NEEDS_HUMAN/AUTH_EXPIRED/AUTH_MISSING/DISABLED。"""
    return {"accounts": repo.list_account_states()}


@api.get("/quota")
def api_quota():
    """当日出站配额消耗（Asia/Shanghai 日界）。"""
    return {"quota": repo.quota_status_all()}


# ------------------------------------------------------------------ spool (M2.4)
@api.get("/spool")
def api_spool():
    """待回放的 spool 概览。PG 挂过之后这里会非零。"""
    from . import spool

    return spool.stats()


@api.post("/spool/replay")
def api_spool_replay(body: dict = Body(default={}), _: bool = Depends(_require_owner)):
    """把 spool 里的事实补写回 PG。幂等：repo 层全是 ON CONFLICT。"""
    from . import spool

    kinds = body.get("kinds")
    dry = bool(body.get("dry_run"))
    return spool.replay_to_db(kinds=kinds, dry_run=dry)


@api.get("/reports")
def api_reports(kind: str | None = None, limit: int = 30):
    return {"reports": repo.list_reports(kind, limit)}


@api.get("/reports/{report_id}.md")
def api_report_md(report_id: str):
    rep = repo.get_report(report_id)
    if not rep:
        raise HTTPException(404, "report not found")
    return PlainTextResponse(rep["content_md"], media_type="text/markdown")


class OverviewBody(BaseModel):
    scope: dict | None = None
    force: bool = False


@api.post("/reports/overview")
def api_overview(body: OverviewBody, _: bool = Depends(_require_owner)):
    job = repo.create_job(
        dedupe_key=f"overview:{json.dumps(body.scope or {}, sort_keys=True)}",
        type_="report.overview", queue="index", stage="overview",
        payload={"scope": body.scope or {}, "force": body.force}, max_attempts=2,
    )
    if job:
        q.enqueue_job(job)
    return JSONResponse({"report_id": None, "job_id": str(job["id"]) if job else None,
                         "status": "queued"}, status_code=202)


@api.post("/sync")
def api_sync(body: dict = Body(default={}), _: bool = Depends(_require_owner)):
    # `platforms: []` means "nothing", not "default to everything" — use `is None`
    # rather than `or`, otherwise an empty list silently starts a full sync.
    requested = body.get("platforms")
    if requested is not None and not isinstance(requested, list):
        raise HTTPException(400, "平台列表格式无效")
    platforms = ["bilibili", "douyin"] if requested is None else requested
    unknown = [p for p in platforms if p not in ("bilibili", "douyin")]
    if unknown:
        raise HTTPException(400, detail={"code": "unknown_platform", "platforms": unknown})
    if not platforms:
        return JSONResponse({"run_id": None, "jobs_created": 0, "platforms": []}, status_code=202)
    mode = body.get("mode", "incremental")
    ids = body.get("folder_ids") or []
    if mode not in ("incremental", "full") or not isinstance(ids, list) or any(
            not isinstance(i, (str, int)) or not str(i).strip() for i in ids):
        raise HTTPException(400, "无效的同步方式或收藏夹编号")
    results = {}
    for plat in dict.fromkeys(platforms):
        folders = None if body.get("all_folders") else (ids or [
            c["platform_collection_id"] for c in repo.list_collections(plat)] or None)
        results[plat] = sync_runs.start_sync(plat, folders, mode)
    return JSONResponse({"run_id": results[platforms[-1]]["run_id"], "runs": results,
                         "jobs_created": sum(r["jobs_created"] for r in results.values())}, status_code=202)


@api.get("/sync/{run_id}")
def api_sync_status(run_id: str, _: bool = Depends(_require_owner)):
    if not sync_runs.tracked(run_id):
        raise HTTPException(404, "run not found")
    run = fetch_one("SELECT * FROM bdf.platform_runs WHERE id=%s", (run_id,))
    if not run:
        raise HTTPException(404, "run not found")
    counts = _job_counts(run_id)
    detail = sync_runs.outcomes(run_id)
    return {"state": _result_state(counts, detail["summary"]), "platform": run["platform"],
            "run_id": run_id, **counts, **detail}


def _result_state(counts, summary):
    # Run and discovery jobs are created in the same transaction. A run with
    # sources but no remaining job records is historical, never newly queued.
    state = 'done' if not counts['total'] and summary['discovered'] else _derive_run_state(**counts)
    if state == "done" and (summary["partial"] or summary["unavailable"] or
                            summary["failed_items"] or summary["processing"] or counts["cancelled"]):
        return "partial"
    return state


@api.post("/sync/{run_id}/items/{item_id}/retry", status_code=202)
def api_reanalyze(run_id: str, item_id: str, _: bool = Depends(_require_owner)):
    if not all(map(sync_runs.tracked, (run_id, item_id))):
        raise HTTPException(404, "未找到该条目")
    job = sync_runs.retry_partial(run_id, item_id)
    if not job:
        raise HTTPException(409, "该条目不需要重复处理或已有任务在运行")
    return job


@app.get("/collect/runs/{run_id}", response_class=HTMLResponse)
def page_run(request: Request, run_id: str, owner: bool = Depends(_require_owner)):
    result = api_sync_status(run_id, owner)
    return templates.TemplateResponse(request, "run.html", {"request": request, "page": "collect", **result})


# ------------------------------------------------------------------ collect / collectors
class CollectorError(RuntimeError):
    """采集器请求失败（不可达 / 非 2xx / 非 JSON）。消息里不含内部 token。"""


def _collector_detail(resp: httpx.Response) -> str:
    try:
        payload = resp.json()
    except ValueError:
        return (resp.text or "")[:300]
    if isinstance(payload, dict) and "detail" in payload:
        payload = payload["detail"]
    return str(payload)[:300]


def _collector_call(method: str, base_url: str, path: str, *, body: Any = None) -> Any:
    """Call a collector with the shared internal token.

    Every failure mode the frontend cares about collapses into CollectorError:
    unreachable, non-2xx, or a body that is not JSON. Callers decide whether that
    becomes a 502 (proxy routes) or `collector_ok=false` (state aggregation).
    """
    url = base_url.rstrip("/") + path
    try:
        # trust_env=False: 宿主的 HTTP(S)_PROXY 不能把内网采集器流量带走。
        with httpx.Client(timeout=_s.collector_timeout_s, trust_env=False) as client:
            resp = client.request(method, url, headers={"X-Internal-Token": _s.internal_token},
                                  json=body)
    except httpx.HTTPError as e:
        raise CollectorError(f"{type(e).__name__}: {str(e)[:200]}") from e
    if not 200 <= resp.status_code < 300:
        raise CollectorError(f"HTTP {resp.status_code}: {_collector_detail(resp)}")
    try:
        return resp.json()
    except ValueError as e:
        raise CollectorError(f"HTTP {resp.status_code}: 响应不是 JSON") from e


def _proxy_collector(method: str, base_url: str, path: str, *, body: Any = None) -> Any:
    try:
        return _collector_call(method, base_url, path, body=body)
    except CollectorError as e:
        raise HTTPException(status_code=502, detail=str(e)) from e


def _collector_error_text(e: Exception) -> str:
    return f"{type(e).__name__}: {str(e)[:240]}"


def _bili_collect_state() -> dict[str, Any]:
    try:
        session = _collector_call("GET", _s.bili_collector_url, "/api/v1/bili/session")
    except Exception as e:  # 采集器不可达不能把整个 /collect/state 打挂
        return {"collector_ok": False, "error": _collector_error_text(e),
                "session": None, "folders": []}
    if not isinstance(session, dict):
        return {"collector_ok": False, "error": "session 响应格式异常",
                "session": None, "folders": []}
    folders: Any = []
    error = None
    # 未登录时采集器的 folders 会 401，不查也就不产生噪音错误。
    if session.get("logged_in") is True:
        try:
            folders = _collector_call("GET", _s.bili_collector_url, "/api/v1/bili/folders")
            if not isinstance(folders, list):
                raise CollectorError("folders 响应格式异常")
        except Exception as e:
            folders = []
            error = _collector_error_text(e)
    return {"collector_ok": error is None, "error": error, "session": session, "folders": folders}


def _douyin_login_fallback() -> dict[str, Any]:
    return {"status": "missing", "message": "抖音采集器未运行", "novnc_url": _s.douyin_vnc_url}


def _novnc_url_for_request(request: Request, raw: Any) -> Any:
    """把占位 host 换成浏览器实际访问的地址。

    noVNC 和 API 不一定在同一台机器的视角下；用户从局域网/Tailscale 打开
    `/collect` 时，直接给 127.0.0.1 或 0.0.0.0:6081 都不一定能连上。端口和路径
    保持 noVNC 自己的配置，只替换 host。
    """
    if not isinstance(raw, str) or not raw:
        return raw
    try:
        u = urlsplit(raw)
    except ValueError:
        return raw
    if u.hostname not in {"127.0.0.1", "localhost", "::1", "0.0.0.0"}:
        return raw
    host = request.url.hostname
    if not host:
        return raw
    netloc = host if u.port is None else f"{host}:{u.port}"
    return urlunsplit((u.scheme or request.url.scheme, netloc, u.path, u.query, u.fragment))


def _douyin_collect_state() -> dict[str, Any]:
    collections = [_collection_out(c) for c in repo.list_collections("douyin")]
    try:
        login = _collector_call("GET", _s.douyin_collector_url, "/api/v1/douyin/login/status")
    except Exception as e:
        return {"collector_ok": False, "error": _collector_error_text(e),
                "login": _douyin_login_fallback(), "collections": collections}
    if not isinstance(login, dict):
        return {"collector_ok": False, "error": "login 响应格式异常",
                "login": _douyin_login_fallback(), "collections": collections}
    return {"collector_ok": True, "error": None, "login": login, "collections": collections}


def _collection_out(row: dict) -> dict:
    return {
        "id": str(row["id"]),
        "platform": row["platform"],
        "platform_collection_id": row["platform_collection_id"],
        "name": row["name"],
        "kind": row["kind"],
        "item_count": row.get("item_count", 0),
        "last_synced_at": row.get("last_synced_at"),
        "enabled": row.get("enabled", True),
    }


def _account_out(row: dict) -> dict:
    return {
        "platform": row["platform"],
        "state": row.get("state"),
        "reason_code": row.get("reason_code"),
        "reason_text": row.get("reason_text"),
        "last_ok_at": row.get("last_ok_at"),
        "pause_until": row.get("pause_until"),
    }


def _quota_out(row: dict) -> dict:
    return {
        "platform": row["platform"],
        "bucket": row["bucket"],
        "used": row.get("used", 0),
        "limit_value": row.get("limit_value"),
    }


_JOB_COUNT_KEYS = ("total", "done", "failed", "blocked", "cancelled", "running", "queued")


def _zero_job_counts() -> dict[str, int]:
    return {k: 0 for k in _JOB_COUNT_KEYS}


def _derive_run_state(total: int, done: int, failed: int, blocked: int,
                      cancelled: int, running: int, queued: int) -> str:
    """展示状态：platform_runs.status 不可信，只认子任务计数。

    retry_wait 在计数里并入 queued（它不是终态），所以所有状态都被覆盖。
    """
    if total <= 0:
        return "queued"
    if queued > 0 or running > 0:
        return "running"
    terminal = done + failed + blocked + cancelled
    if terminal >= total:
        if failed + blocked > 0 and done > 0:
            return "partial"
        if done == 0:
            return "failed"
    return "done"


def _job_counts_many(run_ids: list[str]) -> dict[str, dict[str, int]]:
    if not run_ids:
        return {}
    rows = fetch_all(
        """
        WITH linked AS (
            SELECT payload->>'run_id' AS run_id, id FROM bdf.jobs
            WHERE payload ? 'run_id' AND payload->>'run_id' = ANY(%s)
            UNION SELECT run_id::text,job_id FROM bdf.run_steps WHERE run_id=ANY(%s::uuid[])
        )
        SELECT linked.run_id,
               count(*) AS total,
               count(*) FILTER (WHERE status='done') AS done,
               count(*) FILTER (WHERE status='failed') AS failed,
               count(*) FILTER (WHERE status='blocked') AS blocked,
               count(*) FILTER (WHERE status='cancelled') AS cancelled,
               count(*) FILTER (WHERE status='running') AS running,
               count(*) FILTER (WHERE status IN ('queued','retry_wait')) AS queued
        FROM linked JOIN bdf.jobs USING(id)
        GROUP BY 1
        """,
        (run_ids, run_ids),
    )
    out: dict[str, dict[str, int]] = {}
    for row in rows:
        run_id = str(row.get("run_id") or "")
        if run_id:
            out[run_id] = {k: int(row.get(k) or 0) for k in _JOB_COUNT_KEYS}
    return out


def _job_counts(run_id: str) -> dict[str, int]:
    return _job_counts_many([str(run_id)]).get(str(run_id)) or _zero_job_counts()


def _recent_runs(limit: int = 10) -> list[dict]:
    rows = fetch_all(
        """
        SELECT id, platform, mode, started_at, updated_at
        FROM bdf.platform_runs
        ORDER BY started_at DESC
        LIMIT %s
        """,
        (limit,),
    )
    ids = [str(r["id"]) for r in rows]
    counts = _job_counts_many(ids)
    summaries = sync_runs.summaries(ids)
    out: list[dict] = []
    for row in rows:
        run_id = str(row["id"])
        c = counts.get(run_id) or _zero_job_counts()
        summary = summaries[run_id]
        out.append({
            "id": run_id,
            "summary": summary,
            "platform": row["platform"],
            "mode": row["mode"],
            "status": _result_state(c, summary),
            "created_at": row["started_at"],
            "updated_at": row["updated_at"],
            **c,
        })
    return out


@api.get("/collect/state")
def api_collect_state(request: Request, _: bool = Depends(_require_owner)):
    """聚合采集状态。任一采集器挂了只影响对应块（collector_ok=false），不 500。"""
    bilibili = _bili_collect_state()
    douyin = _douyin_collect_state()
    login = douyin.get("login")
    if isinstance(login, dict):
        login["novnc_url"] = _novnc_url_for_request(request, login.get("novnc_url"))
    return {
        "bilibili": bilibili,
        "douyin": douyin,
        "collections": [_collection_out(c)
                        for c in repo.list_collections(None, enabled_only=False)],
        "runs": _recent_runs(10),
        "accounts": [_account_out(a) for a in repo.list_account_states()],
        "quota": [_quota_out(q) for q in repo.quota_status_all()],
    }


@api.get("/collect/bili/folders")
def api_collect_bili_folders(_: bool = Depends(_require_owner)):
    return _proxy_collector("GET", _s.bili_collector_url, "/api/v1/bili/folders")


@api.post("/collect/bili/login/qr")
def api_collect_bili_login_qr(_: bool = Depends(_require_owner)):
    return _proxy_collector("POST", _s.bili_collector_url, "/api/v1/bili/login/qr")


@api.get("/collect/bili/login/qr/{key}")
def api_collect_bili_login_qr_poll(key: str, _: bool = Depends(_require_owner)):
    return _proxy_collector("GET", _s.bili_collector_url,
                            f"/api/v1/bili/login/qr/{quote(key, safe='')}")


@api.delete("/collect/bili/session")
def api_collect_bili_logout(_: bool = Depends(_require_owner)):
    return _proxy_collector("DELETE", _s.bili_collector_url, "/api/v1/bili/session")


@api.get("/collect/douyin/login")
def api_collect_douyin_login(request: Request, _: bool = Depends(_require_owner)):
    try:
        out = _collector_call("GET", _s.douyin_collector_url, "/api/v1/douyin/login/status")
    except CollectorError:
        # 采集器没跑时前端仍要能渲染「未运行 + noVNC 地址」。
        out = _douyin_login_fallback()
    if isinstance(out, dict):
        out["novnc_url"] = _novnc_url_for_request(request, out.get("novnc_url"))
    return out


def _douyin_login_script() -> Path | None:
    """本机直跑模式下可用的登录控制脚本。

    compose 的 api 容器里既没有 .venv 也没有 Xvfb，扫码由独立的 douyin-login
    容器负责，不能在这里瞎起进程——那种部署返回 None，让调用方给出提示。
    """
    root = Path(__file__).resolve().parent.parent
    script = root / "scripts" / "run-douyin-login.sh"
    if not script.is_file() or not os.access(script, os.X_OK):
        return None
    if not (root / ".venv" / "bin" / "python").is_file():
        return None
    if shutil.which("Xvfb") is None:
        return None
    return script


@api.post("/collect/douyin/login/restart")
def api_collect_douyin_login_restart(_: bool = Depends(_require_owner)):
    """重启本机 douyin-login：窗口关掉/超时后不必回命令行。

    只执行仓库内固定脚本，不接受任何用户输入；脚本内部用 setsid 拉起新进程。
    """
    script = _douyin_login_script()
    if script is None:
        raise HTTPException(
            409, "当前部署方式不支持网页重启登录，请重启 douyin-login 服务")
    try:
        proc = subprocess.run(
            [str(script), "restart"], cwd=str(script.parent.parent),
            capture_output=True, text=True, timeout=30)
    except (OSError, subprocess.TimeoutExpired) as e:
        raise HTTPException(500, f"重启登录失败：{str(e)[:200]}") from e
    if proc.returncode != 0:
        lines = (proc.stderr or proc.stdout or "").strip().splitlines()
        raise HTTPException(
            500, f"重启登录失败：{(lines[-1] if lines else f'exit {proc.returncode}')[:200]}")
    return {"ok": True, "message": "登录进程已重启"}


@api.get("/collect/runs")
def api_collect_runs(limit: int = Query(10, ge=1, le=100),
                     _: bool = Depends(_require_owner)):
    return _recent_runs(limit)


# ------------------------------------------------------------------ auth api
class LoginBody(BaseModel):
    password: str


@api.post("/auth/login")
def api_login(body: LoginBody):
    if not auth.is_configured():
        raise HTTPException(409, "not configured; use /setup")
    if not auth.verify_password(body.password):
        raise HTTPException(401, "bad password")
    # 12.5.1: login returns csrf_token; write endpoints expect X-CSRF-Token.
    resp = JSONResponse({
        "ok": True,
        "csrf_token": auth.issue_csrf(),
        "expires_at": int(time.time()) + auth.cookie_max_age(),
    })
    resp.set_cookie(_s.session_cookie, auth.issue_cookie(), httponly=True, samesite="lax",
                    max_age=auth.cookie_max_age())
    # 非 HttpOnly：页面要能读到它并回填到 X-CSRF-Token 头（双提交的一半）
    resp.set_cookie("bdf_csrf", auth.issue_csrf(), httponly=False, samesite="lax",
                    max_age=auth.cookie_max_age())
    return resp


@api.post("/auth/logout")
def api_logout():
    resp = JSONResponse({"ok": True})
    resp.delete_cookie(_s.session_cookie)
    return resp


class PasswordBody(BaseModel):
    old: str
    new: str = Field(min_length=8, max_length=256)


@api.post("/auth/password")
def api_change_password(body: PasswordBody, _: bool = Depends(_require_owner)):
    """Change the access password.

    On success the session epoch is bumped, so every previously issued cookie
    stops validating immediately.
    """
    try:
        auth.change_password(body.old, body.new)
    except ValueError as e:
        code = str(e)
        status = 401 if code == "bad_password" else 400
        raise HTTPException(status, code) from e
    return {"ok": True, "reauth_required": True}


@api.post("/admin/purge")
def api_purge(body: dict = Body(default={}), _: bool = Depends(_require_owner)):
    """Wipe local content data (9.5 / 12.7).

    confirm must equal DELETE ALL LOCAL DATA verbatim - it is the only gate, so there
    is no default behaviour and no case-insensitive matching. The settings row
    (access password) is kept, otherwise the operator locks themselves out.
    """
    if body.get("confirm") != "DELETE ALL LOCAL DATA":
        raise HTTPException(400, {
            "code": "confirm_required",
            "expected": "DELETE ALL LOCAL DATA",
        })
    from .db import conn

    tables = [
        "items",
        "collections",
        "reports",
        "jobs",
        "risk_events",
        "account_state",
        "collect_cursors",
        "daily_usage",
        "sync_schedules",
        "platform_runs",
        "export_jobs",
    ]
    deleted: dict[str, int] = {}
    with conn() as c, c.cursor() as cur:
        for t in tables:
            cur.execute(f"DELETE FROM bdf.{t}")
            deleted[t] = cur.rowcount or 0
    log.warning("admin purge executed: %s", deleted)
    return {"ok": True, "deleted": deleted}

@api.get("/auth/me")
def api_me(request: Request):
    return {"authenticated": auth.read_cookie(request.cookies.get(_s.session_cookie)),
            "configured": auth.is_configured()}


app.include_router(api)

from .recap import router as recap_router
app.include_router(recap_router)


# ------------------------------------------------------------------ pages (HTMX)
@app.get("/", response_class=HTMLResponse)
def page_index(request: Request):
    counts = repo.count_items()
    items = repo.list_items(limit=6)
    reports = repo.list_reports("overview", limit=1)
    groups = (reports[0]["stats"].get("groups") if reports else []) or []
    return templates.TemplateResponse(request, "index.html", {
        "request": request, "counts": counts, "items": items, "groups": groups,
        "report": reports[0] if reports else None, "page": "index",
    })


def _library_context(request: Request, page: str) -> dict:
    from . import library

    filters = library.Filters.parse(request.query_params)
    partial = (page in ("search", "ask") and request.headers.get("HX-Request") == "true"
               and request.headers.get("HX-History-Restore-Request") != "true")
    return {
        "request": request, "page": page, "filters": filters, "err": filters.error(),
        "partial": partial, "folders": [] if partial else library.collections(),
        "states": library.STATES, "modes": library.MODES, "source_url": library.source_url,
        "citation_parts": library.citation_parts,
    }


@app.get("/items", response_class=HTMLResponse)
def page_items(request: Request):
    from . import library

    ctx = _library_context(request, "items")
    if not ctx["err"]:
        ctx.update(library.list_page(ctx["filters"]))
    return templates.TemplateResponse(request, "items.html", ctx)


@app.get("/items/{item_id}", response_class=HTMLResponse)
def page_item(request: Request, item_id: str):
    from uuid import UUID

    from . import library

    try:
        item_id = str(UUID(item_id))
    except ValueError:
        raise HTTPException(404, "not found")
    item = repo.get_item(item_id)
    if not item:
        raise HTTPException(404, "not found")
    row = fetch_one("SELECT * FROM bdf.items WHERE id=%s", (item_id,))
    if not row:
        raise HTTPException(404, "not found")
    rev = row["published_revision"] or 0
    card = repo.current_card(item_id)
    card_data = (card or {}).get("card") or {}
    blocks = repo.list_blocks(item_id, rev, ["asr", "cc", "ai_subtitle"])
    ocr = repo.list_blocks(item_id, rev, ["ocr"])
    state = repo.stage_state(item_id, row["platform"]) or {}
    return templates.TemplateResponse(request, "item.html", {
        "request": request, "item": item, "row": row, "card": card, "card_data": card_data,
        "blocks": blocks, "ocr": ocr, "state": state, "page": "items",
        "filters": library.Filters.parse(request.query_params), "source_url": library.source_url,
        "q": request.query_params.get("q", ""), "states": library.STATES,
    })


def _retrieval_page(request: Request, page: str, text: str):
    ctx = _library_context(request, page)
    asking = page == "ask"
    text = text.strip()
    ctx["question" if asking else "q"] = text
    if not ctx["err"] and text:
        if len(text) > 2000 or "\x00" in text:
            ctx["err"] = "请输入不超过 2000 字的有效文本。"
        else:
            scope = ctx["filters"].scope()
            try:
                if asking:
                    ctx["result"] = rag.answer(text, scope=scope)
                else:
                    ctx["res"] = search(text, limit=20, **scope)
            except ModeNotAllowed:
                ctx["err"] = "该检索方式暂不可用，请切换到关键词检索。"
            except Exception:
                log.exception("%s page request failed", page)
                ctx["err"] = "问答暂时不可用，请稍后重试。" if asking else "检索暂时不可用，请稍后重试。"
    fragment = "ask_result.html" if asking else "_search_results.html"
    template = fragment if ctx["partial"] else f"{page}.html"
    return templates.TemplateResponse(request, template, ctx,
                                      headers={"Vary": "HX-Request, HX-History-Restore-Request"})


@app.get("/search", response_class=HTMLResponse)
def page_search(request: Request, q: str = ""):
    return _retrieval_page(request, "search", q)


@app.get("/ask", response_class=HTMLResponse)
def page_ask(request: Request, question: str = ""):
    return _retrieval_page(request, "ask", question)


@app.get("/overview", response_class=HTMLResponse)
def page_overview(request: Request):
    reports = repo.list_reports("overview", limit=1)
    rep = reports[0] if reports else None
    groups = (rep["stats"].get("groups") if rep else []) or []
    titles = {str(r["id"]): r["title"] for r in fetch_all("SELECT id, title FROM bdf.items")}
    return templates.TemplateResponse(request, "overview.html", {
        "request": request, "report": rep, "groups": groups, "titles": titles, "page": "overview",
    })


@app.get("/tasks", response_class=HTMLResponse)
def page_tasks(request: Request):
    jobs = repo.list_jobs(limit=100)
    queues = {qn: repo.queue_health(qn) for qn in ("collect", "media", "index")}
    # M2.2/M2.6：暂停原因、账号态、当日配额都从这里出，页面不需要再发一轮 XHR。
    risk = repo.list_risk_events(open_only=True, limit=20)
    accounts = repo.list_account_states()
    quota = repo.quota_status_all()
    return templates.TemplateResponse(request, "tasks.html", {
        "request": request, "jobs": jobs, "queues": queues,
        "risk": risk, "accounts": accounts, "quota": quota, "page": "tasks",
    })


@app.get("/collect", response_class=HTMLResponse)
def page_collect(request: Request):
    # 模板由前端子任务提供；后端只负责路由与登录鉴权（API 层）。
    return templates.TemplateResponse(request, "collect.html", {"request": request, "page": "collect"})


@app.get("/login", response_class=HTMLResponse)
def page_login(request: Request, next: str = "/", error: str | None = None):
    if not auth.is_configured():
        return RedirectResponse("/setup", status_code=303)
    if auth.read_cookie(request.cookies.get(_s.session_cookie)):
        return RedirectResponse(_safe_next(next), status_code=303)
    return templates.TemplateResponse(request, "login.html", {
        "request": request, "page": "login", "next": _safe_next(next), "error": error,
    })


@app.get("/setup", response_class=HTMLResponse)
def page_setup(request: Request):
    if auth.is_configured():
        return RedirectResponse("/", status_code=303)
    # Reachable from any peer that can open the service: setup is often done from a
    # phone/laptop, not the server console. It closes itself as soon as a password
    # exists, so the window is only the first-run period.
    return templates.TemplateResponse(request, "setup.html", {"request": request, "page": "setup"})


@app.post("/setup")
def do_setup(request: Request, password: str = Form(...)):
    # 12.5.1: already initialized -> 409 already_initialized (was a 303 redirect,
    # which callers could not tell apart from a successful first-time setup).
    if auth.is_configured():
        raise HTTPException(409, "already_initialized")
    try:
        auth.setup_owner(password)
    except ValueError as e:
        if str(e) == "already_configured":
            raise HTTPException(409, "already_initialized") from e
        raise HTTPException(400, str(e))
    resp = RedirectResponse("/", status_code=303)
    resp.set_cookie(_s.session_cookie, auth.issue_cookie(), httponly=True, samesite="lax",
                    max_age=auth.cookie_max_age())
    # Browser writes (collect/sync/task actions) need the non-HttpOnly double-submit token.
    resp.set_cookie("bdf_csrf", auth.issue_csrf(), httponly=False, samesite="lax",
                    max_age=auth.cookie_max_age())
    return resp


@app.post("/login")
def do_login(password: str = Form(...), next: str = Form("/")):
    if not auth.is_configured():
        return RedirectResponse("/setup", status_code=303)
    if not auth.verify_password(password):
        target = "/login?error=1&next=" + quote(_safe_next(next), safe="")
        return RedirectResponse(target, status_code=303)
    resp = RedirectResponse(_safe_next(next), status_code=303)
    resp.set_cookie(_s.session_cookie, auth.issue_cookie(), httponly=True, samesite="lax",
                    max_age=auth.cookie_max_age())
    resp.set_cookie("bdf_csrf", auth.issue_csrf(), httponly=False, samesite="lax",
                    max_age=auth.cookie_max_age())
    return resp


# ------------------------------------------------------------------ jinja filters
def _date(v) -> str:
    if v is None:
        return ""
    if isinstance(v, str):
        return v[:10]
    return v.strftime("%Y-%m-%d")


def _dt(v) -> str:
    if v is None:
        return ""
    if isinstance(v, str):
        return v[:19]
    return v.strftime("%Y-%m-%d %H:%M:%S")


templates.env.filters["date"] = _date
templates.env.filters["dt"] = _dt
