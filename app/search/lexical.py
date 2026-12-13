"""Lexical search wrapper around bdf.search_lexical()."""
from __future__ import annotations

from typing import Any

from ..db import fetch_all
from ..models import ms_to_label, timestamp_url

ALLOWED_MODES = {"lexical", "auto"}


class ModeNotAllowed(ValueError):
    def __init__(self, mode: str):
        super().__init__(f"mode {mode} is P2")
        self.mode = mode


def search(
    q: str,
    *,
    limit: int = 20,
    mode: str = "lexical",
    platform: str | None = None,
    collection_id: str | None = None,
    tag: str | None = None,
    date_from: str | None = None,
    date_to: str | None = None,
) -> dict:
    if mode not in ALLOWED_MODES:
        raise ModeNotAllowed(mode)
    rows = fetch_all(
        "SELECT * FROM bdf.search_lexical(%s,%s,%s,%s,%s,%s,%s)",
        (q, limit, platform, collection_id, tag, date_from, date_to),
    )
    hits = []
    for r in rows:
        item = fetch_all(
            "SELECT platform, url, title FROM bdf.items WHERE id = %s", (r["item_id"],)
        )
        meta = item[0] if item else {"platform": "", "url": "", "title": ""}
        hits.append(
            {
                "chunk_id": r["chunk_id"],
                "item_id": str(r["item_id"]),
                "title": meta["title"] or r["title"],
                "platform": meta["platform"],
                "url": meta["url"],
                "start_ms": r["start_ms"],
                "end_ms": r["end_ms"],
                "time_label": ms_to_label(r["start_ms"]),
                "timestamp_url": timestamp_url(meta["platform"], meta["url"], r["start_ms"]),
                "doc_type": r["doc_type"],
                "snippet": _snippet(r["body"], q),
                "score": float(r["score"] or 0),
                "lex_rank": r["lex_rank"],
            }
        )
    return {"hits": hits, "has_more": len(hits) >= limit, "mode_used": "lexical_only", "degraded": None}


def _snippet(text: str, q: str, width: int = 220) -> str:
    if not text:
        return ""
    terms = [t for t in (q or "").replace("　", " ").split() if t]
    pos = -1
    for t in terms:
        pos = text.find(t)
        if pos >= 0:
            break
    if pos < 0:
        return text[:width]
    start = max(0, pos - width // 3)
    end = min(len(text), start + width)
    return ("…" if start else "") + text[start:end] + ("…" if end < len(text) else "")


def keywords(q: str, limit: int = 4) -> list[str]:
    """Split a natural-language question into searchable terms.

    `search_lexical` splits only on whitespace/punctuation, so a Chinese question with no
    spaces ("显存不够先做什么？") becomes one term and matches nothing. jieba gives us the
    content words; we keep the longest ones because short ones ("先", "做") match everything.
    """
    import jieba

    stop = {"什么", "怎么", "如何", "为什么", "哪些", "可以", "需要", "有没有", "是不是",
            "的话", "一个", "这个", "那个", "我们", "你们", "他们", "以及", "或者", "但是"}
    words = [w.strip() for w in jieba.cut_for_search(q or "") if w.strip()]
    cand = [w for w in words if len(w) >= 2 and w not in stop and not w.isdigit()]
    cand.sort(key=len, reverse=True)
    seen: set[str] = set()
    out: list[str] = []
    for w in cand:
        if w in seen:
            continue
        seen.add(w)
        out.append(w)
        if len(out) >= limit:
            break
    return out


def search_smart(q: str, **kw) -> dict:
    """Try the raw query first; if it yields nothing, retry with jieba keywords."""
    res = search(q, **kw)
    if res["hits"]:
        return res
    terms = keywords(q)
    if not terms:
        return res
    merged: dict[int, dict] = {}
    for t in terms:
        r = search(t, **kw)
        for h in r["hits"]:
            prev = merged.get(h["chunk_id"])
            if prev is None or h["score"] > prev["score"]:
                merged[h["chunk_id"]] = h
    hits = sorted(merged.values(), key=lambda h: h["score"], reverse=True)[: kw.get("limit", 20)]
    return {"hits": hits, "has_more": False, "mode_used": "lexical_only", "degraded": None,
            "expanded_terms": terms}
