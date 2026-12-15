"""Offline route regressions. Run with --noconftest to avoid the shared PG fixtures."""
from html import unescape
import re
from unittest.mock import Mock
from urllib.parse import parse_qsl, urlsplit
from uuid import UUID

import pytest
from fastapi.testclient import TestClient

from app import db, library, main

FOLDER = "641880d2-16cf-4ae8-b381-f57388e9b04c"
ITEM = "9f81a17c-16a0-4ba7-a3d3-dd3ff33ed3bf"
SCOPE = dict(platform="bilibili", collection_id=FOLDER, tag='A & B + "#"',
             date_from="2026-01-01", date_to="2026-02-01", mode="hybrid")
PARAMS = dict(**SCOPE, state="partial", page="2", page_size="2")
HIT = dict(item_id=ITEM, platform="bilibili", title="笔记 <标题>", time_label="00:00",
           timestamp_url="https://example.org/video?p=2&t=0", snippet="显存 <片段>")
HX = {"HX-Request": "true"}


@pytest.fixture
def client(monkeypatch):
    def unexpected(*args, **kwargs):
        pytest.fail("unexpected database, search or model call")

    monkeypatch.setattr(db, "pool", unexpected)
    monkeypatch.setattr(main, "search", unexpected)
    monkeypatch.setattr(main.rag, "answer", unexpected)
    monkeypatch.setattr(library, "collections", lambda: [
        dict(id=UUID(FOLDER), platform="bilibili", name="绘画 & 摄影", total=301),
    ])
    return TestClient(main.app)


def links(html, path):
    for href in re.findall(r'href="([^"]+)"', html):
        url = urlsplit(unescape(href))
        if url.path == path and url.query:
            yield dict(parse_qsl(url.query))


def test_items_count_and_links(client, monkeypatch):
    rows = [dict(**HIT, total=301, folders=["绘画 & 摄影"], tags=[SCOPE["tag"]],
                 collected_at="2026-02-01", state="partial")]
    query = Mock(return_value=rows)
    monkeypatch.setattr(library, "fetch_all", query)
    html = client.get("/items", params=PARAMS).text
    sql, values = query.call_args.args
    assert sql.count("EXISTS") == 2 and "ci.active" in sql and "count(*)" in sql
    assert "i.published_at < %s" in sql and "ORDER BY first_seen_at DESC, id" in sql
    assert SCOPE["tag"] not in sql and values == ["bilibili", "partial", "2026-01-01", "2026-02-01",
                                                FOLDER, SCOPE["tag"], 2, 1, 2, 2]
    assert "共 301 条" in html and "第 2 / 151 页" in html
    assert "绘画 &amp; 摄影（301）" in html and 'value="partial" selected' in html
    assert f'value="{FOLDER}" selected' in html and "笔记 &lt;标题&gt;" in html
    for path in ("/items/" + ITEM, "/search", "/ask"):
        assert PARAMS in links(html, path)
    assert dict(PARAMS, page="3") in links(html, "/items")
    assert len(list(links(html, "/items"))) <= 9


def test_out_of_range_page_and_empty_results(client, monkeypatch):
    query = Mock(return_value=[dict(total=5, **HIT, collected_at=None)])
    monkeypatch.setattr(library, "fetch_all", query)
    html = client.get("/items", params=dict(PARAMS, page="999")).text
    assert "第 5–5 条" in html and 'rel="next"' not in html
    assert dict(PARAMS, page="3") in links(html, "/items/" + ITEM)
    query.return_value = [dict(total=0, item_id=None)]
    html = client.get("/items", params={"page_size": 1, "tag": "空"}).text
    assert "共 0 条" in html and "item-card" not in html
    assert "GREATEST(total - 1, 0)" in query.call_args.args[0]


