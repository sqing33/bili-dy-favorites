"""Collect page backend: aggregated state, collector proxies, run state derivation.

The API routes use `_require_owner`; Starlette's default TestClient peer is
"testclient", which app.lan treats as trusted loopback, so the 401 test uses a
LAN peer (with an allowed Host) to exercise the real auth dependency.
"""
from __future__ import annotations

import json

import httpx
import pytest
from fastapi.testclient import TestClient

import app.main as main
from app.config import Settings, get_settings
from app.main import _derive_run_state, app


def _lan_client() -> TestClient:
    """Non-loopback client that passes the LAN gate but not owner auth."""
    return TestClient(app, base_url="http://192.168.1.102",
                      client=("192.168.1.50", 50000))


def _owner_headers() -> dict[str, str]:
    return {"Authorization": f"Bearer {get_settings().internal_token}"}


def _mock_httpx(monkeypatch, handler):
    """Route every httpx.Client created by app.main through a MockTransport."""
    real_client = httpx.Client

    def factory(*args, **kwargs):
        kwargs.pop("timeout", None)
        return real_client(transport=httpx.MockTransport(handler), **kwargs)

    monkeypatch.setattr(main.httpx, "Client", factory)


# ------------------------------------------------------------------ state auth
def test_collect_state_requires_owner():
    r = _lan_client().get("/api/v1/collect/state")
    assert r.status_code == 401
    assert r.json()["detail"] == "unauthorized"


def test_collect_state_survives_unreachable_collectors(monkeypatch):
    def refused(*args, **kwargs):
        raise main.CollectorError("ConnectError: connection refused")

    monkeypatch.setattr(main, "_collector_call", refused)
    r = _lan_client().get("/api/v1/collect/state", headers=_owner_headers())

    assert r.status_code == 200
    body = r.json()
    assert body["bilibili"]["collector_ok"] is False
    assert "connection refused" in body["bilibili"]["error"]
    assert body["bilibili"]["session"] is None
    assert body["bilibili"]["folders"] == []
    assert body["douyin"]["collector_ok"] is False
    assert body["douyin"]["login"]["status"] == "missing"
    assert body["douyin"]["login"]["message"] == "抖音采集器未运行"
    assert body["douyin"]["login"]["novnc_url"] == (
        "http://192.168.1.102:6081/vnc.html?autoconnect=1&resize=scale")
    # DB-backed sections still render normally.
    for key in ("collections", "runs", "accounts", "quota"):
        assert isinstance(body[key], list)
    # The token is only ever sent on the wire, never reflected back.
    assert get_settings().internal_token not in r.text


def test_collect_state_skips_folders_when_logged_out(monkeypatch):
    calls: list[str] = []

    def fake_call(method, base_url, path, *, body=None):
        calls.append(path)
        if path.endswith("/session"):
            return {"logged_in": False}
        if path.endswith("/login/status"):
            return {"status": "missing", "novnc_url": "http://127.0.0.1:6081/vnc.html?x=1"}
        raise AssertionError(f"unexpected collector call: {path}")

    monkeypatch.setattr(main, "_collector_call", fake_call)
    r = _lan_client().get("/api/v1/collect/state", headers=_owner_headers())

    assert r.status_code == 200
    assert calls == ["/api/v1/bili/session", "/api/v1/douyin/login/status"]
    assert r.json()["bilibili"] == {
        "collector_ok": True, "error": None,
        "session": {"logged_in": False}, "folders": [],
    }
    # 127.0.0.1 必须换成浏览器实际访问的 LAN 地址，否则扫码页指向用户自己的电脑。
    assert r.json()["douyin"]["login"]["novnc_url"] == "http://192.168.1.102:6081/vnc.html?x=1"


# --------------------------------------------------------------- proxy routes
def test_bili_qr_proxy_forwards_token_and_body(monkeypatch):
    seen: dict = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["method"] = request.method
        seen["path"] = request.url.path
        seen["token"] = request.headers.get("x-internal-token")
        return httpx.Response(200, json={
            "qrcode_key": "qk-123", "qr_png_base64": "iVBORw0KGgo=", "expires_in": 180,
        })

    _mock_httpx(monkeypatch, handler)
    r = TestClient(app).post("/api/v1/collect/bili/login/qr")

    assert r.status_code == 200
    assert r.json()["qrcode_key"] == "qk-123"
    assert seen == {
        "method": "POST",
        "path": "/api/v1/bili/login/qr",
        "token": get_settings().internal_token,
    }


