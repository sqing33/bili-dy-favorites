"""Bilibili collector: RQ worker for the `collect` queue + a tiny FastAPI for login/health.

Run: python -m app.collectors.bilibili --serve --worker --port 8011
"""
from __future__ import annotations

import argparse
import base64
import hmac
import io
import json
import logging
import os
import shutil
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

import segno
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from .. import queue as q
from ..config import get_settings
from ..db import fetch_all, fetch_one
from ..models import NormalizedItem
from ..store import assets, repo
from ..platform.bili.client import BiliClient, BiliError, cookies_from_env_or_file, UA

log = logging.getLogger("bdf.collector.bili")
app = FastAPI(title="bdf collector-bili")

_s = get_settings()


def _require_internal_token(
    x_internal_token: str | None = Header(default=None, alias="X-Internal-Token"),
) -> None:
    """api → collector shared-secret guard. /healthz and /readyz stay open.

    compare_digest on bytes keeps non-ASCII tokens from raising TypeError.
    """
    expected = _s.internal_token
    if (not x_internal_token or not expected
            or not hmac.compare_digest(x_internal_token.encode(), expected.encode())):
        raise HTTPException(status_code=401, detail="unauthorized")


class SyncBody(BaseModel):
    platforms: list[str] | None = None
    folder_ids: list[str] | None = None
    mode: str = "incremental"


@app.get("/healthz")
def healthz():
    return {"ok": True, "service": "collector-bili"}


@app.get("/readyz")
def readyz():
    cookies = cookies_from_env_or_file()
    db_ok = True
    try:
        fetch_one("SELECT 1 AS x")
    except Exception:
        db_ok = False
    return {"ok": db_ok and bool(cookies), "db": db_ok, "auth": bool(cookies)}


@app.get("/api/v1/bili/session", dependencies=[Depends(_require_internal_token)])
def session():
    cookies = cookies_from_env_or_file()
    if not cookies:
        return {"logged_in": False}
    try:
        with BiliClient(cookies) as c:
            nav = c.nav()
        return {"logged_in": bool(nav.get("is_login")), "mid": nav.get("mid"), "uname": nav.get("uname")}
    except Exception as e:
        return {"logged_in": False, "error": str(e)[:200]}


@app.delete("/api/v1/bili/session", dependencies=[Depends(_require_internal_token)])
def logout():
    p = _s.secrets_dir / "bilibili" / "cookies.json"
    p.unlink(missing_ok=True)
    return {"ok": True}


@app.get("/api/v1/bili/folders", dependencies=[Depends(_require_internal_token)])
def folders():
    cookies = cookies_from_env_or_file()
    if not cookies:
        raise HTTPException(401, "not logged in")
    try:
        with BiliClient(cookies) as c:
            nav = c.nav()
            if not nav.get("mid"):
                raise HTTPException(401, "session expired")
            rows = []
            for f in c.folders(str(nav["mid"])):
                rows.append({"id": str(f.get("id")), "kind": "favorite", "title": f.get("title"),
                             "media_count": f.get("media_count", 0), "selected": True})
            return rows
    except BiliError as e:
        raise HTTPException(502, str(e))


@app.post("/api/v1/bili/login/qr", dependencies=[Depends(_require_internal_token)])
def login_qr():
    try:
        with BiliClient() as c:
            data = c.qr_generate()
        qr = segno.make(data["url"])
        buf = io.BytesIO()
        qr.save(buf, kind="png", scale=8, border=2)
        return {"qrcode_key": data["qrcode_key"], "qr_png_base64": base64.b64encode(buf.getvalue()).decode(),
                "expires_in": data.get("expires_in", 180)}
    except Exception as e:
        raise HTTPException(502, f"qr generate failed: {e}")


