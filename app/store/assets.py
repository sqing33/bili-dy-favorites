"""Asset registry (`bdf.assets`).

Every file the collector downloads and every artefact the media pipeline produces is
registered here with its real sha256, so that:

* M1.3 acceptance ("assets 有 sha256") holds;
* §12.6 restore verification can re-hash the media tree against `bdf.assets.sha256`;
* a re-run of the same collection is idempotent (`ON CONFLICT (path)`).

Schema (migrations/0001_init.sql:118-133) notes two global UNIQUE constraints that
shape the SQL below:

    path   text NOT NULL UNIQUE
    sha256 text NOT NULL UNIQUE CHECK (sha256 ~ '^[0-9a-f]{64}$')

so the conflict target is `path`, and an identical file stored under a *different*
path is a de-duplication signal rather than an error: we log it and return the row
that already owns the digest.

`bdf.assets` has no `revision` column; the caller-supplied revision is recorded in
`meta.revision` so a restore can tell which build produced the file.
"""
from __future__ import annotations

import hashlib
import logging
import mimetypes
from pathlib import Path
from typing import Any, Iterable

import psycopg

from ..db import fetch_all, fetch_one, jsonb

log = logging.getLogger("bdf.store.assets")

#: kind -> role. Both columns have CHECK constraints; keep the mapping in one place.
ROLE_BY_KIND = {
    "video": "main",
    "audio": "main",
    "cover": "preview",
    "frame": "frame",
    "subtitle": "subtitle",
    "image": "preview",
    "document": "other",
    "other": "other",
}
VALID_KINDS = tuple(ROLE_BY_KIND)
VALID_ROLES = ("main", "preview", "frame", "subtitle", "other")

_CHUNK = 1024 * 1024


def sha256_file(path: str | Path) -> str:
    """Streaming sha256 of a file on disk (never loads the whole file into memory)."""
    h = hashlib.sha256()
    with Path(path).open("rb") as fh:
        while True:
            block = fh.read(_CHUNK)
            if not block:
                break
            h.update(block)
    return h.hexdigest()


def guess_mime(path: str | Path) -> str | None:
    mime, _ = mimetypes.guess_type(str(path))
    return mime


def register_asset(
    item_id: str,
    kind: str,
    path: str | Path,
    *,
    mime: str | None = None,
    bytes: int | None = None,
    sha256: str | None = None,
    revision: int = 1,
    role: str | None = None,
    width: int | None = None,
    height: int | None = None,
    duration_ms: int | None = None,
    meta: dict | None = None,
    ephemeral: bool = False,
) -> dict | None:
    """Register one file as an asset of `item_id`. Idempotent on `path`.

    `bytes` and `sha256` are computed from disk when omitted. Returns the stored row,
    or None when the file is missing (the caller treats that as a soft failure: an
    asset row without a file would make §12.6 verification lie).

    `ephemeral=True` marks assets the retention policy is allowed to delete
    (§7.1.5 BILI_KEEP_VIDEO=0 / §8.13 disk budget). verify_assets() then reports
    a missing file as ephemeral_missing (expected) instead of missing (suspect).
    """
    if kind not in ROLE_BY_KIND:
        raise ValueError(f"invalid asset kind {kind!r}; expected one of {VALID_KINDS}")
    role = role or ROLE_BY_KIND[kind]
    if role not in VALID_ROLES:
        raise ValueError(f"invalid asset role {role!r}; expected one of {VALID_ROLES}")

    p = Path(path)
    if not p.exists() or not p.is_file():
        log.warning("register_asset: missing file %s (item=%s kind=%s)", p, item_id, kind)
        return None

    size = int(bytes) if bytes is not None else p.stat().st_size
    digest = sha256 or sha256_file(p)
    if not (len(digest) == 64 and all(c in "0123456789abcdef" for c in digest)):
        raise ValueError(f"invalid sha256 {digest!r} for {p}")

    payload: dict[str, Any] = dict(meta or {})
    payload.setdefault("revision", int(revision))
    payload.setdefault("name", p.name)

    sql = """
        INSERT INTO bdf.assets
          (item_id, kind, role, path, mime, bytes, sha256, width, height, duration_ms, meta, ephemeral)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
        ON CONFLICT (path) DO UPDATE SET
          item_id      = EXCLUDED.item_id,
          kind         = EXCLUDED.kind,
          role         = EXCLUDED.role,
          mime         = COALESCE(EXCLUDED.mime, bdf.assets.mime),
          bytes        = EXCLUDED.bytes,
          sha256       = EXCLUDED.sha256,
          width        = COALESCE(EXCLUDED.width, bdf.assets.width),
          height       = COALESCE(EXCLUDED.height, bdf.assets.height),
          duration_ms  = COALESCE(EXCLUDED.duration_ms, bdf.assets.duration_ms),
          meta         = bdf.assets.meta || EXCLUDED.meta,
          ephemeral    = EXCLUDED.ephemeral
        RETURNING *
    """
    params = (
        item_id, kind, role, str(p), mime or guess_mime(p), size, digest,
        width, height, duration_ms, jsonb(payload), bool(ephemeral),
    )
    try:
        return fetch_one(sql, params)
    except psycopg.errors.UniqueViolation:
        # assets_sha256_key: the very same bytes already live under another path.
        # Nothing to insert — report the row that owns the digest so callers can
        # still link evidence to an asset_id.
        existing = fetch_one("SELECT * FROM bdf.assets WHERE sha256=%s", (digest,))
        if existing:
            log.info("register_asset: %s duplicates %s (sha256=%s…)",
                     p, existing["path"], digest[:12])
            return existing
        raise


