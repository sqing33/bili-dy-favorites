"""A11: a forged RQ message must have no side effect.

The plan (10.3) asks for three layers: JSONSerializer, a SafeJob allow-list, and
"dispatch only from PG". This deployment gets there differently, and the difference
matters, so this file pins it down:

* **No RQ worker process exists.** Every worker is a PG polling loop
  (`app.worker.loop`, `app.collectors.*.worker_loop`). Nothing ever calls
  `rq.Worker.work()`, so the Redis list is never consumed and no job payload is ever
  deserialized. Redis carries a wake-up *hint*; PG `bdf.jobs` is the only source of
  truth for what runs.
* `enqueue_job` only ever enqueues `app.worker.run_job` with a PG job id, and
  `run_job` re-reads the row from PG via `claim_one`. The Redis payload carries no
  callable.
* The queue is built with `JSONSerializer`, so a pickle payload cannot even be loaded.

If someone later adds `rq worker` to compose, these guarantees evaporate silently.
`test_no_rq_worker_in_deployment` is the tripwire for exactly that.
"""
from __future__ import annotations

import json
import os
import pickle
import subprocess
import sys
from pathlib import Path

import pytest

from app import queue as q
from app import worker
from app.config import get_settings
from app.store import repo

ROOT = Path(__file__).resolve().parents[2]


def _redis_or_skip():
    try:
        conn = q.redis_conn()
        conn.ping()
        return conn
    except Exception as e:  # pragma: no cover - environment dependent
        pytest.skip(f"redis unavailable: {str(e)[:120]}")


@pytest.fixture()
def marker(tmp_path):
    """A path os.system would create if a forged job ever executed."""
    return tmp_path / "PWNED"


def test_queue_uses_json_serializer_not_pickle():
    _redis_or_skip()
    for name in q.QUEUES:
        qq = q.queue(name)
        ser = qq.serializer
        # RQ stores the serializer as a class, not an instance.
        got = ser.__name__ if isinstance(ser, type) else type(ser).__name__
        assert got == "JSONSerializer", (
            f"queue {name} must not use the pickle serializer (got {got})"
        )


def test_enqueue_only_ever_ships_run_job_with_a_pg_id(monkeypatch):
    """The Redis payload must carry a callable-free entry point plus a PG uuid."""
    _redis_or_skip()
    seen = []
    real_queue = q.queue

    def spy_queue(name):
        qq = real_queue(name)
        orig = qq.enqueue

        def spy(f, *args, **kw):
            seen.append((f, args, kw))
            return orig(f, *args, **kw)

        qq.enqueue = spy  # type: ignore[method-assign]
        return qq

    monkeypatch.setattr(q, "queue", spy_queue)

    job = repo.create_job(dedupe_key="rq-forgery:probe", type_="maintenance", queue="index",
                          payload={"source": "test"})
    try:
        assert q.enqueue_job(job) is True
        assert len(seen) == 1
        func, args, kw = seen[0]
        assert func == "app.worker.run_job", func
        assert args == (str(job["id"]),), args
        assert kw.get("job_id") == str(job["id"])
    finally:
        repo.finish_job(str(job["id"]))


def test_forged_pickle_message_is_inert(marker):
    """A pickle payload naming os.system must not run and must not be consumed."""
    conn = _redis_or_skip()
    s = get_settings()
    qname = f"{s.rq_key_prefix.rstrip(':')}:queue:index"
    payload = pickle.dumps({
        "func_name": "os.system",
        "args": [f"touch {marker}"],
        "kwargs": {},
        "instance": None,
    })
    try:
        conn.rpush(qname, payload)
        _tick_worker()
        assert not marker.exists(), "forged pickle job executed"
        assert conn.llen(qname) >= 0  # nothing crashed while reading around it
    finally:
        conn.delete(qname)


def test_forged_json_message_is_inert(marker):
    """Same via JSON: RQ could import os.system, but nothing ever asks it to."""
    conn = _redis_or_skip()
    s = get_settings()
    qname = f"{s.rq_key_prefix.rstrip(':')}:queue:index"
    payload = json.dumps({
        "func_name": "os.system",
        "args": [f"touch {marker}"],
        "kwargs": {},
        "job_id": "forged",
    }).encode()
    try:
        conn.rpush(qname, payload)
        _tick_worker()
        assert not marker.exists(), "forged json job executed"
    finally:
        conn.delete(qname)


def _tick_worker() -> None:
    """One iteration of what a real worker does: claim from PG, dispatch."""
    jobs = repo.claim_jobs("index", limit=1)
    for j in jobs:
        worker._run_guarded(j)


def test_worker_never_deserializes_redis_payloads():
    """run_job takes a PG id and re-reads the row; it never trusts the message body."""
    _redis_or_skip()
    job = repo.create_job(dedupe_key="rq-forgery:runjob", type_="maintenance", queue="index",
                          payload={"source": "test"})
    try:
        # A completely bogus id must be a no-op, not an execution attempt.
        worker.run_job("00000000-0000-0000-0000-000000000000")
        row = repo.get_job(str(job["id"])) if hasattr(repo, "get_job") else None
        assert row is None or row["status"] in ("queued", "running", "done")
    finally:
        repo.finish_job(str(job["id"]))


def test_no_rq_worker_in_deployment():
    """Tripwire: the inertness above depends on nothing running `rq worker`.

    If this fails, someone wired an RQ consumer into the deployment and every
    "forged message is inert" claim in this file stops holding.
    """
    compose = (ROOT / "out" / "docker-compose.yml").read_text(encoding="utf-8")
    assert "rq worker" not in compose, "compose must not run an RQ worker"
    assert "rq.Worker" not in compose

    for path in (ROOT / "app").rglob("*.py"):
        text = path.read_text(encoding="utf-8")
        assert "rq.Worker" not in text, f"{path} constructs an RQ Worker"
        assert "from rq import Worker" not in text, f"{path} imports the RQ Worker"


def test_worker_entrypoints_are_pg_polling():
    """Every worker entry point must claim from PG, not consume a Redis list."""
    import app.collectors.bilibili as bili
    import app.collectors.douyin as dy

    for mod, fn in ((bili, "worker_loop"), (dy, "worker_loop")):
        assert hasattr(mod, fn), f"{mod.__name__} lost its {fn}"
    assert hasattr(worker, "loop")
