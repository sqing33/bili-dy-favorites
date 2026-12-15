"""MCP server: five tools over the api HTTP surface (plan §9.5).

The tools are a **thin HTTP wrapper** around `/api/v1/*`.  This process never opens a
Postgres or Redis connection: the mcp container only mounts `secrets/internal`, so it
could not authenticate to PG even if it wanted to (§5.4).

Contract (verbatim from §9.5):

| tool   | input                                                                                   | output                                                                                                   | cap        |
|--------|-----------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------|------------|
| search | query, platforms?, folder_ids?, tags?, date_from?, date_to?, mode, limit 1..50=10, offset?| results[item_id,title,platform,url,published_at,tags,score,snippet,citation], count, has_more, took_ms, mode_used | 50   |
| get    | item_id, include[card|transcript|comments|ocr|images|links]=[card], max_chars=12000       | item, card{ten fields}, transcript?, comments?, ocr?, images?, links?                                        | 12000 chars |
| list   | platforms?, folder_ids?, tags?, status?, date_from?, date_to?, sort, limit 1..100=20, cursor? | items[item_id,title,platform,folder,published_at,duration_sec,tags,url,citation], count, next_cursor    | 100        |
| tags   | action list|rename|merge, prefix?, limit 1..500=100, source?, target?, sources?                       | list -> {tags:[{tag,count}]}; write -> {ok,affected,target} (refused when MCP_ALLOW_WRITE=0)                 | 500        |
| ask    | question, scope?, top_k 1..20=8, conversation_id?                                        | answer_md, citations, confidence, grounded, degraded, conversation_id, message_id, model, retrieval{mode,hits,took_ms} | 20 / 130 s |

Two transports:

* `python -m app.mcp_server --http --port 8089` — MCP Streamable HTTP on /mcp with
  `stateless_http=True`, Bearer internal_token, plus an unauthenticated /healthz that
  stays 200 while the api is down (§4.7);
* `python -m app.mcp_server --stdio` — for Claude Desktop / MCP Inspector.

Environment: API_BASE_URL, MCP_ALLOW_WRITE (default 0), MCP_GET_MAX_CHARS (default 12000),
MCP_INTERNAL_TOKEN / INTERNAL_TOKEN_FILE, MCP_BIND.
"""
from __future__ import annotations

import argparse
import base64
import functools
import hmac
import json
import logging
import os
import sys
import time
import uuid
from pathlib import Path
from typing import Annotated, Any, Iterable, Sequence
from urllib.parse import quote

import httpx
from pydantic import Field

log = logging.getLogger("bdf.mcp")

# ------------------------------------------------------------------ constants
SEARCH_LIMIT_MAX = 50
SEARCH_LIMIT_DEFAULT = 10
LIST_LIMIT_MAX = 100
LIST_LIMIT_DEFAULT = 20
TAGS_LIMIT_MAX = 500
TAGS_LIMIT_DEFAULT = 100
GET_MAX_CHARS_DEFAULT = 12000
ASK_TOP_K_MAX = 20
ASK_TOP_K_DEFAULT = 8
ASK_TIMEOUT_S = 130.0
DEFAULT_TIMEOUT_S = 30.0
LIST_WINDOW_MAX = 200          # /api/v1/items caps limit at 200
MAX_FILTER_CALLS = 8          # platforms x folder_ids x tags fan-out guard
ALLOWED_MODES = ("auto", "lexical", "vector", "hybrid")
ALLOWED_INCLUDES = ("card", "transcript", "comments", "ocr", "images", "links")
ALLOWED_TAG_ACTIONS = ("list", "rename", "merge")
ALLOWED_SORTS = ("recent", "collected", "duration", "title")
CARD_FIELDS = ("title", "summary", "points", "scenarios", "steps", "pitfalls",
               "extensions", "quotes", "links", "tags")
PLAT_LABEL = {"bilibili": "B站", "douyin": "抖音"}


class ApiError(RuntimeError):
    def __init__(self, message: str, *, status: int | None = None, code: str = "api_error",
                 detail: Any = None):
        super().__init__(message)
        self.status = status
        self.code = code
        self.detail = detail


class ApiTimeout(ApiError):
    def __init__(self, message: str):
        super().__init__(message, code="api_timeout")


class WriteDisabled(RuntimeError):
    pass


# --------------------------------------------------------------------- config
def _env_bool(name: str, default: bool = False) -> bool:
    v = os.environ.get(name)
    if v is None:
        return default
    return v.strip().lower() in {"1", "true", "yes", "on"}


def _env_int(name: str, default: int, lo: int = 1, hi: int = 10_000_000) -> int:
    try:
        v = int(str(os.environ.get(name, default)).strip())
    except (TypeError, ValueError):
        return default
    return max(lo, min(hi, v))


def api_base_url() -> str:
    return (os.environ.get("MCP_API_BASE_URL") or os.environ.get("API_BASE_URL")
            or "http://api:8088").rstrip("/")


