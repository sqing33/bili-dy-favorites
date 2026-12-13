"""Preflight: prove the external NAS dependencies are usable before anything starts.

Implements §4.4 of out/bili-dy-favorites-ai-plan.md. Output is the
`bdf.preflight.v1` document (atomically written when `--out` is given).

Exit codes (§11.3 step 4 — `migrate` only runs after exit 0):

    0  everything the stack needs is usable
    1  host problem: MemAvailable / root disk / Docker 2375 exposed / proxy inherited
    2  PG or Redis unreachable, or PG identity/version wrong
    3  extension missing (pg_trgm 1.6) or CREATE TEMP TABLE denied
    4  gateway api_key empty or invalid

Embedding is deliberately **not** probed (§0 ruling 3 / §4.4 item 19): the gateway's
`/v1/embeddings` returns 500 `not implemented` and vectors are P2 (§18).
"""
from __future__ import annotations

import json
import os
import shutil
import socket
import subprocess
import sys
import urllib.error
import urllib.request
import uuid
from datetime import datetime, timezone
from pathlib import Path

import httpx
import psycopg
from redis import Redis

from .config import get_settings

SCHEMA = "bdf.preflight.v1"

EXIT_OK = 0
EXIT_HOST = 1       # 本机资源 / Docker 2375 / 代理
EXIT_DEPS = 2       # PG / Redis 不可达
EXIT_EXT = 3        # 扩展缺失（pg_trgm）
EXIT_GATEWAY = 4    # 网关 key 为空或无效

MEM_MIN_GB = 4.5            # §4.4 #1 硬失败
MEM_WARN_GB = 5.5           # §4.4 #2 告警
DISK_MIN_GB = 10.0          # §4.4 #3 硬失败
PG_TRGM_VERSION = "1.6"     # §4.4 #11 硬失败
REDIS_PROBE_KEY = "bdf:preflight"

# §6.1：pg_trgm 缺失时打印给 NAS 管理员的 SQL（库 owner 自己就能装，trusted=true）
PG_TRGM_ADMIN_SQL = (
    "\\connect bili_dy_fav\n"
    "CREATE EXTENSION IF NOT EXISTS pg_trgm;\n"
    "-- 确认版本：SELECT extversion FROM pg_extension WHERE extname='pg_trgm';  -- 期望 1.6"
)


def _now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _flag(name: str) -> bool:
    return os.environ.get(name, "").strip().lower() in {"1", "true", "yes", "on"}


STRICT = _flag("PREFLIGHT_STRICT")


# --------------------------------------------------------------------------- probes
def tcp(host: str, port: int, timeout: float = 3.0) -> tuple[bool, str]:
    s = socket.socket()
    s.settimeout(timeout)
    try:
        s.connect((host, port))
        return True, "ok"
    except Exception as e:
        return False, str(e)[:200]
    finally:
        s.close()


def http_status(url: str, timeout: float = 3.0) -> tuple[int | None, str]:
    """GET without touching proxy env: a proxied probe would lie about reachability."""
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        with opener.open(urllib.request.Request(url, method="GET"), timeout=timeout) as resp:
            return int(resp.getcode() or 0), "ok"
    except urllib.error.HTTPError as e:
        return int(e.code), "http error"
    except Exception as e:
        return None, f"{type(e).__name__}: {e}"[:160]


def mem_available_gb() -> float | None:
    try:
        for line in Path("/proc/meminfo").read_text(encoding="utf-8").splitlines():
            if line.startswith("MemAvailable:"):
                return round(int(line.split()[1]) / 1024 / 1024, 2)
    except Exception:
        return None
    return None


def disk_free_gb(path: str = "/") -> float | None:
    try:
        return round(shutil.disk_usage(path).free / 1024 ** 3, 2)
    except Exception:
        return None


