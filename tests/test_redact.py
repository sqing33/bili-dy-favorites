"""A10: credentials must not reach the logs, by construction."""
from __future__ import annotations

import io
import logging

import pytest

from app.redact import RedactingFilter, install, scrub

CASES = [
    ("cookie kv", "GET /x?SESSDATA=abc123def456&foo=1", "abc123def456"),
    ("cookie json", '{"SESSDATA": "abc123def456", "mid": 1}', "abc123def456"),
    ("bili_jct", "bili_jct=9f8e7d6c5b4a", "9f8e7d6c5b4a"),
    ("msToken", "msToken=GrBa7x_2P-9wQ", "GrBa7x_2P-9wQ"),
    ("a_bogus", "a_bogus=YWJjc2RlZmdoaWprbG1ub3A=", "YWJjc2RlZmdoaWprbG1ub3A="),
    ("auth header", "Authorization: Bearer sk-live-0123456789abcdef", "sk-live-0123456789abcdef"),
    ("auth json", '{"authorization": "Bearer tok_9f8e7d6c5b4a"}', "tok_9f8e7d6c5b4a"),
    ("bare bearer", "retrying with Bearer eyJhbGciOiJIUzI1NiJ9.abc", "eyJhbGciOiJIUzI1NiJ9.abc"),
    ("douyin session", "sessionid=7f3a9b2c8d1e4f5a", "7f3a9b2c8d1e4f5a"),
    ("ttwid", "ttwid=1%7CabcDEF123456", "1%7CabcDEF123456"),
]


@pytest.mark.parametrize("label,payload,secret", CASES, ids=[c[0] for c in CASES])
def test_secret_is_scrubbed(label, payload, secret):
    out = scrub(payload)
    assert secret not in out, f"{label}: secret survived -> {out}"
    assert "***" in out, f"{label}: nothing was redacted -> {out}"


def test_innocent_text_is_untouched():
    for text in (
        "discover done: 8 job(s) enqueued (mode=incremental)",
        "claim_jobs media limit=1",
        "显存不够怎么办：五种降级方案实测",
        "state=ready revision=2",
    ):
        assert scrub(text) == text


def test_filter_covers_message_and_args():
    stream = io.StringIO()
    handler = logging.StreamHandler(stream)
    handler.addFilter(RedactingFilter())
    log = logging.getLogger("bdf.test.redact")
    log.handlers = [handler]
    log.propagate = False
    log.setLevel(logging.INFO)

    log.info("cookie is %s", "SESSDATA=abc123def456")
    log.info("plain message with a_bogus=ZZZsecretZZZ inside")
    log.info("mapping %s", {"SESSDATA": "abc123def456"})

    out = stream.getvalue()
    assert "abc123def456" not in out, out
    assert "ZZZsecretZZZ" not in out, out
    assert "***" in out


def test_install_is_idempotent():
    """Importing app already installs it; calling again must not stack factories."""
    from app.redact import is_installed

    assert is_installed(), "importing app should have installed redaction already"
    before = logging.getLogRecordFactory()
    install()
    install()
    assert logging.getLogRecordFactory() is before, "install() stacked another factory"
    assert is_installed()
    # and it still works after the repeated calls
    assert "abc123def456" not in scrub("SESSDATA=abc123def456")


def test_redaction_is_active_for_third_party_loggers():
    """The whole point of the record factory: loggers we never configure are covered."""
    import app  # noqa: F401  (ensures install)

    stream = io.StringIO()
    handler = logging.StreamHandler(stream)
    root = logging.getLogger()
    root.addHandler(handler)
    try:
        logging.getLogger("httpx").warning(
            "GET https://api.bilibili.com/x?SESSDATA=REAL_SECRET_123&a_bogus=ZZZtopsecret"
        )
        logging.getLogger("urllib3").error("Authorization: Bearer sk-live-abcdef123456")
    finally:
        root.removeHandler(handler)

    out = stream.getvalue()
    for secret in ("REAL_SECRET_123", "ZZZtopsecret", "sk-live-abcdef123456"):
        assert secret not in out, f"{secret} leaked:\n{out}"
    assert "***" in out
