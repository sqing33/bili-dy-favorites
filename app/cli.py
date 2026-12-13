"""CLI: preflight / migrate / backup / restore / stats / jobs / card / spool."""
from __future__ import annotations

import argparse
import contextlib
import hashlib
import json
import os
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

import psycopg

from . import preflight as pf
from .config import get_settings
from .db import fetch_all, fetch_one
from .store import migrate as mig
from .store import repo

# Exit codes shared by backup/restore (preflight has its own 0..4, see app/preflight.py).
EXIT_USAGE = 2
EXIT_CLIENT = 3        # pg_dump / pg_restore missing or wrong major version
EXIT_VERIFY = 5        # restore finished but the post-restore checks failed

PG_CLIENT_MAJOR = 17   # §12.6: client must match the server major version
BACKUP_NAME_RE = re.compile(r"^bdf-\d{8}T\d{6}Z\.dump$")


def _flag_env(name: str) -> bool:
    return os.environ.get(name, "").strip().lower() in {"1", "true", "yes", "on"}


def _int_env(name: str, default: int) -> int:
    try:
        return int(os.environ.get(name, "") or default)
    except ValueError:
        return default


def cmd_preflight(args) -> int:
    # NOTE: the old expression was `["--json"] if args.json else [] + (...)`, and Python
    # binds `+` tighter than the conditional, so `--json --out <path>` silently dropped
    # --out and no preflight.json was ever written.
    argv: list[str] = []
    if args.json:
        argv.append("--json")
    if args.out:
        argv += ["--out", args.out]
    return pf.main(argv)


def cmd_migrate(args) -> int:
    done = mig.migrate(to=args.to)
    if not done:
        print("migrations: nothing to apply")
    else:
        for n in done:
            print("applied", n)
    return 0


def cmd_migrate_status(args) -> int:
    for row in mig.status():
        print(("OK  " if row["applied"] else "PEND"), row["version"], row["name"])
    return 0


# ---------------------------------------------------------------- pg client helpers
def _pg_env(s) -> dict[str, str]:
    """Environment for pg_dump / pg_restore.

    Inheriting os.environ is mandatory: compose hands the NAS password to libpq through
    `PGPASSFILE=/secrets/nas/pgpass`. The previous `env={"PGPASSWORD": ..., "PATH": ...}`
    replaced the whole environment and dropped PGPASSFILE, so every backup inside the
    container failed to authenticate. PGPASSWORD is only set when we actually have one,
    so an empty Settings.pg_password never shadows the passfile.
    """
    env = {**os.environ}
    if s.pg_password:
        env["PGPASSWORD"] = s.pg_password
    env.setdefault("PATH", "/usr/local/bin:/usr/bin:/bin")
    return env


def _client_version(binary: str, env: dict) -> tuple[int | None, str]:
    try:
        p = subprocess.run([binary, "--version"], env=env, capture_output=True, text=True, timeout=30)
    except FileNotFoundError:
        return None, f"{binary} not found on PATH"
    except Exception as e:  # pragma: no cover - defensive
        return None, str(e)[:200]
    if p.returncode != 0:
        return None, (p.stderr or p.stdout or "")[:200]
    out = (p.stdout or p.stderr or "").strip()
    m = re.search(r"(\d+)\.", out)
    return (int(m.group(1)) if m else None), out


def _require_client(binary: str, env: dict) -> tuple[bool, str]:
    """§12.6: a 15/16 client against a 17 server aborts mid-dump; fail before writing."""
    major, out = _client_version(binary, env)
    if major is None:
        print(f"{binary}: {out}", file=sys.stderr)
        return False, out
    if major != PG_CLIENT_MAJOR and not _flag_env("BDF_ALLOW_PG_CLIENT_MISMATCH"):
        print(f"{binary} is '{out}' but the server is PostgreSQL {PG_CLIENT_MAJOR}. "
              f"Install postgresql-client-{PG_CLIENT_MAJOR} (方案 §12.6), or set "
              f"BDF_ALLOW_PG_CLIENT_MISMATCH=1 to override.", file=sys.stderr)
        return False, out
    return True, out