def test_proxy_route_maps_collector_failure_to_502(monkeypatch):
    def handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("connection refused", request=request)

    _mock_httpx(monkeypatch, handler)
    r = TestClient(app).get("/api/v1/collect/bili/folders")

    assert r.status_code == 502
    assert "ConnectError" in r.json()["detail"]


def test_douyin_login_proxy_rewrites_novnc_host(monkeypatch):
    monkeypatch.setattr(
        main, "_collector_call",
        lambda *a, **k: {"status": "pending", "novnc_url": "http://localhost:6081/vnc.html"})
    r = _lan_client().get("/api/v1/collect/douyin/login", headers=_owner_headers())
    assert r.status_code == 200
    assert r.json()["novnc_url"] == "http://192.168.1.102:6081/vnc.html"


def test_douyin_login_falls_back_when_collector_is_down(monkeypatch):
    def handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("connection refused", request=request)

    _mock_httpx(monkeypatch, handler)
    r = _lan_client().get("/api/v1/collect/douyin/login", headers=_owner_headers())

    assert r.status_code == 200
    assert r.json() == {
        "status": "missing", "message": "抖音采集器未运行",
        "novnc_url": "http://192.168.1.102:6081/vnc.html?autoconnect=1&resize=scale",
    }


def test_douyin_login_restart_is_unavailable_without_local_script(monkeypatch):
    monkeypatch.setattr(main, "_douyin_login_script", lambda: None)
    r = _lan_client().post("/api/v1/collect/douyin/login/restart",
                           headers=_owner_headers())
    assert r.status_code == 409
    assert "不支持网页重启" in r.json()["detail"]


def test_douyin_login_restart_runs_fixed_script(monkeypatch, tmp_path):
    script = tmp_path / "run-douyin-login.sh"
    script.write_text("#!/bin/sh\n", encoding="utf-8")
    seen: dict = {}

    class _Proc:
        returncode = 0
        stdout = ""
        stderr = ""

    def fake_run(argv, **kwargs):
        seen["argv"] = argv
        return _Proc()

    monkeypatch.setattr(main, "_douyin_login_script", lambda: script)
    monkeypatch.setattr(main.subprocess, "run", fake_run)

    r = _lan_client().post("/api/v1/collect/douyin/login/restart",
                           headers=_owner_headers())
    assert r.status_code == 200
    assert r.json()["ok"] is True
    assert seen["argv"] == [str(script), "restart"]


def test_douyin_login_restart_reports_script_failure(monkeypatch, tmp_path):
    script = tmp_path / "run-douyin-login.sh"
    script.write_text("#!/bin/sh\n", encoding="utf-8")

    class _Proc:
        returncode = 2
        stdout = ""
        stderr = "xvfb not found\n"

    monkeypatch.setattr(main, "_douyin_login_script", lambda: script)
    monkeypatch.setattr(main.subprocess, "run", lambda *a, **k: _Proc())

    r = _lan_client().post("/api/v1/collect/douyin/login/restart",
                           headers=_owner_headers())
    assert r.status_code == 500
    assert "xvfb not found" in r.json()["detail"]


# --------------------------------------------------------- run state derivation
@pytest.mark.parametrize("counts,expected", [
    (dict(total=0, done=0, failed=0, blocked=0, cancelled=0, running=0, queued=0), "queued"),
    (dict(total=5, done=2, failed=0, blocked=0, cancelled=0, running=0, queued=3), "running"),
    (dict(total=5, done=2, failed=0, blocked=0, cancelled=0, running=1, queued=0), "running"),
    (dict(total=5, done=3, failed=2, blocked=0, cancelled=0, running=0, queued=0), "partial"),
    (dict(total=5, done=1, failed=0, blocked=4, cancelled=0, running=0, queued=0), "partial"),
    (dict(total=3, done=0, failed=1, blocked=0, cancelled=2, running=0, queued=0), "failed"),
    (dict(total=4, done=4, failed=0, blocked=0, cancelled=0, running=0, queued=0), "done"),
])
def test_derive_run_state(counts, expected):
    assert _derive_run_state(**counts) == expected


