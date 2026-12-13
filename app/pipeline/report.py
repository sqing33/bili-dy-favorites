"""Daily / weekly reports (plan §9.6).

Everything a report needs is a *period*, a *statistics block* and an optional LLM
narration:

* period      — daily = the previous Asia/Shanghai day, weekly = the previous ISO week;
* idempotency — "report:{kind}:{period_start}"; bdf.reports(kind, period_start, period_end)
                is unique, so a second run returns the stored row instead of writing again;
* narration   — chat JSON mode returns {title, overview, highlights, themes, actions};
                every item_id is validated against the ids actually collected for the
                period and fabricated ones are dropped;
* degradation — a hard 45 s wall-clock budget.  On timeout / gateway failure the report
                is still written from the statistics template with degraded=true;
                it never raises and never leaves the job stuck.

The body always has the same six sections: 本期概览 / 新增条目 / 主题分布 / 值得回看 /
采集异常 / 下周建议.
"""
from __future__ import annotations

import json
import logging
import os
from concurrent.futures import ThreadPoolExecutor
from concurrent.futures import TimeoutError as FuturesTimeout
from datetime import date, datetime, time, timedelta, timezone
from typing import Any, Iterable, Sequence

from jinja2 import Template

from ..db import fetch_all, fetch_one
from ..models import utcnow
from ..prompts import load
from ..store import repo

log = logging.getLogger("bdf.pipeline.report")

# §9.6: 失败 45s 只出统计模板 degraded=true
LLM_DEADLINE_S = 45.0
KIND_DAILY = "daily"
KIND_WEEKLY = "weekly"
KINDS = (KIND_DAILY, KIND_WEEKLY)
SECTIONS = ("本期概览", "新增条目", "主题分布", "值得回看", "采集异常", "下周建议")

MAX_ITEMS_IN_PROMPT = 120
MAX_ITEMS_IN_BODY = 60
MAX_TOP_TAGS = 10
MAX_TOP_ITEMS = 5
MAX_FAILED_ROWS = 20

try:  # pragma: no cover - depends on the host tz database
    from zoneinfo import ZoneInfo

    SHANGHAI = ZoneInfo("Asia/Shanghai")
except Exception:  # pragma: no cover - China has had no DST since 1991
    SHANGHAI = timezone(timedelta(hours=8), "Asia/Shanghai")


class LlmUnavailable(RuntimeError):
    """Raised inside the deadline wrapper; callers degrade instead of failing."""


# ------------------------------------------------------------------- period
def now_shanghai() -> datetime:
    return datetime.now(SHANGHAI)


def _as_date(value: Any) -> date:
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    return date.fromisoformat(str(value)[:10])


def resolve_period(kind: str, payload: dict | None = None, now: datetime | None = None) -> tuple[date, date]:
    """(period_start, period_end) as inclusive local dates."""
    if kind not in KINDS:
        raise ValueError(f"unknown report kind {kind!r}")
    payload = payload or {}
    if payload.get("period_start"):
        start = _as_date(payload["period_start"])
        if payload.get("period_end"):
            return start, _as_date(payload["period_end"])
        return start, (start if kind == KIND_DAILY else start + timedelta(days=6))
    if payload.get("date"):
        anchor = _as_date(payload["date"])
    else:
        today = (now or now_shanghai()).date()
        anchor = today - timedelta(days=1) if kind == KIND_DAILY else today - timedelta(days=7)
    if kind == KIND_DAILY:
        return anchor, anchor
    monday = anchor - timedelta(days=anchor.weekday())
    return monday, monday + timedelta(days=6)


def period_bounds(start: date, end: date) -> tuple[datetime, datetime]:
    """Half-open [start 00:00, end+1 00:00) in Asia/Shanghai."""
    return (
        datetime.combine(start, time.min, tzinfo=SHANGHAI),
        datetime.combine(end + timedelta(days=1), time.min, tzinfo=SHANGHAI),
    )


def idempotency_key(kind: str, period_start: date) -> str:
    return f"report:{kind}:{period_start.isoformat()}"