def _sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def _prune_backups(out_dir: Path, keep: int) -> list[str]:
    """Controlled retention: only our own bdf-<stamp>.{dump,list,sha256} triples.

    Never a `find -delete` glob (§12.6) — anything that is not exactly one of our
    dumps is left alone.
    """
    if keep <= 0:
        return []
    dumps = sorted(p for p in out_dir.iterdir() if p.is_file() and BACKUP_NAME_RE.match(p.name))
    removed: list[str] = []
    for p in (dumps[:-keep] if len(dumps) > keep else []):
        for suffix in (".dump", ".list", ".sha256"):
            f = p.with_suffix(suffix)
            try:
                if f.exists():
                    f.unlink()
                    removed.append(f.name)
            except OSError as err:
                print(f"prune: cannot remove {f}: {err}", file=sys.stderr)
    return removed


def cmd_backup(args) -> int:
    """pg_dump -Fc + TOC listing + sha256 (§12.6). Only ever dumps the one database."""
    s = get_settings()
    if args.out_dir:
        out_dir = Path(args.out_dir)
    elif os.environ.get("BACKUP_DIR"):
        out_dir = Path(os.environ["BACKUP_DIR"])
    else:
        out_dir = s.data_dir / "backup" / "pg"
    out_dir.mkdir(parents=True, exist_ok=True)
    env = _pg_env(s)

    ok, version = _require_client("pg_dump", env)
    if not ok:
        return EXIT_CLIENT

    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    dest = out_dir / f"bdf-{stamp}.dump"
    cmd = ["pg_dump", "-Fc", "-Z", "6", "--no-owner", "--no-privileges",
           "-h", s.pg_host, "-p", str(s.pg_port), "-U", s.pg_user, "-d", s.pg_database,
           "-f", str(dest)]
    try:
        p = subprocess.run(cmd, env=env, capture_output=True, text=True, timeout=1800)
    except FileNotFoundError:
        print("pg_dump not found on PATH", file=sys.stderr)
        return EXIT_CLIENT
    if p.returncode != 0:
        print(p.stderr[-800:], file=sys.stderr)
        with contextlib.suppress(OSError):
            dest.unlink(missing_ok=True)  # a truncated dump must not look like a backup
        return p.returncode or 1
    if not dest.is_file() or dest.stat().st_size == 0:
        print(f"pg_dump reported success but {dest} is missing or empty", file=sys.stderr)
        return 1

    # A dump nobody can list or verify is not a backup: produce .list and .sha256 too.
    try:
        lp = subprocess.run(["pg_restore", "--list", str(dest)], env=env,
                            capture_output=True, text=True, timeout=600)
    except FileNotFoundError:
        print("pg_restore not found on PATH (needed for --list)", file=sys.stderr)
        return EXIT_CLIENT
    if lp.returncode != 0:
        print(lp.stderr[-500:], file=sys.stderr)
        return lp.returncode or 1
    listing = dest.with_suffix(".list")
    listing.write_text(lp.stdout, encoding="utf-8")

    digest = _sha256_file(dest)
    checksum = dest.with_suffix(".sha256")
    checksum.write_text(f"{digest}  {dest.name}\n", encoding="utf-8")

    pruned: list[str] = []
    if not args.no_prune:
        keep = _int_env("BACKUP_KEEP_LOCAL", 0)
        if keep > 0:
            pruned = _prune_backups(out_dir, keep)

    print(json.dumps({
        "dump": str(dest), "list": str(listing), "sha256": str(checksum),
        "bytes": dest.stat().st_size, "sha256_digest": digest,
        "database": s.pg_database, "pg_dump": version,
        "pruned": pruned,
    }, ensure_ascii=False, indent=2))
    return 0


def _connect(s, dbname: str):
    """Own connection (autocommit) so a failed probe never poisons the next statement."""
    return psycopg.connect(host=s.pg_host, port=s.pg_port, dbname=dbname, user=s.pg_user,
                           password=s.pg_password or None, sslmode=s.pg_sslmode,
                           connect_timeout=s.pg_connect_timeout_s, autocommit=True)


