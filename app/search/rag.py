"""RAG answer assembly + citation guard. Single-turn only (plan §9.2)."""
from __future__ import annotations

import logging
import re

from ..config import get_settings
from ..gateway.client import Gateway, GatewayError, retrying_chat
from ..prompts import load
from ..search.lexical import search, search_smart
from ..store import repo
from ..db import fetch_one
from ..models import ms_to_label, timestamp_url

log = logging.getLogger("bdf.search.rag")
MAX_CONTEXT_CHARS = 6000
TOP_CHUNKS = 8


def build_context(question: str, scope: dict | None = None, top_k: int = 8) -> tuple[str, list[dict]]:
    res = search_smart(question, limit=20, mode="lexical",
                 platform=(scope or {}).get("platform"),
                 collection_id=(scope or {}).get("collection_id"),
                 tag=(scope or {}).get("tag"))
    # Allow up to 2 chunks per item: deduping strictly by item_id drops the transcript
    # chunk whenever a shorter description chunk happens to score higher, which is exactly
    # the chunk that answers "how do I do X" questions.
    per_item: dict[str, int] = {}
    picked: list[dict] = []
    total = 0
    for h in res["hits"]:
        n = per_item.get(h["item_id"], 0)
        if n >= 2:
            continue
        if total + len(h["snippet"]) > MAX_CONTEXT_CHARS:
            break
        per_item[h["item_id"]] = n + 1
        picked.append(h)
        total += len(h["snippet"])
        if len(picked) >= min(top_k, TOP_CHUNKS):
            break
    lines = []
    for n, h in enumerate(picked, 1):
        item = fetch_one("SELECT title, platform, url FROM bdf.items WHERE id=%s", (h["item_id"],))
        title = item["title"] if item else h["title"]
        lines.append(
            f"[{n}] item_id={h['item_id']} | {title} | {h.get('platform')} | "
            f"{(h.get('time_label') or '')} | {h.get('doc_type')}\n{h['snippet']}"
        )
    return "\n\n".join(lines), picked


def answer(question: str, scope: dict | None = None, top_k: int = 8) -> dict:
    if not question or not question.strip():
        raise ValueError("empty_question")
    context, hits = build_context(question, scope, top_k)
    if not context:
        return {
            "answer_md": "资料中未找到相关依据。你的收藏里没有讲这个的内容。",
            "citations": [], "confidence": "none", "grounded": False,
            "degraded": None, "model": None,
            "retrieval": {"mode": "lexical_only", "hits": 0},
        }
    template = load("qa-v1.0.md").replace("{{context}}", context).replace("{{question}}", question)
    degraded = None
    model = None
    try:
        with Gateway() as gw:
            res = retrying_chat(
                gw,
                [{"role": "system", "content": "只依据提供的资料回答，事实后标 [n]，资料里没有就说没有。"},
                 {"role": "user", "content": template}],
                temperature=0.2, max_tokens=1200, timeout=120,
            )
        text, model = res.text.strip(), res.model
    except Exception as e:
        log.warning("qa LLM failed: %s -> extractive", e)
        degraded = "extractive"
        text = "（网关不可用，以下是原始片段）\n\n" + "\n\n".join(
            f"[{i}] {h['snippet']}" for i, h in enumerate(hits[:3], 1)
        )
    citations, grounded, text = _guard_citations(text, hits)
    confidence = "high" if len({c["item_id"] for c in citations}) >= 2 else ("medium" if citations else "none")
    if not grounded:
        confidence = "none"
        if "资料中未找到" not in text:
            text += "\n\n资料中未找到可靠依据。"
    return {
        "answer_md": text,
        "citations": citations,
        "confidence": confidence,
        "grounded": grounded,
        "degraded": degraded,
        "model": model,
        "retrieval": {"mode": "lexical_only", "hits": len(hits)},
    }


def _guard_citations(text: str, hits: list[dict]) -> tuple[list[dict], bool, str]:
    """Keep only markers that exist in this context, renumber by first appearance,
    and rewrite the answer text so inline [n] matches the returned citation list."""
    used = sorted({int(x) for x in re.findall(r"\[(\d{1,2})\]", text) if 1 <= int(x) <= len(hits)})
    remap = {old: new for new, old in enumerate(used, 1)}
    rewritten = re.sub(
        r"\[(\d{1,2})\]",
        lambda m: f"[{remap[int(m.group(1))]}]" if int(m.group(1)) in remap else "",
        text,
    )
    out: list[dict] = []
    for old_n, new_n in remap.items():
        h = hits[old_n - 1]
        item = fetch_one("SELECT platform, url, title FROM bdf.items WHERE id=%s", (h["item_id"],))
        platform = item["platform"] if item else h.get("platform", "")
        url = item["url"] if item else h.get("url", "")
        out.append(_citation(new_n, h))
    return out, bool(out), rewritten


