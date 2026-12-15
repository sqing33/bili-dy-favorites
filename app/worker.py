"""worker entry: python -m app.worker --queue media|index --concurrency 1

PG `jobs` is the source of truth. The worker polls claim_jobs(queue) and executes by job type.
Redis enqueue is only a latency optimization; a leftover Redis message never duplicates work
because claim_jobs flips status atomically.

Two liveness mechanisms live here, both required by out/docker-compose.yml:

* **Heartbeat file** (`WORKER_HEARTBEAT_PATH`, default `<data_dir>/state/worker-<queue>.hb`)
  is rewritten every `WORKER_HEARTBEAT_S` seconds by a daemon thread, so it keeps ticking
  while a job runs and while the loop waits for a schema/PG that is not up yet. The compose
  healthcheck (`python -m app.health worker --path ... --max-age 180`) only reads its mtime.
* **Lease renewal** (`LEASE_RENEW_S`) calls `repo.renew_lease(job_id)` while a job runs.
  `bdf.reap_expired_jobs()` reclaims a job once `lease_until < now()` *and* `heartbeat_at`
  is older than 5 minutes, so a long media job (default lease 1920s, A13) that never renews
  gets re-queued and executed a second time.
"""
from __future__ import annotations

import argparse
import contextlib
import json
import logging
import os
import signal
import sys
import threading
import time
from pathlib import Path

from . import queue as q
from .config import get_settings
from .db import fetch_one
from .store import repo

log = logging.getLogger("bdf.worker")
_STOP = False

# A13: bdf.jobs.lease_seconds defaults to 1920 and the column is CHECKed to [60, 7200].
DEFAULT_LEASE_S = 1920
MIN_LEASE_S = 60
MAX_LEASE_S = 7200


def _env_float(name: str, default: float) -> float:
    try:
        return float(os.environ.get(name, "") or default)
    except (TypeError, ValueError):
        return default


def _env_int(name: str, default: int | None) -> int | None:
    raw = os.environ.get(name, "").strip()
    if not raw:
        return default
    try:
        return int(raw)
    except ValueError:
        return default


def heartbeat_path(queue_name: str) -> Path:
    """Where the compose healthcheck looks. Kept overridable for tests/local runs."""
    override = os.environ.get("WORKER_HEARTBEAT_PATH", "").strip()
    if override:
        return Path(override)
    return get_settings().data_dir / "state" / f"worker-{queue_name}.hb"


def lease_seconds() -> int | None:
    """Lease length to request on claim/renew.

    None keeps the per-row `lease_seconds` (1920 by default). JOB_LEASE_S is what
    out/docker-compose.yml sets for both workers, so honour it when present.
    """
    v = _env_int("JOB_LEASE_S", None)
    if v is None:
        return None
    return max(MIN_LEASE_S, min(MAX_LEASE_S, v))


class Heartbeat:
    """Periodically rewrite a small JSON file; only its mtime is load-bearing."""

    def __init__(self, path: Path, queue_name: str, interval_s: float = 30.0) -> None:
        self.path = path
        self.queue = queue_name
        self.interval = max(2.0, interval_s)
        self._state = "starting"
        self._job_id: str | None = None
        self._lock = threading.Lock()
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None
        self._warned = False

    # -- state -------------------------------------------------------------
    def set_state(self, state: str, job_id: str | None = None) -> None:
        with self._lock:
            self._state = state
            self._job_id = job_id

    def snapshot(self) -> dict:
        with self._lock:
            return {"queue": self.queue, "state": self._state, "job_id": self._job_id,
                    "pid": os.getpid(), "ts": time.time(),
                    "interval_s": self.interval}

    # -- writing -----------------------------------------------------------
    def beat(self) -> bool:
        payload = json.dumps(self.snapshot(), ensure_ascii=False)
        tmp = self.path.with_name(self.path.name + ".tmp")
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            tmp.write_text(payload + "\n", encoding="utf-8")
            os.replace(tmp, self.path)  # atomic: a reader never sees a half-written file
            return True
        except OSError as e:
            # A read-only or missing /data/state must not kill the worker; the
            # healthcheck will report it and the operator sees the log line.
            if not self._warned:
                log.warning("heartbeat write failed path=%s err=%s", self.path, e)
                self._warned = True
            with contextlib.suppress(OSError):
                tmp.unlink()
            return False

    # -- thread ------------------------------------------------------------
    def _run(self) -> None:
        while not self._stop.is_set():
            self.beat()
            self._stop.wait(self.interval)

    def start(self) -> "Heartbeat":
        self.beat()  # first beat before the thread so start_period is not wasted
        self._thread = threading.Thread(target=self._run, name="bdf-heartbeat", daemon=True)
        self._thread.start()
        return self

    def stop(self, final_state: str = "stopped") -> None:
        self._stop.set()
        if self._thread is not None:
            self._thread.join(timeout=5)
            self._thread = None
        self.set_state(final_state)
        self.beat()


