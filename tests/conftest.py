"""Shared fixtures. Tests run against the local PG from config/local.env."""
from __future__ import annotations

import os
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]


def _load_env() -> None:
    env = ROOT / "config" / "local.env"
    if not env.exists():
        return
    for line in env.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k, v)


_load_env()

# Tests must not share the live database. `make local-worker` keeps polling
# bdf.jobs, so fixture jobs created here would be claimed by the real worker and
# crash it (that is exactly how "invalid input syntax for type uuid: None" got
# into the media worker log). Point the whole test session at its own database.
TEST_DB = os.environ.get("BDF_TEST_DB", "bili_dy_fav_test")


def _ensure_test_db() -> bool:
    """Create the test database if missing, then retarget PGDATABASE.

    Returns False when Postgres is unreachable (the `pg_available` fixture then skips),
    but a *reachable* server that refuses CREATE DATABASE is a hard error — silently
    falling back to the live database would let the running worker eat fixture jobs.
    """
    import psycopg

    from app.config import get_settings

    s = get_settings()
    if s.pg_database == TEST_DB:
        return True
    try:
        with psycopg.connect(
            host=s.pg_host, port=s.pg_port, dbname="postgres", user=s.pg_user,
            password=s.pg_password, sslmode=s.pg_sslmode,
            connect_timeout=s.pg_connect_timeout_s, autocommit=True,
        ) as admin, admin.cursor() as cur:
            cur.execute("SELECT 1 FROM pg_database WHERE datname=%s", (TEST_DB,))
            if cur.fetchone() is None:
                try:
                    cur.execute(f'CREATE DATABASE "{TEST_DB}"')
                except psycopg.errors.InsufficientPrivilege as e:
                    raise RuntimeError(
                        f"role {s.pg_user!r} cannot create the test database {TEST_DB!r}. "
                        f"Create it once as a superuser:\n"
                        f"  CREATE DATABASE {TEST_DB} OWNER {s.pg_user};"
                    ) from e
    except psycopg.OperationalError:
        return False
    os.environ["PGDATABASE"] = TEST_DB
    # Settings is a process-wide singleton; drop it so the pool picks up the new name.
    import app.config as cfg

    cfg._settings = None
    from app import db as appdb

    appdb.close_pool()
    return True


_TEST_DB_READY = _ensure_test_db()


@pytest.fixture(scope="session")
def pg_available() -> bool:
    if not _TEST_DB_READY:
        return False
    from app.db import health

    ok, _ = health()
    return ok


@pytest.fixture(scope="session", autouse=True)
def migrated(pg_available):
    if not pg_available:
        pytest.skip("postgres unavailable")
    from app.store import migrate as mig

    mig.migrate()
    return True


@pytest.fixture(autouse=True)
def reset_jobs(migrated):
    """每个用例前清空 bdf.jobs。

    测试库是跨运行累积的：每跑一次就留下几十条 queued/running 的 fixture job。
    claim_jobs(queue, limit=N) 取的是「最老的 N 条」，一旦上一轮残留把 limit 填满，
    本轮新建的 job 就领不到，test_queue_isolation 会假红（实测：残留 8 条 queued
    的 index job 就能让它挂）。清空让队列类断言只依赖本用例造的数据。
    """
    if not _TEST_DB_READY:
        yield
        return
    from app.db import execute

    try:
        execute("DELETE FROM bdf.jobs")
    except Exception:  # pragma: no cover - 表还没建时让 migrate 阶段自己报错
        pass
    yield


@pytest.fixture()
def seeded(migrated):
    from app.seed import seed_demo

    return seed_demo()