def _inspect_target(s, target: str) -> dict:
    """Read-only look at the restore target. Extension-owned objects are ignored."""
    info: dict = {"database": None, "user": None, "relations": {}, "functions": {},
                  "pg_trgm": None, "schemas": []}
    with _connect(s, target) as c, c.cursor() as cur:
        cur.execute("SELECT current_database(), current_user")
        db, user = cur.fetchone()
        info["database"], info["user"] = db, user
        cur.execute(
            """
            SELECT n.nspname, c.relkind, count(*)
            FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
            WHERE n.nspname NOT IN ('pg_catalog','information_schema')
              AND n.nspname NOT LIKE 'pg_toast%'
              AND n.nspname NOT LIKE 'pg_temp%'
              AND c.relkind IN ('r','p','v','m','f','S')
              AND NOT EXISTS (SELECT 1 FROM pg_depend d WHERE d.objid = c.oid AND d.deptype = 'e')
            GROUP BY 1, 2 ORDER BY 1, 2
            """
        )
        for schema, kind, n in cur.fetchall():
            info["relations"].setdefault(schema, {})[kind] = n
        cur.execute(
            """
            SELECT n.nspname, count(*)
            FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
            WHERE n.nspname NOT IN ('pg_catalog','information_schema')
              AND NOT EXISTS (SELECT 1 FROM pg_depend d WHERE d.objid = p.oid AND d.deptype = 'e')
            GROUP BY 1 ORDER BY 1
            """
        )
        info["functions"] = {schema: n for schema, n in cur.fetchall()}
        cur.execute("SELECT extversion FROM pg_extension WHERE extname='pg_trgm'")
        row = cur.fetchone()
        info["pg_trgm"] = row[0] if row else None
        cur.execute("SELECT nspname FROM pg_namespace "
                    "WHERE nspname NOT LIKE 'pg_%' AND nspname <> 'information_schema' "
                    "ORDER BY 1")
        info["schemas"] = [r[0] for r in cur.fetchall()]
    return info


RELKIND_LABEL = {"r": "table", "p": "partitioned_table", "v": "view", "m": "matview",
                 "f": "foreign_table", "S": "sequence"}


def _validate_target(s, target: str, dump: Path) -> tuple[list[str], list[str], dict]:
    """Fail-closed validation. Returns (errors, warnings, info)."""
    errors: list[str] = []
    warnings: list[str] = []

    if not dump.is_file():
        errors.append(f"dump not found: {dump}")
        return errors, warnings, {}

    if target == s.pg_database and not _flag_env("BDF_ALLOW_RESTORE_INTO_LIVE_DB"):
        errors.append(
            f"target {target!r} is the configured live database (PGDATABASE). "
            f"恢复到已存在的空库（§12.6），例如 bili_dy_fav_restore；"
            f"确实要覆盖请设 BDF_ALLOW_RESTORE_INTO_LIVE_DB=1"
        )

    try:
        info = _inspect_target(s, target)
    except Exception as e:
        errors.append(f"cannot connect to target database {target!r}: {str(e)[:200]}")
        return errors, warnings, {}

    if info["database"] != target:
        errors.append(f"current_database()={info['database']!r} != --target {target!r}")

    objects = []
    for schema, kinds in info["relations"].items():
        for kind, n in kinds.items():
            objects.append(f"{schema}.{RELKIND_LABEL.get(kind, kind)}x{n}")
    for schema, n in info["functions"].items():
        objects.append(f"{schema}.function x{n}")
    if objects:
        errors.append("target database is not empty: " + ", ".join(sorted(objects)[:20]))

    if not info["pg_trgm"]:
        errors.append("pg_trgm is not installed in the target; "
                      "先执行 CREATE EXTENSION IF NOT EXISTS pg_trgm;（§12.6）")
    elif info["pg_trgm"] != pf.PG_TRGM_VERSION:
        warnings.append(f"target pg_trgm is {info['pg_trgm']}, expected {pf.PG_TRGM_VERSION}")

    return errors, warnings, info