@pytest.mark.parametrize("mode", ["lexical", "hybrid", "vector"])
def test_search_and_ask_forward_same_scope(client, monkeypatch, mode):
    params = dict(PARAMS, mode=mode)
    if mode == "lexical":
        del params["mode"]
    search = Mock(return_value=dict(mode_used=mode, hits=[HIT]))
    answer = Mock(return_value=dict(answer_md="答复 [1] <script> [9]", grounded=True,
                                    citations=[dict(**HIT, n=1, quote="引用 <原文>")]))
    monkeypatch.setattr(main, "search", search)
    monkeypatch.setattr(main.rag, "answer", answer)
    html = client.get("/search", params=dict(params, q=" 显存 "), headers=HX).text
    search.assert_called_once_with("显存", limit=20, **dict(SCOPE, mode=mode))
    assert 'id="search-results"' in html and "<!doctype" not in html
    assert "<mark>显存</mark> &lt;片段&gt;" in html and "p=2&amp;t=0" in html
    assert dict(params, q="显存") in links(html, "/items/" + ITEM)
    assert params in links(html, "/ask")
    html = client.get("/ask", params=dict(params, question=" 问题 & 更多 "), headers=HX).text
    answer.assert_called_once_with("问题 & 更多", scope=dict(SCOPE, mode=mode))
    assert 'id="answer"' in html and "<!doctype" not in html
    assert 'href="#cite-1"' in html and 'id="cite-1"' in html and 'href="#cite-9"' not in html
    assert "引用 &lt;原文&gt;" in html and "&lt;script&gt;" in html and "p=2&amp;t=0" in html
    assert dict(params, q="问题 & 更多") in links(html, "/search")
    assert params in links(html, "/items/" + ITEM)


@pytest.mark.parametrize("path,key", [("/ask", "question"), ("/search", "q")])
def test_full_form_history_and_empty_input(client, path, key):
    html = client.get(path, params={**PARAMS, key: "  "},
                      headers={**HX, "HX-History-Restore-Request": "true"}).text
    assert "<!doctype html>" in html and f'hx-get="{path}"' in html
    assert 'hx-swap="outerHTML"' in html and 'value="hybrid" selected' in html
    assert f'value="{FOLDER}" selected' in html and 'name="date_to"' in html
    assert "输入" in html


@pytest.mark.parametrize("params", [dict(date_from="2026-02-30"), dict(collection_id="wrong"),
                                    dict(date_to="2025-12-31"), dict(mode="other"), dict(tag="\x00")])
def test_invalid_scope_never_triggers_retrieval(client, params):
    html = client.get("/ask", params={**PARAMS, **params, "question": "测试"}, headers=HX).text
    assert 'class="notice"' in html and "没有可核对的出处" not in html


@pytest.mark.parametrize("path,key", [("/ask", "question"), ("/search", "q")])
def test_too_long_input_never_triggers_retrieval(client, path, key):
    html = client.get(path, params={key: "x" * 2001}, headers=HX).text
    assert "不超过 2000 字" in html


def test_empty_search_and_ungrounded_answer(client, monkeypatch):
    search = Mock(return_value=dict(hits=[], mode_used="lexical_only"))
    answer = Mock(return_value=dict(answer_md="资料中未找到相关依据。", citations=[], grounded=False,
                                    retrieval={"mode": "lexical_only", "hits": 0}))
    monkeypatch.setattr(main, "search", search)
    monkeypatch.setattr(main.rag, "answer", answer)
    html = client.get("/search", params={"q": "测试", "tag": " "}).text
    assert "没有匹配的内容" in html and html.count('id="search-results"') == 1
    search.assert_called_once_with("测试", limit=20, mode="lexical")
    html = client.get("/ask", params={"question": "测试", "collection_id": ""}).text
    assert "没有可核对的出处" in html and html.count('id="answer"') == 1
    answer.assert_called_once_with("测试", scope={"mode": "lexical"})


def test_failure_does_not_echo_internal_error(client, monkeypatch):
    monkeypatch.setattr(main, "search", Mock(side_effect=RuntimeError("private detail")))
    html = client.get("/search", params={"q": "x"}, headers=HX).text
    assert "检索暂时不可用" in html and "private detail" not in html and "没有匹配" not in html


def test_detail_back_links_and_tag_reset(client, monkeypatch):
    monkeypatch.setattr(main.repo, "get_item", lambda _: dict(**HIT, tags=["新标签"], state="ready",
                                                            url="javascript:void(0)", collected_at=None))
    monkeypatch.setattr(main, "fetch_one", lambda *_: dict(published_revision=1, platform="bilibili"))
    monkeypatch.setattr(main.repo, "current_card", lambda _: None)
    monkeypatch.setattr(main.repo, "list_blocks", lambda *_: [])
    monkeypatch.setattr(main.repo, "stage_state", lambda *_: {})
    html = client.get("/items/" + ITEM, params=dict(PARAMS, q="显存")).text
    assert dict(PARAMS, q="显存") in links(html, "/search")
    assert PARAMS in links(html, "/items")
    assert dict(SCOPE, state="partial", page_size="2", tag="新标签") in links(html, "/items")
    assert "javascript:" not in html
    assert client.get("/items/invalid").status_code == 404