def test_collect_runs_and_sync_status_use_job_counts(migrated):
    from app.db import execute, fetch_one

    run = fetch_one(
        "INSERT INTO bdf.platform_runs (platform, mode) VALUES ('bilibili','incremental') "
        "RETURNING id"
    )
    run_id = str(run["id"])
    for status in ("done", "running", "queued"):
        execute(
            "INSERT INTO bdf.jobs (dedupe_key, type, queue, platform, stage, status, payload) "
            "VALUES (%s,'ingest.item','collect','bilibili','discover',%s,%s)",
            (f"test:{run_id}:{status}", status, json.dumps({"run_id": run_id})),
        )

    client = TestClient(app)
    runs = client.get("/api/v1/collect/runs").json()
    mine = next(r for r in runs if r["id"] == run_id)
    assert mine["status"] == "running"
    assert {k: mine[k] for k in main._JOB_COUNT_KEYS} == {
        "total": 3, "done": 1, "failed": 0, "blocked": 0,
        "cancelled": 0, "running": 1, "queued": 1,
    }
    assert mine["platform"] == "bilibili" and mine["mode"] == "incremental"
    assert mine["created_at"] and mine["updated_at"]

    sync = client.get(f"/api/v1/sync/{run_id}").json()
    assert sync["state"] == "running"
    assert sync["total"] == 3 and sync["done"] == 1 and sync["queued"] == 1


# ------------------------------------------------------- collector token guard
def test_bili_collector_requires_internal_token(monkeypatch):
    from app.collectors import bilibili as bili

    # No cookies -> the route answers locally; no outbound Bilibili request.
    monkeypatch.setattr(bili, "cookies_from_env_or_file", lambda *a, **k: {})
    client = TestClient(bili.app)

    assert client.get("/healthz").status_code == 200
    assert client.get("/api/v1/bili/session").status_code == 401

    r = client.get("/api/v1/bili/session",
                   headers={"X-Internal-Token": bili._s.internal_token})
    assert r.status_code == 200
    assert r.json() == {"logged_in": False}

    wrong = client.get("/api/v1/bili/session",
                       headers={"X-Internal-Token": "definitely-wrong"})
    assert wrong.status_code == 401


def test_douyin_collector_protects_sync_but_not_healthz():
    from app.collectors import douyin as dy

    client = TestClient(dy.app)
    assert client.get("/healthz").status_code == 200
    assert client.post("/api/v1/douyin/sync", json={}).status_code == 401


def test_sync_all_folders_ignores_local_demo_collections(migrated):
    """all_folders must create a folder_id=None discover job even when bdf.collections
    contains demo/stale rows. This is the Douyin first-sync path."""
    from app.db import fetch_all

    client = TestClient(app)
    r = client.post("/api/v1/sync", json={"platforms": ["douyin"], "all_folders": True})

    assert r.status_code == 202
    run_id = r.json()["run_id"]
    jobs = fetch_all(
        "SELECT payload FROM bdf.jobs WHERE payload->>'run_id' = %s", (run_id,))
    assert len(jobs) == 1
    assert jobs[0]["payload"]["folder_id"] is None
    assert jobs[0]["payload"]["mode"] == "incremental"


def test_internal_token_env_wins_over_secret_file(monkeypatch, tmp_path):
    (tmp_path / "internal").mkdir()
    (tmp_path / "internal" / "internal_token").write_text("file-token", encoding="utf-8")
    settings = Settings(secrets_dir=tmp_path)

    monkeypatch.delenv("INTERNAL_TOKEN", raising=False)
    assert settings.internal_token == "file-token"

    monkeypatch.setenv("INTERNAL_TOKEN", "env-token")
    assert settings.internal_token == "env-token"


# ---------------------------------------------------------------- owner login UI
@pytest.mark.parametrize("value,expected", [
    ("/collect", "/collect"),
    ("/tasks?x=1", "/tasks?x=1"),
    (None, "/"),
    ("", "/"),
    ("//evil.example", "/"),
    ("https://evil.example", "/"),
    ("/\\evil", "/"),
])
def test_safe_next(value, expected):
    assert main._safe_next(value) == expected