def allow_write() -> bool:
    """MCP_ALLOW_WRITE=0 (the compose default) refuses every tag write."""
    return _env_bool("MCP_ALLOW_WRITE", False)


def get_max_chars() -> int:
    return _env_int("MCP_GET_MAX_CHARS", GET_MAX_CHARS_DEFAULT, lo=200, hi=1_000_000)


def internal_token() -> str:
    """Resolve the bearer token without touching app.config's secret layout guesswork.

    Order: explicit env -> INTERNAL_TOKEN_FILE (what compose sets) -> the mounted
    /secrets path -> SECRETS_DIR -> the Settings fallback.
    """
    tok = (os.environ.get("MCP_INTERNAL_TOKEN") or "").strip()
    if tok:
        return tok
    candidates: list[Path] = []
    f = (os.environ.get("INTERNAL_TOKEN_FILE") or "").strip()
    if f:
        candidates.append(Path(f))
    candidates.append(Path("/secrets/internal/internal_token"))
    sec = (os.environ.get("SECRETS_DIR") or "").strip()
    if sec:
        candidates.append(Path(sec) / "internal" / "internal_token")
    for p in candidates:
        try:
            v = p.read_text(encoding="utf-8").strip()
        except OSError:
            continue
        if v:
            return v
    try:
        from .config import get_settings

        return get_settings().internal_token
    except Exception:  # pragma: no cover - config import should not fail
        return ""


# ----------------------------------------------------------------- api client
class ApiClient:
    """Minimal JSON client for the api.  Injectable for tests (pass an httpx.Client)."""

    def __init__(self, base_url: str | None = None, token: str | None = None,
                 timeout: float = DEFAULT_TIMEOUT_S, client: httpx.Client | None = None):
        self.base_url = (base_url or api_base_url()).rstrip("/")
        self.token = internal_token() if token is None else token
        self.timeout = timeout
        self._owns = client is None
        self._client = client or httpx.Client(
            timeout=httpx.Timeout(connect=5.0, read=timeout, write=30.0, pool=5.0),
            follow_redirects=False,
            trust_env=False,  # never route internal calls through the host proxy
        )

    def close(self) -> None:
        if self._owns:
            self._client.close()

    def __enter__(self) -> "ApiClient":
        return self

    def __exit__(self, *exc) -> None:
        self.close()

    def request(self, method: str, path: str, *, params: dict | None = None,
                json_body: Any = None, timeout: float | None = None) -> Any:
        url = path if path.startswith("http") else f"{self.base_url}{path}"
        headers = {"Accept": "application/json"}
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        try:
            r = self._client.request(method, url, params=params, json=json_body,
                                     headers=headers, timeout=timeout or self.timeout)
        except httpx.TimeoutException as e:
            raise ApiTimeout(f"api 超时：{method} {path}（{timeout or self.timeout}s）") from e
        except httpx.HTTPError as e:
            raise ApiError(f"api 不可达：{method} {path}：{e}", code="api_unreachable") from e
        if r.status_code >= 400:
            detail: Any
            try:
                body = r.json()
                detail = body.get("detail", body) if isinstance(body, dict) else body
            except ValueError:
                detail = r.text[:300]
            raise ApiError(f"api {r.status_code}：{method} {path}", status=r.status_code,
                           code=f"http_{r.status_code}", detail=detail)
        if not r.content:
            return {}
        try:
            return r.json()
        except ValueError as e:
            raise ApiError(f"api 返回的不是 JSON：{r.text[:200]}", code="bad_json") from e

    def get(self, path: str, **kw) -> Any:
        return self.request("GET", path, **kw)

    def post(self, path: str, **kw) -> Any:
        return self.request("POST", path, **kw)

    def patch(self, path: str, **kw) -> Any:
        return self.request("PATCH", path, **kw)


# ---------------------------------------------------------------- validation
def _check_limit(value: Any, lo: int, hi: int, default: int, name: str) -> int:
    if value is None:
        return default
    try:
        n = int(value)
    except (TypeError, ValueError):
        raise ValueError(f"{name} 必须是整数（{lo}..{hi}），收到 {value!r}") from None
    if n < lo or n > hi:
        raise ValueError(f"{name} 必须在 {lo}..{hi} 之间，收到 {n}")
    return n


def _check_choice(value: Any, allowed: Sequence[str], name: str, default: str | None = None) -> str:
    if value is None and default is not None:
        return default
    v = str(value).strip()
    if v not in allowed:
        raise ValueError(f"{name} 只能是 {'/'.join(allowed)}，收到 {value!r}")
    return v


def _norm_list(value: Any, name: str) -> list[str]:
    if value is None:
        return []
    if isinstance(value, str):
        value = [value]
    if not isinstance(value, (list, tuple)):
        raise ValueError(f"{name} 必须是字符串数组")
    out = [str(v).strip() for v in value if str(v).strip()]
    return out


