"""LAN gate + rate limit tests. No DB needed: pure policy functions and fake bundles.

These matter because `APP_BIND=0.0.0.0` is only safe if the gate actually refuses
outsiders and refuses fail-open configuration.
"""
from __future__ import annotations

import pytest

from app import lan, ratelimit


@pytest.fixture(autouse=True)
def _reset_lan_caches():
    lan.allowed_networks.cache_clear()
    lan.allowed_hosts.cache_clear()
    ratelimit.reset()
    yield
    lan.allowed_networks.cache_clear()
    lan.allowed_hosts.cache_clear()
    ratelimit.reset()


def _configure(monkeypatch, *, lan_mode=True, cidrs="192.168.1.0/24", hosts="localhost"):
    from app.config import get_settings

    s = get_settings()
    monkeypatch.setattr(s, "lan_mode", lan_mode)
    monkeypatch.setattr(s, "allowed_cidrs", [c.strip() for c in cidrs.split(",") if c.strip()])
    monkeypatch.setattr(s, "allowed_hosts", [h.strip() for h in hosts.split(",") if h.strip()])


def test_lan_off_allows_everything(monkeypatch):
    _configure(monkeypatch, lan_mode=False, cidrs="")
    ok, reason = lan.check("10.9.9.9", "whatever.example")
    assert ok and reason == ""


def test_loopback_always_allowed(monkeypatch):
    _configure(monkeypatch)
    assert lan.check("127.0.0.1", "127.0.0.1:8088") == (True, "")
    assert lan.check("::1", "[::1]:8088") == (True, "")


def test_lan_mode_without_cidrs_fails_closed(monkeypatch):
    _configure(monkeypatch, cidrs="")
    ok, reason = lan.check("192.168.1.50", "192.168.1.102:8088")
    assert not ok
    assert reason == "lan_mode_without_allowed_cidrs"
    # loopback still works, otherwise the server would lock itself out
    assert lan.check("127.0.0.1", "127.0.0.1:8088")[0] is True


def test_peer_outside_cidr_refused(monkeypatch):
    _configure(monkeypatch)
    ok, reason = lan.check("10.0.0.5", "192.168.1.102:8088")
    assert not ok and reason == "peer_not_in_allowed_cidrs"


def test_host_rebinding_refused(monkeypatch):
    _configure(monkeypatch)
    ok, reason = lan.check("192.168.1.50", "evil.example.com:8088")
    assert not ok and reason == "host_not_allowed"


def test_allowed_lan_client_passes(monkeypatch):
    _configure(monkeypatch, hosts="localhost,192.168.1.102")
    assert lan.check("192.168.1.50", "192.168.1.102:8088") == (True, "")
    # an IP literal inside the CIDR is fine even when not listed in ALLOWED_HOSTS
    assert lan.check("192.168.1.50", "192.168.1.7:8088") == (True, "")
    # a hostname must be explicitly allow-listed
    assert lan.check("192.168.1.50", "bdf.lan:8088") == (False, "host_not_allowed")


def test_ratelimit_bucket_exhausts_and_refills(monkeypatch):
    clock = {"t": 1000.0}
    monkeypatch.setattr(ratelimit.time, "monotonic", lambda: clock["t"])
    for _ in range(10):
        assert ratelimit.hit("ask", "192.168.1.50")[0] is True
    allowed, retry = ratelimit.hit("ask", "192.168.1.50")
    assert allowed is False and retry > 0
    # a different caller has its own bucket
    assert ratelimit.hit("ask", "192.168.1.51")[0] is True
    # after a full window it refills
    clock["t"] += 61
    assert ratelimit.hit("ask", "192.168.1.50")[0] is True


def test_ratelimit_rules_cover_plan_limits():
    assert ratelimit.RULES["ask"][0] == 10
    assert ratelimit.RULES["search"][0] == 120
    assert ratelimit.RULES["login"][0] == 5