@app.get("/api/v1/bili/login/qr/{key}", dependencies=[Depends(_require_internal_token)])
def login_qr_poll(key: str):
    try:
        with BiliClient() as c:
            data = c.qr_poll(key)
    except Exception as e:
        raise HTTPException(502, f"qr poll failed: {e}")
    code = (data.get("data") or {}).get("code")
    status = {86101: "waiting", 86090: "scanned", 0: "confirmed", 86038: "expired"}.get(code, "waiting")
    out = {"status": status}
    if status == "confirmed":
        # cookies are set on the client; persist them atomically
        cookies = {}
        for ck in c.client.cookies.jar:
            cookies[ck.name] = ck.value
        p = _s.secrets_dir / "bilibili" / "cookies.json"
        p.parent.mkdir(parents=True, exist_ok=True)
        tmp = p.with_suffix(".tmp")
        tmp.write_text(json.dumps(cookies, ensure_ascii=False), encoding="utf-8")
        os.chmod(tmp, 0o600)
        tmp.replace(p)
        out["mid"] = cookies.get("DedeUserID")
        out["uname"] = ""
    return out


@app.post("/api/v1/bili/sync/dispatch", dependencies=[Depends(_require_internal_token)])
def dispatch(body: SyncBody):
    """Internal: api has already written platform_runs+jobs; this just nudges the local worker."""
    return {"ok": True, "queue": "collect"}


# ---------------------------------------------------------------- worker side
def _cookies():
    return cookies_from_env_or_file()



# ---------------------------------------------------------------- M2.2 outbound gate
# 账号态一旦进入这几种，就不再发起任何出站请求 —— §7.2.5 的口径是「遇验证暂停等人工」，
# 自动重试只会把账号推向更严的风控。
_BLOCKING_STATES = {"PAUSED_NEEDS_HUMAN", "AUTH_EXPIRED", "AUTH_MISSING", "DISABLED"}
# 未确认的风控事件也算阻塞：人工 ack 之前不自动恢复。
_BLOCKING_RISK_KINDS = ["captcha", "risk_verify", "http_403", "rate_limited"]
_DAILY_LIMITS = {
    "discover": int(os.environ.get("BILI_DAILY_DISCOVER", "200")),
    "items": int(os.environ.get("BILI_DAILY_ITEMS", "500")),
}


def _outbound_guard(stage: str) -> str | None:
    """出站前的三道闸。返回非 None = 这次不要出站，调用方应 block_job。

    顺序有意为之：先看账号态（最便宜、最致命），再看未确认风控，最后才消耗日预算
    —— 被前两道拦下时不应该白白吃掉今天的配额。
    """
    try:
        acc = repo.get_account_state("bilibili") or {}
        state = str(acc.get("state") or "UNKNOWN")
        if state in _BLOCKING_STATES:
            return f"account_state={state}"
        if repo.has_open_risk("bilibili", _BLOCKING_RISK_KINDS):
            return "unacked_risk_event"
        bucket = "discover" if stage == "discover" else "items"
        if not repo.consume_quota("bilibili", bucket, _DAILY_LIMITS[bucket]):
            return f"daily_quota_exhausted:{bucket}"
    except Exception as e:  # 闸门本身不能把采集器打挂；查不到就放行并留痕
        log.warning("outbound guard unavailable, allowing: %s", str(e)[:200])
        return None
    return None


def _mark_ok() -> None:
    try:
        repo.set_account_state("bilibili", "OK")
    except Exception as e:
        log.debug("set_account_state(OK) failed: %s", str(e)[:120])


def _mark_auth(state: str, reason: str) -> None:
    try:
        repo.set_account_state("bilibili", state, reason_code=reason, reason_text=reason)
    except Exception as e:
        log.debug("set_account_state(%s) failed: %s", state, str(e)[:120])


def _mark_risk(kind: str, signal: str, detail: dict, *, pause_s: int = 1800) -> None:
    """落风控事件 + 把账号置 PAUSED_NEEDS_HUMAN，等人工 ack 后才恢复。"""
    try:
        repo.record_risk("bilibili", kind, "critical", signal=signal, detail=detail)
        repo.set_account_state(
            "bilibili", "PAUSED_NEEDS_HUMAN", reason_code=kind, reason_text=signal,
            pause_until=datetime.now(timezone.utc) + timedelta(seconds=pause_s),
        )
    except Exception as e:
        log.warning("record_risk failed: %s", str(e)[:200])


