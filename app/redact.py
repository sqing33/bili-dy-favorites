"""A10: keep credentials out of the logs, structurally.

The current code happens not to log cookies, so a grep over the logs is clean. That
is incidental, though — one `log.info(cookies)` or one `LOG_LEVEL=DEBUG` (httpx logs
request headers at DEBUG, including `Authorization: Bearer ...`) and the guarantee is
gone. A grep-based acceptance that only passes by luck is not an acceptance.

So: a logging filter that rewrites the well-known credential shapes on the way out.
It is installed on the root logger, which means it also covers third-party loggers
(httpx, urllib3, rq) that we do not control.

Patterns are deliberately narrow — they target the *shape* of a credential
(`name=value` for cookie-ish secrets, `Bearer <token>` for auth headers) rather than
trying to detect entropy. Over-broad redaction would make logs useless; under-broad
would leak. Anything matched is replaced with `***`.
"""
from __future__ import annotations

import logging
import re

# name=value / name: value forms for the cookie and signature secrets named in A10.
_COOKIE_KEYS = (
    "SESSDATA", "bili_jct", "msToken", "a_bogus", "a_bogus_v2", "ttwid",
    "sessionid", "sessionid_ss", "passport_csrf_token", "odin_tt",
    "DedeUserID__ckMd5", "sid", "buvid3", "buvid4",
)
_KEY_ALT = "|".join(re.escape(k) for k in _COOKIE_KEYS)

_PATTERNS: tuple[re.Pattern[str], ...] = (
    # SESSDATA=abc  /  "SESSDATA": "abc"  /  'SESSDATA': 'abc'  /  SESSDATA: abc
    # The optional quote after the key matters: a dict repr puts it *before* the colon
    # ('SESSDATA': 'abc'), a JSON one after the colon ("SESSDATA": "abc").
    re.compile(rf"(?i)\b({_KEY_ALT})\b[\"']?\s*[=:]\s*[\"']?([^\s,;&\"']+)"),
    # Authorization: Bearer <token>  /  'authorization': 'Bearer <token>'
    re.compile(
        r"(?i)\b(authorization)\b[\"']?\s*[=:]\s*[\"']?\s*(bearer\s+)?([^\s,;&\"']+)"
    ),
    # Bare Bearer tokens in free text.
    re.compile(r"(?i)\bBearer\s+([A-Za-z0-9._~+/=-]{8,})"),
)

_REPLACEMENT = "***"


def scrub(text: str) -> str:
    """Redact known credential shapes from one string."""
    if not text:
        return text
    out = _PATTERNS[0].sub(lambda m: f"{m.group(1)}={_REPLACEMENT}", out := text)
    out = _PATTERNS[1].sub(
        lambda m: f"{m.group(1)}={m.group(2) or ''}{_REPLACEMENT}", out
    )
    out = _PATTERNS[2].sub(f"Bearer {_REPLACEMENT}", out)
    return out


class RedactingFilter(logging.Filter):
    """Scrub the *formatted* message before any handler sees it.

    Scrubbing `record.msg` and `record.args` separately is not enough: a secret is
    often split across them (`log.info("cookie %s", {"SESSDATA": "abc"})` — the key
    and the value are only a credential once interpolated), and a dict arg's *keys*
    would never be inspected at all. So format first, scrub the result, and drop the
    args when anything changed.
    """

    def filter(self, record: logging.LogRecord) -> bool:  # noqa: A003 - logging API
        try:
            formatted = record.getMessage()
            scrubbed = scrub(formatted)
            if scrubbed != formatted:
                record.msg = scrubbed
                record.args = ()
        except Exception:  # never let redaction break logging
            pass
        return True


_installed = False


def install() -> None:
    """Install redaction globally, via a LogRecord factory.

    A filter on the root *logger* only sees records logged through that logger, and a
    filter on a *handler* only covers handlers that already exist — uvicorn and rq
    attach their own handlers after import, and third-party loggers propagate records
    we never configure. A record factory runs for every LogRecord ever created, which
    is the only place that actually covers httpx/urllib3/rq and whatever handler
    setup happens later.

    Idempotent.
    """
    global _installed
    if _installed:
        return
    previous = logging.getLogRecordFactory()

    def factory(*args, **kwargs):
        record = previous(*args, **kwargs)
        try:
            formatted = record.getMessage()
            scrubbed = scrub(formatted)
            if scrubbed != formatted:
                record.msg = scrubbed
                record.args = ()
        except Exception:  # never let redaction break logging
            pass
        return record

    logging.setLogRecordFactory(factory)
    _installed = True


def is_installed() -> bool:
    return _installed