class LeaseRenewer:
    """Keep `lease_until` / `heartbeat_at` fresh for the duration of one job."""

    def __init__(self, job_id: str, lease_s: int | None, interval_s: float) -> None:
        self.job_id = str(job_id)
        self.lease_s = lease_s
        # Renew well inside the lease: a missed beat must not expire a running job.
        budget = (lease_s or DEFAULT_LEASE_S) / 3.0
        self.interval = max(5.0, min(interval_s, budget))
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None
        self.renewed = 0

    def _run(self) -> None:
        while not self._stop.wait(self.interval):
            try:
                ok = repo.renew_lease(self.job_id, self.lease_s)
            except Exception as e:  # PG blip: keep trying, the reaper needs 2 conditions
                log.warning("renew_lease failed job=%s err=%s", self.job_id, e)
                continue
            if not ok:
                # Job is no longer 'running' (finished/failed/reaped elsewhere): stop.
                log.info("renew_lease: job %s no longer running, stop renewing", self.job_id)
                return
            self.renewed += 1
            log.debug("lease renewed job=%s n=%d", self.job_id, self.renewed)

    def start(self) -> "LeaseRenewer":
        self._thread = threading.Thread(target=self._run, name="bdf-lease", daemon=True)
        self._thread.start()
        return self

    def stop(self) -> None:
        self._stop.set()
        if self._thread is not None:
            self._thread.join(timeout=5)
            self._thread = None


_HB: Heartbeat | None = None


@contextlib.contextmanager
def _running(job: dict):
    """Mark the heartbeat busy and renew the lease until the job is done."""
    job_id = str(job["id"])
    lease_s = lease_seconds()
    if _HB is not None:
        _HB.set_state("running", job_id)
    renewer = LeaseRenewer(job_id, lease_s, _env_float("LEASE_RENEW_S", 30.0)).start()
    try:
        yield
    finally:
        renewer.stop()
        if _HB is not None:
            _HB.set_state("idle", None)


def _handle_signal(signum, frame):
    global _STOP
    _STOP = True


def _require_item(job: dict) -> str:
    """Item-scoped jobs must carry an item_id.

    A job row can exist without one (hand-created rows, fixture rows); passing None
    straight into a `WHERE id=%s` query raises InvalidTextRepresentation, which used to
    take down the whole polling loop. Fail the job with a readable code instead.
    """
    item_id = job.get("item_id")
    if not item_id:
        raise ValueError(f"job type={job['type']} has no item_id")
    return str(item_id)


def dispatch(job: dict) -> None:
    jtype = job["type"]
    payload = job.get("payload") or {}
    if jtype == "understand.item":
        from .pipeline.understand import run as run_understand

        run_understand(_require_item(job), payload=payload)
        repo.finish_job(job["id"])
    elif jtype == "card.build":
        from .pipeline.card import generate_card

        if "revision" not in payload:
            raise ValueError("card.build payload has no revision")
        generate_card(_require_item(job), int(payload["revision"]))
        repo.finish_job(job["id"])
        # mark card stage ok
        repo.set_stage(str(job["item_id"]), "card", "ok")
    elif jtype == "report.generate":
        # report.generate carries the period kind; report.overview is a different job
        # (global induction over all cards) and keeps its own handler.
        from .pipeline.report import KIND_DAILY, KIND_WEEKLY, run_daily_job, run_weekly_job

        kind = str(payload.get("kind") or "").strip().lower()
        if kind not in (KIND_DAILY, KIND_WEEKLY):
            log.warning("report.generate job %s has payload.kind=%r; assuming %s",
                        job["id"], payload.get("kind"), KIND_DAILY)
            kind = KIND_DAILY
        (run_daily_job if kind == KIND_DAILY else run_weekly_job)(job)
        repo.finish_job(job["id"])
    elif jtype == "report.overview":
        from .pipeline.overview import run_overview_job

        run_overview_job(job)
        repo.finish_job(job["id"])
    elif jtype in ("export.item", "export.full"):
        from .export.obsidian import run_export_job

        run_export_job(job)
        repo.finish_job(job["id"])
    elif jtype == "maintenance":
        from .maintenance import run_maintenance

        run_maintenance()
        repo.finish_job(job["id"])
    elif jtype == "backup":
        # pg_dump as a real job (0007 added the type). It now gets the same
        # treatment as every other unit of work: due_at scheduling, lease +
        # heartbeat, retry on failure, and a row in /tasks. Before this it ran in
        # a scheduler thread, where a failed dump was invisible and never retried.
        import argparse as _argparse

        from . import cli

        ns = _argparse.Namespace(
            format=str(payload.get("format") or "custom"),
            out_dir=str(payload.get("out_dir") or ""),
            no_prune=bool(payload.get("no_prune", False)),
        )
        rc = cli.cmd_backup(ns)
        if rc != 0:
            repo.fail_job(job["id"], "BACKUP_FAILED", f"pg_dump rc={rc}",
                          retry_in_s=300)
            return
        repo.finish_job(job["id"])
    else:
        repo.fail_job(job["id"], "UNKNOWN_TYPE", jtype)


