"""In-process scheduler + dispatcher for the api (M0.5, plan §13 M0.5 / §10.4).

Three responsibilities, all of them "the api owns the clock":

* **dispatcher** (`DISPATCHER_ENABLED`, every `DISPATCH_INTERVAL_S`): reap jobs whose
  lease expired (`bdf.reap_expired_jobs`) and rebuild Redis wake-ups for jobs that are
  queued in PG but have no message (`enqueued_at IS NULL`, older than
  `DISPATCH_REBUILD_AGE_S`). §10.4: Redis is only a wake-up, PG is the fact.
* **maintenance** (every `MAINTENANCE_INTERVAL_S`): enqueue one `maintenance` job on the
  index queue. `repo.create_job` dedupes on the active dedupe_key, so a slow maintenance
  run never stacks up.
* **cron**: opt-in daily incremental sync, `BACKUP_CRON` (backup job),
  `REPORT_CRON` (report.generate daily, plus
  weekly on Mondays) and `OVERVIEW_CRON` (report.overview). 5-field cron, evaluated in
  `SCHEDULER_TZ` (default Asia/Shanghai), Vixie dom/dow semantics.

**Single instance** is enforced with a PG advisory lock held on a dedicated connection:
a second api (or a standalone `python -m app.scheduler`) stays idle and retries, so
nothing is ever triggered twice.

Wiring (2 lines in app/main.py, which this agent does not own):

    from . import scheduler
    scheduler.install(app)          # registers startup/shutdown handlers

Standalone (same lock, safe next to a running api):

    python -m app.scheduler            # run forever
    python -m app.scheduler --once     # one forced tick, prints a JSON report
"""
from __future__ import annotations

import argparse
import asyncio
import json
import logging
import os
import signal
import sys
from datetime import date, datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import psycopg

from .collect_window import in_collect_window
from .config import get_settings

log = logging.getLogger("bdf.scheduler")

# 'BDFS' as an int; any stable constant works as long as nothing else in the DB uses it.
LOCK_KEY = 0x42444653

PAUSED_STATES = {"AUTH_EXPIRED": "登录已过期", "AUTH_MISSING": "尚未登录",
                 "PAUSED_NEEDS_HUMAN": "需要人工确认", "DISABLED": "账号已停用"}
DEFAULT_TZ = "Asia/Shanghai"
DEFAULT_DISPATCH_INTERVAL_S = 15.0
DEFAULT_REBUILD_AGE_S = 60          # §10.4: rebuild the queue from PG after ~60s
DEFAULT_MAINTENANCE_INTERVAL_S = 300.0
DEFAULT_LOCK_RETRY_S = 30.0
TICK_S = 5.0
REBUILD_LIMIT = 200


def _flag(name: str, default: bool = True) -> bool:
    raw = os.environ.get(name)
    if raw is None or raw == "":
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def _float_env(name: str, default: float) -> float:
    try:
        return float(os.environ.get(name, "") or default)
    except ValueError:
        return default


# ---------------------------------------------------------------- cron
def _parse_field(spec: str, lo: int, hi: int) -> set[int]:
    """`*`, `a`, `a-b`, `a,b`, `*/n`, `a-b/n` → the set of matching values."""
    values: set[int] = set()
    for part in spec.strip().split(","):
        part = part.strip()
        if not part:
            continue
        step = 1
        if "/" in part:
            part, _, raw_step = part.partition("/")
            step = int(raw_step)
            if step <= 0:
                raise ValueError(f"bad cron step in {spec!r}")
        if part in ("*", ""):
            start, end = lo, hi
        elif "-" in part:
            a, _, b = part.partition("-")
            start, end = int(a), int(b)
        else:
            start = end = int(part)
        if start > end:
            raise ValueError(f"bad cron range in {spec!r}")
        values.update(range(start, end + 1, step))
    return {v for v in values if lo <= v <= hi}