def _verify_restore(s, target: str) -> tuple[bool, dict]:
    """§12.6 校验：schema_migrations / items / chunks / cards / pg_trgm / 索引 / search_lexical。"""
    out: dict = {}
    ok = True
    with _connect(s, target) as c, c.cursor() as cur:
        for label, sql in (
            ("schema_migrations", "SELECT count(*) FROM bdf.schema_migrations"),
            ("items", "SELECT count(*) FROM bdf.items"),
            ("chunks", "SELECT count(*) FROM bdf.chunks"),
            ("cards", "SELECT count(*) FROM bdf.cards"),
        ):
            try:
                cur.execute(sql)
                out[label] = int(cur.fetchone()[0])
            except Exception as e:
                out[label] = f"error: {str(e)[:160]}"
                ok = False
        try:
            cur.execute("SELECT extversion FROM pg_extension WHERE extname='pg_trgm'")
            row = cur.fetchone()
            out["pg_trgm"] = row[0] if row else None
            if not row:
                ok = False
        except Exception as e:
            out["pg_trgm"] = f"error: {str(e)[:160]}"
            ok = False
        try:
            cur.execute("SELECT count(*) FROM pg_indexes WHERE indexname='chunks_text_trgm_idx'")
            out["chunks_text_trgm_idx"] = int(cur.fetchone()[0])
            if not out["chunks_text_trgm_idx"]:
                ok = False
        except Exception as e:
            out["chunks_text_trgm_idx"] = f"error: {str(e)[:160]}"
            ok = False
        try:
            cur.execute("SELECT count(*) FROM bdf.search_lexical('工作流', 10)")
            out["search_lexical_rows"] = int(cur.fetchone()[0])
        except Exception as e:
            out["search_lexical_rows"] = f"error: {str(e)[:160]}"
            ok = False
    if isinstance(out.get("schema_migrations"), int) and out["schema_migrations"] <= 0:
        ok = False
    return ok, out


def cmd_restore(args) -> int:
    """Restore into an **existing empty** database (§12.6 / M0.6).

    Deliberately no `--clean --if-exists`: those DROP whatever is already in the target,
    which is the one path in this CLI that can destroy data. The target must already exist,
    be empty, and have pg_trgm; otherwise we exit non-zero without touching it.
    """
    s = get_settings()
    dump = Path(args.dump)
    target = args.target
    env = _pg_env(s)

    ok, version = _require_client("pg_restore", env)
    if not ok:
        return EXIT_CLIENT

    # 1) the archive itself must be listable before we point anything at a database
    if dump.is_file():
        try:
            lp = subprocess.run(["pg_restore", "--list", str(dump)], env=env,
                                capture_output=True, text=True, timeout=600)
        except FileNotFoundError:
            print("pg_restore not found on PATH", file=sys.stderr)
            return EXIT_CLIENT
        if lp.returncode != 0:
            print(f"dump is not a readable custom-format archive: {lp.stderr[-400:]}",
                  file=sys.stderr)
            return EXIT_USAGE

    errors, warnings, info = _validate_target(s, target, dump)
    report = {"dump": str(dump), "target": target, "pg_restore": version,
              "target_info": {k: info.get(k) for k in ("database", "user", "pg_trgm", "schemas")}
                             if info else {},
              "warnings": warnings, "errors": errors, "dry_run": bool(args.dry_run)}
    if errors:
        print(json.dumps(report, ensure_ascii=False, indent=2), file=sys.stderr)
        print("restore refused: target failed validation (fail-closed, nothing was written).",
              file=sys.stderr)
        return EXIT_USAGE

    cmd = ["pg_restore", "-h", s.pg_host, "-p", str(s.pg_port), "-U", s.pg_user, "-d", target,
           "--no-owner", "--no-privileges", "--no-comments", "-j", "4", str(dump)]
    report["command"] = cmd
    if args.dry_run:
        report["validated"] = True
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return 0

    try:
        p = subprocess.run(cmd, env=env, capture_output=True, text=True, timeout=3600)
    except FileNotFoundError:
        print("pg_restore not found on PATH", file=sys.stderr)
        return EXIT_CLIENT
    if p.returncode != 0:
        print(p.stderr[-2000:], file=sys.stderr)
        report["pg_restore_stderr"] = p.stderr[-2000:]
        print(json.dumps(report, ensure_ascii=False, indent=2), file=sys.stderr)
        return p.returncode or 1

    verified, checks = _verify_restore(s, target)
    report["verified"] = verified
    report["checks"] = checks
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if not verified:
        print("restore finished but verification failed — do NOT switch traffic to this "
              "database until it is explained.", file=sys.stderr)
        return EXIT_VERIFY
    return 0


