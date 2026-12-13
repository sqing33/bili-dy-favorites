"""Container healthcheck probe: `python -m app.health http|worker ...`.

Two modes, both used by out/docker-compose.yml healthchecks:

    python -m app.health http <url> --timeout 4
    python -m app.health worker --path /data/state/worker-media.hb --max-age 180

Exit codes (kept deliberately small so compose/Docker only sees healthy vs not):

    0  healthy
    1  unhealthy (probe ran fine, target is down / stale / unreadable)
    2  usage error (bad arguments)

Only the standard library is used: this runs inside every app container, including
the read-only douyin one, and must not drag in a CLI framework or an HTTP client
whose proxy/env handling could make the probe lie.
"""
from __future__ import annotations

import argparse
import json
import os
import socket
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

EXIT_OK = 0
EXIT_UNHEALTHY = 1
EXIT_USAGE = 2


def _no_proxy_opener() -> urllib.request.OpenerDirector:
    """Never honour HTTP_PROXY for a loopback healthcheck.

    The containers blank the proxy variables anyway, but a probe that silently
    goes through a proxy can report "healthy" for a dead container (or "unhealthy"
    for a live one), so the handler is disabled explicitly.
    """
    return urllib.request.build_opener(urllib.request.ProxyHandler({}))


def check_http(url: str, timeout: float) -> tuple[bool, str]:
    req = urllib.request.Request(url, method="GET", headers={"User-Agent": "bdf-health/1"})
    try:
        with _no_proxy_opener().open(req, timeout=timeout) as resp:
            code = int(resp.getcode() or 0)
            resp.read(2048)  # drain a little so the connection closes cleanly
    except urllib.error.HTTPError as e:
        code = int(e.code)
        if 200 <= code < 400:
            return True, f"http {code}"
        return False, f"http {code}"
    except urllib.error.URLError as e:
        return False, f"unreachable: {getattr(e, 'reason', e)}"
    except (TimeoutError, socket.timeout):
        return False, f"timeout after {timeout:g}s"
    except Exception as e:  # pragma: no cover - defensive
        return False, f"error: {type(e).__name__}: {e}"[:200]
    if 200 <= code < 400:
        return True, f"http {code}"
    return False, f"http {code}"


def check_worker(path: str, max_age: float) -> tuple[bool, str]:
    """Heartbeat freshness.

    The worker rewrites the file atomically (tmp + os.replace), so a partially
    written file is never observed here; only mtime matters. A missing file means
    the worker has not completed a single beat yet (start_period covers that).
    """
    p = Path(path)
    try:
        st = p.stat()
    except FileNotFoundError:
        return False, f"missing heartbeat file {path}"
    except OSError as e:
        return False, f"cannot stat {path}: {e}"[:200]
    age = time.time() - st.st_mtime
    detail = f"age={age:.1f}s max={max_age:g}s size={st.st_size}B"
    if age > max_age:
        return False, "stale heartbeat: " + detail
    if st.st_size == 0:
        return False, "empty heartbeat file: " + detail
    return True, detail


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="app.health", description="container healthcheck probe")
    sub = ap.add_subparsers(dest="mode", required=True)

    p_http = sub.add_parser("http", help="probe an HTTP endpoint (expects 2xx/3xx)")
    p_http.add_argument("url")
    p_http.add_argument("--timeout", type=float, default=4.0)

    p_worker = sub.add_parser("worker", help="check a worker heartbeat file is fresh")
    p_worker.add_argument("--path", required=True)
    p_worker.add_argument("--max-age", type=float, default=180.0)

    try:
        args = ap.parse_args(argv)
    except SystemExit as e:  # argparse already printed the message
        return EXIT_USAGE if e.code else EXIT_OK

    if args.mode == "http":
        if args.timeout <= 0:
            print("--timeout must be > 0", file=sys.stderr)
            return EXIT_USAGE
        ok, detail = check_http(args.url, args.timeout)
    else:
        if args.max_age <= 0:
            print("--max-age must be > 0", file=sys.stderr)
            return EXIT_USAGE
        ok, detail = check_worker(args.path, args.max_age)

    line = json.dumps({"mode": args.mode, "ok": ok, "detail": detail,
                       "pid": os.getpid()}, ensure_ascii=False)
    print(line, file=sys.stdout if ok else sys.stderr)
    return EXIT_OK if ok else EXIT_UNHEALTHY


if __name__ == "__main__":
    sys.exit(main())