def handle_ingest(job: dict) -> None:
    """stage=discover -> enumerate folder; stage=collect_item -> fetch one item."""
    payload = job.get("payload") or {}
    stage = job.get("stage") or payload.get("stage") or "discover"
    stop = _outbound_guard(stage)
    if stop:
        # block_job 会把 attempt 退回（§10.1），所以这不消耗重试预算：
        # 等人工 ack 之后 resume_job 放回去，还是第一次尝试。
        log.warning("outbound blocked (%s) for job %s stage=%s", stop, job["id"], stage)
        repo.block_job(job["id"], stop, "OUTBOUND_BLOCKED")
        return
    if stage == "discover":
        _discover(job, payload)
    else:
        _collect_item(job, payload)


#: fav/resource/list `type`: 2 = video, 12 = audio (unsupported), 21 = video collection.
_UNSUPPORTED_MEDIA_TYPES = {12}
#: §7.1.7: attr 1/9 and the placeholder titles mean the resource is permanently gone.
_INVALID_ATTRS = {1, 9}
_INVALID_TITLES = {"已失效视频", "已失效音频", "已失效文章"}


def _is_permanently_invalid(m: dict) -> bool:
    if m.get("attr") in _INVALID_ATTRS:
        return True
    if m.get("type") in _UNSUPPORTED_MEDIA_TYPES:
        return True
    return str(m.get("title") or "").strip() in _INVALID_TITLES


def _local_members(collection_id: str) -> dict[str, list[str]]:
    """bvid -> [item_id] for everything currently linked into this collection.

    One bvid can own several items (one per part), so the value is always a list.
    """
    rows = fetch_all(
        """
        SELECT i.platform_item_id AS bvid, i.id AS item_id
        FROM bdf.collection_items ci
        JOIN bdf.items i ON i.id = ci.item_id
        WHERE ci.collection_id = %s
        """,
        (collection_id,),
    )
    out: dict[str, list[str]] = {}
    for r in rows:
        out.setdefault(str(r["bvid"]), []).append(str(r["item_id"]))
    return out


def _discover(job: dict, payload: dict) -> None:
    """§7.1.2 step 3: one `fav/resource/ids` call gives the full member set, diff it
    against `collection_items`, enqueue only what is new, and only ever *deactivate*
    what disappeared.

    The previous version paged `fav/resource/list` and then called
    `deactivate_missing(col_id, [])`. An empty keep-list expands to
    `item_id <> ALL(ARRAY['00000000-...'])`, which is true for every row — so every
    discover pass marked the whole folder inactive.
    """
    cookies = _cookies()
    if not cookies:
        repo.block_job(job["id"], "AUTH_MISSING", "AUTH_MISSING")
        _mark_auth("AUTH_MISSING", "AUTH_MISSING")
        return
    try:
        with BiliClient(cookies) as c:
            nav = c.nav()
            if not nav.get("is_login"):
                repo.block_job(job["id"], "AUTH_EXPIRED", "AUTH_EXPIRED")
                _mark_auth("AUTH_EXPIRED", "AUTH_EXPIRED")
                return
            _discover_folders(job, payload, c, nav)
    except BiliError as exc:
        if exc.code in (-101, -400, -403):
            _mark_auth('AUTH_EXPIRED', 'AUTH_EXPIRED')
            repo.block_job(job['id'], 'AUTH_EXPIRED', 'AUTH_EXPIRED')
        elif exc.code in (-412, -352, -509):
            _mark_risk('captcha', '需要人工确认', {'code': exc.code})
            repo.block_job(job['id'], 'RISK_VERIFY', 'RISK_VERIFY')
        else:
            repo.fail_job(job['id'], 'FOLDER_READ_FAILED', '收藏夹读取失败', retry_in_s=120)
    except Exception:
        log.exception('discover failed')
        repo.fail_job(job['id'], 'DISCOVER_FAILED', '未能完成读取', retry_in_s=120)