def default_route() -> dict:
    """`ip route get 1.1.1.1` → {dev, src}. Needs iproute2 (installed in the app image)."""
    try:
        p = subprocess.run(["ip", "route", "get", "1.1.1.1"], capture_output=True,
                           text=True, timeout=5)
    except Exception as e:
        return {"ok": False, "error": str(e)[:160]}
    if p.returncode != 0:
        return {"ok": False, "error": (p.stderr or "ip route failed")[:160]}
    out = p.stdout.strip().splitlines()[0] if p.stdout.strip() else ""
    info: dict = {"ok": True, "raw": out[:200]}
    for token in out.split():
        if token == "dev":
            info["_next"] = "dev"
        elif token == "src":
            info["_next"] = "src"
        elif info.get("_next") == "dev":
            info["default_dev"] = token
            info.pop("_next", None)
        elif info.get("_next") == "src":
            info["src"] = token
            info.pop("_next", None)
    info.pop("_next", None)
    return info


def host_ip() -> str:
    """Which address to probe for the Docker 2375 gate (§12.1 binds it to the LAN IP)."""
    env = os.environ.get("BDF_HOST_IP", "").strip()
    if env:
        return env
    route = default_route()
    return str(route.get("src") or "127.0.0.1")


# --------------------------------------------------------------------------- report
class Report:
    """Collects checks; `level` decides whether a failure is fatal, soft or a warning."""

    def __init__(self) -> None:
        self.checks: dict[str, dict] = {}
        self.fatal: list[str] = []
        self.warnings: list[str] = []
        self.hints: dict[str, str] = {}
        self._codes: dict[str, int] = {}

    def add(self, name: str, *, ok: bool, level: str = "fatal", code: int = EXIT_DEPS,
            hint: str = "", **fields) -> dict:
        entry: dict = {"ok": bool(ok)}
        entry.update(fields)
        self.checks[name] = entry
        if not ok:
            if level == "fatal" or (level == "soft" and STRICT):
                self.fatal.append(name)
                self._codes[name] = code
                if hint:
                    self.hints[name] = hint
            else:
                # One line per check: note_warning() must not add a second one.
                self.warnings.append(f"{name}: {fields.get('detail') or 'failed'}")
        return entry

    def note_warning(self, name: str, message: str) -> None:
        """Attach a non-fatal remark to a check that already passed."""
        entry = self.checks.setdefault(name, {"ok": True})
        entry.setdefault("warnings", []).append(message)
        if name in self.fatal:
            return
        prefix = f"{name}:"
        if not any(w.startswith(prefix) for w in self.warnings):
            self.warnings.append(f"{name}: {message}")

    @property
    def exit_code(self) -> int:
        return min(self._codes.values()) if self._codes else EXIT_OK

    def document(self, mode: dict) -> dict:
        return {
            "schema": SCHEMA,
            "checked_at": _now_iso(),
            "fatal": list(self.fatal),
            "note": ("fatal 非空表示本次体检不通过；退出码 1=本机资源/2375/代理，"
                     "2=PG/Redis 不可达，3=扩展缺失，4=网关 key。embedding 属 P2，不探测。"),
            "warnings": list(self.warnings),
            "hints": dict(self.hints),
            "checks": self.checks,
            "mode": mode,
        }


# --------------------------------------------------------------------------- checks
def check_host(rep: Report) -> None:
    mem = mem_available_gb()
    disk = disk_free_gb("/")
    problems = []
    if mem is None:
        problems.append("MemAvailable unreadable")
    elif mem < MEM_MIN_GB:
        problems.append(f"MemAvailable {mem} GiB < {MEM_MIN_GB} GiB（先停 sonar 等常驻进程）")
    if disk is None:
        problems.append("root free unreadable")
    elif disk < DISK_MIN_GB:
        problems.append(f"root free {disk} GiB < {DISK_MIN_GB} GiB")
    rep.add("host", ok=not problems, level="fatal", code=EXIT_HOST,
            mem_available_gb=mem, disk_free_gb=disk,
            mem_min_gb=MEM_MIN_GB, disk_min_gb=DISK_MIN_GB,
            detail="; ".join(problems) if problems else "ok")
    if mem is not None and MEM_MIN_GB <= mem < MEM_WARN_GB:
        rep.note_warning("host", f"MemAvailable {mem} GiB < {MEM_WARN_GB} GiB（接近下限）")


