"""MCP five-tool contract (plan §9.5 / M3.3).

Read paths run against the real api through FastAPI's TestClient (so the tools are
exercised end to end, minus the transport); write / ask paths use a mock transport so
no test ever depends on the gateway or mutates tags.
"""
from __future__ import annotations

import json

import httpx
import pytest
from fastapi.testclient import TestClient

from app import mcp_server as M
from app.main import app as fastapi_app

EXPECTED_CITATION_KEYS = {
    "n", "chunk_id", "item_id", "title", "platform", "url", "start_ms", "end_ms",
    "time_label", "timestamp_url", "quote", "doc_type", "score", "quote_verified",
    "external_timestamp_supported",
}


@pytest.fixture()
def api(migrated):
    client = TestClient(fastapi_app)
    yield M.ApiClient(base_url="http://testserver", token="test-token", client=client)


@pytest.fixture()
def seeded_api(seeded):
    client = TestClient(fastapi_app)
    yield M.ApiClient(base_url="http://testserver", token="test-token", client=client)


def _mock_api(handler):
    client = httpx.Client(transport=httpx.MockTransport(handler), base_url="http://api")
    return M.ApiClient(base_url="http://api", token="t", client=client)


def _first_item_id(api: M.ApiClient) -> str:
    """An item that definitely has a current card *and* a transcript.

    Not `tool_list(limit=1)[0]`: the api orders by collected_at DESC, so whatever was
    inserted most recently wins. That is a fixture row during the A5 perf run (2000
    items, no cards), and it was a spool leftover once before that. Ask the database
    for an item that actually satisfies the assertions instead of hoping page 1 does.
    """
    from app.db import fetch_one

    row = fetch_one(
        """
        SELECT i.id
        FROM bdf.items i
        JOIN bdf.cards c
          ON c.item_id = i.id AND c.is_current AND c.data_revision = i.published_revision
        WHERE EXISTS (
            SELECT 1 FROM bdf.blocks b
            WHERE b.item_id = i.id AND b.revision = i.published_revision
              AND b.kind IN ('asr', 'cc', 'ai_subtitle')
        )
        ORDER BY i.first_seen_at
        LIMIT 1
        """
    )
    assert row, "the seeded fixture must provide an item with a card and a transcript"
    return str(row["id"])


# ------------------------------------------------------------------- search
def test_search_returns_the_section_9_5_shape(seeded_api):
    out = M.tool_search(seeded_api, "显存", limit=3)

    assert set(out) == {"results", "count", "has_more", "took_ms", "mode_used"}
    assert out["mode_used"] == "lexical_only"
    assert out["count"] == len(out["results"]) <= 3
    assert isinstance(out["has_more"], bool) and out["took_ms"] >= 0
    hit = out["results"][0]
    assert set(hit) == {"item_id", "title", "platform", "url", "published_at", "tags",
                        "score", "snippet", "citation"}
    assert set(hit["citation"]) == EXPECTED_CITATION_KEYS
    assert hit["citation"]["n"] == 1
    assert hit["citation"]["item_id"] == hit["item_id"]
    assert hit["citation"]["quote_verified"] is True
    assert hit["citation"]["external_timestamp_supported"] == (hit["platform"] == "bilibili")


def test_search_offset_walks_the_result_set(seeded_api):
    page1 = M.tool_search(seeded_api, "显存", limit=1, offset=0)
    page2 = M.tool_search(seeded_api, "显存", limit=1, offset=1)
    if page1["results"] and page2["results"]:
        assert page1["results"][0]["citation"]["n"] == 1
        assert page2["results"][0]["citation"]["n"] == 1  # numbering is per page


@pytest.mark.parametrize("limit", [0, -1, 51, 500])
def test_search_limit_is_capped_at_50(api, limit):
    with pytest.raises(ValueError, match="1..50"):
        M.tool_search(api, "x", limit=limit)