# ---------------------------------------------------------------- statistics
def _new_items(lo: datetime, hi: datetime) -> list[dict]:
    return fetch_all(
        """
        SELECT i.id, i.platform, i.title, i.url, i.duration_ms, i.published_at,
               i.first_seen_at, i.state, i.stats,
               (SELECT co.name FROM bdf.collection_items ci
                  JOIN bdf.collections co ON co.id = ci.collection_id
                 WHERE ci.item_id = i.id AND ci.active ORDER BY co.name LIMIT 1) AS folder,
               (SELECT array_agg(t.name ORDER BY t.name) FROM bdf.item_tags it
                  JOIN bdf.tags t ON t.id = it.tag_id WHERE it.item_id = i.id) AS tags,
               (SELECT c.summary FROM bdf.cards c WHERE c.item_id = i.id AND c.is_current
                  AND c.data_revision = i.published_revision) AS card_summary,
               EXISTS (SELECT 1 FROM bdf.cards c WHERE c.item_id = i.id AND c.is_current
                  AND c.data_revision = i.published_revision) AS has_card
        FROM bdf.items i
        WHERE i.first_seen_at >= %s AND i.first_seen_at < %s
        ORDER BY i.first_seen_at
        """,
        (lo, hi),
    )


def _failed_jobs(lo: datetime, hi: datetime) -> list[dict]:
    return fetch_all(
        """
        SELECT type, stage, error_code, count(*)::int AS count
        FROM bdf.jobs
        WHERE status = 'failed' AND updated_at >= %s AND updated_at < %s
        GROUP BY type, stage, error_code
        ORDER BY count DESC
        LIMIT %s
        """,
        (lo, hi, MAX_FAILED_ROWS),
    )


def _cards_created(lo: datetime, hi: datetime) -> int:
    row = fetch_one(
        "SELECT count(*)::int AS n FROM bdf.cards WHERE created_at >= %s AND created_at < %s",
        (lo, hi),
    )
    return int((row or {}).get("n") or 0)


def _counter(values: Iterable[Any]) -> dict[str, int]:
    out: dict[str, int] = {}
    for v in values:
        key = str(v) if v else "未分类"
        out[key] = out.get(key, 0) + 1
    return dict(sorted(out.items(), key=lambda kv: (-kv[1], kv[0])))


def collect_stats(kind: str, start: date, end: date) -> dict:
    """Everything the report says about the period, computed from PG only."""
    lo, hi = period_bounds(start, end)
    items = _new_items(lo, hi)
    ids = [str(r["id"]) for r in items]

    tag_rows = fetch_all(
        """
        SELECT t.name AS tag, count(*)::int AS count
        FROM bdf.item_tags it JOIN bdf.tags t ON t.id = it.tag_id
        WHERE it.item_id = ANY(%s::uuid[])
        GROUP BY t.id, t.name ORDER BY count DESC, t.name LIMIT %s
        """,
        (ids or ["00000000-0000-0000-0000-000000000000"], MAX_TOP_TAGS),
    )

    duration_ms = sum(int(r.get("duration_ms") or 0) for r in items)
    platforms = _counter(r["platform"] for r in items)
    folders = _counter(r.get("folder") for r in items)
    failed_jobs = _failed_jobs(lo, hi)
    failed_items = [r for r in items if r.get("state") in ("failed", "blocked")]

    top_items = sorted(items, key=lambda r: int(r.get("duration_ms") or 0), reverse=True)[:MAX_TOP_ITEMS]

    return {
        "kind": kind,
        "period_start": start.isoformat(),
        "period_end": end.isoformat(),
        "idempotency_key": idempotency_key(kind, start),
        "new_count": len(items),
        "items": [
            {
                "item_id": str(r["id"]),
                "title": r.get("title") or "",
                "platform": r.get("platform"),
                "url": r.get("url"),
                "folder": r.get("folder"),
                "duration_ms": int(r.get("duration_ms") or 0),
                "published_at": r["published_at"].isoformat() if r.get("published_at") else None,
                "first_seen_at": r["first_seen_at"].isoformat() if r.get("first_seen_at") else None,
                "tags": list(r.get("tags") or []),
                "has_card": bool(r.get("has_card")),
                "state": r.get("state"),
            }
            for r in items
        ],
        "platforms": platforms,
        "folders": folders,
        "duration_ms": duration_ms,
        "duration_hours": round(duration_ms / 3_600_000, 2),
        "card_count": sum(1 for r in items if r.get("has_card")),
        "cards_created": _cards_created(lo, hi),
        "failed_items": len(failed_items),
        "failed_jobs": [
            {"type": r.get("type"), "stage": r.get("stage"),
             "error_code": r.get("error_code"), "count": int(r.get("count") or 0)}
            for r in failed_jobs
        ],
        "failed_job_count": sum(int(r.get("count") or 0) for r in failed_jobs),
        "top_tags": [{"tag": r["tag"], "count": int(r["count"])} for r in tag_rows],
        "top_items": [
            {"item_id": str(r["id"]), "title": r.get("title") or "", "platform": r.get("platform"),
             "url": r.get("url"), "duration_ms": int(r.get("duration_ms") or 0)}
            for r in top_items
        ],
    }