def check_docker_tcp(rep: Report) -> None:
    """§12.1 一级风险：2375 裸奔等价于把宿主 root 交给整个局域网。"""
    ip = host_ip()
    targets = [ip] if ip == "127.0.0.1" else [ip, "127.0.0.1"]
    probed = []
    exposed = []
    for t in targets:
        code, detail = http_status(f"http://{t}:2375/_ping", timeout=3.0)
        probed.append({"target": f"{t}:2375", "status": code, "detail": detail})
        if code == 200:
            exposed.append(f"{t}:2375 returned 200")
    allow = _flag("ALLOW_DOCKER_TCP_EXPOSED")
    ok = not exposed
    rep.add("docker_tcp_2375", ok=ok, level="warn" if allow else "fatal", code=EXIT_HOST,
            hint=("按 §12.1 从 /etc/docker/daemon.json 的 hosts 删除 "
                  "tcp://<lan-ip>:2375 后 systemctl restart docker"),
            probed=probed,
            detail="; ".join(exposed) if exposed else "not exposed")
    if exposed and allow:
        rep.note_warning("docker_tcp_2375",
                         "2375 仍返回 200，但 ALLOW_DOCKER_TCP_EXPOSED=1，本次放行")


def check_proxy_env(rep: Report) -> None:
    """§4.4 #5：容器里显式置空，这里查的是「有没有被重新注入」。"""
    names = ("HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "http_proxy", "https_proxy", "all_proxy")
    setvars = {n: os.environ[n] for n in names if os.environ.get(n)}
    allow = _flag("ALLOW_EGRESS_PROXY")
    rep.add("proxy_env", ok=not setvars, level="warn" if allow else "fatal", code=EXIT_HOST,
            hint="清空 HTTP_PROXY/HTTPS_PROXY/ALL_PROXY（大小写都要），否则平台流量与 cookie 走代理",
            set=setvars, detail="empty" if not setvars else ", ".join(sorted(setvars)))
    if setvars and allow:
        rep.note_warning("proxy_env", "代理仍在，但 ALLOW_EGRESS_PROXY=1，本次放行")


def check_route(rep: Report) -> None:
    info = default_route()
    dev = info.get("default_dev")
    src = info.get("src")
    problems = []
    if dev == "tailscale0":
        problems.append("默认出口是 tailscale0（采集器启动前需二次确认）")
    if src and not (src.startswith(("10.", "192.168.", "172.16.", "172.17.", "172.18.",
                                    "172.19.", "172.2", "172.30.", "172.31."))):
        problems.append(f"默认源地址 {src} 不是内网地址")
    rep.add("route", ok=not problems, level="warn",
            default_dev=dev, src=src,
            detail="; ".join(problems) if problems else (info.get("raw") or "ok"))


def check_tcp(rep: Report, s) -> None:
    for name, host, port, level, code in (
        ("tcp_pg", s.pg_host, s.pg_port, "fatal", EXIT_DEPS),
        ("tcp_redis", _redis_host(s), _redis_port(s), "fatal", EXIT_DEPS),
        ("tcp_gateway", _gateway_host(s), _gateway_port(s), "soft", EXIT_GATEWAY),
    ):
        ok, detail = tcp(host, port, timeout=3.0)
        rep.add(name, ok=ok, level=level, code=code, host=host, port=port,
                detail=detail if ok else f"{host}:{port} {detail}")


def _redis_host(s) -> str:
    from urllib.parse import urlparse

    return urlparse(s.redis_url).hostname or "127.0.0.1"


def _redis_port(s) -> int:
    from urllib.parse import urlparse

    return urlparse(s.redis_url).port or 6379


def _redis_db(s) -> int:
    from urllib.parse import urlparse

    path = (urlparse(s.redis_url).path or "").strip("/")
    try:
        return int(path) if path else 0
    except ValueError:
        return 0


def _gateway_host(s) -> str:
    from urllib.parse import urlparse

    return urlparse(s.gateway_base_url).hostname or "127.0.0.1"


def _gateway_port(s) -> int:
    from urllib.parse import urlparse

    u = urlparse(s.gateway_base_url)
    return u.port or (443 if u.scheme == "https" else 80)


def check_pg(rep: Report, s) -> None:
    try:
        with psycopg.connect(s.dsn(), connect_timeout=s.pg_connect_timeout_s) as c, c.cursor() as cur:
            cur.execute("SELECT current_database(), current_user, "
                        "current_setting('server_version_num')::int, version()")
            db, user, ver, full = cur.fetchone()
            cur.execute("SELECT extname, extversion FROM pg_extension "
                        "WHERE extname IN ('pg_trgm','vector')")
            exts = {r[0]: r[1] for r in cur.fetchall()}
            cur.execute("SELECT count(*) FROM information_schema.tables "
                        "WHERE table_schema='bdf'")
            tables = cur.fetchone()[0]
            cur.execute("SHOW max_connections")
            max_conn = int(cur.fetchone()[0])
            cur.execute("SELECT count(*) FROM pg_stat_activity")
            used_conn = int(cur.fetchone()[0])
            temp_ok, temp_detail = True, "ok"
            try:
                cur.execute("CREATE TEMP TABLE bdf_preflight_probe(x int)")
                cur.execute("DROP TABLE bdf_preflight_probe")
            except Exception as e:
                temp_ok, temp_detail = False, str(e)[:200]

        problems = []
        if db != s.pg_database:
            problems.append(f"current_database()={db} != {s.pg_database}")
        if user != s.pg_user:
            problems.append(f"current_user={user} != {s.pg_user}（检查 PGPASSFILE）")
        if ver < 170000:
            problems.append(f"server_version_num={ver} < 170000")
        rep.add("pg", ok=not problems, level="fatal", code=EXIT_DEPS,
                hint="检查 PGPASSFILE（/secrets/nas/pgpass）与 PGDATABASE/PGUSER",
                database=db, user=user, server_version_num=ver,
                version=full.split(" on ")[0][:60], extensions=exts, bdf_tables=tables,
                detail="; ".join(problems) if problems else "ok")

        # §4.4 #11：pg_trgm 必须是 1.6，缺失/降级都退出 3
        trgm = exts.get("pg_trgm")
        rep.add("pg_trgm", ok=(trgm == PG_TRGM_VERSION), level="fatal", code=EXIT_EXT,
                hint="让 NAS 管理员执行：\n" + PG_TRGM_ADMIN_SQL,
                version=trgm, expected=PG_TRGM_VERSION,
                detail=f"pg_trgm={trgm}" if trgm else "pg_trgm 未安装")

        # §4.4 #13：CREATE TEMP TABLE 必须可用（迁移与导入都要用）
        rep.add("pg_temp_table", ok=temp_ok, level="fatal", code=EXIT_EXT,
                hint="GRANT TEMPORARY ON DATABASE 给 bdf（见 §6.1 第 3 步）",
                detail=temp_detail)

        # §4.4 #14：剩余连接 <20% 告警
        free_ratio = (max_conn - used_conn) / max_conn if max_conn else 0.0
        rep.add("pg_connections", ok=free_ratio >= 0.2, level="warn",
                max_connections=max_conn, in_use=used_conn,
                free_ratio=round(free_ratio, 3),
                detail=f"{used_conn}/{max_conn} in use")
        if free_ratio < 0.2:
            rep.checks["pg_connections"]["hint"] = "把 PG_POOL_MAX 降到 2"
    except Exception as e:
        rep.add("pg", ok=False, level="fatal", code=EXIT_DEPS,
                hint="NAS PG 不可达：检查网络、pg_hba、pgpass",
                error=str(e)[:300], detail=str(e)[:200])
        # PG 不可达时后续 PG 检查没有意义，但 schema 要稳定，仍然写占位
        rep.add("pg_trgm", ok=False, level="fatal", code=EXIT_EXT,
                hint="PG 不可达，pg_trgm 未能验证", version=None,
                expected=PG_TRGM_VERSION, detail="skipped: pg unreachable")
        rep.add("pg_temp_table", ok=False, level="fatal", code=EXIT_EXT,
                hint="PG 不可达", detail="skipped: pg unreachable")
        rep.add("pg_connections", ok=False, level="warn", detail="skipped: pg unreachable")


def check_redis(rep: Report, s) -> None:
    db = _redis_db(s)
    try:
        r = Redis.from_url(s.redis_url, socket_timeout=3, socket_connect_timeout=3)
        pong = bool(r.ping())
        dbsize = int(r.dbsize())
        rep.add("redis", ok=pong, level="fatal", code=EXIT_DEPS,
                hint="Redis 不可达：检查 NAS 6379 与 REDIS_URL（必须带 /3）",
                db=db, dbsize=dbsize, ping="PONG" if pong else "no",
                detail="ok" if pong else "PING failed")
        if db != 3:
            rep.note_warning("redis", f"REDIS_URL 指向 DB {db}，方案要求 DB 3")
        if dbsize > 0:
            rep.note_warning("redis", f"DBSIZE={dbsize} > 0，只使用 bdf: 前缀")

        # §4.4 #17：SET/GET/DEL 只读或 ACL 受限时记软失败
        token = uuid.uuid4().hex
        detail, ok = "ok", True
        try:
            r.set(REDIS_PROBE_KEY, token, ex=30)
            got = r.get(REDIS_PROBE_KEY)
            got = got.decode() if isinstance(got, bytes) else got
            r.delete(REDIS_PROBE_KEY)
            if got != token:
                ok, detail = False, f"GET returned {got!r}"
        except Exception as e:
            ok, detail = False, str(e)[:200]
        rep.add("redis_rw", ok=ok, level="soft", code=EXIT_DEPS,
                key=REDIS_PROBE_KEY, detail=detail)
    except Exception as e:
        rep.add("redis", ok=False, level="fatal", code=EXIT_DEPS,
                hint="Redis 不可达：检查 NAS 6379 与 REDIS_URL（必须带 /3）",
                db=db, error=str(e)[:300], detail=str(e)[:200])
        rep.add("redis_rw", ok=False, level="soft", code=EXIT_DEPS,
                key=REDIS_PROBE_KEY, detail="skipped: redis unreachable")


def check_gateway(rep: Report, s) -> dict:
    """Returns the capability bits used for `mode`. Never probes /v1/embeddings (§0 #3)."""
    key_path = s.secrets_dir / "gateway" / "api_key"
    raw = ""
    try:
        raw = key_path.read_text(encoding="utf-8").strip()
    except Exception:
        raw = ""
    key_ok = bool(raw) or bool(s.gateway_api_key)
    rep.add("gateway_api_key", ok=key_ok, level="fatal", code=EXIT_GATEWAY,
            hint=(f"{key_path} 是空文件（init-perms 只建空文件）。写入真实值后重跑："
                  f"printf '%s' '<gateway-key>' > ./secrets/gateway/api_key && chmod 600 ./secrets/gateway/api_key"),
            path=str(key_path), bytes=len(raw), detail="present" if key_ok else "empty file")

    out = {"ok": False, "base_url": s.gateway_base_url, "models_found": [],
           "chat": False, "asr": False, "vision": False, "status": None}
    try:
        with httpx.Client(timeout=8, trust_env=False) as c:
            headers = {"Authorization": f"Bearer {s.gateway_key}"} if s.gateway_key else {}
            r = c.get(f"{s.gateway_base_url}/v1/models", headers=headers)
            out["status"] = r.status_code
            if r.status_code == 200:
                ids = [m.get("id") for m in (r.json().get("data") or [])]
                out["models_found"] = [i for i in ids if i][:50]
                out["chat"] = s.chat_model in ids
                out["asr"] = s.asr_model in ids
                out["vision"] = s.vision_model in ids
                out["ok"] = True
                detail = "ok"
            elif r.status_code in (401, 403):
                detail = f"HTTP {r.status_code}：网关拒绝了这个 key"
            else:
                detail = f"HTTP {r.status_code}"
    except Exception as e:
        detail = str(e)[:200]
    # 401 只是 warn：chat/vision 关掉，采集与词法检索仍可用（§4.4 #18a）
    rep.add("gateway", ok=out["ok"], level="soft", code=EXIT_GATEWAY,
            base_url=out["base_url"], status=out["status"],
            models_found=out["models_found"][:20],
            has_chat_model=out["chat"], has_asr_model=out["asr"],
            detail=detail)
    if not out["ok"]:
        rep.note_warning("gateway", "网关不可用或鉴权失败：ASR/Chat/视觉全部关闭，"
                                   "卡片退化为抽取式")
    rep.add("asr", ok=True, level="warn", model=s.asr_model,
            model_present=out["asr"], probed=False,
            detail="只查模型列表，不真传音频（§4.4 #20）")
    rep.add("chat", ok=True, level="warn", model=s.chat_model,
            model_present=out["chat"], detail="model list lookup only")
    return out


# --------------------------------------------------------------------------- driver
def run() -> dict:
    """Run every check and return the bdf.preflight.v1 document (no I/O side effects)."""
    s = get_settings()
    rep = Report()
    check_host(rep)
    check_docker_tcp(rep)
    check_proxy_env(rep)
    check_route(rep)
    check_tcp(rep, s)
    check_pg(rep, s)
    check_redis(rep, s)
    gw = check_gateway(rep, s)

    redis_ok = bool(rep.checks.get("redis", {}).get("ok"))
    mode = {
        "asr": "ok" if gw.get("asr") else "off",
        "chat": "ok" if gw.get("chat") else "off",
        "vision": "ok" if gw.get("vision") else "off",
        "queue": "redis" if redis_ok else "pg_only",
        "lexical_search": "ok" if rep.checks.get("pg_trgm", {}).get("ok") else "off",
        "embedding": "p2_disabled",
    }
    doc = rep.document(mode)
    doc["ok"] = not rep.fatal
    doc["exit_code"] = rep.exit_code
    return doc


def write_atomic(path: str | Path, doc: dict) -> None:
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_name(p.name + ".tmp")
    tmp.write_text(json.dumps(doc, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(tmp, p)


def main(argv: list[str] | None = None) -> int:
    import argparse

    ap = argparse.ArgumentParser(prog="app.preflight")
    ap.add_argument("--json", action="store_true", help="print the full document")
    ap.add_argument("--out", default="", help="write the document atomically to this path")
    args = ap.parse_args(argv)

    doc = run()
    if args.out:
        write_atomic(args.out, doc)
    if args.json:
        print(json.dumps(doc, ensure_ascii=False, indent=2))
    else:
        status = "OK" if doc["ok"] else "FAIL"
        print(f"{status} schema={doc['schema']} fatal={doc['fatal']} exit={doc['exit_code']}")
        for name in doc["fatal"]:
            entry = doc["checks"].get(name, {})
            print(f"  FATAL {name}: {entry.get('detail') or entry.get('error') or ''}")
            if name in doc["hints"]:
                print(f"        hint: {doc['hints'][name]}")
        for w in doc["warnings"]:
            print(f"  warn  {w}")
        print("  mode:", json.dumps(doc["mode"], ensure_ascii=False))
    return int(doc["exit_code"])


if __name__ == "__main__":
    sys.exit(main())
