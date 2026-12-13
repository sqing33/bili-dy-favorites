"""Text chunking. Conservative token estimate: CJK 1 token/char, non-CJK 1/4 char."""
from __future__ import annotations

import re
from dataclasses import dataclass

import jieba

_SENT_SPLIT = re.compile(r"(?<=[。！？；])")
_CJK = re.compile(r"[\u3400-\u9fff\u3040-\u30ff\uac00-\ud7af]")


def estimate_tokens(text: str) -> int:
    cjk = len(_CJK.findall(text))
    other = len(text) - cjk
    return cjk + max(1, other // 4)


def search_text(text: str) -> str:
    """Jieba for the optional tsvector column; original text is what gets displayed."""
    return " ".join(t for t in jieba.cut_for_search(text) if t.strip())


@dataclass
class Chunk:
    text: str
    start_ms: int | None = None
    end_ms: int | None = None
    ordinal: int = 0
    primary_block_uid: str | None = None
    block_uids: list[str] | None = None
    tags: list[str] | None = None


def split_text(text: str, target: int = 320, hard_max: int = 480, overlap_chars: int = 50) -> list[str]:
    """Split Chinese text on sentence boundaries, targeting ~320 tokens."""
    text = re.sub(r"\s+", " ", text).strip()
    if not text:
        return []
    if estimate_tokens(text) <= hard_max:
        return [text]
    sents = [s for s in _SENT_SPLIT.split(text) if s.strip()]
    out: list[str] = []
    buf = ""
    for s in sents:
        if estimate_tokens(buf + s) > target and buf:
            out.append(buf.strip())
            # overlap tail for context continuity
            buf = (buf[-overlap_chars:] if overlap_chars else "") + s
        else:
            buf += s
        while estimate_tokens(buf) > hard_max:
            # single monster sentence: hard cut
            cut = max(80, int(len(buf) * hard_max / max(estimate_tokens(buf), 1)))
            out.append(buf[:cut])
            buf = buf[max(0, cut - overlap_chars):]
    if buf.strip():
        out.append(buf.strip())
    return [c for c in out if c and estimate_tokens(c) <= hard_max + 40]


def chunks_from_segments(segments: list[dict], target: int = 320) -> list[Chunk]:
    """Group timestamped segments into chunks that do not cross the target size much."""
    chunks: list[Chunk] = []
    buf: list[dict] = []
    size = 0

    def flush():
        nonlocal buf, size
        if not buf:
            return
        text = " ".join(s.get("text", "") for s in buf).strip()
        if text:
            chunks.append(Chunk(
                text=text,
                start_ms=buf[0].get("start_ms"),
                end_ms=buf[-1].get("end_ms"),
                ordinal=len(chunks),
                block_uids=[s["uid"] for s in buf if s.get("uid")],
            ))
        buf = []
        size = 0

    for seg in segments:
        t = seg.get("text", "").strip()
        if not t:
            continue
        n = estimate_tokens(t)
        if size + n > target and buf:
            flush()
        buf.append(seg)
        size += n
    flush()
    return chunks