def _discover_folders(job, payload, c, nav):
    import time as _t

    folder_id = str(payload.get("folder_id") or "")
    mode = payload.get("mode", "incremental")
    run_id = payload.get("run_id", "")
    from ..sync_runs import register_sources
    created = 0
    folder_list = c.folders(str(nav["mid"]))
    target = [f for f in folder_list if str(f.get("id")) == folder_id] if folder_id else folder_list
    if folder_id and not target:
        repo.fail_job(job['id'], 'FOLDER_NOT_FOUND', '找不到指定收藏夹')
        return
    for f in target:
        col = repo.upsert_collection("bilibili", "favorite", str(f["id"]), f.get("title", ""),
                                     owner_platform_id=str(nav["mid"]), item_count=f.get("media_count", 0),
                                     raw=f)
        col_id = str(col["id"])

        # ---- authoritative member set in one call; failure here must never deactivate ----
        id_rows = c.folder_ids(str(f["id"]))

        local = _local_members(col_id)
        if id_rows is None:
            repo.fail_job(job['id'], 'FOLDER_READ_FAILED', '没有取得完整成员列表', retry_in_s=120)
            return
        else:
            remote_order = []
            for m in id_rows:
                bvid = m.get("bvid")
                if bvid and str(bvid) not in remote_order:
                    remote_order.append(str(bvid))
            remote = set(remote_order)
        if len(remote) == len(id_rows) and len(remote) >= int(f.get("media_count") or 0):
            keep = [iid for bvid, iids in local.items() if bvid in remote for iid in iids]
            # M2.1：缺席计数，不是「这轮没见到就失活」。
            #
            # 一次性 deactivate_missing 在列表接口返回残缺页时会把整夹标 inactive；
            # 这里连续 2 轮都没见到才真的失活，单轮抖动只累加计数。
            stats = repo.sync_collection_membership(col_id, keep)
            if stats["bumped"] or stats["deactivated"]:
                log.info("folder %s: %s absent this round, %s deactivated, %s kept",
                         f.get("id"), stats["bumped"], stats["deactivated"], len(keep))

        new_bvids = list(remote_order)
        if mode != "full":
            pending_local = register_sources(run_id, col_id, [b for b in remote_order if b in local])
            new_bvids = [b for b in remote_order if b not in local] + pending_local
        if not new_bvids:
            continue

        # ---- page resource/list only for what we actually need (§7.1.7 增量) ----
        meta_by_bvid: dict[str, dict] = {}
        pending = set(new_bvids)
        page = 1
        while pending and page <= 50:
            data = c.folder_page(str(f["id"]), page, 20)
            for m in data.get("medias") or []:
                bvid = m.get("bvid")
                if not bvid or str(bvid) not in pending:
                    continue
                meta_by_bvid[str(bvid)] = m
                pending.discard(str(bvid))
            if not data.get("has_more"):
                break
            page += 1
            _t.sleep(1.0 / max(_s.bili_rate_rps, 0.1))

        invalid = [b for b, m in meta_by_bvid.items() if _is_permanently_invalid(m)]
        for bvid in register_sources(run_id, col_id, new_bvids, refresh=mode == "full", unavailable=invalid):
            m = meta_by_bvid.get(bvid)
            if m is not None and _is_permanently_invalid(m):
                log.info("skip %s: permanently invalid (attr=%s type=%s title=%r)",
                         bvid, m.get("attr"), m.get("type"), m.get("title"))
                continue
            child = repo.create_job(
                dedupe_key=f"ingest:bili:{bvid}:{run_id}",
                type_="ingest.item", queue="collect", platform="bilibili",
                stage="collect_item",
                payload={"run_id": payload.get("run_id"), "folder_id": str(f["id"]),
                         "bvid": bvid, "item_key": bvid},
            )
            if child:
                q.enqueue_job(child)
                created += 1
    log.info("discover done: %s job(s) enqueued (mode=%s)", created, mode)
    try:
        repo.touch_cursor("bilibili", f"fav:{payload.get('folder_id') or '-'}", "discover",
                           None, False, None)
    except Exception as e:
        log.debug("touch_cursor failed: %s", str(e)[:120])
    _mark_ok()
    repo.finish_job(job["id"])


