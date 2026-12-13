"""Global overview (the project's core "don't read them one by one" feature)."""
from __future__ import annotations

import hashlib
import json
import logging
from collections import defaultdict

from ..config import get_settings
from ..db import fetch_all, fetch_one
from ..gateway.client import Gateway, GatewayError, parse_json_object, retrying_chat
from ..prompts import load
from ..store import repo
from ..models import utcnow

log = logging.getLogger("bdf.pipeline.overview")
MAX_MAP_CALLS = 8
BATCH_ITEMS = 200


def _scope_items(scope: dict) -> list[dict]:
    sql = """
        SELECT i.id, i.platform, i.title, c.summary, c.points, c.tags
        FROM bdf.items i
        JOIN bdf.cards c ON c.item_id=i.id AND c.is_current AND c.data_revision=i.published_revision
        WHERE i.state IN ('ready','partial') AND i.duplicate_of IS NULL
    """
    params: list = []
    if scope.get("platform"):
        sql += " AND i.platform=%s"
        params.append(scope["platform"])
    if scope.get("collection_id"):
        sql += " AND EXISTS (SELECT 1 FROM bdf.collection_items ci WHERE ci.item_id=i.id AND ci.collection_id=%s AND ci.active)"
        params.append(scope["collection_id"])
    if scope.get("tag"):
        sql += " AND EXISTS (SELECT 1 FROM bdf.item_tags it JOIN bdf.tags t ON t.id=it.tag_id WHERE it.item_id=i.id AND t.name=%s)"
        params.append(scope["tag"])
    if scope.get("date_from"):
        sql += " AND i.published_at >= %s"
        params.append(scope["date_from"])
    if scope.get("date_to"):
        sql += " AND i.published_at < %s"
        params.append(scope["date_to"])
    sql += " ORDER BY i.id"
    return fetch_all(sql, params)



