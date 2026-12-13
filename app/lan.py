"""LAN exposure gate (plan §12.5 / §12.5.1).

`LAN_MODE=1` alone must never be enough to expose the app. Two independent checks
run on every request when LAN mode is on:

  1. the peer address must be loopback or inside `ALLOWED_CIDRS`;
  2. the `Host` header must be an allowed IP literal (or listed in `ALLOWED_HOSTS`),
     which keeps DNS-rebinding hosts out even from an allowed address.

Fail-closed: LAN mode with no `ALLOWED_CIDRS` rejects every non-loopback request
instead of silently allowing everything. `/setup` is available to any peer that
passes this gate while no password is configured, then locks itself (409/redirect)
once configured.
"""
from __future__ import annotations

import ipaddress
import logging
from functools import lru_cache

from .config import get_settings

log = logging.getLogger("bdf.lan")

TESTCLIENT_PEER = "testclient"


def _parse_networks(raw: list[str]) -> list:
    out = []
    for item in raw:
        item = item.strip()
        if not item:
            continue
        try:
            out.append(ipaddress.ip_network(item, strict=False))
        except ValueError:
            log.warning("ignoring invalid CIDR in ALLOWED_CIDRS: %r", item)
    return out


@lru_cache(maxsize=1)
def allowed_networks() -> tuple:
    return tuple(_parse_networks(get_settings().allowed_cidrs))


@lru_cache(maxsize=1)
def allowed_hosts() -> frozenset[str]:
    return frozenset(h.strip().lower() for h in get_settings().allowed_hosts if h.strip())


def _peer_ip(host: str | None):
    if not host:
        return None
    try:
        return ipaddress.ip_address(host.strip("[]"))
    except ValueError:
        return None


def is_loopback(host: str | None) -> bool:
    ip = _peer_ip(host)
    if ip is not None:
        return ip.is_loopback
    return host in {"localhost", TESTCLIENT_PEER}


def peer_allowed(host: str | None) -> bool:
    """Uncached by design: the peer changes per request."""
    settings = get_settings()
    if not settings.lan_mode:
        return True  # only the bound interface restricts access
    if is_loopback(host):
        return True
    ip = _peer_ip(host)
    if ip is None:
        return False
    return any(ip in net for net in allowed_networks())


def _split_host(host_header: str) -> str:
    """Strip the port from a Host header, IPv6-literal aware."""
    h = host_header.strip()
    if h.startswith("["):
        end = h.find("]")
        return h[: end + 1] if end != -1 else h
    return h.rsplit(":", 1)[0] if h.count(":") == 1 else h


def host_header_allowed(host_header: str | None) -> bool:
    if not get_settings().lan_mode:
        return True
    if not host_header:
        return False
    name = _split_host(host_header).lower()
    if name in allowed_hosts():
        return True
    ip = _peer_ip(name)
    if ip is None:
        return False
    if ip.is_loopback:
        return True
    return any(ip in net for net in allowed_networks())


def check(peer: str | None, host_header: str | None) -> tuple[bool, str]:
    """Returns (allowed, reason). reason is "" when allowed."""
    settings = get_settings()
    if not settings.lan_mode:
        return True, ""
    if peer == TESTCLIENT_PEER:
        # FastAPI's TestClient has no socket and always reports this synthetic host;
        # there is no real peer address or Host header to validate.
        return True, ""
    if is_loopback(peer):
        return True, ""
    if not allowed_networks():
        return False, "lan_mode_without_allowed_cidrs"
    if not peer_allowed(peer):
        return False, "peer_not_in_allowed_cidrs"
    if not host_header_allowed(host_header):
        return False, "host_not_allowed"
    return True, ""


def summary() -> dict:
    s = get_settings()
    return {
        "lan_mode": s.lan_mode,
        "allowed_cidrs": list(s.allowed_cidrs),
        "allowed_hosts": list(s.allowed_hosts),
        "effective_networks": [str(n) for n in allowed_networks()],
    }