@pytest.mark.parametrize("mode", ["vector", "hybrid"])
def test_search_semantic_modes_return_synonyms(seeded_api, mode):
    out = M.tool_search(seeded_api, "VRAM", mode=mode, tags=["显存"])
    assert out["mode_used"] == mode
    assert out["count"] == len(out["results"]) > 0
    assert any("显存" in hit["citation"]["quote"] for hit in out["results"])


def test_search_rejects_unknown_mode(api):
    with pytest.raises(ValueError, match="auto/lexical/vector/hybrid.*semantic"):
        M.tool_search(api, "x", mode="semantic")


def test_search_requires_a_query(api):
    with pytest.raises(ValueError, match="query"):
        M.tool_search(api, "   ")


def test_search_filter_fan_out_is_bounded(api):
    with pytest.raises(ValueError, match="组合数"):
        M.tool_search(api, "x", platforms=["bilibili", "douyin", "other"],
                      folder_ids=["a", "b", "c"], tags=["t1", "t2"])


# ---------------------------------------------------------------------- get
def test_get_returns_item_card_ten_fields_and_sections(seeded_api):
    item_id = _first_item_id(seeded_api)
    out = M.tool_get(seeded_api, item_id, include=["card", "transcript", "ocr", "links", "comments"])

    assert set(out) >= {"item", "card", "transcript", "ocr", "links", "comments"}
    assert out["item"]["item_id"] == item_id
    assert set(out["card"]) == set(M.CARD_FIELDS)
    assert isinstance(out["transcript"], list)
    assert out["comments"] == [] and out["images"] if "images" in out else True


def test_get_defaults_to_card_only(seeded_api):
    out = M.tool_get(seeded_api, _first_item_id(seeded_api))
    assert set(out) == {"item", "card"}


def test_get_rejects_unknown_include(api):
    with pytest.raises(ValueError, match="include"):
        M.tool_get(api, "x", include=["everything"])


def test_get_max_chars_env_is_a_hard_ceiling(seeded_api, monkeypatch):
    monkeypatch.setenv("MCP_GET_MAX_CHARS", "400")
    assert M.get_max_chars() == 400
    item_id = _first_item_id(seeded_api)
    out = M.tool_get(seeded_api, item_id, include=["card", "transcript"], max_chars=12000)
    size = len(json.dumps(out, ensure_ascii=False))
    assert size <= 400, size
    assert out.get("truncated") is True


def test_get_max_chars_default_is_12000(monkeypatch):
    monkeypatch.delenv("MCP_GET_MAX_CHARS", raising=False)
    assert M.get_max_chars() == 12000


# --------------------------------------------------------------------- list
def test_list_returns_the_section_9_5_shape(seeded_api):
    out = M.tool_list(seeded_api, limit=2)

    assert set(out) == {"items", "count", "next_cursor"}
    assert out["count"] == len(out["items"]) <= 2
    row = out["items"][0]
    assert set(row) == {"item_id", "title", "platform", "folder", "published_at",
                        "duration_sec", "tags", "url", "citation"}
    assert set(row["citation"]) == EXPECTED_CITATION_KEYS
    assert isinstance(row["duration_sec"], int)
    assert row["citation"]["chunk_id"] is None


def test_list_cursor_pages_do_not_overlap(seeded_api):
    page1 = M.tool_list(seeded_api, limit=2)
    assert page1["next_cursor"], "more than two items are seeded"
    page2 = M.tool_list(seeded_api, limit=2, cursor=page1["next_cursor"])
    ids1 = {i["item_id"] for i in page1["items"]}
    ids2 = {i["item_id"] for i in page2["items"]}
    assert ids1 and ids2 and not (ids1 & ids2)


def test_list_sort_by_title_is_ordered(seeded_api):
    titles = [i["title"] for i in M.tool_list(seeded_api, limit=5, sort="title")["items"]]
    assert titles == sorted(titles)


@pytest.mark.parametrize("limit", [0, 101])
def test_list_limit_is_capped_at_100(api, limit):
    with pytest.raises(ValueError, match="1..100"):
        M.tool_list(api, limit=limit)