def cron_matches(expr: str, when: datetime) -> bool:
    """5-field cron: minute hour day-of-month month day-of-week.

    day-of-week is cron's Sun=0..Sat=6 (7 also means Sunday). When both day-of-month and
    day-of-week are restricted, Vixie cron ORs them; otherwise it ANDs.
    """
    fields = expr.split()
    if len(fields) != 5:
        raise ValueError(f"cron expression must have 5 fields, got {expr!r}")
    minute, hour, dom, month, dow = fields
    if when.minute not in _parse_field(minute, 0, 59):
        return False
    if when.hour not in _parse_field(hour, 0, 23):
        return False
    if when.month not in _parse_field(month, 1, 12):
        return False
    dom_restricted = dom.strip() != "*"
    dow_restricted = dow.strip() != "*"
    dom_hit = when.day in _parse_field(dom, 1, 31)
    dow_values = {v % 7 for v in _parse_field(dow, 0, 7)}
    dow_hit = ((when.weekday() + 1) % 7) in dow_values
    if dom_restricted and dow_restricted:
        return dom_hit or dow_hit
    return dom_hit and dow_hit


# ---------------------------------------------------------------- advisory lock
class AdvisoryLock:
    """`pg_try_advisory_lock` on a dedicated autocommit connection."""

    def __init__(self, key: int = LOCK_KEY) -> None:
        self.key = key
        self._conn: psycopg.Connection | None = None
        self.held = False

    def _connect(self) -> psycopg.Connection:
        s = get_settings()
        return psycopg.connect(host=s.pg_host, port=s.pg_port, dbname=s.pg_database,
                               user=s.pg_user, password=s.pg_password or None,
                               sslmode=s.pg_sslmode, connect_timeout=s.pg_connect_timeout_s,
                               autocommit=True, application_name="bdf-scheduler")

    def acquire(self) -> bool:
        if self.held and self._conn is not None and not self._conn.closed:
            return True
        self.held = False
        try:
            if self._conn is None or self._conn.closed:
                self._conn = self._connect()
            with self._conn.cursor() as cur:
                cur.execute("SELECT pg_try_advisory_lock(%s)", (self.key,))
                self.held = bool(cur.fetchone()[0])
        except Exception as e:
            log.warning("advisory lock unavailable: %s", str(e)[:200])
            self._drop()
            return False
        if self.held:
            log.info("scheduler leadership acquired (advisory lock %s)", self.key)
        return self.held

    def _drop(self) -> None:
        try:
            if self._conn is not None and not self._conn.closed:
                self._conn.close()
        except Exception:
            pass
        self._conn = None
        self.held = False

    def release(self) -> None:
        if not self.held:
            self._drop()
            return
        try:
            with self._conn.cursor() as cur:  # type: ignore[union-attr]
                cur.execute("SELECT pg_advisory_unlock(%s)", (self.key,))
        except Exception as e:
            log.warning("advisory unlock failed: %s", str(e)[:120])
        finally:
            self._drop()
            log.info("scheduler leadership released")


