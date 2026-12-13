"""Maintenance: leases, revisions, queue rebuild, plus the M2.5 disk/retention policy.

Runs from the `maintenance` job (worker-index) and from the in-api scheduler.

Retention rules (§13 M2.5):
  * `data/work`      — WORK_RETENTION_DAYS (default 3): scratch space, safe to drop.
  * ASR audio        — ASR_AUDIO_RETENTION_DAYS (default 7), under work/ and media/.
  * comments dumps   — COMMENTS_RETENTION_DAYS (default 30), `*comments*.jsonl`.
  * `data/media`     — MEDIA_BUDGET_GB (default 10): oldest files first until under budget.
  * **`data/raw` and `data/cards` are never touched** — raw is the platform evidence and
    cards are the product. Every delete goes through `_safe_unlink`, which refuses any
    path that resolves inside those two trees, so a bug here cannot eat the corpus.
"""
from __future__ import annotations

import logging
import os
import shutil
import time
from pathlib import Path

from .config import get_settings
from .db import execute, fetch_all, fetch_one
from .store import repo

log = logging.getLogger("bdf.maintenance")

PLATFORMS = ("bilibili", "douyin")
PROTECTED_DIRS = ("raw", "cards")          # never deleted, by plan
AUDIO_SUFFIXES = (".wav", ".m4a", ".mp3", ".flac", ".opus", ".aac", ".ogg")
DAY_S = 86400.0


def _dry_run() -> bool:
    return os.environ.get("BDF_MAINTENANCE_DRY_RUN", "").strip().lower() in {"1", "true", "yes", "on"}


def _env_int(name: str, default: int) -> int:
    try:
        return int(os.environ.get(name, "") or default)
    except ValueError:
        return default


# ---------------------------------------------------------------- disk / retention
def free_gb(path: Path) -> float:
    try:
        return shutil.disk_usage(path).free / 1024 ** 3
    except OSError:
        return float("nan")


def dir_bytes(path: Path) -> int:
    total = 0
    if not path.exists():
        return 0
    for p in path.rglob("*"):
        try:
            if p.is_file() and not p.is_symlink():
                total += p.stat().st_size
        except OSError:
            continue
    return total


def _protected(path: Path, data_dir: Path) -> bool:
    """True when the path lives under data/raw or data/cards (or is one of them)."""
    try:
        rel = path.resolve().relative_to(data_dir.resolve())
    except (ValueError, OSError):
        return True  # outside data_dir entirely: not ours to delete
    return rel.parts and rel.parts[0] in PROTECTED_DIRS


def _safe_unlink(path: Path, data_dir: Path, stats: dict, *, reason: str) -> bool:
    """Delete one file, refusing anything under the protected trees."""
    if _protected(path, data_dir):
        log.warning("refusing to delete protected path %s", path)
        stats.setdefault("refused", []).append(str(path))
        return False
    if _dry_run():
        stats.setdefault("would_delete", []).append(f"{path} ({reason})")
        return False
    try:
        size = path.stat().st_size
        path.unlink()
    except OSError as e:
        log.warning("cannot delete %s: %s", path, e)
        stats.setdefault("errors", []).append(f"{path}: {e}"[:200])
        return False
    stats["bytes_freed"] = stats.get("bytes_freed", 0) + size
    stats.setdefault("deleted", []).append(f"{path} ({reason})")
    return True


def _sweep_ttl(root: Path, data_dir: Path, max_age_days: int, stats: dict, *,
               label: str, suffixes: tuple[str, ...] | None = None,
               name_contains: str | None = None) -> None:
    if max_age_days <= 0 or not root.exists():
        return
    cutoff = time.time() - max_age_days * DAY_S
    for p in sorted(root.rglob("*")):
        try:
            if not p.is_file() or p.is_symlink():
                continue
            if suffixes and p.suffix.lower() not in suffixes:
                continue
            if name_contains and name_contains not in p.name.lower():
                continue
            if p.stat().st_mtime > cutoff:
                continue
        except OSError:
            continue
        _safe_unlink(p, data_dir, stats, reason=f"{label} ttl {max_age_days}d")


def _enforce_media_budget(media_dir: Path, data_dir: Path, budget_gb: int, stats: dict) -> None:
    """Oldest-first eviction until data/media fits MEDIA_BUDGET_GB."""
    if budget_gb <= 0 or not media_dir.exists():
        return
    budget = budget_gb * 1024 ** 3
    files = []
    total = 0
    for p in media_dir.rglob("*"):
        try:
            if p.is_file() and not p.is_symlink():
                st = p.stat()
                files.append((st.st_mtime, st.st_size, p))
                total += st.st_size
        except OSError:
            continue
    stats["media_bytes"] = total
    if total <= budget:
        return
    stats["media_over_budget_gb"] = round((total - budget) / 1024 ** 3, 2)
    for mtime, size, p in sorted(files):  # oldest first
        if total <= budget:
            break
        if _safe_unlink(p, data_dir, stats, reason="media budget"):
            total -= size