def test_list_folder_ids_filter_is_applied_server_side(seeded_api):
    """folder_ids used to be refused outright because /items had no collection filter.

    The api now exposes collection_id, so the filter is real. What matters is that it
    is applied *server-side*: a client-side filter over one page silently returns the
    wrong set as soon as the corpus outgrows the page.
    """
    import app.db as _db

    col = _db.fetch_one(
        "SELECT id, name FROM bdf.collections WHERE platform_collection_id = %s",
        ("demo_bilibili",),
    )
    assert col, "seed must provide the demo_bilibili collection"

    out = M.tool_list(seeded_api, folder_ids=[str(col["id"])], limit=20)
    assert out["items"], "folder_ids filter returned nothing"
    for item in out["items"]:
        assert item.get("folder") == col["name"], (
            f"{item.get('title')!r} is not in {col['name']!r}"
        )


def test_list_rejects_a_broken_cursor(api):
    with pytest.raises(ValueError, match="cursor"):
        M.tool_list(api, cursor="not-a-cursor")


def test_list_tag_filter_is_any_of(seeded_api):
    tagged = M.tool_list(seeded_api, tags=["显存"], limit=10)["items"]
    assert tagged
    assert all("显存" in i["tags"] for i in tagged)


# --------------------------------------------------------------------- tags
def test_tags_list_shape(seeded_api):
    out = M.tool_tags(seeded_api, "list", limit=5)
    assert set(out) == {"tags"}
    assert out["tags"] and set(out["tags"][0]) == {"tag", "count"}
    assert len(out["tags"]) <= 5


@pytest.mark.parametrize("limit", [0, 501])
def test_tags_limit_is_capped_at_500(api, limit):
    with pytest.raises(ValueError, match="1..500"):
        M.tool_tags(api, "list", limit=limit)


def test_tag_writes_are_refused_when_mcp_allow_write_is_zero(api, monkeypatch):
    monkeypatch.setenv("MCP_ALLOW_WRITE", "0")
    assert M.allow_write() is False
    with pytest.raises(M.WriteDisabled, match="MCP_ALLOW_WRITE=0"):
        M.tool_tags(api, "rename", source="显存", target="VRAM")
    with pytest.raises(M.WriteDisabled, match="MCP_ALLOW_WRITE=0"):
        M.tool_tags(api, "merge", sources=["显存"], target="VRAM")


def test_tag_rename_calls_patch_when_writes_are_allowed(monkeypatch):
    monkeypatch.setenv("MCP_ALLOW_WRITE", "1")
    seen = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["method"] = request.method
        seen["path"] = request.url.path
        seen["body"] = json.loads(request.content.decode())
        return httpx.Response(200, json={"ok": True, "affected": 3, "name": "VRAM"})

    out = M.tool_tags(_mock_api(handler), "rename", source="显存", target="VRAM")
    assert seen["method"] == "PATCH"
    assert seen["path"].startswith("/api/v1/tags/")
    assert seen["body"] == {"name": "VRAM"}
    assert out == {"ok": True, "affected": 3, "target": "VRAM"}


def test_tag_merge_calls_post_when_writes_are_allowed(monkeypatch):
    monkeypatch.setenv("MCP_ALLOW_WRITE", "1")
    seen = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["method"] = request.method
        seen["path"] = request.url.path
        seen["body"] = json.loads(request.content.decode())
        return httpx.Response(200, json={"ok": True, "affected": 2, "target": "VRAM"})

    out = M.tool_tags(_mock_api(handler), "merge", sources=["显存", "量化"], target="VRAM")
    assert seen["method"] == "POST" and seen["path"] == "/api/v1/tags/merge"
    assert seen["body"] == {"target": "VRAM", "sources": ["显存", "量化"]}
    assert out["affected"] == 2 and out["target"] == "VRAM"