def cmd_stats(args) -> int:
    counts = repo.count_items()
    print(json.dumps({"items": counts}, ensure_ascii=False, indent=2))
    stages = fetch_all(
        """
        SELECT
          count(*) FILTER (WHERE asr_status='ok')      AS asr_ok,
          count(*) FILTER (WHERE asr_status='failed')  AS asr_failed,
          count(*) FILTER (WHERE ocr_status='ok')      AS ocr_ok,
          count(*) FILTER (WHERE vision_status='ok')   AS vision_ok,
          count(*) FILTER (WHERE card_status='ok')     AS card_ok,
          count(*) AS total
        FROM bdf.item_platform_state
        """
    )
    print(json.dumps({"stages": stages[0] if stages else {}}, ensure_ascii=False, indent=2))
    for qn in ("collect", "media", "index"):
        print(qn, json.dumps(repo.queue_health(qn), ensure_ascii=False))
    return 0


def cmd_jobs(args) -> int:
    if args.action == "list":
        rows = repo.list_jobs(args.status, limit=args.limit)
        for r in rows:
            print(f"{r['id']} {r['status']:11} {r['type']:18} {r['queue']:8} attempt={r['attempt']} {r.get('error_code') or ''}")
        return 0
    if args.action == "retry":
        rows = fetch_all(
            "SELECT id FROM bdf.jobs WHERE status=%s AND (%s IS NULL OR platform=%s) LIMIT %s",
            (args.status or "failed", args.platform, args.platform, args.limit),
        )
        n = 0
        for r in rows:
            if repo.retry_job(str(r["id"])):
                n += 1
        print("retried", n)
        return 0
    if args.action == "reap":
        rows = fetch_all("SELECT * FROM bdf.reap_expired_jobs(200)")
        print("reaped", len(rows))
        return 0
    return 2


def cmd_card(args) -> int:
    from .pipeline.card import generate_card

    item = fetch_one("SELECT * FROM bdf.items WHERE id=%s", (args.item,))
    if not item:
        print("item not found", file=sys.stderr)
        return 2
    rev = item["published_revision"] or 1
    row = generate_card(args.item, rev)
    print(json.dumps({"card_id": str(row["id"]), "version": row["version"],
                      "quality_status": row["quality_status"], "model": row["model"]}, ensure_ascii=False))
    return 0


def cmd_understand(args) -> int:
    from .pipeline.understand import run as run_understand

    run_understand(args.item)
    print("understood", args.item)
    return 0


def cmd_overview(args) -> int:
    from .pipeline.overview import build_overview

    scope = json.loads(args.scope) if args.scope else {}
    rep = build_overview(scope, force=args.force)
    print(json.dumps({"report_id": str(rep["id"]), "stats": rep["stats"]}, ensure_ascii=False)[:2000])
    return 0


def cmd_export(args) -> int:
    from .export.obsidian import export_one

    if args.item:
        print(json.dumps(export_one(args.item), ensure_ascii=False))
        return 0
    rows = fetch_all("SELECT id FROM bdf.items WHERE state IN ('ready','partial') ORDER BY id")
    for r in rows:
        try:
            print(json.dumps(export_one(str(r["id"])), ensure_ascii=False))
        except Exception as e:
            print("skip", r["id"], e, file=sys.stderr)
    return 0