def test_login_page_redirects_to_setup_when_unconfigured(monkeypatch):
    monkeypatch.setattr(main.auth, "is_configured", lambda: False)
    r = TestClient(app).get("/login", follow_redirects=False)
    assert r.status_code == 303
    assert r.headers["location"] == "/setup"


def test_login_page_renders_when_configured(monkeypatch):
    monkeypatch.setattr(main.auth, "is_configured", lambda: True)
    monkeypatch.setattr(main.auth, "read_cookie", lambda _v: False)
    r = TestClient(app, base_url="http://192.168.1.102",
                   client=("192.168.1.50", 50000)).get("/login?next=/collect")
    assert r.status_code == 200
    assert 'name="next" value="/collect"' in r.text
    assert 'type="password"' in r.text


def test_login_form_sets_session_and_csrf_cookies(monkeypatch):
    monkeypatch.setattr(main.auth, "is_configured", lambda: True)
    monkeypatch.setattr(main.auth, "verify_password", lambda pw: pw == "good")
    monkeypatch.setattr(main.auth, "issue_cookie", lambda: "session-cookie")
    monkeypatch.setattr(main.auth, "issue_csrf", lambda: "csrf-token")
    monkeypatch.setattr(main.auth, "cookie_max_age", lambda: 3600)

    r = TestClient(app, base_url="http://192.168.1.102",
                   client=("192.168.1.50", 50000)).post(
        "/login", data={"password": "good", "next": "/collect"}, follow_redirects=False)
    assert r.status_code == 303
    assert r.headers["location"] == "/collect"
    cookies = r.headers.get_list("set-cookie")
    assert any(c.startswith("bdf_csrf=csrf-token") for c in cookies)
    assert any("session-cookie" in c for c in cookies)


def test_login_form_rejects_bad_password(monkeypatch):
    monkeypatch.setattr(main.auth, "is_configured", lambda: True)
    monkeypatch.setattr(main.auth, "verify_password", lambda _pw: False)
    r = TestClient(app, base_url="http://192.168.1.102",
                   client=("192.168.1.50", 50000)).post(
        "/login", data={"password": "wrong", "next": "/collect"}, follow_redirects=False)
    assert r.status_code == 303
    assert r.headers["location"].startswith("/login?error=1&next=%2Fcollect")


# ------------------------------------------------------------------ setup over LAN
def test_setup_page_is_reachable_from_lan_when_unconfigured(monkeypatch):
    monkeypatch.setattr(main.auth, "is_configured", lambda: False)
    r = _lan_client().get("/setup")
    assert r.status_code == 200
    assert 'action="/setup"' in r.text
    assert 'type="password"' in r.text


def test_setup_post_from_lan_creates_password_and_cookies(monkeypatch):
    seen: dict = {}
    monkeypatch.setattr(main.auth, "is_configured", lambda: False)
    monkeypatch.setattr(main.auth, "setup_owner", lambda pw: seen.update(pw=pw))
    monkeypatch.setattr(main.auth, "issue_cookie", lambda: "session-cookie")
    monkeypatch.setattr(main.auth, "issue_csrf", lambda: "csrf-token")
    monkeypatch.setattr(main.auth, "cookie_max_age", lambda: 3600)

    r = _lan_client().post("/setup", data={"password": "good-password"},
                           follow_redirects=False)
    assert r.status_code == 303
    assert r.headers["location"] == "/"
    assert seen == {"pw": "good-password"}
    cookies = r.headers.get_list("set-cookie")
    assert any(c.startswith("bdf_csrf=csrf-token") for c in cookies)
    assert any("session-cookie" in c for c in cookies)


def test_setup_closes_after_password_exists(monkeypatch):
    monkeypatch.setattr(main.auth, "is_configured", lambda: True)

    page = _lan_client().get("/setup", follow_redirects=False)
    assert page.status_code == 303
    assert page.headers["location"] == "/"

    post = _lan_client().post("/setup", data={"password": "whatever"})
    assert post.status_code == 409
    assert post.json()["detail"] == "already_initialized"