def _time_label(ms: int | None) -> str:
    if ms is None:
        return ""
    total = max(0, int(ms) // 1000)
    h, rem = divmod(total, 3600)
    m, s = divmod(rem, 60)
    return f"{h:02d}:{m:02d}:{s:02d}"


def _timestamp_url(platform: str | None, url: str | None, start_ms: int | None) -> str | None:
    if not url or start_ms is None or platform != "bilibili":
        return None
    sep = "&" if "?" in url else "?"
    return f"{url}{sep}t={max(0, int(start_ms) // 1000)}"


def citation(n: int, *, item_id: str, title: str, platform: str | None, url: str | None,
             chunk_id: Any = None, start_ms: int | None = None, end_ms: int | None = None,
             doc_type: str | None = None, quote: str | None = None, score: float | None = None,
             quote_verified: bool = False) -> dict:
    """The shared citation object from §9.5."""
    return {
        "n": n,
        "chunk_id": chunk_id,
        "item_id": item_id,
        "title": title,
        "platform": platform,
        "url": url,
        "start_ms": start_ms,
        "end_ms": end_ms,
        "time_label": _time_label(start_ms),
        "timestamp_url": _timestamp_url(platform, url, start_ms),
        "quote": quote,
        "doc_type": doc_type,
        "score": score,
        "quote_verified": quote_verified,
        "external_timestamp_supported": platform == "bilibili",
    }


# ------------------------------------------------------------- item metadata
class _ItemMeta:
    """Per-call cache for /items/{id}; search results need tags + published_at."""

    def __init__(self, client: ApiClient):
        self.client = client
        self._cache: dict[str, dict] = {}

    def get(self, item_id: str) -> dict:
        if item_id not in self._cache:
            try:
                data = self.client.get(f"/api/v1/items/{item_id}", params={"include": "metadata"})
                self._cache[item_id] = data.get("item") or {}
            except ApiError as e:
                log.info("item meta unavailable for %s: %s", item_id, e)
                self._cache[item_id] = {}
        return self._cache[item_id]


def _card_ten(row: Any) -> dict | None:
    """The ten card fields of 附录 B, taken from cards.card when present."""
    if not isinstance(row, dict):
        return None
    data = row.get("card")
    if isinstance(data, str):
        try:
            data = json.loads(data)
        except ValueError:
            data = None
    src = data if isinstance(data, dict) else row
    out: dict[str, Any] = {}
    for key in CARD_FIELDS:
        value = src.get(key, row.get(key))
        if value is None:
            value = [] if key not in ("title", "summary") else ""
        out[key] = value
    return out


def _clip(value: Any, factor: float) -> Any:
    if isinstance(value, str):
        return value[: max(0, int(len(value) * factor))]
    if isinstance(value, list):
        return [_clip(v, factor) for v in value]
    if isinstance(value, dict):
        return {k: _clip(v, factor) for k, v in value.items()}
    return value


ITEM_KEEP = ("item_id", "item_uid", "platform", "platform_item_id", "title",
              "author_name", "url", "published_at", "duration_ms", "state", "tags")
CARD_KEEP = ("title", "summary", "points", "tags")
DROP_ORDER = ("transcript", "ocr", "comments", "images", "links", "card")


def _compact(payload: dict) -> dict:
    item = payload.get("item")
    if isinstance(item, dict):
        payload["item"] = {k: item[k] for k in ITEM_KEEP if k in item}
    card = payload.get("card")
    if isinstance(card, dict):
        payload["card"] = {k: card[k] for k in CARD_KEEP if k in card}
    return payload


def _prune_empty(value: Any) -> Any:
    if isinstance(value, dict):
        return {k: _prune_empty(v) for k, v in value.items() if v not in (None, "", [], {})}
    if isinstance(value, list):
        return [_prune_empty(v) for v in value if v not in (None, "", [], {})]
    return value


def enforce_max_chars(payload: dict, max_chars: int) -> dict:
    """Keep the serialized answer under max_chars; never raise, always flag truncation.

    Order matters: drop whole rows first (a truncated transcript is useless), then
    shrink the envelope, then clip strings, and only as a last resort drop sections.
    """
    def size() -> int:
        return len(json.dumps(payload, ensure_ascii=False, default=str))

    if size() <= max_chars:
        return payload
    payload["truncated"] = True

    for key in ("transcript", "ocr", "comments", "images"):
        seq = payload.get(key)
        while isinstance(seq, list) and seq and size() > max_chars:
            seq.pop()
        if size() <= max_chars:
            return payload

    payload = _compact(payload)
    payload["truncated"] = True
    if size() <= max_chars:
        return payload

    payload = _prune_empty(payload)
    payload["truncated"] = True
    if size() <= max_chars:
        return payload

    factor = 0.5
    while factor > 0.01 and size() > max_chars:
        payload = _clip(payload, factor)
        payload["truncated"] = True
        factor /= 2
    if size() <= max_chars:
        return payload

    for key in DROP_ORDER:
        payload.pop(key, None)
        payload["truncated"] = True
        if size() <= max_chars:
            break
    return payload


# --------------------------------------------------------------------- tools
def tool_search(client: ApiClient, query: str, platforms: Any = None, folder_ids: Any = None,
                tags: Any = None, date_from: str | None = None, date_to: str | None = None,
                mode: str = "auto", limit: Any = None, offset: Any = 0) -> dict:
    """search — lexical, offline vector or hybrid retrieval over the knowledge base (§9.5)."""
    q = str(query or "").strip()
    if not q:
        raise ValueError("query 不能为空")
    limit = _check_limit(limit, 1, SEARCH_LIMIT_MAX, SEARCH_LIMIT_DEFAULT, "limit")
    mode = _check_choice(mode, ALLOWED_MODES, "mode", default="auto")
    try:
        off = int(offset or 0)
    except (TypeError, ValueError):
        raise ValueError(f"offset 必须是整数，收到 {offset!r}") from None
    if off < 0:
        raise ValueError("offset 不能为负数")

    plats = _norm_list(platforms, "platforms")
    folders = _norm_list(folder_ids, "folder_ids")
    tag_list = _norm_list(tags, "tags")
    combos = [(p, f, t) for p in (plats or [None]) for f in (folders or [None]) for t in (tag_list or [None])]
    if len(combos) > MAX_FILTER_CALLS:
        raise ValueError(
            f"platforms×folder_ids×tags 组合数 {len(combos)} 超过上限 {MAX_FILTER_CALLS}，请收窄过滤条件")

    k = min(SEARCH_LIMIT_MAX, off + limit)
    started = time.monotonic()
    merged: dict[Any, dict] = {}
    used = "lexical_only" if mode in ("auto", "lexical") else mode
    for plat, folder, tag in combos:
        params: dict[str, Any] = {"q": q, "mode": mode, "k": k}
        if plat:
            params["platform"] = plat
        if folder:
            params["collection_id"] = folder
        if tag:
            params["tag"] = tag
        if date_from:
            params["date_from"] = date_from
        if date_to:
            params["date_to"] = date_to
        data = client.get("/api/v1/search", params=params)
        used = (data or {}).get("mode_used") or used
        for hit in (data or {}).get("hits") or []:
            key = hit.get("chunk_id") or (hit.get("item_id"), hit.get("start_ms"))
            prev = merged.get(key)
            if prev is None or float(hit.get("score") or 0) > float(prev.get("score") or 0):
                merged[key] = hit

    hits = sorted(merged.values(),
                  key=lambda h: (-float(h.get("score") or 0), str(h.get("chunk_id") or "")))
    page = hits[off : off + limit]
    meta = _ItemMeta(client)
    results = []
    for n, hit in enumerate(page, 1):
        item_id = str(hit.get("item_id") or "")
        info = meta.get(item_id) if item_id else {}
        platform = hit.get("platform") or info.get("platform")
        url = hit.get("url") or info.get("url")
        title = hit.get("title") or info.get("title") or ""
        results.append({
            "item_id": item_id,
            "title": title,
            "platform": platform,
            "url": url,
            "published_at": _iso_or_none(info.get("published_at")),
            "tags": list(info.get("tags") or []),
            "score": float(hit.get("score") or 0),
            "snippet": hit.get("snippet") or "",
            "citation": citation(
                n, item_id=item_id, title=title, platform=platform, url=url,
                chunk_id=hit.get("chunk_id"), start_ms=hit.get("start_ms"),
                end_ms=hit.get("end_ms"), doc_type=hit.get("doc_type"),
                quote=(hit.get("snippet") or "")[:300], score=float(hit.get("score") or 0),
                quote_verified=True,
            ),
        })
    return {
        "results": results,
        "count": len(results),
        "has_more": len(hits) > off + limit,
        "took_ms": int((time.monotonic() - started) * 1000),
        "mode_used": used,
    }


def _iso_or_none(value: Any) -> str | None:
    if value is None:
        return None
    if isinstance(value, str):
        return value
    iso = getattr(value, "isoformat", None)
    return iso() if callable(iso) else str(value)


def tool_get(client: ApiClient, item_id: str, include: Any = None,
             max_chars: Any = None) -> dict:
    """get — one item with the requested sections (§9.5)."""
    iid = str(item_id or "").strip()
    if not iid:
        raise ValueError("item_id 不能为空")
    wanted = _norm_list(include, "include") or ["card"]
    unknown = [x for x in wanted if x not in ALLOWED_INCLUDES]
    if unknown:
        raise ValueError(f"include 只能取 {'/'.join(ALLOWED_INCLUDES)}，收到 {unknown}")

    cap = get_max_chars()
    if max_chars is None:
        budget = cap
    else:
        try:
            budget = int(max_chars)
        except (TypeError, ValueError):
            raise ValueError(f"max_chars 必须是整数，收到 {max_chars!r}") from None
        if budget < 1:
            raise ValueError("max_chars 必须为正数")
        budget = min(budget, cap)  # MCP_GET_MAX_CHARS is the hard ceiling

    api_include = ["metadata"]
    for key, api_key in (("card", "card"), ("transcript", "transcript"), ("ocr", "ocr")):
        if key in wanted:
            api_include.append(api_key)
    data = client.get(f"/api/v1/items/{iid}",
                      params={"include": ",".join(api_include), "max_chars": budget})
    item = (data or {}).get("item") or {}
    card_row = (data or {}).get("card")
    card = _card_ten(card_row)

    out: dict[str, Any] = {"item": item}
    if "card" in wanted:
        out["card"] = card
    if "transcript" in wanted:
        out["transcript"] = (data or {}).get("transcript") or []
    if "ocr" in wanted:
        out["ocr"] = (data or {}).get("ocr") or []
    if "comments" in wanted:
        # The api does not expose comment blocks (/items/{id} has no comments section),
        # so this is an honest empty list rather than a fabricated one.
        out["comments"] = []
    if "images" in wanted:
        out["images"] = []
    if "links" in wanted:
        out["links"] = list((card or {}).get("links") or [])
    return enforce_max_chars(out, budget)


def _encode_cursor(offset: int) -> str:
    return base64.urlsafe_b64encode(f"o:{offset}".encode()).decode().rstrip("=")


def _decode_cursor(cursor: Any) -> int:
    if cursor in (None, ""):
        return 0
    raw = str(cursor)
    pad = "=" * (-len(raw) % 4)
    try:
        decoded = base64.urlsafe_b64decode(raw + pad).decode()
    except Exception:
        raise ValueError(f"cursor 无法解析：{cursor!r}") from None
    if not decoded.startswith("o:"):
        raise ValueError(f"cursor 无法解析：{cursor!r}")
    try:
        off = int(decoded[2:])
    except ValueError:
        raise ValueError(f"cursor 无法解析：{cursor!r}") from None
    if off < 0:
        raise ValueError("cursor 非法")
    return off


def _published_key(row: dict) -> str:
    return _iso_or_none(row.get("published_at")) or ""


def tool_list(client: ApiClient, platforms: Any = None, folder_ids: Any = None, tags: Any = None,
              status: str | None = None, date_from: str | None = None, date_to: str | None = None,
              sort: str = "recent", limit: Any = None, cursor: Any = None) -> dict:
    """list — browse items with filters and an opaque cursor (§9.5).

    Cursor paging is stable inside the window the api exposes (200 rows per platform);
    deeper paging should narrow the query with platforms/tags/status instead.
    """
    limit = _check_limit(limit, 1, LIST_LIMIT_MAX, LIST_LIMIT_DEFAULT, "limit")
    sort = _check_choice(sort, ALLOWED_SORTS, "sort", default="recent")
    offset = _decode_cursor(cursor)
    plats = _norm_list(platforms, "platforms")
    tag_list = _norm_list(tags, "tags")
    folders = _norm_list(folder_ids, "folder_ids")

    combos = max(1, len(plats)) * max(1, len(folders))
    if combos > MAX_FILTER_CALLS:
        raise ValueError(
            f"platforms×folder_ids 组合数 {combos} 超过上限 {MAX_FILTER_CALLS}，请收窄过滤条件")

    # Always read the same window and paginate client-side: /api/v1/items orders by
    # collected_at, which ties for items collected in one batch, and an unstable server
    # order would make cursor pages overlap.  LIST_WINDOW_MAX is the api's own cap.
    window = LIST_WINDOW_MAX
    rows: dict[str, dict] = {}
    for plat in (plats or [None]):
        for folder in (folders or [None]):
            params: dict[str, Any] = {"limit": window, "offset": 0}
            if plat:
                params["platform"] = plat
            if folder:
                params["collection_id"] = folder
            if status:
                params["state"] = status
            # tags / dates must be filtered **server-side**. Filtering one page here used
            # to be silently wrong as soon as the corpus outgrew the page: a 40k perf
            # fixture pushed every tagged item off page 1 and the filter returned [].
            if tag_list:
                params["tags"] = tag_list
            if date_from:
                params["date_from"] = str(date_from)
            if date_to:
                params["date_to"] = str(date_to)
            data = client.get("/api/v1/items", params=params)
            for row in (data or {}).get("items") or []:
                rows[str(row.get("item_id"))] = row

    items = list(rows.values())

    if sort == "recent":
        items.sort(key=lambda r: (_published_key(r), str(r.get("item_id"))), reverse=True)
    elif sort == "collected":
        items.sort(key=lambda r: (str(_iso_or_none(r.get("collected_at")) or ""),
                                  str(r.get("item_id"))), reverse=True)
    elif sort == "duration":
        items.sort(key=lambda r: int(r.get("duration_ms") or 0), reverse=True)
    else:  # title
        items.sort(key=lambda r: str(r.get("title") or ""))

    page = items[offset : offset + limit]
    has_more = len(items) > offset + limit
    out_items = []
    for n, row in enumerate(page, 1):
        item_id = str(row.get("item_id"))
        platform = row.get("platform")
        url = row.get("url")
        title = row.get("title") or row.get("card_title") or ""
        out_items.append({
            "item_id": item_id,
            "title": title,
            "platform": platform,
            # v_api_items carries no folder; the api does not expose it for /items.
            "folder": row.get("folder"),
            "published_at": _iso_or_none(row.get("published_at")),
            "duration_sec": int((row.get("duration_ms") or 0) // 1000),
            "tags": list(row.get("tags") or []),
            "url": url,
            "citation": citation(n, item_id=item_id, title=title, platform=platform, url=url),
        })
    return {
        "items": out_items,
        "count": len(out_items),
        "next_cursor": _encode_cursor(offset + limit) if has_more else None,
    }


def tool_tags(client: ApiClient, action: str = "list", prefix: str | None = None,
              limit: Any = None, source: str | None = None, target: str | None = None,
              sources: Any = None) -> dict:
    """tags — list always; rename/merge only when MCP_ALLOW_WRITE=1 (§9.5)."""
    action = _check_choice(action, ALLOWED_TAG_ACTIONS, "action", default="list")
    limit = _check_limit(limit, 1, TAGS_LIMIT_MAX, TAGS_LIMIT_DEFAULT, "limit")

    if action == "list":
        data = client.get("/api/v1/tags", params={"prefix": prefix or "", "limit": limit})
        return {"tags": [{"tag": t.get("name"), "count": int(t.get("count") or 0)}
                         for t in (data or {}).get("tags") or []]}

    if not allow_write():
        raise WriteDisabled(
            f"写操作被拒绝：MCP_ALLOW_WRITE=0（action={action}）。"
            "只读部署下 rename/merge 不可用；需要时请在 api 侧开启 MCP_ALLOW_WRITE=1。")

    if action == "rename":
        src = str(source or "").strip()
        dst = str(target or "").strip()
        if not src or not dst:
            raise ValueError("rename 需要 source 与 target")
        data = client.patch(f"/api/v1/tags/{quote(src, safe='')}", json_body={"name": dst})
    else:  # merge
        srcs = _norm_list(sources, "sources") or ([str(source).strip()] if source else [])
        dst = str(target or "").strip()
        if not srcs or not dst:
            raise ValueError("merge 需要 sources（或 source）与 target")
        data = client.post("/api/v1/tags/merge", json_body={"target": dst, "sources": srcs})

    data = data if isinstance(data, dict) else {}
    return {
        "ok": bool(data.get("ok", True)),
        "affected": int(data.get("affected") or 0),
        "target": data.get("target") or target,
    }


def tool_ask(client: ApiClient, question: str, scope: dict | None = None, top_k: Any = None,
             conversation_id: str | None = None) -> dict:
    """ask — RAG answer with citations; 130 s ceiling, degrades instead of hanging (§9.5)."""
    q = str(question or "").strip()
    if not q:
        raise ValueError("question 不能为空")
    top_k = _check_limit(top_k, 1, ASK_TOP_K_MAX, ASK_TOP_K_DEFAULT, "top_k")
    mode = _check_choice((scope or {}).get("mode"), ALLOWED_MODES, "mode", default="lexical")
    used = "lexical_only" if mode in ("auto", "lexical") else mode
    conv = str(conversation_id).strip() if conversation_id else uuid.uuid4().hex
    started = time.monotonic()
    try:
        data = client.post(
            "/api/v1/ask",
            json_body={"question": q, "scope": scope or {}, "top_k": top_k, "stream": False},
            timeout=ASK_TIMEOUT_S,
        )
    except ApiTimeout as e:
        log.warning("ask timed out after %ss: %s", ASK_TIMEOUT_S, e)
        return {
            "answer_md": f"（提问超时：{int(ASK_TIMEOUT_S)} 秒内没有拿到答案，请缩小 scope 或稍后重试。）",
            "citations": [],
            "confidence": "none",
            "grounded": False,
            "degraded": "timeout",
            "conversation_id": conv,
            "message_id": uuid.uuid4().hex,
            "model": None,
            "retrieval": {"mode": used, "hits": 0,
                          "took_ms": int((time.monotonic() - started) * 1000)},
        }
    data = data if isinstance(data, dict) else {}
    retrieval = data.get("retrieval") or {}
    return {
        "answer_md": data.get("answer_md") or "",
        "citations": data.get("citations") or [],
        "confidence": data.get("confidence") or "none",
        "grounded": bool(data.get("grounded")),
        "degraded": data.get("degraded"),
        "conversation_id": conv,
        "message_id": uuid.uuid4().hex,
        "model": data.get("model"),
        "retrieval": {
            "mode": retrieval.get("mode") or used,
            "hits": int(retrieval.get("hits") or 0),
            "took_ms": int((time.monotonic() - started) * 1000),
        },
    }


# ------------------------------------------------------------ server wiring
SEARCH_DESC = (
    "检索收藏夹知识库。mode 可选 auto/lexical（默认词法）、vector（离线语义）、hybrid（混合）。query 必填，platforms/folder_ids/tags 为「组内任一命中」，"
    "跨组为「同时满足」。limit 1..50（默认 10），offset 用于翻页。"
    "返回 results[{item_id,title,platform,url,published_at,tags,score,snippet,citation}]、"
    "count、has_more、took_ms、mode_used。"
)
GET_DESC = (
    "读取单个条目的详情。include 取 card|transcript|comments|ocr|images|links（默认 [card]）；"
    "max_chars 默认 12000，且不能超过服务端 MCP_GET_MAX_CHARS。"
    "card 返回十字段（title/summary/points/scenarios/steps/pitfalls/extensions/quotes/links/tags）。"
)
LIST_DESC = (
    "按条件浏览条目。platforms/tags 组内任一命中；sort 取 recent|collected|duration|title；"
    "limit 1..100（默认 20），cursor 为上一页返回的 next_cursor。"
    "返回 items[{item_id,title,platform,folder,published_at,duration_sec,tags,url,citation}]、"
    "count、next_cursor。folder 目前为 null（api 未在 /items 暴露收藏夹），folder_ids 会被明确拒绝而不是被忽略。"
    "翻页窗口是 api 的 200 条上限，更深的翻页请用 platforms/tags/status 收窄。"
)
TAGS_DESC = (
    "标签：action=list 时返回 {tags:[{tag,count}]}（limit 1..500，默认 100，可加 prefix 前缀过滤）；"
    "action=rename 需 source+target，action=merge 需 sources+target，两者返回 {ok,affected,target}，"
    "且在 MCP_ALLOW_WRITE=0 时被拒绝。"
)
ASK_DESC = (
    "对收藏夹提问（RAG）。top_k 1..20（默认 8），scope 可含 platform/collection_id/tag/date_from/date_to 和 mode（lexical/auto/vector/hybrid），"
    "conversation_id 可选。返回 answer_md、citations、confidence、grounded、degraded、"
    "conversation_id、message_id、model、retrieval{mode,hits,took_ms}；整体上限 130 秒。"
)


def build_server(client: ApiClient | None = None):
    """Create the MCPServer with the five tools bound to one ApiClient."""
    from mcp.server.mcpserver import MCPServer

    api = client or ApiClient()
    server = MCPServer(
        name="bdf-favorites",
        title="B站/抖音收藏夹知识库",
        version="1.0.0",
        instructions=(
            "收藏夹知识库的只读检索入口：search 找片段、get 读全文、list 浏览、tags 看标签、"
            "ask 直接提问。所有答案都带 citation，item_id 可直接喂给 get。"
        ),
    )

    async def _run(fn, *args, **kw):
        """Run a blocking tool body off the event loop and keep error text useful.

        Raising ToolError (instead of letting a bare ValueError escape) is what makes
        the MCP client see "limit 必须在 1..50 之间" rather than the SDK's generic
        "Error executing tool search".
        """
        import anyio.to_thread
        from mcp.server.mcpserver.exceptions import ToolError

        def _call():
            try:
                return fn(*args, **kw)
            except (ValueError, WriteDisabled, ApiError) as e:
                raise ToolError(str(e)) from e

        return await anyio.to_thread.run_sync(functools.partial(_call))

    @server.tool(name="search", description=SEARCH_DESC)
    async def search(
        query: str,
        platforms: list[str] | None = None,
        folder_ids: list[str] | None = None,
        tags: list[str] | None = None,
        date_from: str | None = None,
        date_to: str | None = None,
        mode: str = "auto",
        limit: Annotated[int, Field(ge=1, le=SEARCH_LIMIT_MAX)] = SEARCH_LIMIT_DEFAULT,
        offset: Annotated[int, Field(ge=0)] = 0,
    ) -> dict:
        return await _run(tool_search, api, query, platforms, folder_ids, tags,
                          date_from, date_to, mode, limit, offset)

    @server.tool(name="get", description=GET_DESC)
    async def get(
        item_id: str,
        include: list[str] | None = None,
        max_chars: Annotated[int, Field(ge=1, le=GET_MAX_CHARS_DEFAULT)] = GET_MAX_CHARS_DEFAULT,
    ) -> dict:
        return await _run(tool_get, api, item_id, include, max_chars)

    @server.tool(name="list", description=LIST_DESC)
    async def list_(
        platforms: list[str] | None = None,
        folder_ids: list[str] | None = None,
        tags: list[str] | None = None,
        status: str | None = None,
        date_from: str | None = None,
        date_to: str | None = None,
        sort: str = "recent",
        limit: Annotated[int, Field(ge=1, le=LIST_LIMIT_MAX)] = LIST_LIMIT_DEFAULT,
        cursor: str | None = None,
    ) -> dict:
        return await _run(tool_list, api, platforms, folder_ids, tags, status,
                          date_from, date_to, sort, limit, cursor)

    @server.tool(name="tags", description=TAGS_DESC)
    async def tags_(
        action: str = "list",
        prefix: str | None = None,
        limit: Annotated[int, Field(ge=1, le=TAGS_LIMIT_MAX)] = TAGS_LIMIT_DEFAULT,
        source: str | None = None,
        target: str | None = None,
        sources: list[str] | None = None,
    ) -> dict:
        return await _run(tool_tags, api, action, prefix, limit, source, target, sources)

    @server.tool(name="ask", description=ASK_DESC)
    async def ask(
        question: str,
        scope: dict | None = None,
        top_k: Annotated[int, Field(ge=1, le=ASK_TOP_K_MAX)] = ASK_TOP_K_DEFAULT,
        conversation_id: str | None = None,
    ) -> dict:
        return await _run(tool_ask, api, question, scope, top_k, conversation_id)

    @server.custom_route("/healthz", methods=["GET"])
    async def healthz(request):  # noqa: ARG001 - starlette signature
        from starlette.responses import JSONResponse

        return JSONResponse({"ok": True, "service": "mcp", "api": api.base_url})

    server.bdf_client = api  # type: ignore[attr-defined]
    return server


class BearerAuthMiddleware:
    """Bearer internal_token on /mcp; /healthz stays open (§4.7: 200 even if api is down)."""

    PUBLIC_PATHS = ("/healthz",)

    def __init__(self, app, token: str):
        self.app = app
        self.token = token or ""

    async def __call__(self, scope, receive, send):
        if scope.get("type") != "http" or scope.get("path") in self.PUBLIC_PATHS:
            return await self.app(scope, receive, send)
        from starlette.responses import JSONResponse

        headers = {k.decode().lower(): v.decode() for k, v in scope.get("headers") or []}
        auth = headers.get("authorization", "")
        presented = auth[7:].strip() if auth.lower().startswith("bearer ") else ""
        if not self.token or not presented or not hmac.compare_digest(presented, self.token):
            response = JSONResponse({"error": {"code": "unauthorized",
                                               "message": "Bearer internal_token required"}},
                                    status_code=401)
            return await response(scope, receive, send)
        return await self.app(scope, receive, send)


def run_http(host: str, port: int, *, stateless: bool = True) -> None:
    import uvicorn

    server = build_server()
    app = server.streamable_http_app(streamable_http_path="/mcp", stateless_http=stateless)
    app = BearerAuthMiddleware(app, server.bdf_client.token)  # type: ignore[attr-defined]
    log.info("mcp streamable-http on %s:%s/mcp (stateless=%s, allow_write=%s, get_max_chars=%s)",
             host, port, stateless, allow_write(), get_max_chars())
    uvicorn.run(app, host=host, port=port, log_level=os.environ.get("LOG_LEVEL", "info").lower())


def run_stdio() -> None:
    server = build_server()
    log.info("mcp stdio starting (api=%s, allow_write=%s)", server.bdf_client.base_url,  # type: ignore[attr-defined]
             allow_write())
    server.run(transport="stdio")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="app.mcp_server",
                                 description="收藏夹知识库 MCP 服务（五个工具，全部走 api HTTP）")
    mode = ap.add_mutually_exclusive_group()
    mode.add_argument("--http", action="store_true", help="MCP Streamable HTTP（默认）")
    mode.add_argument("--stdio", action="store_true", help="stdio 传输（Claude Desktop / Inspector）")
    ap.add_argument("--port", type=int, default=int(os.environ.get("MCP_PORT", "8089")))
    ap.add_argument("--host", default=os.environ.get("MCP_BIND", "0.0.0.0"))
    ap.add_argument("--stateful", action="store_true",
                    help="关闭 stateless_http（默认开启；客户端不兼容时使用）")
    args = ap.parse_args(argv)

    logging.basicConfig(level=os.environ.get("LOG_LEVEL", "INFO").upper(),
                        format="%(asctime)s %(levelname)s %(name)s %(message)s",
                        stream=sys.stderr)
    if args.stdio and not args.http:
        run_stdio()
        return 0
    run_http(args.host, args.port, stateless=not args.stateful)
    return 0


if __name__ == "__main__":
    sys.exit(main())
