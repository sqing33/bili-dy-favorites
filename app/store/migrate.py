"""Migration runner: reads migrations/*.sql in filename order, records checksums.

Uses the bdf schema_migrations table. Each file runs in its own transaction with a
relaxed statement_timeout (index creation can take a while) and a session advisory lock
so two migrate invocations cannot race.
"""
from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass
from pathlib import Path

import psycopg

from ..config import get_settings

MIGRATION_RE = re.compile(r"^(\d+)[_-](.+)\.sql$")
LOCK_KEY = 0x0BDF_0001


@dataclass
class Migration:
    version: int
    name: str
    path: Path

    @property
    def checksum(self) -> str:
        return hashlib.sha256(self.path.read_bytes()).hexdigest()


def discover(migrations_dir: Path | None = None) -> list[Migration]:
    d = migrations_dir or get_settings().migrations_dir
    out: list[Migration] = []
    for p in sorted(Path(d).glob("*.sql")):
        m = MIGRATION_RE.match(p.name)
        if not m:
            continue
        out.append(Migration(version=int(m.group(1)), name=p.name, path=p))
    return out


def _ensure_table(cur: psycopg.Cursor) -> None:
    cur.execute("CREATE SCHEMA IF NOT EXISTS bdf")
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS bdf.schema_migrations (
          version     integer PRIMARY KEY,
          name        text NOT NULL,
          checksum    text NOT NULL,
          applied_at  timestamptz NOT NULL DEFAULT now()
        )
        """
    )


def applied(conn: psycopg.Connection) -> dict[int, str]:
    with conn.cursor() as cur:
        _ensure_table(cur)
        cur.execute("SELECT version, checksum FROM bdf.schema_migrations")
        return {r[0]: r[1] for r in cur.fetchall()}


def migrate(to: str = "latest", conn: psycopg.Connection | None = None) -> list[str]:
    s = get_settings()
    own = conn is None
    if own:
        conn = psycopg.connect(s.dsn(), autocommit=False)
    done: list[str] = []
    try:
        with conn.cursor() as cur:
            _ensure_table(cur)
            cur.execute("SELECT pg_advisory_lock(%s)", (LOCK_KEY,))
        conn.commit()
        already = applied(conn)
        for m in discover():
            if to != "latest" and m.version > int(to):
                break
            if m.version in already:
                if already[m.version] != m.checksum:
                    raise RuntimeError(f"migration {m.name} checksum changed after apply")
                continue
            sql = m.path.read_text(encoding="utf-8")
            with conn.cursor() as cur:
                cur.execute("SET LOCAL statement_timeout = 0")
                cur.execute(sql)
                cur.execute(
                    "INSERT INTO bdf.schema_migrations(version,name,checksum) VALUES (%s,%s,%s)",
                    (m.version, m.name, m.checksum),
                )
            conn.commit()
            done.append(m.name)
        with conn.cursor() as cur:
            cur.execute("SELECT pg_advisory_unlock(%s)", (LOCK_KEY,))
        conn.commit()
    finally:
        if own:
            conn.close()
    return done


def status(conn: psycopg.Connection | None = None) -> list[dict]:
    s = get_settings()
    own = conn is None
    if own:
        conn = psycopg.connect(s.dsn())
    try:
        already = applied(conn)
        return [
            {"version": m.version, "name": m.name, "applied": m.version in already}
            for m in discover()
        ]
    finally:
        if own:
            conn.close()