def _collect_item(job: dict, payload: dict) -> None:
    bvid = payload.get("bvid") or payload.get("item_key")
    if not bvid:
        repo.fail_job(job["id"], "BAD_PAYLOAD", "missing bvid")
        return
    cookies = _cookies()
    if not cookies:
        repo.block_job(job["id"], "AUTH_MISSING", "AUTH_MISSING")
        return
    try:
        with BiliClient(cookies) as c:
            _ingest_view(job, payload, c, bvid)
    except BiliError as e:
        if e.code in (-101, -400, -403):
            repo.block_job(job["id"], "AUTH_EXPIRED", "AUTH_EXPIRED")
        elif e.code == -412:
            repo.block_job(job["id"], "RISK_VERIFY", "RISK_VERIFY")
            _mark_risk("captcha", f"bili code {e.code}", {"code": e.code, "msg": e.message})
        elif e.code in (62002, 62004, 62012):
            repo.fail_job(job["id"], "UNAVAILABLE", str(e))
        else:
            repo.fail_job(job["id"], "BILI_ERROR", str(e), retry_in_s=60)
    except Exception as e:
        log.exception("collect_item failed")
        repo.fail_job(job["id"], "COLLECT_FAILED", str(e)[:500], retry_in_s=300)


def _ingest_view(job, payload, c, bvid):
    view = c.view(bvid)
    pages = view.get("pages") or c.pagelist(bvid) or [{"cid": view.get("cid"), "page": 1, "part": view.get("title")}]
    items = []
    for idx, p in enumerate(pages):
        cid = p.get("cid")
        if not cid:
            continue
        part_id = str(cid)
        ni = NormalizedItem(
            platform="bilibili",
            platform_item_id=bvid,
            part_id=part_id,
            part_index=idx,
            content_type="video",
            url=f"https://www.bilibili.com/video/{bvid}" + (f"?p={p.get('page')}" if len(pages) > 1 else ""),
            canonical_url=f"https://www.bilibili.com/video/{bvid}",
            title=(p.get("part") or view.get("title") or "")[:300],
            author_name=(view.get("owner") or {}).get("name"),
            author_id=str((view.get("owner") or {}).get("mid") or ""),
            published_at=_ts(view.get("pubdate")),
            duration_ms=(p.get("duration") or view.get("duration") or 0) * 1000,
            description=view.get("desc") or "",
            stats=view.get("stat") or {},
            extra={"aid": view.get("aid"), "cid": cid, "pages": len(pages)},
        )
        row = repo.upsert_item(ni)
        repo.ensure_stage_state(str(row["id"]), "bilibili")
        items.append((row, ni, cid))
    if not items:
        repo.fail_job(job['id'], 'UNAVAILABLE', '视频没有可用分集')
        return
    # write collection link
    folder_id = payload.get("folder_id")
    if folder_id:
        col = fetch_one("SELECT id FROM bdf.collections WHERE platform='bilibili' AND platform_collection_id=%s",
                        (str(folder_id),))
        if col:
            for row, _, _ in items:
                repo.link_item(str(col["id"]), str(row["id"]))
    # raw + media per part (best effort; failures do not block understanding)
    for row, ni, cid in items:
        _fetch_assets(row, ni, cid, c, view)
        media_job = repo.create_job(
            dedupe_key=f"understand:{row['id']}:{row['published_revision'] + 1}",
            type_="understand.item", queue="media", platform="bilibili",
            item_id=str(row["id"]), stage="media",
            payload={"item_id": str(row["id"]), "run_id": payload.get("run_id")},
        )
        from ..sync_runs import attach_job
        attach_job(payload.get("run_id"), str(row["id"]), "media", media_job,
                   f"understand:{row['id']}:{row['published_revision'] + 1}")
        if media_job:
            q.enqueue_job(media_job)
    _mark_ok()
    repo.finish_job(job["id"])


def _ts(epoch: int | None):
    if not epoch:
        return None
    return datetime.fromtimestamp(int(epoch), tz=timezone.utc)


