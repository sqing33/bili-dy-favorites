"""Password session: argon2 password + itsdangerous signed cookie.

- Argon2id time_cost=3 / memory=64MiB / parallelism=2（不要用库默认值，parallelism 默认是 4）
- session 有效期 30 天，由 SESSION_TTL_DAYS 控制
- 登录返回 csrf_token，写接口带 X-CSRF-Token
- 改密会 bump session epoch，所有旧 cookie 立即失效（等价于按 jti 强制失效，但不需要新表）
"""
from __future__ import annotations

import hmac
import time

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from itsdangerous import BadSignature, URLSafeTimedSerializer

from .config import get_settings
from .store import repo

# §12.5.1 点名了三个参数，逐一给出，不依赖 argon2-cffi 的默认值。
ph = PasswordHasher(time_cost=3, memory_cost=64 * 1024, parallelism=2)

def cookie_max_age() -> int:
    return max(1, get_settings().session_ttl_days) * 24 * 3600


def _serializer(salt: str = "bdf-session") -> URLSafeTimedSerializer:
    return URLSafeTimedSerializer(get_settings().session_key, salt=salt)


def _auth_cfg() -> dict:
    return repo.get_setting("auth") or {}


def _epoch() -> int:
    try:
        return int(_auth_cfg().get("epoch") or 0)
    except (TypeError, ValueError):
        return 0


def is_configured() -> bool:
    return bool(_auth_cfg().get("password_hash"))


def setup_owner(password: str) -> None:
    if is_configured():
        raise ValueError("already_configured")
    if len(password or "") < 8:
        raise ValueError("weak_password")
    repo.put_setting("auth", {
        "password_hash": ph.hash(password),
        "owner": "owner",
        "epoch": 1,
        "created_at": time.time(),
    })


def verify_password(password: str) -> bool:
    h = _auth_cfg().get("password_hash")
    if not h:
        return False
    try:
        return ph.verify(h, password)
    except VerifyMismatchError:
        return False


def change_password(old: str, new: str) -> None:
    """改密 + 轮换 epoch（§12.5.1：改密后旧 session 全部失效）。"""
    if not is_configured():
        raise ValueError("not_configured")
    if not verify_password(old):
        raise ValueError("bad_password")
    if len(new or "") < 8:
        raise ValueError("weak_password")
    if verify_password(new):
        raise ValueError("same_password")
    cfg = _auth_cfg()
    cfg["password_hash"] = ph.hash(new)
    cfg["epoch"] = _epoch() + 1
    cfg["rotated_at"] = time.time()
    repo.put_setting("auth", cfg)


def issue_cookie() -> str:
    return _serializer().dumps({"sub": "owner", "epoch": _epoch(), "iat": int(time.time())})


def read_cookie(value: str | None) -> bool:
    if not value:
        return False
    try:
        data = _serializer().loads(value, max_age=cookie_max_age())
    except BadSignature:
        return False
    if data.get("sub") != "owner":
        return False
    # 改过密码就把之前的 cookie 全部作废
    return int(data.get("epoch") or 0) == _epoch()


def issue_csrf() -> str:
    """登录时下发，写接口要放在 X-CSRF-Token 头里回传。"""
    return _serializer("bdf-csrf").dumps({"sub": "owner", "epoch": _epoch()})


def verify_csrf(token: str | None) -> bool:
    if not token:
        return False
    try:
        data = _serializer("bdf-csrf").loads(token, max_age=get_settings().csrf_ttl_s)
    except BadSignature:
        return False
    return data.get("sub") == "owner" and int(data.get("epoch") or 0) == _epoch()


def check_internal_token(token: str | None) -> bool:
    expected = get_settings().internal_token
    return bool(token) and hmac.compare_digest(token or "", expected)