# ---------------------------------------------------------------- scheduler
class Scheduler:
    def __init__(self) -> None:
        self.enabled = _flag("SCHEDULER_ENABLED", True)
        self.dispatcher_enabled = _flag("DISPATCHER_ENABLED", True)
        self.dispatch_interval = _float_env("DISPATCH_INTERVAL_S", DEFAULT_DISPATCH_INTERVAL_S)
        self.rebuild_age_s = int(_float_env("DISPATCH_REBUILD_AGE_S", DEFAULT_REBUILD_AGE_S))
        self.maintenance_interval = _float_env("MAINTENANCE_INTERVAL_S",
                                              DEFAULT_MAINTENANCE_INTERVAL_S)
        self.lock_retry_s = _float_env("SCHEDULER_LOCK_RETRY_S", DEFAULT_LOCK_RETRY_S)
        self.backup_cron = (os.environ.get("BACKUP_CRON") or "").strip()
        self.report_cron = (os.environ.get("REPORT_CRON") or "").strip()
        self.overview_cron = (os.environ.get("OVERVIEW_CRON") or "").strip()
        tz = (os.environ.get("SCHEDULER_TZ") or os.environ.get("REPORT_TZ")
              or os.environ.get("TZ") or DEFAULT_TZ)
        try:
            self.tz = ZoneInfo(tz)
        except Exception:
            log.warning("unknown timezone %r, falling back to %s", tz, DEFAULT_TZ)
            from .pipeline.report import SHANGHAI
            self.tz = SHANGHAI
        self.lock = AdvisoryLock()
        self._stop = asyncio.Event()
        self._next_dispatch = 0.0
        self._next_maintenance = 0.0
        self._last_minute: str | None = None
        self.ticks = 0

    # -- helpers ---------------------------------------------------------
    def now(self) -> datetime:
        return datetime.now(self.tz)

    def _due(self, attr: str, interval: float, now_mono: float) -> bool:
        nxt = getattr(self, attr)
        if now_mono < nxt:
            return False
        setattr(self, attr, now_mono + interval)
        return True

    # -- units of work (blocking; always called through asyncio.to_thread) --
    def dispatch_once(self) -> dict:
        """§10.4: reap expired leases, then rebuild lost Redis wake-ups from PG."""
        from . import queue as q
        from .db import fetch_all

        out: dict = {}
        reaped = fetch_all("SELECT * FROM bdf.reap_expired_jobs(200)")
        out["reaped"] = len(reaped)
        rows = fetch_all(
            """
            SELECT * FROM bdf.jobs
            WHERE status = 'queued' AND enqueued_at IS NULL
              AND due_at <= now()
              AND updated_at < now() - make_interval(secs => %s)
            ORDER BY priority, due_at
            LIMIT %s
            """,
            (max(self.rebuild_age_s, 0), REBUILD_LIMIT),
        )
        n = 0
        for row in rows:
            if q.enqueue_job(row):
                n += 1
        out["reenqueued"] = n
        return out

    def enqueue_maintenance(self) -> dict:
        from . import queue as q
        from .store import repo

        job = repo.create_job(dedupe_key="maintenance:periodic", type_="maintenance",
                              queue="index", payload={"source": "scheduler"})
        if not job:
            return {"created": False, "reason": "already active"}
        q.enqueue_job(job)
        return {"created": True, "job_id": str(job["id"])}

    def enqueue_report(self, kind: str, *, anchor: date | None = None,
                       force: bool = False, source: str = "scheduler") -> dict:
        from . import queue as q
        from .pipeline.report import find_report, idempotency_key, resolve_period
        from .store import repo

        start, end = resolve_period(kind, {"date": anchor})
        key = idempotency_key(kind, start)
        if not force and (saved := find_report(kind, start, end)):
            return {"created": False, "kind": kind, "report_id": str(saved["id"]),
                    "reason": "already generated"}
        payload = {"kind": kind, "period_start": start.isoformat(),
                   "period_end": end.isoformat(), "source": source, "force": force}
        job = repo.create_job(dedupe_key=key, type_="report.generate", queue="index",
                              payload=payload)
        if not job:
            return {"created": False, "kind": kind, "reason": "already active"}
        q.enqueue_job(job)
        return {"created": True, "kind": kind, "job_id": str(job["id"]), "dedupe_key": key}

    def enqueue_overview(self, minute_key: str) -> dict:
        from . import queue as q
        from .db import fetch_one
        from .store import repo

        # build_overview() raises no_card_items on an empty corpus; on a fresh install
        # that would be a guaranteed-failing job every night, so skip it instead.
        row = fetch_one("SELECT count(*) AS c FROM bdf.cards")
        if not row or int(row["c"]) == 0:
            return {"created": False, "reason": "no cards yet"}
        job = repo.create_job(dedupe_key=f"overview:{minute_key}", type_="report.overview",
                              queue="index", payload={"source": "scheduler"})
        if not job:
            return {"created": False, "reason": "already exists"}
        q.enqueue_job(job)
        return {"created": True, "job_id": str(job["id"])}

    def run_backup(self, minute_key: str) -> dict:
        """Enqueue a real backup job.

        0007 added 'backup' to bdf.jobs.type, so a dump is now an ordinary job: it
        honours due_at (the M0.5 acceptance is "set due_at one minute out and a
        backup appears"), it retries, and it shows up in /tasks. Previously the
        scheduler ran pg_dump in its own thread, where a failure was invisible and
        never retried.
        """
        from . import queue as q
        from .store import repo

        job = repo.create_job(dedupe_key=f"backup:{minute_key}", type_="backup",
                              queue="index", payload={"source": "scheduler"})
        if not job:
            return {"created": False, "reason": "already active"}
        q.enqueue_job(job)
        return {"created": True, "job_id": str(job["id"])}

    def sync_once(self, now: datetime) -> dict:
        """Claim each platform once per local day, including across leader changes."""
        from .db import execute, fetch_all
        from .store import repo

        # Commit the claim before touching the queue. A crash must not replay a
        # partially submitted sync. last_triggered stores scheduler-local wall time.
        scheduled = now.astimezone(self.tz) if now.tzinfo else now.replace(tzinfo=self.tz)
        local = scheduled.replace(tzinfo=None, second=0, microsecond=0)
        due = fetch_all(
            """UPDATE bdf.sync_schedules
               SET last_triggered=%s, last_result='starting', last_run_id=NULL, jobs_created=0
               WHERE enabled AND run_at=%s AND (last_triggered IS NULL OR last_triggered::date < %s)
               RETURNING platform, folder_ids""", (local, local.time(), local.date()))
        results = {}
        for row in due:
            platform, folders = row["platform"], row["folder_ids"]
            run_id, jobs = None, 0
            try:
                state = (repo.get_account_state(platform) or {}).get("state")
                if state in PAUSED_STATES:
                    result = state
                elif platform == "douyin" and not in_collect_window(scheduled):
                    # An older plan or changed window must not leave a blocked sync in the queue.
                    result = "WINDOW_CLOSED"
                elif folders is not None and not set(folders).issubset(
                        c["platform_collection_id"] for c in repo.list_collections(platform)):
                    result = "invalid_folders"
                else:
                    from .sync_runs import start_sync

                    run = start_sync(platform, folders, mode="incremental", scheduled=True)
                    if run.get("skipped") or not run.get("run_id"):
                        result = "skipped"
                    else:
                        run_id, jobs = run["run_id"], run["jobs_created"]
                        result = "submitted"
            except Exception:
                log.exception("scheduled sync failed for %s", platform)
                result = "failed"
            execute("""UPDATE bdf.sync_schedules SET last_result=%s, last_run_id=%s, jobs_created=%s
                       WHERE platform=%s AND last_triggered=%s""", (result, run_id, jobs, platform, local))
            results[platform] = {"result": result, "run_id": run_id, "jobs_created": jobs}
        return results

    # -- cron ------------------------------------------------------------
    def cron_once(self, now: datetime) -> dict:
        out: dict = {"at": now.isoformat(timespec="seconds")}
        minute_key = now.strftime("%Y%m%dT%H%M")

        try:
            if syncs := self.sync_once(now):
                out["sync"] = syncs
        except Exception:
            log.exception("sync schedules unavailable")
            out["sync_error"] = True
        if self.backup_cron and _matches(self.backup_cron, now):
            out["backup"] = self.run_backup(minute_key)
        if self.report_cron and _matches(self.report_cron, now):
            out["report_daily"] = self.enqueue_report("daily")
            if now.weekday() == 0:  # Monday: also close the previous ISO week
                out["report_weekly"] = self.enqueue_report("weekly")
        if self.overview_cron and _matches(self.overview_cron, now):
            out["overview"] = self.enqueue_overview(minute_key)
        return out

    # -- one tick --------------------------------------------------------
    def tick(self, *, force: bool = False) -> dict:
        """Synchronous body of one iteration (runs in a worker thread)."""
        import time as _time

        now_mono = _time.monotonic()
        now = self.now()
        out: dict = {"leader": self.lock.held, "at": now.isoformat(timespec="seconds")}
        if self.dispatcher_enabled and (force or self._due("_next_dispatch",
                                                           self.dispatch_interval, now_mono)):
            try:
                out["dispatch"] = self.dispatch_once()
            except Exception as e:
                log.exception("dispatcher tick failed")
                out["dispatch_error"] = str(e)[:200]
        if force or self._due("_next_maintenance", self.maintenance_interval, now_mono):
            try:
                out["maintenance"] = self.enqueue_maintenance()
            except Exception as e:
                log.exception("maintenance enqueue failed")
                out["maintenance_error"] = str(e)[:200]
        minute_key = now.strftime("%Y-%m-%dT%H:%M")
        if force or minute_key != self._last_minute:
            self._last_minute = minute_key
            try:
                out["cron"] = self.cron_once(now)
            except Exception as e:
                log.exception("cron tick failed")
                out["cron_error"] = str(e)[:200]
        self.ticks += 1
        return out

    # -- async loop ------------------------------------------------------
    async def run(self) -> None:
        if not self.enabled:
            log.info("scheduler disabled (SCHEDULER_ENABLED=0)")
            return
        log.info("scheduler starting: dispatcher=%s interval=%.0fs maintenance=%.0fs "
                 "backup_cron=%r report_cron=%r overview_cron=%r tz=%s",
                 self.dispatcher_enabled, self.dispatch_interval, self.maintenance_interval,
                 self.backup_cron, self.report_cron, self.overview_cron, self.tz)
        warned_idle = False
        while not self._stop.is_set():
            try:
                if not self.lock.acquire():
                    if not warned_idle:
                        log.info("another instance holds the scheduler lock; idling")
                        warned_idle = True
                    await self._sleep(self.lock_retry_s)
                    continue
                warned_idle = False
                await asyncio.to_thread(self.tick)
            except asyncio.CancelledError:
                raise
            except Exception:
                log.exception("scheduler loop error")
                await self._sleep(5)
            await self._sleep(TICK_S)
        self.lock.release()

    async def _sleep(self, seconds: float) -> None:
        try:
            await asyncio.wait_for(self._stop.wait(), timeout=max(seconds, 0.1))
        except asyncio.TimeoutError:
            pass

    def request_stop(self) -> None:
        self._stop.set()

    async def stop(self) -> None:
        self.request_stop()
        self.lock.release()