def _keep_video() -> bool:
    """Mirror of pipeline.understand._keep_video (same env names, same default)."""
    for name in ("KEEP_VIDEO", "BILI_KEEP_VIDEO"):
        if os.environ.get(name, "0").strip().lower() in {"1", "true", "yes", "on"}:
            return True
    return False


def _video_profile() -> str:
    return (os.environ.get("BILI_VIDEO_PROFILE") or "480p").strip().lower()


def _max_video_bytes() -> int:
    """Per-item video ceiling. 480p runs ~10 MB/min, so 512 MB covers a 50 min part."""
    try:
        mb = int(os.environ.get("BILI_MAX_VIDEO_MB", "512"))
    except (TypeError, ValueError):
        mb = 512
    return max(16, mb) * 1024 * 1024


def _free_gb(path: Path) -> float:
    try:
        return shutil.disk_usage(path).free / (1024 ** 3)
    except OSError:
        return float("inf")


def _fetch_assets(row: dict, ni: NormalizedItem, cid: int, c: BiliClient, view: dict | None = None) -> None:
    """Subtitles + DASH **video and audio** + cover, each registered in `bdf.assets`.

    The video stream is what makes `probe.has_video` true downstream: without it the
    frame / OCR / vision stages in app/pipeline/understand.py can never run. It is
    downloaded at `BILI_VIDEO_PROFILE` (480p by default), remuxed with `-c copy` and
    deleted again by the understand worker unless KEEP_VIDEO/BILI_KEEP_VIDEO is set.
    """
    s = _s
    item_id = str(row["id"])
    revision = int(row.get("published_revision") or 0) + 1
    storage = ni.item_uid.replace(":", "_")
    raw_dir = s.data_dir / "raw" / "bilibili" / storage
    media_dir = s.data_dir / "media" / "bilibili" / storage
    raw_dir.mkdir(parents=True, exist_ok=True)
    media_dir.mkdir(parents=True, exist_ok=True)
    try:
        (raw_dir / "view.json").write_text(json.dumps(row.get("extra") or {}, ensure_ascii=False), encoding="utf-8")

        # ---- subtitles (§7.1.5: download immediately, auth_key expires) ----
        sub = c.player_v2(ni.platform_item_id, cid)
        (raw_dir / "player.json").write_text(json.dumps(sub, ensure_ascii=False), encoding="utf-8")
        subs = (sub.get("subtitle") or {}).get("subtitles") or []
        for i, st in enumerate(subs[:3]):
            url = st.get("subtitle_url")
            if not url:
                continue
            if url.startswith("//"):
                url = "https:" + url
            lan = st.get("lan") or str(i)
            dest = raw_dir / f"subtitle.{lan}.json"
            if c.download(url, dest, max_bytes=8 * 1024 * 1024, keep_partial=False):
                _write_subtitle_blocks(item_id, revision, dest, lan if lan else "zh")
                assets.register_asset(item_id, "subtitle", dest, revision=revision,
                                      meta={"lan": lan, "ai_type": st.get("ai_type"),
                                            "ai_status": st.get("ai_status")})

        # ---- DASH streams ----
        profile = _video_profile()
        play = c.playurl(ni.platform_item_id, cid, profile=profile)
        dash = play.get("dash") or {}
        # URLs carry auth_key and must not be persisted; ids/codecs are enough to debug.
        (raw_dir / "playurl.json").write_text(json.dumps({
            "dash": bool(dash),
            "profile": profile,
            "timelength": play.get("timelength"),
            "video": [{k: v.get(k) for k in ("id", "codecs", "width", "height", "bandwidth", "frameRate")}
                      for v in (dash.get("video") or [])],
            "audio": [{k: v.get(k) for k in ("id", "codecs", "bandwidth")}
                      for v in (dash.get("audio") or [])],
        }, ensure_ascii=False), encoding="utf-8")

        if not dash:
            log.info("no DASH for %s (cid=%s); skipping media download", ni.item_uid, cid)
        else:
            # ---- video ----
            existing = media_dir / "video.mp4"
            if existing.exists() and existing.stat().st_size > 0:
                video_path, vstream = existing, None
                log.info("video already present for %s, skipping download", ni.item_uid)
            elif _free_gb(media_dir) < s.min_free_gb:
                log.warning("skip video for %s: free space below MIN_FREE_GB=%s", ni.item_uid, s.min_free_gb)
                video_path, vstream = None, None
            else:
                video_path, vstream = c.fetch_video(dash, media_dir, profile=profile,
                                                    max_bytes=_max_video_bytes())
            if video_path:
                # BILI_KEEP_VIDEO=0 时 understand 签收后会删掉这个文件。登记成
                # ephemeral，verify_assets() 才不会把「按策略删过」报成「恢复不完整」。
                assets.register_asset(item_id, "video", video_path, revision=revision,
                                      width=(vstream or {}).get("width"), height=(vstream or {}).get("height"),
                                      duration_ms=ni.duration_ms,
                                      ephemeral=not _keep_video(),
                                      meta={"profile": profile, "container": video_path.suffix.lstrip("."),
                                            "stream_id": (vstream or {}).get("id"),
                                            "codecs": (vstream or {}).get("codecs")})

            # ---- audio (real .m4a via -c copy; never a mislabelled .mp3) ----
            existing_audio = media_dir / "audio.m4a"
            if existing_audio.exists() and existing_audio.stat().st_size > 0:
                audio_path, astream = existing_audio, None
            else:
                audio_path, astream = c.fetch_audio(dash, media_dir, max_bytes=300 * 1024 * 1024)
            if audio_path:
                assets.register_asset(item_id, "audio", audio_path, revision=revision,
                                      duration_ms=ni.duration_ms,
                                      meta={"container": audio_path.suffix.lstrip("."),
                                            "stream_id": (astream or {}).get("id"),
                                            "bandwidth": (astream or {}).get("bandwidth")})

        # ---- cover (§7.1.6: download locally, record sha256) ----
        pic = (view or {}).get("pic")
        if pic:
            if pic.startswith("//"):
                pic = "https:" + pic
            cover = raw_dir / "cover.jpg"
            if c.download(pic, cover, max_bytes=8 * 1024 * 1024, keep_partial=False):
                assets.register_asset(item_id, "cover", cover, revision=revision,
                                      meta={"source_url_host": pic.split("/")[2] if "//" in pic else None})
    except Exception as e:
        log.info("assets best-effort failed %s: %s", ni.item_uid, e)