def register_many(item_id: str, kind: str, paths: Iterable[str | Path], **kw) -> list[dict]:
    out = []
    for p in paths:
        row = register_asset(item_id, kind, p, **kw)
        if row:
            out.append(row)
    return out


def list_assets(item_id: str, kind: str | None = None, role: str | None = None) -> list[dict]:
    sql = "SELECT * FROM bdf.assets WHERE item_id=%s"
    params: list[Any] = [item_id]
    if kind:
        sql += " AND kind=%s"
        params.append(kind)
    if role:
        sql += " AND role=%s"
        params.append(role)
    sql += " ORDER BY kind, created_at"
    return fetch_all(sql, params)


def asset_by_path(path: str | Path) -> dict | None:
    return fetch_one("SELECT * FROM bdf.assets WHERE path=%s", (str(path),))


def asset_by_sha256(digest: str) -> dict | None:
    return fetch_one("SELECT * FROM bdf.assets WHERE sha256=%s", (digest,))


def verify_assets(item_id: str | None = None) -> dict:
    """§12.6 restore check: re-hash every registered file and compare with the row.

    Returns {checked, ok, missing, mismatched, errors[]} — never raises for a single
    bad file, because a half-restored media tree must still produce a report.
    """
    sql = "SELECT * FROM bdf.assets"
    params: list[Any] = []
    if item_id:
        sql += " WHERE item_id=%s"
        params.append(item_id)
    rows = fetch_all(sql, params)
    ok = missing = mismatched = ephemeral_missing = 0
    errors: list[dict] = []
    for r in rows:
        p = Path(r["path"])
        if not p.exists():
            if r.get("ephemeral"):
                # 按保留策略删掉的，不算恢复不完整
                ephemeral_missing += 1
                errors.append({"path": r["path"], "code": "ephemeral_missing",
                               "asset_id": str(r["id"])})
            else:
                missing += 1
                errors.append({"path": r["path"], "code": "missing", "asset_id": str(r["id"])})
            continue
        try:
            digest = sha256_file(p)
        except OSError as e:
            errors.append({"path": r["path"], "code": "unreadable", "msg": str(e)[:200]})
            continue
        if digest != r["sha256"]:
            mismatched += 1
            errors.append({"path": r["path"], "code": "sha256_mismatch",
                           "expected": r["sha256"], "actual": digest})
        else:
            ok += 1
    return {"checked": len(rows), "ok": ok, "missing": missing,
            "mismatched": mismatched, "ephemeral_missing": ephemeral_missing,
            "errors": errors[:50]}