def _matches(expr: str, now: datetime) -> bool:
    try:
        return cron_matches(expr, now)
    except Exception as e:
        log.warning("bad cron expression %r: %s", expr, e)
        return False


# ---------------------------------------------------------------- module singleton
_scheduler: Scheduler | None = None
_task: asyncio.Task | None = None


def get_scheduler() -> Scheduler:
    global _scheduler
    if _scheduler is None:
        _scheduler = Scheduler()
    return _scheduler


def start() -> asyncio.Task | None:
    """Start the loop on the running event loop (idempotent)."""
    global _task
    sched = get_scheduler()
    if not sched.enabled:
        log.info("scheduler disabled (SCHEDULER_ENABLED=0)")
        return None
    if _task is not None and not _task.done():
        return _task
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        log.warning("scheduler.start() needs a running event loop; "
                    "use asyncio.run(get_scheduler().run()) or python -m app.scheduler")
        return None
    _task = loop.create_task(sched.run())
    return _task


async def stop() -> None:
    global _task
    sched = get_scheduler()
    sched.request_stop()
    if _task is not None:
        try:
            await asyncio.wait_for(_task, timeout=10)
        except (asyncio.TimeoutError, asyncio.CancelledError):
            _task.cancel()
        _task = None
    sched.lock.release()