def _write_subtitle_blocks(item_id: str, revision: int, path: Path, lang: str) -> None:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return
    body = data.get("body") or []
    if not isinstance(body, list):
        return
    for i, seg in enumerate(body):
        try:
            start = int(float(seg.get("from", 0)) * 1000)
            end = int(float(seg.get("to", 0)) * 1000)
            text = str(seg.get("content", "")).strip()
            if text:
                repo.insert_block(item_id, revision, "cc", i, text, start_ms=start, end_ms=end,
                                  producer="platform", lang=lang)
        except Exception:
            continue


def worker_loop(poll_seconds: float = 2.0) -> None:
    """Simple PG-driven loop. Uses claim_jobs with platform filter; Redis wake is advisory."""
    log.info("collector-bili worker starting")
    while True:
        try:
            jobs = repo.claim_jobs("collect", limit=1, platform="bilibili")
            if not jobs:
                time.sleep(poll_seconds)
                continue
            job = jobs[0]
            log.info("claimed job %s stage=%s", job["id"], job.get("stage"))
            handle_ingest(job)
        except KeyboardInterrupt:
            break
        except Exception:
            log.exception("worker loop error")
            time.sleep(5)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--serve", action="store_true")
    ap.add_argument("--port", type=int, default=8011)
    ap.add_argument("--worker", action="store_true")
    ap.add_argument("--host", default="0.0.0.0")
    args = ap.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
    if args.serve and args.worker:
        import threading
        import uvicorn

        threading.Thread(target=worker_loop, daemon=True).start()
        uvicorn.run(app, host=args.host, port=args.port)
    elif args.worker:
        worker_loop()
    else:
        import uvicorn

        uvicorn.run(app, host=args.host, port=args.port)


if __name__ == "__main__":
    main()
