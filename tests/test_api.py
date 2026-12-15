"""API-level tests. Uses FastAPI's TestClient against the real DB."""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_healthz():
    r = client.get("/healthz")
    assert r.status_code == 200
    assert r.json()["ok"] is True


def test_readyz_reports_deps():
    r = client.get("/readyz")
    assert r.status_code == 200
    body = r.json()
    assert "db" in body and "redis" in body


def test_status_summary(seeded):
    r = client.get("/api/v1/status/summary")
    assert r.status_code == 200
    body = r.json()
    assert body["items"]["total"] >= 4
    assert set(body["queues"]) == {"collect", "media", "index"}


@pytest.mark.parametrize("path", ["/", "/items", "/search", "/ask", "/overview", "/tasks", "/setup"])
def test_pages_render(path):
    r = client.get(path)
    assert r.status_code == 200
    assert "收藏夹" in r.text


def test_search_api(seeded):
    r = client.get("/api/v1/search", params={"q": "显存", "k": 5})
    assert r.status_code == 200
    body = r.json()
    assert body["mode_used"] == "lexical_only"
    assert body["degraded"] is None
    assert body["hits"]
    h = body["hits"][0]
    assert {"chunk_id", "item_id", "title", "platform", "url", "snippet", "score"} <= set(h)


def test_search_supports_semantic_modes(seeded):
    for mode in ("vector", "hybrid"):
        r = client.get("/api/v1/search", params={"q": "显存", "mode": mode})
        assert r.status_code == 200
        assert r.json()["hits"]
    assert client.get("/api/v1/search", params={"q": "显存", "mode": "bad"}).status_code == 400



def _seeded_item_id() -> str:
    """挑一条确定同时有卡片和字幕的条目。

    不能用 items[0]：v_api_items 按时间倒序返回，任何后来插入的条目
    （spool 回放、手工验证脚本、别的测试造的数据）都会排到前面，
    而那些条目没有 card / transcript，断言就会假红。
    实测被坑过两次：一次是一条 spool 回放残留，一次是 A5 的 4 万 chunk 夹具
    —— 2000 条夹具条目把 limit=50 的翻页窗口整个占满，翻页找也没用。
    所以直接问数据库要，不走「按时间翻页」这条脆弱的路。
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
    if not row:
        raise AssertionError("没有同时具备 card 与 transcript 的条目，seed 是否没跑？")
    return str(row["id"])

def test_items_api(seeded):
    r = client.get("/api/v1/items", params={"limit": 5})
    assert r.status_code == 200
    items = r.json()["items"]
    assert items
    item_id = _seeded_item_id()

    r2 = client.get(f"/api/v1/items/{item_id}", params={"include": "metadata,card,transcript"})
    assert r2.status_code == 200
    body = r2.json()
    assert body["item"]["item_id"] == item_id
    assert body["card"] is not None
    assert isinstance(body["transcript"], list)


def test_transcript_formats(seeded):
    item_id = _seeded_item_id()
    srt = client.get(f"/api/v1/items/{item_id}/transcript", params={"format": "srt"})
    assert srt.status_code == 200
    assert "-->" in srt.text
    vtt = client.get(f"/api/v1/items/{item_id}/transcript", params={"format": "vtt"})
    assert vtt.text.startswith("WEBVTT")


def test_tags_api(seeded):
    r = client.get("/api/v1/tags", params={"limit": 10})
    assert r.status_code == 200
    assert isinstance(r.json()["tags"], list)


def test_jobs_api(migrated):
    r = client.get("/api/v1/jobs", params={"limit": 10})
    assert r.status_code == 200
    assert isinstance(r.json()["jobs"], list)


def test_item_page_renders_card(seeded):
    item_id = _seeded_item_id()
    r = client.get(f"/items/{item_id}")
    assert r.status_code == 200
    assert "核心要点" in r.text or "字幕" in r.text


def test_search_page_renders_hits(seeded):
    r = client.get("/search", params={"q": "显存"})
    assert r.status_code == 200
    assert "结果" in r.text


def test_setup_conflicts_when_configured(migrated):
    from app.store import repo

    if not repo.get_setting("auth"):
        pytest.skip("password not configured")
    r = client.post("/setup", data={"password": "another-password"})
    assert r.status_code in (303, 409, 400)


def test_auth_login_rejects_bad_password(migrated):
    from app.store import repo

    if not repo.get_setting("auth"):
        pytest.skip("owner not configured")
    r = client.post("/api/v1/auth/login", json={"password": "definitely-wrong"})
    assert r.status_code == 401