# ---------------------------------------------------------------- spool
def cmd_spool(args) -> int:
    """Replay records that were spooled to disk while PG was unavailable (§13 M2.4).

    No flag means "everything pending"; --all says the same thing out loud and --kind
    narrows it. Exit code is non-zero when any record failed, so a cron wrapper notices.
    """
    from . import spool

    kinds = list(args.kind) if args.kind else None
    st = spool.replay_to_db(kinds=kinds, dry_run=args.dry_run)
    print(json.dumps(st, ensure_ascii=False) if args.json
          else json.dumps(st, ensure_ascii=False, indent=2))
    return 1 if int(st.get("failed") or 0) else 0


def cmd_spool_status(args) -> int:
    from . import spool

    st = spool.stats()
    print(json.dumps(st, ensure_ascii=False) if args.json
          else json.dumps(st, ensure_ascii=False, indent=2))
    return 0


def cmd_seed(args) -> int:
    """Insert demo rows so the UI and search can be exercised without platform login."""
    from .seed import seed_demo

    print(json.dumps(seed_demo(), ensure_ascii=False, indent=2))
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="app.cli")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("preflight"); p.add_argument("--json", action="store_true")
    p.add_argument("--out", default=""); p.set_defaults(fn=cmd_preflight)

    p = sub.add_parser("migrate"); p.add_argument("--to", default="latest"); p.set_defaults(fn=cmd_migrate)
    p = sub.add_parser("migrate-status"); p.set_defaults(fn=cmd_migrate_status)

    p = sub.add_parser("backup"); p.add_argument("--format", default="custom")
    p.add_argument("--out-dir", default="", help="default: BACKUP_DIR or <data_dir>/backup/pg")
    p.add_argument("--no-prune", action="store_true", help="skip BACKUP_KEEP_LOCAL retention")
    p.set_defaults(fn=cmd_backup)
    p = sub.add_parser("restore"); p.add_argument("--dump", required=True); p.add_argument("--target", required=True)
    p.add_argument("--dry-run", action="store_true",
                   help="validate the target and print the pg_restore command; writes nothing")
    p.set_defaults(fn=cmd_restore)

    p = sub.add_parser("stats"); p.add_argument("--stage", default=None); p.set_defaults(fn=cmd_stats)

    p = sub.add_parser("jobs"); p.add_argument("action", choices=("list", "retry", "reap"))
    p.add_argument("--status", default=None); p.add_argument("--platform", default=None)
    p.add_argument("--limit", type=int, default=50); p.set_defaults(fn=cmd_jobs)

    p = sub.add_parser("card"); p.add_argument("--item", required=True)
    p.add_argument("--retry-llm", action="store_true"); p.set_defaults(fn=cmd_card)

    p = sub.add_parser("understand"); p.add_argument("--item", required=True); p.set_defaults(fn=cmd_understand)

    p = sub.add_parser("overview"); p.add_argument("--scope", default=None)
    p.add_argument("--force", action="store_true"); p.set_defaults(fn=cmd_overview)

    p = sub.add_parser("export"); p.add_argument("--item", default=None); p.set_defaults(fn=cmd_export)

    p = sub.add_parser("seed"); p.set_defaults(fn=cmd_seed)

    p = sub.add_parser("spool", help="PG 不可用期间落盘的 spool 回放（§13 M2.4）")
    sp = p.add_subparsers(dest="spool_cmd", required=True)
    rp = sp.add_parser("replay", help="把待处理 spool 回放进 PG")
    rp.add_argument("--all", action="store_true", help="回放全部待处理 spool（默认行为）")
    rp.add_argument("--dry-run", action="store_true", help="只统计，不写库也不归档")
    rp.add_argument("--kind", action="append", default=None, help="只回放指定 kind，可重复")
    rp.add_argument("--json", action="store_true")
    rp.set_defaults(fn=cmd_spool)
    stp = sp.add_parser("status", help="待处理 spool 统计")
    stp.add_argument("--json", action="store_true")
    stp.set_defaults(fn=cmd_spool_status)

    p = sub.add_parser("spool-status", help="= spool status")
    p.add_argument("--json", action="store_true"); p.set_defaults(fn=cmd_spool_status)

    args = ap.parse_args(argv)
    return args.fn(args)


if __name__ == "__main__":
    sys.exit(main())