def scope_key(scope: dict | None) -> str:
    """scope 的稳定哈希。空 scope -> 空串（= 全量）。

    0005 迁移把 reports 的唯一约束扩成了 (kind, period_start, period_end, scope_key)，
    幂等判断也必须带上它，否则同一天不同 scope 会互相复用结果。
    """
    scope = scope or {}
    if not scope:
        return ""
    blob = json.dumps(scope, sort_keys=True, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(blob.encode("utf-8")).hexdigest()[:16]


def _duplicates(scope: dict) -> dict:
    """被折叠掉的重复条目（§9.3 要求归纳结果里能看到 duplicates）。"""
    sql = """
        SELECT d.id AS duplicate_id, d.title AS duplicate_title,
               o.id AS original_id, o.title AS original_title
        FROM bdf.items d JOIN bdf.items o ON o.id = d.duplicate_of
        WHERE d.duplicate_of IS NOT NULL
    """
    params: list = []
    if scope.get("platform"):
        sql += " AND d.platform=%s"
        params.append(scope["platform"])
    sql += " ORDER BY d.id LIMIT 50"
    rows = fetch_all(sql, params)
    return {
        "count": len(rows),
        "pairs": [
            {
                "duplicate_id": str(r["duplicate_id"]),
                "duplicate_title": r["duplicate_title"],
                "original_id": str(r["original_id"]),
                "original_title": r["original_title"],
            }
            for r in rows
        ],
    }


def _representatives(group: dict, titles: dict[str, str], limit: int = 5) -> list[dict]:
    """每组的代表作（§9.3：3-5 条，带 item_id + 标题）。

    之前只有 item_ids，UI 只能显示一串 uuid。代表作按组内顺序取前 limit 条，
    至少 3 条（组内不足就全给）。
    """
    ids = [str(x) for x in (group.get("item_ids") or [])]
    picked = ids[: max(3, min(limit, len(ids)))] if ids else []
    return [{"item_id": i, "title": titles.get(i, "")} for i in picked]


def _coverage_summary(items: list[dict], groups: list[dict], duplicates: dict) -> str:
    total_in_scope = len(items) + duplicates["count"]
    pct = (len(items) / total_in_scope * 100) if total_in_scope else 0.0
    biggest = max((len(g.get("item_ids") or []) for g in groups), default=0)
    parts = [f"覆盖 {len(items)}/{total_in_scope} 条（{pct:.0f}%）"]
    if duplicates["count"]:
        parts.append(f"折叠重复 {duplicates['count']} 条")
    parts.append(f"分成 {len(groups)} 组")
    if biggest:
        parts.append(f"最大一组 {biggest} 条")
    return "，".join(parts) + "。"


def _render_md(groups: list[dict], coverage: str) -> str:
    lines = ["# 收藏夹归纳", "", f"> {coverage}", ""]
    for n, g in enumerate(groups, 1):
        lines.append(f"## {n}. {g['name']}")
        lines.append("")
        lines.append(g.get("one_line", ""))
        if g.get("why"):
            lines.append("")
            lines.append(f"> 建议：{g['why']}")
        lines.append("")
        reps = g.get("representatives") or []
        if reps:
            for rep in reps:
                lines.append(f"- {rep.get('title') or '(无标题)'} — `{rep['item_id']}`")
        else:
            for iid in g.get("item_ids", []):
                lines.append(f"- `{iid}`")
        extra = len(g.get("item_ids") or []) - len(reps)
        if extra > 0:
            lines.append(f"- …另有 {extra} 条")
        lines.append("")
    return "\n".join(lines)


def build_overview(scope: dict | None = None, *, force: bool = False) -> dict:
    scope = scope or {}
    skey = scope_key(scope)
    items = _scope_items(scope)
    if not items:
        raise ValueError("no_card_items")
    if not force:
        today = utcnow().date()
        # 必须带 scope_key：同一天不同 scope 是两份不同的报告（0005 迁移）。
        existing = fetch_one(
            "SELECT * FROM bdf.reports "
            "WHERE kind='overview' AND period_start=%s AND scope_key=%s "
            "ORDER BY created_at DESC LIMIT 1",
            (today, skey),
        )
        if existing:
            return existing
    titles = {str(i["id"]): i["title"] for i in items}
    groups, degraded = _llm_overview(items)
    for g in groups:
        g["representatives"] = _representatives(g, titles)
    duplicates = _duplicates(scope)
    coverage = _coverage_summary(items, groups, duplicates)
    md = _render_md(groups, coverage)
    stats = {
        "item_count": len(items),
        "group_count": len(groups),
        "groups": groups,
        "degraded": degraded,
        # reports.degraded 是 boolean 列；方案 9.3 想要 'tag_only' 这种语义。
        # 放 stats 里既不违反 schema，又能让 UI 区分「LLM 降级」与「正常」。
        "degraded_reason": "tag_only" if degraded else None,
        "duplicates": duplicates,
        "coverage_summary": coverage,
        "scope": scope,
        "scope_key": skey,
    }
    return repo.save_report("overview", utcnow().date(), utcnow().date(), md, stats,
                            model=get_settings().chat_model, degraded=degraded, scope_key=skey)


def _item_card_line(it: dict) -> str:
    pts = it.get("points") or []
    if isinstance(pts, str):
        try:
            import json
            pts = json.loads(pts)
        except Exception:
            pts = []
    return (
        f"- id={it['id']} | {it['title']}\n"
        f"  摘要：{(it.get('summary') or '')[:200]}\n"
        f"  要点：{'；'.join(str(p)[:80] for p in pts[:4])}\n"
        f"  标签：{', '.join(it.get('tags') or [])}"
    )


def _llm_overview(items: list[dict]) -> tuple[list[dict], bool]:
    template = load("overview-v1.0.md")
    batches = [items[i : i + BATCH_ITEMS] for i in range(0, len(items), BATCH_ITEMS)][:MAX_MAP_CALLS]
    valid_ids = {str(i["id"]) for i in items}
    partials: list[list[dict]] = []
    with Gateway() as gw:
        for b in batches if len(batches) > 1 else []:
            body = "\n".join(_item_card_line(i) for i in b)
            try:
                res = retrying_chat(gw, [{"role": "user", "content": template + "\n\n# 分片数据\n" + body}],
                                    temperature=0.2, max_tokens=3000, json_mode=True, timeout=120)
                data = parse_json_object(res.text)
                partials.extend(data.get("groups") or [])
            except Exception as e:
                log.warning("overview map failed: %s", e)
        # final reduce or single-shot
        if len(batches) == 1 and partials == []:
            body = "\n".join(_item_card_line(i) for i in items)
            prompt = template + "\n\n# 数据\n" + body
        else:
            body = "\n".join(
                f"- {g.get('name')}: {g.get('one_line')} | ids={','.join(g.get('item_ids') or [])}"
                for g in partials
            )
            prompt = template + "\n\n# 各分片的主题（请合并去重）\n" + body
        try:
            res = retrying_chat(gw, [{"role": "user", "content": prompt}], temperature=0.2,
                                max_tokens=3000, json_mode=True, timeout=120)
            data = parse_json_object(res.text)
            groups = _validate_groups(data.get("groups") or [], valid_ids)
            return groups, False
        except GatewayError as e:
            log.warning("overview reduce failed: %s", e)
    return _tag_groups(items), True


def _validate_groups(groups: list[dict], valid_ids: set[str]) -> list[dict]:
    out = []
    for g in groups[:12]:
        ids = [str(x) for x in (g.get("item_ids") or []) if str(x) in valid_ids]
        if not ids:
            continue
        out.append({"name": str(g.get("name", ""))[:40], "one_line": str(g.get("one_line", ""))[:300],
                    "item_ids": ids[:8], "why": str(g.get("why", ""))[:300]})
    return out or []


def _tag_groups(items: list[dict]) -> list[dict]:
    """Deterministic fallback when the LLM is unavailable."""
    buckets: dict[str, list[str]] = defaultdict(list)
    for it in items:
        tags = it.get("tags") or []
        for t in (tags[:2] or ["未分类"]):
            buckets[str(t)].append(str(it["id"]))
    groups = []
    for name, ids in list(buckets.items())[:12]:
        groups.append({"name": name, "one_line": f"按标签「{name}」机械分组",
                       "item_ids": ids[:8], "why": "LLM 不可用时的降级结果"})
    return groups


def run_overview_job(job: dict) -> None:
    payload = job.get("payload") or {}
    build_overview(payload.get("scope") or {}, force=bool(payload.get("force")))