def test_tag_writes_validate_their_arguments(monkeypatch):
    monkeypatch.setenv("MCP_ALLOW_WRITE", "1")
    api = _mock_api(lambda r: httpx.Response(200, json={"ok": True}))
    with pytest.raises(ValueError, match="source"):
        M.tool_tags(api, "rename", target="VRAM")
    with pytest.raises(ValueError, match="sources"):
        M.tool_tags(api, "merge", target="VRAM")


def test_unknown_tag_action_is_rejected(api):
    with pytest.raises(ValueError, match="list/rename/merge"):
        M.tool_tags(api, "delete")


# ---------------------------------------------------------------------- ask
def test_ask_returns_the_section_9_5_shape():
    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url.path == "/api/v1/ask"
        body = json.loads(request.content.decode())
        assert body["stream"] is False and body["top_k"] == 3
        return httpx.Response(200, json={
            "answer_md": "先降分辨率 [1]",
            "citations": [{"n": 1, "item_id": "abc"}],
            "confidence": "medium",
            "grounded": True,
            "degraded": None,
            "model": "test-model",
            "retrieval": {"mode": "lexical_only", "hits": 2},
        })

    out = M.tool_ask(_mock_api(handler), "显存不够先做什么", top_k=3, conversation_id="conv-1")
    assert set(out) == {"answer_md", "citations", "confidence", "grounded", "degraded",
                        "conversation_id", "message_id", "model", "retrieval"}
    assert out["conversation_id"] == "conv-1"
    assert out["message_id"]
    assert set(out["retrieval"]) == {"mode", "hits", "took_ms"}
    assert out["retrieval"]["mode"] == "lexical_only" and out["retrieval"]["hits"] == 2
    assert out["grounded"] is True and out["confidence"] == "medium"


def test_ask_generates_a_conversation_id_when_absent():
    api = _mock_api(lambda r: httpx.Response(200, json={"answer_md": "x", "retrieval": {}}))
    out = M.tool_ask(api, "问题")
    assert out["conversation_id"] and out["message_id"]
    assert out["conversation_id"] != out["message_id"]


def test_ask_degrades_instead_of_hanging_on_timeout():
    def handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ReadTimeout("too slow", request=request)

    out = M.tool_ask(_mock_api(handler), "问题")
    assert out["degraded"] == "timeout"
    assert out["grounded"] is False and out["confidence"] == "none"
    assert out["citations"] == [] and out["retrieval"]["hits"] == 0
    assert M.ASK_TIMEOUT_S == 130.0


@pytest.mark.parametrize("top_k", [0, 21, 100])
def test_ask_top_k_is_capped_at_20(api, top_k):
    with pytest.raises(ValueError, match="1..20"):
        M.tool_ask(api, "问题", top_k=top_k)


def test_ask_requires_a_question(api):
    with pytest.raises(ValueError, match="question"):
        M.tool_ask(api, "")


# ------------------------------------------------------------- client/config
def test_api_errors_carry_status_and_detail():
    api = _mock_api(lambda r: httpx.Response(503, json={"detail": {"code": "ask_failed"}}))
    with pytest.raises(M.ApiError) as err:
        M.tool_ask(api, "问题")
    assert err.value.status == 503
    assert err.value.detail == {"code": "ask_failed"}


def test_unreachable_api_is_reported_as_such():
    def handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("refused", request=request)

    with pytest.raises(M.ApiError, match="不可达"):
        M.tool_search(_mock_api(handler), "x")


def test_internal_token_prefers_the_file_env(monkeypatch, tmp_path):
    secret = tmp_path / "internal_token"
    secret.write_text("from-file\n", encoding="utf-8")
    monkeypatch.delenv("MCP_INTERNAL_TOKEN", raising=False)
    monkeypatch.setenv("INTERNAL_TOKEN_FILE", str(secret))
    assert M.internal_token() == "from-file"


def test_internal_token_env_wins(monkeypatch, tmp_path):
    secret = tmp_path / "internal_token"
    secret.write_text("from-file", encoding="utf-8")
    monkeypatch.setenv("INTERNAL_TOKEN_FILE", str(secret))
    monkeypatch.setenv("MCP_INTERNAL_TOKEN", "from-env")
    assert M.internal_token() == "from-env"


