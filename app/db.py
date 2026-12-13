"""Postgres pool + small helpers. All SQL lives in store/ or here as thin wrappers."""
from __future__ import annotations

import json
from contextlib import contextmanager
from typing import Any, Iterable, Sequence

import psycopg
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

from .config import get_settings

_pool: ConnectionPool | None = None


def pool() -> ConnectionPool:
    global _pool
    if _pool is None:
        s = get_settings()
        _pool = ConnectionPool(
            conninfo=s.dsn(),
            min_size=1,
            max_size=s.pg_pool_max,
            timeout=s.pg_connect_timeout_s,
            kwargs={"row_factory": dict_row, "autocommit": False},
            open=True,
        )
    return _pool


def close_pool() -> None:
    global _pool
    if _pool is not None:
        _pool.close()
        _pool = None


@contextmanager
def conn():
    with pool().connection() as c:
        yield c


def fetch_all(sql: str, params: Sequence[Any] | None = None) -> list[dict]:
    with conn() as c, c.cursor() as cur:
        cur.execute(sql, params)
        return cur.fetchall()


def fetch_one(sql: str, params: Sequence[Any] | None = None) -> dict | None:
    with conn() as c, c.cursor() as cur:
        cur.execute(sql, params)
        return cur.fetchone()


def execute(sql: str, params: Sequence[Any] | None = None) -> int:
    with conn() as c, c.cursor() as cur:
        cur.execute(sql, params)
        return cur.rowcount


def execute_returning(sql: str, params: Sequence[Any] | None = None) -> dict | None:
    with conn() as c, c.cursor() as cur:
        cur.execute(sql, params)
        return cur.fetchone()


def call(sql: str, params: Sequence[Any] | None = None) -> list[dict]:
    """Call a set-returning function, e.g. SELECT * FROM bdf.claim_jobs(...)."""
    return fetch_all(sql, params)


def jsonb(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def health() -> tuple[bool, str]:
    try:
        with conn() as c, c.cursor() as cur:
            cur.execute("SELECT 1")
            cur.fetchone()
        return True, "ok"
    except Exception as e:  # pragma: no cover - depends on network
        return False, str(e)[:300]


def require_pg() -> None:
    ok, msg = health()
    if not ok:
        raise RuntimeError(f"Postgres unavailable: {msg}")
