"""Process-local token buckets (plan §12.5: ask 10/min, search 120/min, login 5/15min).

Single-process only, which is what the local deployment is. Keyed by bucket name plus
the caller identity so one LAN client cannot starve the others.
"""
from __future__ import annotations

import threading
import time
from dataclasses import dataclass, field

_LOCK = threading.Lock()


@dataclass
class _Bucket:
    capacity: float
    refill_per_s: float
    tokens: float
    updated: float = field(default_factory=time.monotonic)


_BUCKETS: dict[tuple[str, str], _Bucket] = {}

# name -> (capacity, seconds for a full refill)
RULES: dict[str, tuple[float, float]] = {
    "ask": (10, 60),
    "search": (120, 60),
    "login": (5, 900),
    "write": (30, 60),
}


def hit(name: str, who: str) -> tuple[bool, float]:
    """Consume one token. Returns (allowed, retry_after_seconds)."""
    cap, window = RULES[name]
    rate = cap / window
    key = (name, who or "-")
    now = time.monotonic()
    with _LOCK:
        b = _BUCKETS.get(key)
        if b is None:
            # Anchor the refill clock to *this* call so a bucket can never start out
            # indebted (mixing a captured default_factory timestamp with a later clock).
            _BUCKETS[key] = _Bucket(capacity=cap, refill_per_s=rate, tokens=cap - 1, updated=now)
            return True, 0.0
        b.tokens = min(b.capacity, b.tokens + (now - b.updated) * b.refill_per_s)
        b.updated = now
        if b.tokens < 1:
            return False, round((1 - b.tokens) / b.refill_per_s, 1)
        b.tokens -= 1
        return True, 0.0


def reset() -> None:
    with _LOCK:
        _BUCKETS.clear()