def check_disk(stats: dict) -> dict:
    """Low-water mark: record an open disk_low risk and degrade both accounts.

    Collectors already refuse to download below MIN_FREE_GB; this makes the condition
    visible in the UI/API (risk_events + account_state) instead of only in a log line.
    """
    s = get_settings()
    data_dir = s.data_dir
    free = free_gb(data_dir)
    info = {"free_gb": round(free, 2), "min_free_gb": s.min_free_gb, "degraded": False}
    stats["disk"] = info
    if free != free:  # NaN: path missing
        return info
    if free >= s.min_free_gb:
        # Recover: clear only our own degradation, never someone else's (auth/risk).
        for platform in PLATFORMS:
            st = repo.get_account_state(platform) or {}
            if st.get("state") == "DEGRADED" and st.get("reason_code") == "disk_low":
                repo.set_account_state(platform, "OK", reason_code=None, reason_text=None)
                log.info("disk recovered (%.1f GiB free): %s back to OK", free, platform)
        info["state"] = "ok"
        return info

    severity = "critical" if free < s.min_free_gb / 2 else "warn"
    info.update({"degraded": True, "severity": severity})
    for platform in PLATFORMS:
        try:
            if not repo.has_open_risk(platform, ["disk_low"]):
                repo.record_risk(platform, "disk_low", severity,
                                 signal=f"free={free:.2f}GiB min={s.min_free_gb}GiB",
                                 detail={"free_gb": round(free, 2), "min_free_gb": s.min_free_gb,
                                         "data_dir": str(data_dir)})
            repo.set_account_state(platform, "DEGRADED", reason_code="disk_low",
                                   reason_text=f"free {free:.1f} GiB < MIN_FREE_GB {s.min_free_gb}")
        except Exception as e:
            log.warning("cannot record disk_low for %s: %s", platform, e)
            stats.setdefault("errors", []).append(f"disk_low {platform}: {e}"[:200])
    log.warning("disk low: %.2f GiB free (min %s) — media downloads paused", free, s.min_free_gb)
    return info


def sweep_retention(stats: dict) -> dict:
    """TTL + budget cleanup. Never touches data/raw or data/cards."""
    s = get_settings()
    data_dir = s.data_dir
    work = data_dir / "work"
    media = data_dir / "media"
    _sweep_ttl(work, data_dir, _env_int("WORK_RETENTION_DAYS", 3), stats, label="work")
    for root in (work, media):
        _sweep_ttl(root, data_dir, _env_int("ASR_AUDIO_RETENTION_DAYS", 7), stats,
                   label="asr-audio", suffixes=AUDIO_SUFFIXES)
    for root in (work, data_dir / "cache"):
        _sweep_ttl(root, data_dir, _env_int("COMMENTS_RETENTION_DAYS", 30), stats,
                   label="comments", suffixes=(".jsonl",), name_contains="comment")
    _enforce_media_budget(media, data_dir, s.media_budget_gb, stats)
    stats["dry_run"] = _dry_run()
    return stats


# ---------------------------------------------------------------- main entry
def run_maintenance() -> dict:
    stats: dict = {}
    reaped = fetch_all("SELECT * FROM bdf.reap_expired_jobs(200)")
    stats["reaped"] = len(reaped)
    # old revisions (keep 7 days)
    old = fetch_all(
        """
        SELECT b.item_id, b.revision
        FROM bdf.blocks b JOIN bdf.items i ON i.id=b.item_id
        WHERE b.revision < i.published_revision
          AND i.updated_at < now() - interval '7 days'
        GROUP BY b.item_id, b.revision LIMIT 500
        """
    )
    for r in old:
        fetch_one("DELETE FROM bdf.blocks WHERE item_id=%s AND revision=%s", (r["item_id"], r["revision"]))
        fetch_one("DELETE FROM bdf.chunks WHERE item_id=%s AND revision=%s", (r["item_id"], r["revision"]))
    stats["pruned_revisions"] = len(old)
    # jobs that are queued in PG but have no Redis message: re-enqueue.
    # enqueue_job() stamps enqueued_at itself, so nothing is written here — otherwise
    # every queued job looked "never enqueued" and got a second Redis message each run.
    from . import queue as q

    rows = fetch_all("SELECT * FROM bdf.jobs WHERE status='queued' AND enqueued_at IS NULL LIMIT 200")
    n = 0
    for r in rows:
        if q.enqueue_job(r):
            n += 1
    stats["reenqueued"] = n
    # M2.5: disk low-water mark + retention. Failure here must not lose the queue work
    # above, so it is reported in stats rather than raised.
    try:
        check_disk(stats)
    except Exception as e:
        log.exception("disk check failed")
        stats["disk_error"] = str(e)[:200]
    try:
        sweep_retention(stats)
    except Exception as e:
        log.exception("retention sweep failed")
        stats["retention_error"] = str(e)[:200]
    log.info("maintenance done %s", {k: v for k, v in stats.items() if k != "deleted"})
    return stats