def compare_stats(current: dict, previous: dict) -> dict:
    """Week-over-week deltas (weekly reports only)."""

    def delta(a: int, b: int) -> str:
        diff = a - b
        return f"+{diff}" if diff > 0 else str(diff)

    cur_plat = current.get("platforms") or {}
    prev_plat = previous.get("platforms") or {}
    return {
        "period_start": previous.get("period_start"),
        "period_end": previous.get("period_end"),
        "new_count": previous.get("new_count", 0),
        "new_count_delta": delta(current.get("new_count", 0), previous.get("new_count", 0)),
        "duration_hours": previous.get("duration_hours", 0),
        "duration_delta": delta(int(current.get("duration_ms", 0) // 60000),
                                int(previous.get("duration_ms", 0) // 60000)),
        "card_count": previous.get("card_count", 0),
        "card_count_delta": delta(current.get("card_count", 0), previous.get("card_count", 0)),
        "failed_job_count": previous.get("failed_job_count", 0),
        "failed_job_delta": delta(current.get("failed_job_count", 0), previous.get("failed_job_count", 0)),
        "platforms": {k: {"current": cur_plat.get(k, 0), "previous": prev_plat.get(k, 0)}
                      for k in sorted(set(cur_plat) | set(prev_plat))},
    }


# ----------------------------------------------------------------- LLM layer
def _chat_json(prompt: str, deadline_s: float) -> tuple[dict, str | None]:
    """One chat call in JSON mode.  Blocking; the deadline lives in _llm_section."""
    from ..gateway.client import Gateway, parse_json_object

    with Gateway() as gw:
        res = gw.chat([{"role": "user", "content": prompt}], temperature=0.2,
                      max_tokens=2000, json_mode=True, timeout=deadline_s)
    return parse_json_object(res.text), res.model


def _llm_section(prompt: str, *, deadline_s: float = LLM_DEADLINE_S) -> tuple[dict, str | None]:
    """Run the chat under a hard wall-clock budget; raise LlmUnavailable on overrun."""
    ex = ThreadPoolExecutor(max_workers=1, thread_name_prefix="bdf-report-llm")
    try:
        fut = ex.submit(_chat_json, prompt, deadline_s)
        return fut.result(timeout=deadline_s)
    except FuturesTimeout as e:
        raise LlmUnavailable(f"llm exceeded {deadline_s}s budget") from e
    except Exception as e:  # gateway down, bad JSON, empty completion
        raise LlmUnavailable(str(e)[:200]) from e
    finally:
        # Never block the worker on a stuck gateway call.
        ex.shutdown(wait=False, cancel_futures=True)


def build_prompt(kind: str, stats: dict) -> str:
    template = load("daily-v1.0.md" if kind == KIND_DAILY else "weekly-v1.0.md")
    lines = []
    for it in stats["items"][:MAX_ITEMS_IN_PROMPT]:
        mins = round(it["duration_ms"] / 60000, 1)
        lines.append(
            f"- id={it['item_id']} | {it['title']} | {it['platform']} | {mins} 分钟 | "
            f"收藏夹={it.get('folder') or '未分类'} | 标签={', '.join(it['tags'][:6]) or '无'}"
        )
    if len(stats["items"]) > MAX_ITEMS_IN_PROMPT:
        lines.append(f"- …（共 {len(stats['items'])} 条，此处只列出前 {MAX_ITEMS_IN_PROMPT} 条）")
    tags = "、".join(f"{t['tag']}({t['count']})" for t in stats["top_tags"]) or "无"
    head = (
        f"统计区间：{stats['period_start']} ~ {stats['period_end']}（Asia/Shanghai）\n"
        f"新增条目：{stats['new_count']} 条；总时长：{stats['duration_hours']} 小时；"
        f"已生成卡片：{stats['card_count']} 条\n"
        f"平台分布：{json.dumps(stats['platforms'], ensure_ascii=False)}\n"
        f"收藏夹分布：{json.dumps(stats['folders'], ensure_ascii=False)}\n"
        f"高频标签：{tags}\n"
        f"采集失败任务：{stats['failed_job_count']} 个；失败条目：{stats['failed_items']} 条\n"
    )
    if stats.get("compare"):
        head += f"上一周期对比：{json.dumps(stats['compare'], ensure_ascii=False)}\n"
    return template + "\n\n# 本期统计\n" + head + "\n# 本期条目\n" + ("\n".join(lines) or "（本期没有新增条目）")


def validate_llm(data: dict, valid_ids: set[str]) -> dict:
    """Keep only what can be trusted; fabricated item_ids are dropped, not rendered."""

    def text(v: Any, limit: int) -> str:
        return str(v or "").strip()[:limit]

    out: dict[str, Any] = {
        "title": text(data.get("title"), 80),
        "overview": text(data.get("overview"), 800),
        "highlights": [],
        "themes": [],
        "actions": [],
    }
    dropped = 0
    for h in (data.get("highlights") or [])[:8]:
        if not isinstance(h, dict):
            continue
        iid = str(h.get("item_id") or "").strip()
        if iid not in valid_ids:
            dropped += 1
            continue
        out["highlights"].append({"item_id": iid, "why": text(h.get("why"), 300)})
    for th in (data.get("themes") or [])[:8]:
        if isinstance(th, str):
            out["themes"].append({"name": text(th, 40), "note": "", "item_ids": []})
            continue
        if not isinstance(th, dict):
            continue
        raw_ids = th.get("item_ids") or []
        ids = [str(x) for x in raw_ids if str(x) in valid_ids][:8]
        dropped += sum(1 for x in raw_ids if str(x) not in valid_ids)
        out["themes"].append({"name": text(th.get("name"), 40), "note": text(th.get("note"), 200),
                              "item_ids": ids})
    for a in (data.get("actions") or [])[:8]:
        s = text(a, 200)
        if s:
            out["actions"].append(s)
    out["dropped_item_ids"] = dropped
    return out


# ------------------------------------------------------------------ rendering
_BODY_TEMPLATE = Template(
    """# {{ title }}

## 本期概览

{{ overview }}

| 指标 | 本期 |{% if compare %} 上期（{{ compare.period_start }} ~ {{ compare.period_end }}） | 变化 |{% endif %}
|---|---|{% if compare %}---|---|{% endif %}
| 新增条目 | {{ stats.new_count }} 条 |{% if compare %} {{ compare.new_count }} 条 | {{ compare.new_count_delta }} |{% endif %}
| 总时长 | {{ stats.duration_hours }} 小时 |{% if compare %} {{ compare.duration_hours }} 小时 | {{ compare.duration_delta }} 分钟 |{% endif %}
| 已生成卡片 | {{ stats.card_count }} / {{ stats.new_count }} |{% if compare %} {{ compare.card_count }} | {{ compare.card_count_delta }} |{% endif %}
| 平台分布 | {{ platform_line }} |{% if compare %} {{ compare_platform_line }} | — |{% endif %}
| 收藏夹分布 | {{ folder_line }} |{% if compare %} — | — |{% endif %}
| 采集失败任务 | {{ stats.failed_job_count }} 个 |{% if compare %} {{ compare.failed_job_count }} 个 | {{ compare.failed_job_delta }} |{% endif %}
{% if degraded %}
> [!warning] 本期由统计模板生成（LLM 超时或网关不可用），degraded=true。
{% endif %}
## 新增条目

{% if new_items %}{% for it in new_items %}- [{{ it.title }}]({{ it.url }}) · {{ plat_label(it.platform) }} · {{ minutes(it.duration_ms) }} 分钟{% if it.folder %} · {{ it.folder }}{% endif %}{% if it.tags %} · {{ it.tags[:4]|join('、') }}{% endif %}
{% endfor %}{% if hidden_items %}- …（另有 {{ hidden_items }} 条未列出）
{% endif %}{% else %}本期没有新增条目。
{% endif %}
## 主题分布

{% if themes %}{% for th in themes %}- **{{ th.name }}**{% if th.note %}：{{ th.note }}{% endif %}{% if th.item_ids %}（{{ th.item_ids|length }} 条）{% endif %}
{% endfor %}{% elif stats.top_tags %}{% for t in stats.top_tags %}- **{{ t.tag }}**：{{ t.count }} 条
{% endfor %}{% else %}本期样本不足，无法归纳主题。
{% endif %}
## 值得回看

{% if highlights %}{% for h in highlights %}- [{{ h.title }}]({{ h.url }})（{{ plat_label(h.platform) }}）：{{ h.why }}
{% endfor %}{% elif stats.top_items %}{% for it in stats.top_items %}- [{{ it.title }}]({{ it.url }})（{{ plat_label(it.platform) }}，{{ minutes(it.duration_ms) }} 分钟）
{% endfor %}{% else %}本期没有可推荐的条目。
{% endif %}
## 采集异常

{% if stats.failed_jobs %}| 任务类型 | 阶段 | 错误码 | 次数 |
|---|---|---|---|
{% for f in stats.failed_jobs %}| {{ f.type }} | {{ f.stage or '-' }} | {{ f.error_code or '-' }} | {{ f.count }} |
{% endfor %}{% else %}本期没有失败的采集任务。
{% endif %}{% if stats.failed_items %}- 本期新增条目中有 {{ stats.failed_items }} 条处于 failed/blocked 状态，需要在「任务」页重试。
{% endif %}
## 下周建议

{% if actions %}{% for a in actions %}- {{ a }}
{% endfor %}{% else %}- 保持当前采集节奏；本期样本不足，建议先补齐失败任务再扩大收藏夹范围。
{% endif %}""",
    keep_trailing_newline=True,
)


def _plat_label(platform: str | None) -> str:
    return {"bilibili": "B站", "douyin": "抖音"}.get(platform or "", platform or "未知")


def _minutes(ms: int | None) -> str:
    return f"{round((ms or 0) / 60000, 1):g}"


def _fmt_counter(counter: dict[str, int]) -> str:
    if not counter:
        return "无"
    return "、".join(f"{k} {v}" for k, v in counter.items())


def render_frontmatter(kind: str, title: str, start: date, end: date, generated_at: datetime,
                       tags: Sequence[str]) -> str:
    lines = [
        "---",
        f"title: {title}",
        f"type: report/{kind}",
        f"period_start: {start.isoformat()}",
        f"period_end: {end.isoformat()}",
        f"generated_at: {generated_at.astimezone(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}",
    ]
    if tags:
        lines.append("tags:")
        lines.extend(f"  - {t}" for t in tags)
    else:
        lines.append("tags: []")
    lines.append("---")
    return "\n".join(lines) + "\n"


def render_markdown(kind: str, stats: dict, narration: dict, *, degraded: bool,
                    generated_at: datetime) -> tuple[str, str]:
    """Return (title, full markdown with frontmatter)."""
    default_title = (
        f"收藏夹日报 {stats['period_start']}" if kind == KIND_DAILY
        else f"收藏夹周报 {stats['period_start']} ~ {stats['period_end']}"
    )
    title = narration.get("title") or default_title
    by_id = {it["item_id"]: it for it in stats["items"]}
    highlights = []
    for h in narration.get("highlights") or []:
        it = by_id.get(h["item_id"])
        if not it:
            continue
        highlights.append({"title": it["title"], "url": it["url"], "platform": it["platform"],
                           "why": h.get("why") or ""})
    tags = ["日报" if kind == KIND_DAILY else "周报", "收藏夹"] + [t["tag"] for t in stats["top_tags"][:5]]
    compare = stats.get("compare") or None

    body = _BODY_TEMPLATE.render(
        title=title,
        overview=narration.get("overview") or (
            f"本期新增 {stats['new_count']} 条收藏，合计 {stats['duration_hours']} 小时，"
            f"其中 {stats['card_count']} 条已生成卡片。"
        ),
        stats=stats,
        compare=compare,
        platform_line=_fmt_counter(stats["platforms"]),
        folder_line=_fmt_counter(stats["folders"]),
        compare_platform_line=_fmt_counter(
            {k: v["previous"] for k, v in ((compare or {}).get("platforms") or {}).items()}
        ),
        new_items=stats["items"][:MAX_ITEMS_IN_BODY],
        hidden_items=max(0, stats["new_count"] - MAX_ITEMS_IN_BODY),
        themes=narration.get("themes") or [],
        highlights=highlights,
        actions=narration.get("actions") or [],
        degraded=degraded,
        plat_label=_plat_label,
        minutes=_minutes,
    )
    front = render_frontmatter(kind, title, _as_date(stats["period_start"]),
                               _as_date(stats["period_end"]), generated_at, tags)
    return title, front + "\n" + body.strip() + "\n"


# ------------------------------------------------------------------ entry API
def find_report(kind: str, start: date, end: date) -> dict | None:
    return fetch_one(
        "SELECT * FROM bdf.reports WHERE kind=%s AND period_start=%s AND period_end=%s",
        (kind, start, end),
    )


def _env_bool(name: str, default: bool = False) -> bool:
    v = os.environ.get(name)
    if v is None:
        return default
    return v.strip().lower() in {"1", "true", "yes", "on"}


def _maybe_to_vault(kind: str, start: date, content_md: str, to_vault: bool | None) -> None:
    """REPORT_TO_VAULT=0 (default): reports stay in PG, they are not written to Obsidian."""
    enabled = _env_bool("REPORT_TO_VAULT", False) if to_vault is None else bool(to_vault)
    if not enabled:
        return
    try:
        from ..export.obsidian import vault_root

        dest = vault_root() / "reports" / kind / f"{start.isoformat()}.md"
        dest.parent.mkdir(parents=True, exist_ok=True)
        tmp = dest.with_suffix(".md.tmp")
        tmp.write_text(content_md, encoding="utf-8")
        os.replace(tmp, dest)
        log.info("report written to vault: %s", dest)
    except Exception as e:  # a vault write must never fail the report
        log.warning("report vault write failed: %s", e)


def build_report(kind: str, start: date, end: date, *, force: bool = False,
                 deadline_s: float = LLM_DEADLINE_S, to_vault: bool | None = None) -> dict:
    """Build (or reuse) one report row.  Never raises because of the LLM."""
    if kind not in KINDS:
        raise ValueError(f"unknown report kind {kind!r}")
    existing = find_report(kind, start, end)
    if existing and not force:
        log.info("report %s %s already stored (%s); idempotent no-op",
                 kind, start, existing.get("id"))
        return existing

    stats = collect_stats(kind, start, end)
    if kind == KIND_WEEKLY:
        stats["compare"] = compare_stats(
            stats, collect_stats(KIND_WEEKLY, start - timedelta(days=7), end - timedelta(days=7))
        )

    valid_ids = {it["item_id"] for it in stats["items"]}
    model: str | None = None
    degraded = False
    try:
        data, model = _llm_section(build_prompt(kind, stats), deadline_s=deadline_s)
        narration = validate_llm(data if isinstance(data, dict) else {}, valid_ids)
    except LlmUnavailable as e:
        log.warning("report %s %s degraded: %s", kind, start, e)
        degraded = True
        narration = {"title": "", "overview": "", "highlights": [], "themes": [], "actions": [],
                     "dropped_item_ids": 0}

    generated_at = utcnow()
    title, content_md = render_markdown(kind, stats, narration, degraded=degraded,
                                        generated_at=generated_at)
    stats.update({
        "degraded": degraded,
        "narration": narration,
        "title": title,
        "generated_at": generated_at.isoformat(),
        "sections": list(SECTIONS),
    })
    row = repo.save_report(kind, start, end, content_md, stats, model=model, degraded=degraded)
    _maybe_to_vault(kind, start, content_md, to_vault)
    return row


def _run_job(kind: str, job: dict | None) -> dict:
    payload = (job or {}).get("payload") or {}
    start, end = resolve_period(kind, payload)
    return build_report(
        kind, start, end,
        force=bool(payload.get("force")),
        deadline_s=float(payload.get("deadline_s") or LLM_DEADLINE_S),
        to_vault=payload.get("to_vault"),
    )


def run_daily_job(job: dict | None = None) -> dict:
    """worker/cron entry for report.daily — the previous Asia/Shanghai day."""
    return _run_job(KIND_DAILY, job)


def run_weekly_job(job: dict | None = None) -> dict:
    """worker/cron entry for report.weekly — the previous ISO week."""
    return _run_job(KIND_WEEKLY, job)