def install(app) -> None:
    """Register the scheduler on a FastAPI app (call once, at import of app.main)."""
    @app.on_event("startup")
    async def _scheduler_start() -> None:  # pragma: no cover - exercised by the api
        start()

    @app.on_event("shutdown")
    async def _scheduler_stop() -> None:  # pragma: no cover
        await stop()


# ---------------------------------------------------------------- CLI
def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="app.scheduler")
    ap.add_argument("--once", action="store_true",
                    help="run one forced tick (dispatcher + maintenance + cron) and exit")
    ap.add_argument("--no-lock", action="store_true", help="skip the advisory lock (tests only)")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args(argv)
    logging.basicConfig(level=logging.INFO,
                        format="%(asctime)s %(levelname)s %(name)s %(message)s")

    sched = get_scheduler()
    if not sched.enabled and not args.once:
        print("scheduler disabled (SCHEDULER_ENABLED=0)", file=sys.stderr)
        return 0

    if args.once:
        if not args.no_lock and not sched.lock.acquire():
            print(json.dumps({"leader": False,
                              "note": "another instance holds the scheduler lock"},
                             ensure_ascii=False), file=sys.stderr)
            return 1
        try:
            report = sched.tick(force=True)
        finally:
            if not args.no_lock:
                sched.lock.release()
        print(json.dumps(report, ensure_ascii=False, indent=None if args.json else 2))
        return 0

    async def _run() -> None:
        loop = asyncio.get_running_loop()
        for sig in (signal.SIGTERM, signal.SIGINT):
            try:
                loop.add_signal_handler(sig, sched.request_stop)
            except NotImplementedError:  # pragma: no cover - non-unix
                pass
        await sched.run()

    try:
        asyncio.run(_run())
    except KeyboardInterrupt:  # pragma: no cover
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
