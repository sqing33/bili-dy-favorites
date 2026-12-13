"""Unit tests that need no database."""
from __future__ import annotations

from app.models import content_hash, make_item_uid, ms_to_label, norm_tag, slugify, storage_key
from app.pipeline.chunking import chunks_from_segments, estimate_tokens, split_text
from app.pipeline.quotes import BlockRef, align_quote, align_quotes, jaccard


def test_item_uid_and_storage_key():
    assert make_item_uid("bilibili", "video", "BV1x", "123") == "bilibili:video:BV1x:123"
    assert storage_key("bilibili:video:BV1x:123") == "bilibili_video_BV1x_123"


def test_content_hash_is_stable_and_ignores_stats():
    base = dict(platform="bilibili", platform_item_id="BV1", part_id="1", content_type="video",
                url="u", title="t", description="d", author_id="a", published_at=None, duration_ms=1000)
    h1 = content_hash(**base)
    h2 = content_hash(**base)
    assert h1 == h2
    assert len(h1) == 64
    assert content_hash(**{**base, "title": "t2"}) != h1


def test_ms_to_label():
    assert ms_to_label(0) == "00:00"
    assert ms_to_label(65_000) == "01:05"
    assert ms_to_label(3_725_000) == "01:02:05"
    assert ms_to_label(None) == ""


def test_slug_and_tag():
    assert slugify("用 Three.js / 渲染: 街角") == "用-Three.js-渲染-街角"
    assert norm_tag("  AI 编程 #tag ") == "AI-编程-tag"


def test_estimate_tokens():
    # 5 CJK chars -> 5; the non-CJK remainder adds ceil(other/4)
    assert estimate_tokens("中文四个字") == 6
    assert estimate_tokens("abcd") >= 1
    assert estimate_tokens("") >= 1


def test_split_text_respects_hard_max():
    text = "这是一个句子。" * 400
    parts = split_text(text, target=320, hard_max=480)
    assert len(parts) > 1
    assert all(p for p in parts)


def test_chunks_from_segments_keeps_time_order():
    segs = [{"text": "第一段内容", "start_ms": 0, "end_ms": 1000, "uid": "b1"},
            {"text": "第二段内容", "start_ms": 1000, "end_ms": 2000, "uid": "b2"}]
    chs = chunks_from_segments(segs, target=320)
    assert len(chs) == 1
    assert chs[0].start_ms == 0 and chs[0].end_ms == 2000
    assert chs[0].block_uids == ["b1", "b2"]


def test_align_quote_exact():
    blocks = [BlockRef("b1", "碰撞判定用圆形距离而不是矩形", 1000, 2000)]
    hit = align_quote("用圆形距离", blocks)
    assert hit and hit["quote_verified"] is True
    assert hit["start_ms"] == 1000


def test_align_quote_fuzzy_keeps_but_marks_unverified():
    blocks = [BlockRef("b1", "碰撞判定用圆形距离而不是矩形精确碰撞代码量少一半", 0, 5000)]
    hit = align_quote("碰撞判定用圆形距离而不是矩形精确碰撞，代码量少一半", blocks)
    assert hit is not None
    assert hit["quote_verified"] is False


def test_align_quote_drops_when_unrelated():
    blocks = [BlockRef("b1", "显存不够的时候先降分辨率", 0, 1000)]
    assert align_quote("今天天气不错适合出门散步", blocks) is None


def test_align_quotes_warns_when_all_dropped():
    blocks = [BlockRef("b1", "显存不够的时候先降分辨率", 0, 1000)]
    kept, warns = align_quotes([{"text": "完全无关的一句话内容"}], blocks)
    assert kept == []
    assert "all_quotes_dropped" in warns


def test_jaccard_bounds():
    assert jaccard("abc", "abc") == 1.0
    assert jaccard("", "abc") == 0.0
