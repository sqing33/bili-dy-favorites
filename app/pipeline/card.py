"""Card generation + chunk writing for one item revision."""
from __future__ import annotations

import hashlib
import json
import logging
from typing import Any

from ..gateway.client import Gateway, GatewayError, parse_json_object, retrying_chat
from ..models import sha256_hex
from ..prompts import card_prompt, screen_card_prompt
from ..store import repo
from .chunking import Chunk, chunks_from_segments, estimate_tokens, search_text, split_text
from .quotes import BlockRef, align_quotes

log = logging.getLogger("bdf.pipeline.card")

MAX_EVIDENCE_CHARS = 6000
MAP_LIMIT = 8


def build_evidence(item: dict, blocks: list[dict]) -> tuple[str, list[BlockRef]]:
    """Concatenate blocks into <evidence> with per-block offsets, cap at ~6000 chars."""
    refs = [BlockRef(uid=b["uid"], text=b["text"], start_ms=b["start_ms"], end_ms=b["end_ms"],
                     image_index=b["image_index"]) for b in blocks]
    parts: list[str] = []
    total = 0
    for b in blocks:
        kind = b["kind"]
        label = {
            "asr": "口播", "cc": "字幕", "ai_subtitle": "AI字幕", "ocr": "画面文字",
            "visual": "画面描述", "description": "简介", "comment": "评论",
            "external": "外链", "cover_ocr": "封面文字",
        }.get(kind, kind)
        ts = ""
        if b.get("start_ms") is not None:
            ts = f"[{b['start_ms'] // 1000}s] "
        line = f"<{label}>{ts}{b['text']}</{label}>"
        if total + len(line) > MAX_EVIDENCE_CHARS and parts:
            break
        parts.append(line)
        total += len(line)
    return "\n".join(parts), refs


def _extractive_card(item: dict, blocks: list[dict]) -> dict:
    text = " ".join(b["text"] for b in blocks if b["kind"] in ("asr", "cc", "ai_subtitle", "ocr"))
    sentences = [s.strip() for s in text.replace("！", "。").replace("？", "。").split("。") if s.strip()]
    return {
        "title": item.get("title", "")[:60],
        "summary": " ".join(sentences[:3])[:200],
        "points": sentences[:5],
        "scenarios": [],
        "steps": [],
        "pitfalls": [],
        "extensions": [],
        "quotes": [{"text": s} for s in sentences[:3]],
        "links": [],
        "tags": [item.get("platform", "")],
        "evidence": [],
        "_extractive": True,
    }


def _call_llm(item: dict, evidence: str, links: list[dict], *, screen: bool) -> tuple[dict, str, str]:
    template, version = screen_card_prompt() if screen else card_prompt()
    prompt = (
        template.replace("{{title}}", item.get("title", ""))
        .replace("{{platform}}", item.get("platform", ""))
        .replace("{{author}}", item.get("author_name") or "")
        .replace("{{duration}}", str(item.get("duration_ms") or ""))
        .replace("{{description}}", (item.get("description") or "")[:1500])
        .replace("{{evidence}}", evidence)
        .replace("{{links}}", "\n".join(f"- {l.get('url')} {l.get('title', '')}" for l in links[:20]) or "（无）")
    )
    with Gateway() as gw:
        res = retrying_chat(
            gw,
            [
                {"role": "system", "content": "你是严格依据证据的中文内容分析助手，只输出 JSON。"},
                {"role": "user", "content": prompt},
            ],
            temperature=0.2,
            max_tokens=4096,
            json_mode=True,
            timeout=120.0,
        )
    card = parse_json_object(res.text)
    return card, res.model, version


