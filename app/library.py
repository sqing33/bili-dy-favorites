"""Shared filters and pagination for the library, search and answer pages."""
from __future__ import annotations

import re
from dataclasses import asdict, dataclass
from datetime import date
from urllib.parse import urlencode, urlsplit
from uuid import UUID

from .db import fetch_all
from .models import timestamp_url

STATES = {"ready": "已就绪", "partial": "部分就绪", "new": "待处理", "collecting": "采集中",
          "processing": "处理中", "failed": "处理失败", "blocked": "已暂停", "archived": "已归档"}
MODES = {"lexical": "关键词", "hybrid": "混合检索", "vector": "语义向量"}


def _positive(value: str, default: int, maximum: int) -> int:
    if value.isascii() and value.isdecimal() and len(value) <= 10:
        return min(maximum, max(1, int(value)))
    return default


@dataclass
class Filters:
    platform: str = ""
    collection_id: str = ""
    tag: str = ""
    date_from: str = ""
    date_to: str = ""
    mode: str = "lexical"
    state: str = ""
    page: int = 1
    page_size: int = 24

    @classmethod
    def parse(cls, params):
        fields = {k: params.get(k, "").strip() for k in
                  ("platform", "collection_id", "tag", "date_from", "date_to", "state")}
        mode = params.get("mode", "").strip()
        return cls(**fields, mode="lexical" if mode in ("", "auto") else mode,
                   page=_positive(params.get("page", ""), 1, 2_147_483_647),
                   page_size=_positive(params.get("page_size", ""), 24, 100))

    def error(self) -> str | None:
        if self.platform not in ("", "bilibili", "douyin"):
            return "请选择有效的平台。"
        if self.state and self.state not in STATES:
            return "请选择有效的条目状态。"
        if self.mode not in MODES:
            return "请选择有效的检索方式。"
        if self.collection_id:
            try:
                self.collection_id = str(UUID(self.collection_id))
            except ValueError:
                return "收藏夹编号无效，请重新选择。"
        if "\x00" in self.tag:
            return "请检查标签中的特殊字符。"
        try:
            for day in (self.date_from, self.date_to):
                if day and date.fromisoformat(day).isoformat() != day:
                    raise ValueError
        except ValueError:
            return "请填写有效的发布日期。"
        if self.date_from and self.date_to and self.date_from >= self.date_to:
            return "截止日期须晚于起始日期，范围不含截止当天。"
        return None

    def scope(self) -> dict:
        # State and pagination belong to the list, never to the retrieval API.
        return {k: v for k, v in asdict(self).items() if v and k not in ("state", "page", "page_size")}

    def url(self, path: str, **updates) -> str:
        params = {**asdict(self), **updates}
        defaults = {"page": 1, "page_size": 24, "mode": "lexical"}
        query = urlencode({k: v for k, v in params.items() if v and v != defaults.get(k)})
        return path + ("?" + query if query else "")


def collections() -> list[dict]:
    # Platform counters may include videos that have never been imported.
    return fetch_all("""
        SELECT c.id, c.platform, c.name, count(ci.item_id) AS total
        FROM bdf.collections c LEFT JOIN bdf.collection_items ci
          ON ci.collection_id = c.id AND ci.active
        GROUP BY c.id ORDER BY c.platform, c.name, c.id
    """)


def list_page(filters: Filters) -> dict:
    clauses, params = [], []
    for condition, value in (
        ("i.platform = %s", filters.platform), ("i.state = %s", filters.state),
        ("i.published_at >= %s", filters.date_from), ("i.published_at < %s", filters.date_to),
        ("EXISTS (SELECT 1 FROM bdf.collection_items ci WHERE ci.item_id = i.id "
         "AND ci.active AND ci.collection_id = %s)", filters.collection_id),
        ("EXISTS (SELECT 1 FROM bdf.item_tags it JOIN bdf.tags t ON t.id = it.tag_id "
         "WHERE it.item_id = i.id AND t.name = %s)", filters.tag),
    ):
        if value:
            clauses.append(condition)
            params.append(value)
    where = " AND ".join(clauses) or "TRUE"
    size = filters.page_size
    # Count and clamp in the same snapshot. Only hydrate cards for this page.
    rows = fetch_all(f"""
        WITH matched AS (
            SELECT i.id, i.first_seen_at FROM bdf.items i WHERE {where}
        ), totals AS (
            SELECT count(*) AS total FROM matched
        ), sliced AS (
            SELECT id FROM matched ORDER BY first_seen_at DESC, id
            LIMIT %s OFFSET (SELECT LEAST(%s, GREATEST(total - 1, 0) / %s) * %s FROM totals)
        )
        SELECT totals.total, v.*, ARRAY(
            SELECT c.name FROM bdf.collection_items ci JOIN bdf.collections c ON c.id = ci.collection_id
            WHERE ci.item_id = v.item_id AND ci.active ORDER BY c.name, c.id
        ) AS folders
        FROM totals LEFT JOIN sliced ON TRUE LEFT JOIN bdf.v_api_items v ON v.item_id = sliced.id
        ORDER BY v.collected_at DESC, v.item_id
    """, [*params, size, filters.page - 1, size, size])
    total = rows[0]["total"]
    pages = max(1, (total + size - 1) // size)
    filters.page = min(filters.page, pages)
    nearby = range(max(1, filters.page - 2), min(pages, filters.page + 2) + 1)
    return {"items": rows if total else [], "total": total, "pages": pages,
            "page_numbers": sorted({1, *nearby, pages}),
            "offset": (filters.page - 1) * size}


def source_url(url: str | None, platform: str = "", start_ms: int | None = None) -> str | None:
    if not url:
        return None
    try:
        parts = urlsplit(url)
    except ValueError:
        return None
    if parts.scheme not in ("http", "https") or not parts.hostname:
        return None
    return timestamp_url(platform, url, start_ms) or url


def citation_parts(text: str, citations: list[dict]):
    """Keep model output as plain text. Only known [n] markers become anchors."""
    markers = {f"[{c['n']}]": c["n"] for c in citations}
    for part in re.split(r"(\[\d{1,2}\])", text):
        yield part, markers.get(part)