def _citation(n: int, h: dict) -> dict:
    """把一条检索命中渲染成 §9.5 的引用对象。n 是最终展示编号。"""
    item = fetch_one("SELECT platform, url, title FROM bdf.items WHERE id=%s", (h["item_id"],))
    platform = item["platform"] if item else h.get("platform", "")
    url = item["url"] if item else h.get("url", "")
    return {
        "n": n,
        "chunk_id": h["chunk_id"],
        "item_id": h["item_id"],
        "title": item["title"] if item else h["title"],
        "platform": platform,
        "url": url,
        "start_ms": h.get("start_ms"),
        "end_ms": h.get("end_ms"),
        "time_label": ms_to_label(h.get("start_ms")),
        "timestamp_url": timestamp_url(platform, url, h.get("start_ms")),
        "quote": h["snippet"][:300],
        "doc_type": h.get("doc_type"),
        "score": h.get("score"),
        "quote_verified": True,
        "external_timestamp_supported": platform == "bilibili",
    }


def stream_answer(question: str, scope: dict | None = None, top_k: int = 8):
    """SSE 事件流（§9.5）：meta -> citations -> delta* -> done | error。

    事件顺序里 citations 在 delta 之前，所以它只能按**检索顺序**编号
    （也就是 prompt 里 [n] 的顺序）。末尾的 done 事件带的是
    _guard_citations 之后的权威结果：守卫会丢掉模型没用到的编号并按首次出现重排。
    两者不一致时客户端应以 done 为准重渲染正文——这是「引用不可验证就降级」
    （§1.1 第 5 条）的直接体现，不能为了流式好看而放弃守卫。
    """
    if not question or not question.strip():
        yield {"event": "error", "data": {"code": "empty_question"}}
        return
    try:
        context, hits = build_context(question, scope, top_k)
    except Exception as e:
        log.warning("stream retrieval failed: %s", e)
        yield {"event": "error", "data": {"code": "retrieval_failed", "message": str(e)[:200]}}
        return

    yield {"event": "meta", "data": {
        "question": question,
        "hits": len(hits),
        "mode_used": "lexical_only",
        "top_k": top_k,
    }}

    if not context:
        yield {"event": "citations", "data": {"citations": []}}
        final = {
            "answer_md": "资料中未找到相关依据。你的收藏里没有讲这个的内容。",
            "citations": [], "confidence": "none", "grounded": False,
            "degraded": None, "model": None,
            "retrieval": {"mode": "lexical_only", "hits": 0},
        }
        yield {"event": "done", "data": final}
        return

    yield {"event": "citations", "data": {
        "citations": [_citation(i, h) for i, h in enumerate(hits, 1)],
    }}

    template = load("qa-v1.0.md").replace("{{context}}", context).replace("{{question}}", question)
    messages = [{"role": "system", "content": "只依据提供的资料回答，事实后标 [n]，资料里没有就说没有。"},
                {"role": "user", "content": template}]
    degraded = None
    model = None
    parts: list[str] = []
    try:
        with Gateway() as gw:
            model = get_settings().chat_model
            for piece in gw.chat_stream(messages, temperature=0.2, max_tokens=1200, timeout=120):
                parts.append(piece)
                yield {"event": "delta", "data": {"text": piece}}
    except Exception as e:
        log.warning("qa stream failed: %s -> extractive", e)
        degraded = "extractive"
        parts = ["（网关不可用，以下是原始片段）\n\n"] + [
            f"[{i}] {h['snippet']}" for i, h in enumerate(hits[:3], 1)
        ]
        yield {"event": "delta", "data": {"text": "".join(parts)}}

    text = "".join(parts).strip()
    citations, grounded, text = _guard_citations(text, hits)
    confidence = "high" if len({c["item_id"] for c in citations}) >= 2 else ("medium" if citations else "none")
    if not grounded:
        confidence = "none"
        if "资料中未找到" not in text:
            text += "\n\n资料中未找到可靠依据。"
    yield {"event": "done", "data": {
        "answer_md": text,
        "citations": citations,
        "confidence": confidence,
        "grounded": grounded,
        "degraded": degraded,
        "model": model,
        "retrieval": {"mode": "lexical_only", "hits": len(hits)},
    }}
