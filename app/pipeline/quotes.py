"""Quote alignment: exact (NFKC + whitespace-stripped) -> fuzzy 3-gram Jaccard >= 0.8 -> drop."""
from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass


def _norm(s: str) -> str:
    s = unicodedata.normalize("NFKC", s or "")
    return re.sub(r"\s+", "", s)


def _grams(s: str, n: int = 3) -> set[str]:
    s = _norm(s)
    if len(s) <= n:
        return {s} if s else set()
    return {s[i : i + n] for i in range(len(s) - n + 1)}


def jaccard(a: str, b: str) -> float:
    ga, gb = _grams(a), _grams(b)
    if not ga or not gb:
        return 0.0
    return len(ga & gb) / len(ga | gb)


@dataclass
class BlockRef:
    uid: str
    text: str
    start_ms: int | None
    end_ms: int | None
    image_index: int | None = None


def align_quote(quote: str, blocks: list[BlockRef]) -> dict | None:
    """Return {block_uid,start_ms,end_ms,image_index,quote_verified} or None to drop."""
    q = _norm(quote)
    if not q:
        return None
    # 1. exact substring against a single block
    for b in blocks:
        if q in _norm(b.text):
            return {
                "block_uid": b.uid, "start_ms": b.start_ms, "end_ms": b.end_ms,
                "image_index": b.image_index, "quote_verified": True,
            }
    # 1b. exact across the concatenation of consecutive blocks
    for i in range(len(blocks)):
        acc = ""
        for j in range(i, min(i + 6, len(blocks))):
            acc += _norm(blocks[j].text)
            if q in acc:
                return {
                    "block_uid": blocks[i].uid,
                    "start_ms": blocks[i].start_ms,
                    "end_ms": blocks[j].end_ms,
                    "image_index": blocks[j].image_index,
                    "quote_verified": True,
                }
            if len(acc) > len(q) * 3:
                break
    # 2. fuzzy: best window over each block, tolerance on length
    best: tuple[float, BlockRef] | None = None
    qlen = len(q)
    for b in blocks:
        nb = _norm(b.text)
        if not nb:
            continue
        if len(nb) <= qlen * 1.6 + 40:
            score = jaccard(q, nb)
            if best is None or score > best[0]:
                best = (score, b)
            continue
        step = max(10, qlen // 3)
        for start in range(0, max(1, len(nb) - qlen // 2), step):
            window = nb[start : start + int(qlen * 1.4) + 20]
            if abs(len(window) - qlen) > qlen * 0.5 + 10:
                continue
            score = jaccard(q, window)
            if best is None or score > best[0]:
                best = (score, b)
    if best and best[0] >= 0.80:
        return {
            "block_uid": best[1].uid, "start_ms": best[1].start_ms, "end_ms": best[1].end_ms,
            "image_index": best[1].image_index, "quote_verified": False,
        }
    return None


def align_quotes(quotes: list[dict], blocks: list[BlockRef]) -> tuple[list[dict], list[str]]:
    """Align all quotes. Returns (kept, warnings)."""
    kept: list[dict] = []
    warnings: list[str] = []
    for q in quotes:
        text = (q.get("text") if isinstance(q, dict) else str(q)) or ""
        hit = align_quote(text, blocks)
        if not hit:
            warnings.append("quote_dropped")
            continue
        kept.append({"text": text, **hit})
    if quotes and not kept:
        warnings.append("all_quotes_dropped")
    return kept, warnings
