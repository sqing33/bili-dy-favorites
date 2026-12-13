"""Runtime configuration. All values come from env; secrets only from files."""
from __future__ import annotations

import os
import secrets
from dataclasses import dataclass, field
from pathlib import Path


def _int(name: str, default: int) -> int:
    try:
        return int(os.environ.get(name, default))
    except (TypeError, ValueError):
        return default


def _bool(name: str, default: bool = False) -> bool:
    v = os.environ.get(name)
    if v is None:
        return default
    return v.strip().lower() in {"1", "true", "yes", "on"}


def _path(name: str, default: str) -> Path:
    return Path(os.environ.get(name, default)).expanduser()


def _csv(name: str) -> list[str]:
    raw = os.environ.get(name, "")
    return [part.strip() for part in raw.replace(";", ",").split(",") if part.strip()]


def _read_secret(path: Path, max_bytes: int = 8192) -> str:
    try:
        return path.read_text(encoding="utf-8").strip()
    except (FileNotFoundError, PermissionError, OSError):
        return ""


def _str(name: str, default: str = "") -> str:
    return os.environ.get(name, default)


def _float(name: str, default: float) -> float:
    try:
        return float(os.environ.get(name, default))
    except (TypeError, ValueError):
        return default


@dataclass
class Settings:
    """Every field reads the environment at *instantiation* time.

    Dataclass field defaults are evaluated once, when the class body executes, so
    `pg_database: str = os.environ.get(...)` would freeze whatever was in the
    environment at import. That made it impossible to retarget a process (the test
    suite could not point itself at a separate database). default_factory fixes it.
    """

    # --- Postgres (NAS by default; tests point at a local instance) ---
    pg_host: str = field(default_factory=lambda: _str("PGHOST", "192.168.1.100"))
    pg_port: int = field(default_factory=lambda: _int("PGPORT", 5433))
    pg_database: str = field(default_factory=lambda: _str("PGDATABASE", "bili_dy_fav"))
    pg_user: str = field(default_factory=lambda: _str("PGUSER", "bdf"))
    pg_password: str = field(default_factory=lambda: _str("PGPASSWORD", ""))
    pg_sslmode: str = field(default_factory=lambda: _str("PGSSLMODE", "prefer"))
    pg_pool_max: int = field(default_factory=lambda: _int("PG_POOL_MAX", 4))
    pg_connect_timeout_s: int = field(default_factory=lambda: _int("PG_CONNECT_TIMEOUT_S", 5))
    pg_statement_timeout_ms: int = field(default_factory=lambda: _int("PG_STATEMENT_TIMEOUT_MS", 15000))

    # --- Redis / RQ ---
    redis_url: str = field(default_factory=lambda: _str("REDIS_URL", "redis://192.168.1.100:6379/3"))
    rq_key_prefix: str = field(default_factory=lambda: _str("RQ_KEY_PREFIX", "bdf:rq"))

    # --- Gateway ---
    gateway_base_url: str = field(default_factory=lambda: _str("GATEWAY_BASE_URL", "http://192.168.1.100:16487"))
    gateway_api_key: str = field(default_factory=lambda: _str("GATEWAY_API_KEY", ""))
    asr_model: str = field(default_factory=lambda: _str("ASR_MODEL", "asr-1.0"))
    chat_model: str = field(default_factory=lambda: _str("CHAT_MODEL", "MiniMax-M3.1-Flash"))
    vision_model: str = field(default_factory=lambda: _str("VISION_MODEL", "MiniMax-M3.1-Flash"))
    asr_max_bytes: int = field(default_factory=lambda: _int("ASR_MAX_BYTES", 4_194_304))
    vision_calls_per_item: int = field(default_factory=lambda: _int("VISION_CALLS_PER_ITEM", 4))
    vision_calls_per_day: int = field(default_factory=lambda: _int("VISION_CALLS_PER_DAY", 200))

    # --- Paths ---
    data_dir: Path = field(default_factory=lambda: _path("DATA_DIR", "./data"))
    secrets_dir: Path = field(default_factory=lambda: _path("SECRETS_DIR", "./secrets"))
    prompts_dir: Path = field(default_factory=lambda: _path("PROMPTS_DIR", "./prompts"))
    migrations_dir: Path = field(default_factory=lambda: _path("MIGRATIONS_DIR", "./migrations"))

    # --- Web ---
    # 默认监听所有网卡：局域网 / Tailscale 设备可以直接打开页面。需要只监听本机时
    # 显式设置 APP_BIND=127.0.0.1。
    app_bind: str = field(default_factory=lambda: _str("APP_BIND", "0.0.0.0"))
    app_port: int = field(default_factory=lambda: _int("APP_PORT", 8088))
    lan_mode: bool = field(default_factory=lambda: _bool("LAN_MODE", False))
    # Required when lan_mode is on: anything outside these CIDRs is refused.
    allowed_cidrs: list[str] = field(default_factory=lambda: _csv("ALLOWED_CIDRS"))
    # Optional extra Host header allow-list (hostnames). IP literals are accepted
    # automatically when they fall inside allowed_cidrs.
    allowed_hosts: list[str] = field(default_factory=lambda: _csv("ALLOWED_HOSTS"))
    session_cookie: str = "bdf_session"
    # §12.5.1：30 天。之前 compose 里的 SESSION_TTL_DAYS 是死变量（auth.py 硬编码 7 天）。
    session_ttl_days: int = field(default_factory=lambda: _int("SESSION_TTL_DAYS", 30))
    csrf_ttl_s: int = field(default_factory=lambda: _int("CSRF_TTL_S", 43200))

    # --- Collectors (internal HTTP) ---
    # 两个采集器只暴露在 compose 内网（或本机回环）；api 通过它们代理登录/收藏夹。
    bili_collector_url: str = field(
        default_factory=lambda: _str("BILI_COLLECTOR_URL", "http://127.0.0.1:8011").rstrip("/"))
    douyin_collector_url: str = field(
        default_factory=lambda: _str("DOUYIN_COLLECTOR_URL", "http://127.0.0.1:8010").rstrip("/"))
    # 占位 host；API 返回前会替换成浏览器实际访问的地址（见 _novnc_url_for_request）。
    douyin_vnc_url: str = field(default_factory=lambda: _str(
        "DOUYIN_VNC_URL", "http://0.0.0.0:6081/vnc.html?autoconnect=1&resize=scale"))
    collector_timeout_s: int = field(default_factory=lambda: _int("COLLECTOR_TIMEOUT_S", 4))

    # --- Budgets ---
    media_budget_gb: int = field(default_factory=lambda: _int("MEDIA_BUDGET_GB", 10))
    min_free_gb: int = field(default_factory=lambda: _int("MIN_FREE_GB", 10))
    bili_rate_rps: float = field(default_factory=lambda: _float("BILI_RATE_RPS", 0.5))
    douyin_page_delay_ms: int = field(default_factory=lambda: _int("DOUYIN_PAGE_DELAY_MS", 4000))
    douyin_item_delay_ms: int = field(default_factory=lambda: _int("DOUYIN_ITEM_DELAY_MS", 6000))
    collect_window: str = field(default_factory=lambda: _str("COLLECT_WINDOW", "08:30-23:30"))

    extra: dict = field(default_factory=dict)

    # ---------- secrets loaded lazily ----------
    def secret(self, *parts: str) -> str:
        return _read_secret(self.secrets_dir.joinpath(*parts))

    @property
    def internal_token(self) -> str:
        # Explicit env override wins (containers / integration tests). Then the
        # shared secrets file, then the per-process dev fallback.
        env_tok = os.environ.get("INTERNAL_TOKEN", "").strip()
        if env_tok:
            return env_tok
        tok = self.secret("internal", "internal_token")
        if tok:
            return tok
        # dev fallback: stable per-process only
        self.extra.setdefault("_tok", secrets.token_urlsafe(24))
        return self.extra["_tok"]

    @property
    def session_key(self) -> str:
        key = self.secret("internal", "session.key")
        if key:
            return key
        self.extra.setdefault("_sk", secrets.token_urlsafe(32))
        return self.extra["_sk"]

    @property
    def gateway_key(self) -> str:
        return self.gateway_api_key or self.secret("gateway", "api_key")

    # ---------- helpers ----------
    def ensure_dirs(self) -> None:
        for sub in ("raw", "media", "work", "cards", "exports", "backup/pg", "logs", "state", "spool", "cache"):
            (self.data_dir / sub).mkdir(parents=True, exist_ok=True)

    def dsn(self) -> str:
        return (
            f"host={self.pg_host} port={self.pg_port} dbname={self.pg_database} "
            f"user={self.pg_user} sslmode={self.pg_sslmode} "
            f"connect_timeout={self.pg_connect_timeout_s}"
        )


_settings: Settings | None = None


def get_settings() -> Settings:
    global _settings
    if _settings is None:
        _settings = Settings()
    return _settings
