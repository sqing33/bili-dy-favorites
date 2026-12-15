"""Offline retrieval. Run the pure tests with --noconftest -k offline."""
from __future__ import annotations

from uuid import uuid4

import pytest

from app.db import execute, fetch_one
from app.search import rag, semantic
from app.search.lexical import ModeNotAllowed, _fuse, search, search_smart


class Corpus:
    """Tiny inverted-index stand-in for testing vector math without PostgreSQL."""

    def __init__(self, *texts):
        self.docs = [dict(item_id=i, chunk_id=i, body=text) for i, text in enumerate(texts)]

    def execute(self, sql, params):
        probes, *filters, limit = params
        assert filters == [None] * 5
        self.rows = [d for d in self.docs if semantic._terms(d["body"]).intersection(probes)][:limit]

    def fetchall(self):
        return self.rows

    def matches(self, q):
        return semantic.vector_rows(self, q, (None,) * 5, 10)


def test_offline_cold_start_and_custom_concepts(monkeypatch):
    monkeypatch.delenv("BDF_SEMANTIC_CONCEPTS", raising=False)
    assert Corpus().matches("VRAM") == []
    corpus = Corpus("显存不足请降低分辨率", "如何设置灯光", "小番茄沙拉")
    assert [r["chunk_id"] for r in corpus.matches("GPU memory")] == [0]
    assert corpus.matches("???") == corpus.matches("unknownterm") == []
    assert corpus.matches("圣女果") == []
    assert Corpus("普通段落。" * 60 + "显存不足").matches("VRAM")[0]["anchor"] == "显存"
    monkeypatch.setenv("BDF_SEMANTIC_CONCEPTS", "local.json")
    monkeypatch.setattr(semantic.Path, "read_text", lambda *a, **kw: '[["小番茄", "圣女果"]]')
    assert [r["chunk_id"] for r in corpus.matches("圣女果")] == [2]


def test_offline_learns_unseen_associations_from_independent_items():
    # No aliases for these words. The third chunk has zero query features.
    corpus = Corpus("zephyr coastal breeze", "zephyr coastal breeze forecast",
                    "wind coastal breeze", "baking sugar")
    hits = corpus.matches("zephyr")
    assert [r["chunk_id"] for r in hits] == [0, 1, 2]
    assert all(0 < r["score"] <= 1 for r in hits)
    corpus.docs[1]["item_id"] = 0
    assert [r["chunk_id"] for r in corpus.matches("zephyr")] == [0, 1]


def test_offline_fusion_and_invalid_mode():
    lexical = [dict(chunk_id=1), dict(chunk_id=2)]
    vector = [dict(chunk_id=3), dict(chunk_id=2)]
    assert [r["chunk_id"] for r in _fuse(lexical, vector)] == [2, 1, 3]
    with pytest.raises(ModeNotAllowed):
        search("显存", mode="unsupported")


@pytest.fixture
def scoped_chunks(migrated):
    key = uuid4().hex
    collection = fetch_one(
        "INSERT INTO bdf.collections(platform,kind,platform_collection_id,name) "
        "VALUES ('bilibili','favorite',%s,%s) RETURNING id", (key, key),
    )["id"]
    item = fetch_one(
        "INSERT INTO bdf.items(item_uid,platform,platform_item_id,url,title,content_hash,"
        "published_at,state,published_revision) VALUES (%s,'bilibili',%s,'https://example.org/item',"
        "'测试',repeat('0',64),'2026-01-02 00:00Z','partial',1) RETURNING id", (key, key),
    )["id"]
    try:
        execute("INSERT INTO bdf.collection_items(collection_id,item_id) VALUES (%s,%s)",
                (collection, item))
        for rev, body in [(1, "降低分辨率可节省显存"), (2, "单车保养")]:
            execute(
                "INSERT INTO bdf.chunks(chunk_uid,item_id,revision,doc_type,ordinal,text,"
                "search_text,tags,start_ms,end_ms,text_hash) "
                "VALUES (%s,%s,%s,'transcript',0,%s,%s,%s,32000,45000,repeat('1',64))",
                (f"{key}:{rev}", item, rev, body, body, [key]),
            )
        yield dict(platform="bilibili", collection_id=str(collection), tag=key,
                   date_from="2026-01-02T00:00:00Z", date_to="2026-01-03T00:00:00Z"), str(item)
    finally:
        execute("DELETE FROM bdf.items WHERE id=%s", (item,))
        execute("DELETE FROM bdf.collections WHERE id=%s", (collection,))


@pytest.mark.parametrize("mode", ["vector", "hybrid"])
def test_semantic_synonym_scope_and_revision(scoped_chunks, mode):
    scope, item = scoped_chunks
    assert search("VRAM", **scope)["hits"] == []
    assert search("VRAM", mode="auto", **scope)["mode_used"] == "lexical_only"
    result = search_smart("VRAM", mode=mode, **scope)
    assert result["mode_used"] == mode and result["degraded"] is None
    assert [h["item_id"] for h in result["hits"]] == [item]
    assert "显存" in result["hits"][0]["snippet"]
    assert search("自行车", mode=mode, **scope)["hits"] == []
    for field, bad in [("platform", "douyin"), ("collection_id", str(uuid4())), ("tag", "other"),
                       ("date_from", scope["date_to"]), ("date_to", scope["date_from"])]:
        for query in ("显存", "VRAM"):
            assert search(query, mode=mode, **{**scope, field: bad})["hits"] == []
    execute("UPDATE bdf.items SET published_revision=2 WHERE id=%s", (item,))
    assert search("VRAM", mode=mode, **scope)["hits"] == []
    assert search("自行车", mode=mode, **scope)["hits"][0]["item_id"] == item
    execute("UPDATE bdf.collection_items SET active=false WHERE item_id=%s", (item,))
    assert search("自行车", mode=mode, **scope)["hits"] == []


def test_semantic_rag_scope_and_original_citation(scoped_chunks, monkeypatch):
    scope, item = scoped_chunks
    scope["mode"] = "hybrid"

    def no_gateway():
        raise RuntimeError("offline test")

    monkeypatch.setattr(rag, "Gateway", no_gateway)
    result = rag.answer("VRAM", scope)
    assert result["retrieval"] == {"mode": "hybrid", "hits": 1}
    citation, = result["citations"]
    assert citation["item_id"] == item and citation["start_ms"] == 32000
    assert citation["quote"] == "降低分辨率可节省显存" and citation["quote_verified"]
    events = list(rag.stream_answer("VRAM", {**scope, "mode": "vector", "date_to": scope["date_from"]}))
    assert events[0]["data"]["mode_used"] == "vector"
    assert events[-1]["data"]["retrieval"] == {"mode": "vector", "hits": 0}
    assert events[-1]["data"]["citations"] == []