def _run_guarded(job: dict) -> None:
    """dispatch() with the failure bookkeeping every entry point needs.

    Kept in one place because there are two entry points (the RQ one-shot run_job and
    the polling loop) and they must agree: an exception that escapes without a
    fail_job() leaves the row 'running' until the lease expires and the reaper picks
    it up, so the retry is delayed by a whole lease and the reason is lost.
    """
    try:
        with _running(job):
            dispatch(job)
    except ValueError as e:
        # A malformed job row is not a transient failure: do not retry it.
        log.error("job %s rejected: %s", job["id"], e)
        repo.fail_job(job["id"], "INVALID_JOB", str(e)[:500])
    except Exception as e:
        log.exception("job %s failed", job["id"])
        repo.fail_job(job["id"], "WORKER_ERROR", str(e)[:800], retry_in_s=300)


def run_job(job_id: str) -> None:
    """RQ entry point: claim and dispatch one job by id."""
    job = repo.claim_one(job_id, lease_seconds())
    if not job:
        log.warning("job %s not claimable (already done / not due)", job_id)
        return
    _run_guarded(job)


def loop(queue_name: str, poll: float = 2.0) -> None:
    global _HB
    log.info("worker queue=%s starting", queue_name)
    _HB = Heartbeat(heartbeat_path(queue_name), queue_name,
                    _env_float("WORKER_HEARTBEAT_S", 30.0)).start()
    log.info("heartbeat path=%s interval=%.0fs lease_renew=%.0fs lease_s=%s",
             _HB.path, _HB.interval, _env_float("LEASE_RENEW_S", 30.0), lease_seconds() or "row-default")
    lease_s = lease_seconds()
    try:
        while not _STOP:
            try:
                jobs = repo.claim_jobs(queue_name, limit=1, lease_s=lease_s)
                if not jobs:
                    _HB.set_state("idle", None)
                    time.sleep(poll)
                    continue
                job = jobs[0]
                log.info("claimed %s type=%s", job["id"], job["type"])
                _run_guarded(job)
            except Exception:
                # PG/schema not ready yet: keep beating so the container stays healthy.
                _HB.set_state("waiting", None)
                log.exception("loop error; sleeping")
                time.sleep(5)
    finally:
        _HB.stop("stopped" if _STOP else "exited")
        _HB = None


def main(argv: list[str] | None = None) -> int:
    global _HB
    ap = argparse.ArgumentParser()
    ap.add_argument("--queue", choices=("media", "index"), required=True)
    ap.add_argument("--concurrency", type=int, default=1)
    ap.add_argument("--once", action="store_true", help="process at most one job then exit (tests)")
    args = ap.parse_args(argv)
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
    signal.signal(signal.SIGTERM, _handle_signal)
    signal.signal(signal.SIGINT, _handle_signal)
    if args.once:
        _HB = Heartbeat(heartbeat_path(args.queue), args.queue,
                        _env_float("WORKER_HEARTBEAT_S", 30.0)).start()
        try:
            jobs = repo.claim_jobs(args.queue, limit=1, lease_s=lease_seconds())
            if jobs:
                _run_guarded(jobs[0])
        finally:
            _HB.stop("exited")
            _HB = None
        return 0
    loop(args.queue)
    return 0


if __name__ == "__main__":
    sys.exit(main())