def generate_card(item_id: str, revision: int) -> dict:
    from ..db import fetch_one

    item_row = fetch_one("SELECT * FROM bdf.items WHERE id=%s", (item_id,))
    if not item_row:
        raise KeyError(item_id)
    blocks = repo.list_blocks(item_id, revision)
    if not blocks:
        raise ValueError("no evidence blocks for revision")
    evidence, refs = build_evidence(item_row, blocks)
    links: list[dict] = []
    extra = item_row.get("extra") or {}
    for cand in (extra.get("external_links") or [])[:20]:
        if isinstance(cand, dict) and cand.get("url"):
            links.append({"url": cand["url"], "title": cand.get("title", "")})
    screen = bool(extra.get("screen_recording"))
    try:
        card, model, prompt_version = _call_llm(item_row, evidence, links, screen=screen)
    except Exception as e:
        log.warning("card LLM failed item=%s err=%s -> extractive", item_id, e)
        card = _extractive_card(item_row, blocks)
        model, prompt_version = "extractive", "card-v1.2"
    # ---- validate and align ----
    allowed_links = {l["url"] for l in links}
    card["links"] = [l for l in card.get("links", []) if isinstance(l, dict) and l.get("url") in allowed_links][:20]
    quotes, warnings = align_quotes(
        [q if isinstance(q, dict) else {"text": str(q)} for q in card.get("quotes", [])], refs
    )
    card["quotes"] = quotes
    quality = "ok"
    if card.pop("_extractive", False):
        quality = "degraded"
    elif warnings:
        quality = "partial"
    if warnings:
        card.setdefault("extra", {})["quality"] = {"warnings": warnings}
    for key in ("points", "scenarios", "steps", "pitfalls", "extensions", "tags"):
        if not isinstance(card.get(key), list):
            card[key] = []
        card[key] = [str(x)[:500] for x in card[key] if str(x).strip()]
    card["title"] = str(card.get("title", ""))[:300]
    card["summary"] = str(card.get("summary", ""))[:1000]
    input_hash = sha256_hex(json.dumps({"evidence": evidence[:6000], "links": sorted(allowed_links), "prompt": prompt_version}, ensure_ascii=False))
    saved = repo.save_card(item_id, revision, card, model=model, prompt_version=prompt_version,
                           input_hash=input_hash, quality_status=quality)
    repo.sync_tags(item_id, card.get("tags", []), source="llm")
    write_chunks(item_id, revision, card, blocks, item_row)
    return saved


def write_chunks(item_id: str, revision: int, card: dict, blocks: list[dict], item: dict) -> None:
    """Write card chunk + transcript/OCR chunks."""
    tags = card.get("tags", [])
    # card as one chunk (or split by field if huge)
    card_text = "\n".join(
        [card.get("title", ""), card.get("summary", "")]
        + card.get("points", [])
        + card.get("steps", [])
        + card.get("pitfalls", [])
    ).strip()
    for i, part in enumerate(split_text(card_text, target=400, hard_max=480)):
        repo.insert_chunk(item_id, revision, "card", i, card.get("title", ""), part,
                          search_text=search_text(part), tags=tags, lang="zh")
    # transcript / ocr chunks
    for kinds, doc_type in ((('asr', 'cc', 'ai_subtitle'), 'transcript'), (('ocr',), 'ocr')):
        segs = [b for b in blocks if b['kind'] in kinds]
        if doc_type == 'transcript':
            segs.sort(key=lambda b: b['start_ms'] or 0)
        if not segs:
            continue
        chs: list[Chunk] = chunks_from_segments(
            [{"text": b["text"], "start_ms": b["start_ms"], "end_ms": b["end_ms"], "uid": b["uid"]} for b in segs]
        )
        for ch in chs:
            repo.insert_chunk(item_id, revision, doc_type, ch.ordinal, card.get("title", ""), ch.text,
                              search_text=search_text(ch.text), tags=tags, start_ms=ch.start_ms,
                              end_ms=ch.end_ms, block_uids=ch.block_uids, lang="zh")
    # description chunk
    if item.get("description"):
        for i, part in enumerate(split_text(item["description"], target=400)):
            repo.insert_chunk(item_id, revision, "description", i, card.get("title", ""), part,
                              search_text=search_text(part), tags=tags, lang="zh")