def test_api_base_url_default_and_override(monkeypatch):
    monkeypatch.delenv("MCP_API_BASE_URL", raising=False)
    monkeypatch.delenv("API_BASE_URL", raising=False)
    assert M.api_base_url() == "http://api:8088"
    monkeypatch.setenv("API_BASE_URL", "http://api:8088/")
    assert M.api_base_url() == "http://api:8088"
    monkeypatch.setenv("MCP_API_BASE_URL", "http://127.0.0.1:8088")
    assert M.api_base_url() == "http://127.0.0.1:8088"


def test_client_sends_the_bearer_token():
    seen = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["auth"] = request.headers.get("authorization")
        return httpx.Response(200, json={"tags": []})

    M.tool_tags(_mock_api(handler), "list")
    assert seen["auth"] == "Bearer t"


# ------------------------------------------------------------------- server
def test_server_exposes_exactly_the_five_tools(api):
    pytest.importorskip("mcp")
    import anyio

    server = M.build_server(api)

    async def go():
        tools = await server.list_tools()
        assert [t.name for t in tools] == ["search", "get", "list", "tags", "ask"]
        schema = {t.name: (t.input_schema if hasattr(t, "input_schema") else t.inputSchema)
                  for t in tools}
        assert schema["search"]["properties"]["limit"]["maximum"] == 50
        assert schema["list"]["properties"]["limit"]["maximum"] == 100
        assert schema["tags"]["properties"]["limit"]["maximum"] == 500
        assert schema["ask"]["properties"]["top_k"]["maximum"] == 20
        assert "query" in schema["search"]["required"]
        assert "item_id" in schema["get"]["required"]
        assert "question" in schema["ask"]["required"]

    anyio.run(go)


def test_tool_errors_keep_their_message(api):
    pytest.importorskip("mcp")
    import anyio
    from mcp.server.mcpserver.exceptions import ToolError

    server = M.build_server(api)

    async def go():
        # runtime guard: the message must survive to the client
        with pytest.raises(ToolError) as err:
            await server.call_tool("search", {"query": "x", "mode": "semantic"})
        assert "auto/lexical/vector/hybrid" in str(err.value)
        assert "semantic" in str(err.value)
        # schema guard: the declared bounds reject before the body runs
        with pytest.raises(Exception) as bound:
            await server.call_tool("search", {"query": "x", "limit": 99})
        assert "50" in str(bound.value)

    anyio.run(go)


def test_streamable_http_app_serves_mcp_and_healthz(api):
    pytest.importorskip("mcp")
    server = M.build_server(api)
    app = server.streamable_http_app(streamable_http_path="/mcp", stateless_http=True)
    paths = {getattr(r, "path", None) for r in app.routes}
    assert "/mcp" in paths and "/healthz" in paths


def test_bearer_middleware_guards_mcp_but_not_healthz():
    import anyio

    async def dummy(scope, receive, send):
        await send({"type": "http.response.start", "status": 200, "headers": []})
        await send({"type": "http.response.body", "body": b"ok"})

    mw = M.BearerAuthMiddleware(dummy, "secret")

    async def call(path: str, headers: dict) -> int:
        scope = {
            "type": "http",
            "path": path,
            "headers": [(k.lower().encode(), v.encode()) for k, v in headers.items()],
        }
        sent: list[dict] = []

        async def receive():
            return {"type": "http.request", "body": b"", "more_body": False}

        async def send(msg):
            sent.append(msg)

        await mw(scope, receive, send)
        return sent[0]["status"]

    async def go():
        assert await call("/healthz", {}) == 200
        assert await call("/mcp", {}) == 401
        assert await call("/mcp", {"Authorization": "Bearer wrong"}) == 401
        assert await call("/mcp", {"Authorization": "Bearer secret"}) == 200

    anyio.run(go)
