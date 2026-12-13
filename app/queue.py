"""RQ wiring. PG `jobs` is the source of truth; Redis only carries the wake-up message."""
from __future__ import annotations

import logging
from typing import Any

from redis import Redis
from rq import Queue
from rq.job import Job
from rq.serializers import JSONSerializer

from .config import get_settings
from .db import execute

log = logging.getLogger("bdf.queue")

QUEUES = ("collect", "media", "index")


def redis_conn() -> Redis:
    s = get_settings()
    return Redis.from_url(s.redis_url, socket_timeout=5, socket_connect_timeout=5,
                          decode_responses=False)


def queue(name: str) -> Queue:
    s = get_settings()
    if name not in QUEUES:
        raise ValueError(f"unknown queue {name}")
    return _prefixed_classes(s.rq_key_prefix)[0](
        name, connection=redis_conn(), serializer=JSONSerializer, job_class=_prefixed_classes(s.rq_key_prefix)[1]
    )


_PREFIXED: dict[str, tuple[type[Queue], type[Job]]] = {}


def _prefixed_classes(prefix: str) -> tuple[type[Queue], type[Job]]:
    """RQ 3.x takes both namespaces from class attributes (`redis_queue_namespace_prefix`
    on Queue, `redis_job_namespace_prefix` on Job). The `key_prefix` kwarg is accepted
    but ignored, so subclass them to keep every key under bdf:rq:* as the plan requires."""
    key = prefix.rstrip(":")
    if key not in _PREFIXED:
        job_cls = type("PrefixedJob", (Job,), {"redis_job_namespace_prefix": f"{key}:job:"})
        queue_cls = type(
            "PrefixedQueue",
            (Queue,),
            {"redis_queue_namespace_prefix": f"{key}:queue:", "job_class": job_cls},
        )
        _PREFIXED[key] = (queue_cls, job_cls)
    return _PREFIXED[key]


def mark_enqueued(job_id: str) -> bool:
    """Stamp `enqueued_at` so the message is not considered lost.

    `app/maintenance.py` rebuilds missing wake-ups with
    `WHERE status='queued' AND enqueued_at IS NULL`. Enqueue used to leave the column
    NULL, so every maintenance run re-enqueued every queued job.

    Not fatal on failure: a duplicate wake-up is harmless because claim_one/claim_jobs
    only hand out a job that is still `queued`/`retry_wait` and due.
    """
    try:
        execute(
            "UPDATE bdf.jobs SET enqueued_at=now() WHERE id=%s AND enqueued_at IS NULL",
            (job_id,),
        )
        return True
    except Exception as e:
        log.warning("could not stamp enqueued_at job=%s err=%s", job_id, e)
        return False


def enqueue_job(job: dict) -> bool:
    """Enqueue only the PG job id — workers re-read everything from PG."""
    try:
        q = queue(job["queue"])
        job_id = str(job["id"])
        q.enqueue(
            "app.worker.run_job",
            job_id,
            job_id=job_id,
            job_timeout=_timeout_for(job["type"]),
            result_ttl=600,
            failure_ttl=604_800,
        )
    except Exception as e:  # Redis down is not fatal: PG still has the row
        log.warning("enqueue failed job=%s err=%s", job.get("id"), e)
        return False
    mark_enqueued(str(job["id"]))
    return True


def _timeout_for(job_type: str) -> int:
    return {
        "ingest.item": 1800,
        "understand.item": 1800,
        "card.build": 600,
        "export.item": 300,
        "export.full": 300,
        "report.generate": 600,
        "report.overview": 900,
        "maintenance": 300,
        "spool.replay": 900,
    }.get(job_type, 900)


def health() -> tuple[bool, str]:
    try:
        return bool(redis_conn().ping()), "ok"
    except Exception as e:
        return False, str(e)[:200]
