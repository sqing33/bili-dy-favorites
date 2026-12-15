"""douyin-login：noVNC 人工扫码 → 原子写 `secrets/douyin/state.json`（方案 §7.2.1 / M2.0.4）。

运行（compose 的 `douyin-login` 服务就是这条命令）：

    python -m app.collectors.douyin_login --novnc --display :99

流程（§7.2.1「写入」逐条对应）：

1. headed Chrome（**不是** headless）打开 douyin.com，X server 由镜像入口脚本的
   Xvfb 提供；`--novnc` 顺带拉起 x11vnc + websockify，人从
   `http://<服务器地址>:6081/vnc.html?autoconnect=1&resize=scale` 进来扫码或过验证。
2. 每 2s 轮询 `context.cookies()`，出现 `sessionid|sessionid_ss|sid_guard` 后再等 5s
   （等页面把 localStorage / indexedDB 写完）。
3. `goto` 收藏页迫使 localStorage 初始化。
4. `storage_state(path=tmp, indexed_db=True)` → `os.replace` 原子替换 → `chmod 0600`。
5. 写 `state.meta.json`（**只含** created_at/browser_channel/browser_version/ua/
   headless/sha256，不含任何 token）与 `login_status.json`。

三条硬约束：

* **不自动登录、不自动过验证码、不自动刷新 token**（§7.2.1）。这里只做「等人扫码」，
  检测到验证码也不点，等人处理。
* **headed 与 channel 由这里定义**（`resolve_headless` / `resolve_channel` /
  `browser_launch_args`），`app/collectors/douyin.py` 直接 import 同一套，
  保证登录与采集同镜像、同 channel、同 headed、同 viewport（§0 裁决第 8 条）。
* **本模块不碰 Postgres**：compose 的 douyin-login 服务没有 PG 环境变量，
  需要账号态/风控的读接口在采集器那边合并。
"""
from __future__ import annotations

import argparse
import json
import logging
import os
import shutil
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Iterable, Mapping

log = logging.getLogger("bdf.collector.douyin_login")

#: 出现任意一个就算登录成功（§7.2.1）。
COOKIE_MARKERS: tuple[str, ...] = ("sessionid", "sessionid_ss", "sid_guard")
#: 登录成功后额外等待，等页面把 localStorage / indexedDB 落下来。
SETTLE_SECONDS = 5.0
#: 轮询间隔（§7.2.1「每 2s 轮询」）。
POLL_SECONDS = 2.0
#: wait_for_login 的哨兵：扫码窗口被关掉/浏览器断开，需要重开（不是 cookie 名）。
BROWSER_CLOSED = "__browser_closed__"
#: 登录后 goto 这一页，迫使 localStorage 初始化。
COLLECT_URL = "https://www.douyin.com/user/self?showTab=favorite_collection"
HOME_URL = "https://www.douyin.com/"

#: 采集与登录共用的浏览器指纹（§7.2.1「一致性」）。改这里等于同时改两边。
VIEWPORT = {"width": 1440, "height": 900}
LOCALE = "zh-CN"
TIMEZONE_ID = "Asia/Shanghai"

#: 采集器与登录都不录 trace / HAR：里面会带上 cookie 与签名 URL，落盘即泄密。
RECORD_HAR = False
RECORD_TRACE = False


# ---------------------------------------------------------------- 小工具
def _env_str(name: str, default: str = "") -> str:
    v = os.environ.get(name)
    return v.strip() if isinstance(v, str) and v.strip() else default


def _env_bool(name: str, default: bool = False) -> bool:
    v = os.environ.get(name)
    if v is None:
        return default
    return v.strip().lower() in {"1", "true", "yes", "on"}


def _env_int(name: str, default: int) -> int:
    try:
        return int(os.environ.get(name, default))
    except (TypeError, ValueError):
        return default


def _secrets_dir() -> Path:
    """延迟取 settings：测试里改 SECRETS_DIR 之后仍然生效。"""
    from ..config import get_settings

    return get_settings().secrets_dir


def state_path() -> Path:
    """state.json 的绝对路径。compose 用 DOUYIN_STATE_PATH 覆盖成 /secrets/douyin/state.json。"""
    override = _env_str("DOUYIN_STATE_PATH")
    if override:
        return Path(override)
    return _secrets_dir() / "douyin" / "state.json"


def state_meta_path() -> Path:
    return state_path().with_name("state.meta.json")


def state_status_path() -> Path:
    return state_path().with_name("login_status.json")


def profile_dir() -> Path:
    """Chrome profile 只给 login 用，避免与采集器抢 SingletonLock（§7.2.1「只读」）。"""
    override = _env_str("DOUYIN_PROFILE_DIR")
    if override:
        return Path(override)
    return _secrets_dir() / "douyin-profile"


def novnc_url() -> str:
    """noVNC 地址。host 默认是占位值，API 返回前会换成浏览器实际访问的域名。

    NOVNC_HOST 只影响默认展示（例如显式写局域网 IP）；端口用宿主端口
    NOVNC_HOST_PORT（compose 映射 6081→6080），路径用 NOVNC_PATH。
    """
    host = _env_str("NOVNC_HOST", "0.0.0.0")
    host_port = _env_int("NOVNC_HOST_PORT", 6081)
    path = _env_str("NOVNC_PATH", "/vnc.html")
    if not path.startswith("/"):
        path = "/" + path
    return f"http://{host}:{host_port}{path}?autoconnect=1&resize=scale"


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


# ---------------------------------------------------------------- 指纹（两边共用）
def resolve_channel() -> str:
    """品牌 Chrome。镜像构建时 `playwright install chrome` 失败会直接构建失败，
    所以这里不会遇到「channel 不存在」——真遇到了就 fail-closed，不退回内置 chromium
    （指纹不一致比省内存更容易触发验证，§0 裁决第 8 条）。"""
    return _env_str("DOUYIN_BROWSER_CHANNEL", "chrome")


def resolve_headless() -> bool:
    """默认 headed。只有显式 DOUYIN_HEADLESS=1 才无头，且调用方要自己承担指纹漂移。"""
    return _env_bool("DOUYIN_HEADLESS", False)


def require_display(headless: bool) -> str:
    """Windows 使用原生桌面，Linux 有界面模式需要 X11。"""
    disp = _env_str("DISPLAY")
    if headless or sys.platform == 'win32':
        return disp
    if not disp:
        raise RuntimeError(
            "headed 模式需要 DISPLAY（容器里由 entrypoint-douyin.sh 拉起 Xvfb）。"
            "拒绝静默退回 headless：那会让登录态与采集侧指纹不一致。"
        )
    return disp


def _no_sandbox() -> bool:
    mode = _env_str("DOUYIN_NO_SANDBOX", "auto").lower()
    if mode in {"1", "true", "yes", "on"}:
        return True
    if mode in {"0", "false", "no", "off"}:
        return False
    # auto：root 或容器里都要关沙箱，否则 Chrome 起不来。
    try:
        if os.geteuid() == 0:
            return True
    except AttributeError:  # pragma: no cover - 非 POSIX
        pass
    return Path("/.dockerenv").exists()


def browser_launch_args(*, headless: bool | None = None) -> list[str]:
    """登录与采集共用的 Chrome 启动参数。

    `--disable-breakpad` 关掉 crashpad（配合入口脚本的 `ulimit -c 0`，
    避免 core dump 里带 cookie）；其余是「不主动联网、不弹窗、不后台跑」的常规项。
    这里**不做**任何反检测伪装：方案要求指纹稳定，不要求指纹「像人」。
    """
    args = [
        "--disable-breakpad",
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-background-networking",
        "--disable-background-timer-throttling",
        "--disable-backgrounding-occluded-windows",
        "--disable-renderer-backgrounding",
        "--disable-client-side-phishing-detection",
        "--disable-component-update",
        "--disable-domain-reliability",
        "--disable-sync",
        "--metrics-recording-only",
        "--no-pings",
        "--mute-audio",
        f"--window-size={VIEWPORT['width']},{VIEWPORT['height']}",
        "--disable-features=Translate,OptimizationHints,MediaRouter,"
        "InterestFeedContentSuggestions,CalculateNativeWinOcclusion",
    ]
    if _no_sandbox():
        args += ["--no-sandbox", "--disable-setuid-sandbox"]
    if headless is None:
        headless = resolve_headless()
    if not headless:
        args.append("--start-maximized")
    return args


def context_kwargs() -> dict[str, Any]:
    """new_context / launch_persistent_context 的公共参数（§7.2.2 第 2 步）。

    刻意**不覆盖 UA**：同镜像同 channel 时浏览器自带的 UA 就是登录时那个；
    真正需要担心的是漂移，那由采集侧的 `check_fingerprint_consistency` 报警。
    """
    return {
        "locale": LOCALE,
        "timezone_id": TIMEZONE_ID,
        "viewport": dict(VIEWPORT),
    }


# ---------------------------------------------------------------- 原子写
def sha256_file(path: Path) -> str:
    import hashlib

    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def atomic_write_json(path: Path, data: Mapping[str, Any], *, mode: int = 0o600) -> Path:
    """tmp + fsync + os.replace + chmod。同目录 tmp 保证 replace 是原子的。"""
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    payload = json.dumps(data, ensure_ascii=False, indent=2, sort_keys=True)
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(payload)
        f.flush()
        os.fsync(f.fileno())
    os.chmod(tmp, mode)
    os.replace(tmp, path)
    try:
        os.chmod(path, mode)
    except OSError:  # pragma: no cover - 只读挂载
        pass
    return path


def read_json(path: Path) -> dict[str, Any]:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (FileNotFoundError, PermissionError, json.JSONDecodeError, OSError):
        return {}


# ---------------------------------------------------------------- 读接口（/api/v1/douyin/login/status）
def read_login_status() -> dict[str, Any]:
    """给 `GET /api/v1/douyin/login/status` 用的纯读函数。

    不抛异常、不碰 PG：login 容器与 api 都可能在一个 PG 挂掉的环境里被访问。
    状态口径：
      missing  —— 没有 state.json（首次登录前）
      pending  —— login_status.json 说流程还在跑（扫码中）
      error    —— login_status.json 记了失败
      ok       —— state.json 存在且带 cookie
    """
    sp = state_path()
    meta = read_json(state_meta_path())
    status_doc = read_json(state_status_path())
    out: dict[str, Any] = {
        "status": "missing",
        "message": "未登录，请运行 douyin-login 扫码",
        "updated_at": None,
        "novnc_url": novnc_url(),
        "state_path": str(sp),
        "sha256": meta.get("sha256"),
        "browser_channel": meta.get("browser_channel"),
        "browser_version": meta.get("browser_version"),
        "ua": meta.get("ua"),
        "headless": meta.get("headless"),
        "cookies_present": False,
        "cookie_names": [],
    }
    if sp.exists():
        try:
            st = sp.stat()
            out["updated_at"] = datetime.fromtimestamp(st.st_mtime, tz=timezone.utc).isoformat()
        except OSError:
            pass
        doc = read_json(sp)
        names = sorted({str(c.get("name")) for c in (doc.get("cookies") or []) if isinstance(c, dict)})
        out["cookie_names"] = [n for n in names if n in COOKIE_MARKERS or n.startswith("session")][:10]
        out["cookies_present"] = bool(doc.get("cookies"))
        if doc.get("cookies"):
            out["status"] = "ok"
            out["message"] = "已保存登录态"
            out["updated_at"] = out["updated_at"] or meta.get("created_at")
        else:
            out["status"] = "error"
            out["message"] = "登录态为空，请重新扫码"
    # login_status.json 是「流程状态」，但只在没有可用登录态时才有决定权：
    # 只要 state.json 还带 cookie，扫码流程的 pending/error 就不该把卡片打回「等待扫码」。
    st = str(status_doc.get("status") or "")
    if out["cookies_present"]:
        if st:
            out["login_flow"] = st
    elif st in {"pending", "scanning", "error"}:
        out["status"] = "error" if st == "error" else "pending"
        out["message"] = str(status_doc.get("message") or out["message"])
        out["updated_at"] = status_doc.get("updated_at") or out["updated_at"]
    elif st == "ok" and out["status"] == "missing":
        out["status"] = "error"
        out["message"] = "login_status.json 说成功但 state.json 不见了，请重新扫码"
    for k in ("sha256", "browser_channel", "browser_version", "ua"):
        if not out.get(k) and status_doc.get(k):
            out[k] = status_doc[k]
    return out


def write_login_status(status: str, message: str, **extra: Any) -> Path:
    doc = {"status": status, "message": message, "updated_at": _now_iso(), **extra}
    return atomic_write_json(state_status_path(), doc, mode=0o644)


# ---------------------------------------------------------------- 登录流程
def saved_state_has_cookies() -> bool:
    """state.json 里是否已经有可复用的登录 cookie（纯读，不碰浏览器/PG）。"""
    doc = read_json(state_path())
    cookies = doc.get("cookies")
    if not isinstance(cookies, list) or not cookies:
        return False
    names = {str(c.get("name")) for c in cookies if isinstance(c, dict)}
    return bool(names & set(COOKIE_MARKERS))


def cookie_marker_hit(cookies: Iterable[Mapping[str, Any]]) -> str | None:
    """返回命中的 cookie 名；一个都没有就是还没登录成功。"""
    for c in cookies or ():
        name = str((c or {}).get("name") or "")
        if name in COOKIE_MARKERS:
            return name
    return None


def wait_for_login(context: Any, *, timeout_s: float = 600.0,
                   poll_s: float = POLL_SECONDS,
                   sleep: Callable[[float], None] = time.sleep,
                   now: Callable[[], float] = time.monotonic,
                   is_alive: Callable[[], bool] | None = None) -> str | None:
    """每 poll_s 轮询一次 cookie，命中返回 cookie 名，超时返回 None。

    is_alive 可选；一旦返回 False 就立刻返回 BROWSER_CLOSED。用户把 Chrome
    窗口关掉后浏览器进程可能还在、`context.cookies()` 也不会报错，桌面却已经
    空了——只轮询 cookie 会一直卡在 pending，必须单独看窗口是否还活着。
    """
    deadline = now() + max(1.0, timeout_s)
    while True:
        if is_alive is not None and not is_alive():
            return BROWSER_CLOSED
        try:
            hit = cookie_marker_hit(context.cookies())
        except Exception as e:  # pragma: no cover - 浏览器挂了
            if is_alive is not None and not is_alive():
                return BROWSER_CLOSED
            log.warning("读 cookie 失败：%s", str(e)[:200])
            hit = None
        if hit:
            log.info("检测到登录 cookie：%s", hit)
            return hit
        if now() >= deadline:
            return None
        sleep(poll_s)


def save_state(context: Any, *, path: Path | None = None, ua: str | None = None,
               browser_version: str | None = None) -> dict[str, Any]:
    """storage_state(indexed_db=True) → 原子替换 → 0600 → 写 meta 与 status。

    返回 state.meta.json 的内容（不含 token）。storage_state 自己写文件，
    所以先写同目录 .tmp 再 os.replace，避免采集器读到半截 JSON。
    """
    target = path or state_path()
    target.parent.mkdir(parents=True, exist_ok=True)
    tmp = target.with_name(target.name + ".tmp")
    try:
        context.storage_state(path=str(tmp), indexed_db=True)
    except TypeError:  # pragma: no cover - 老版本 playwright 没有 indexed_db 参数
        log.warning("playwright 不支持 indexed_db=True，退回不带 indexedDB 的 storage_state")
        context.storage_state(path=str(tmp))
    os.replace(tmp, target)
    os.chmod(target, 0o600)
    meta = {
        "created_at": _now_iso(),
        "browser_channel": resolve_channel(),
        "browser_version": browser_version or "",
        "ua": ua or "",
        "headless": resolve_headless(),
        "sha256": sha256_file(target),
        "viewport": dict(VIEWPORT),
        "locale": LOCALE,
        "timezone_id": TIMEZONE_ID,
    }
    atomic_write_json(target.with_name("state.meta.json"), meta, mode=0o600)
    write_login_status("ok", "登录态已保存", sha256=meta["sha256"], ua=meta["ua"],
                       browser_channel=meta["browser_channel"],
                       browser_version=meta["browser_version"])
    return meta


# ---------------------------------------------------------------- noVNC
def _spawn(cmd: list[str], *, log_path: Path | None = None) -> subprocess.Popen | None:
    if not shutil.which(cmd[0]):
        log.warning("noVNC: 找不到 %s，跳过（扫码仍可用容器内桌面）", cmd[0])
        return None
    out = open(log_path, "ab") if log_path else subprocess.DEVNULL
    try:
        return subprocess.Popen(cmd, stdout=out, stderr=subprocess.STDOUT)
    except OSError as e:  # pragma: no cover
        log.warning("noVNC: 启动 %s 失败：%s", cmd[0], e)
        return None


def start_novnc(*, display: str, log_dir: Path | None = None) -> list[subprocess.Popen]:
    """拉起 x11vnc + websockify。任何一个起不来都只告警：扫码流程本身不依赖它。

    端口取容器内的 NOVNC_PORT/VNC_PORT（compose 把宿主 6081/5901 映射进来）。
    """
    procs: list[subprocess.Popen] = []
    vnc_port = _env_int("VNC_PORT", 5900)
    novnc_port = _env_int("NOVNC_PORT", 6080)
    pw_file = _env_str("VNC_PASSWORD_FILE", "/secrets/vnc/password")
    logs = log_dir or Path(_env_str("DOUYIN_LOG_DIR", "/data/logs"))
    try:
        logs.mkdir(parents=True, exist_ok=True)
    except OSError:
        logs = Path("/tmp")

    x11vnc = ["x11vnc", "-display", display, "-rfbport", str(vnc_port), "-forever", "-shared",
              "-noxdamage", "-quiet", "-localhost"]
    if Path(pw_file).exists():
        x11vnc += ["-passwdfile", pw_file]
    else:
        log.warning("noVNC: %s 不存在，VNC 将无密码（x11vnc 仍只绑回环）", pw_file)
    p = _spawn(x11vnc, log_path=logs / "x11vnc.log")
    if p:
        procs.append(p)

    web_root = "/usr/share/novnc"
    ws = ["websockify", "--web", web_root, str(novnc_port), f"localhost:{vnc_port}"]
    if not shutil.which("websockify"):
        ws = [sys.executable, "-m", "websockify", "--web", web_root,
              str(novnc_port), f"localhost:{vnc_port}"]
    p = _spawn(ws, log_path=logs / "websockify.log")
    if p:
        procs.append(p)
    log.info("noVNC 就绪：%s（VNC :%s）", novnc_url(), vnc_port)
    return procs


def stop_novnc(procs: Iterable[subprocess.Popen]) -> None:
    for p in procs or ():
        try:
            p.terminate()
        except Exception:  # pragma: no cover
            pass


# ---------------------------------------------------------------- 主流程
def _browser_alive(browser: Any, page: Any) -> bool:
    """窗口/浏览器是否还在。关窗后 Chrome 进程可能还活着，但 page 已经 closed。"""
    try:
        return bool(browser is not None and browser.is_connected()
                    and page is not None and not page.is_closed())
    except Exception:  # pragma: no cover - Playwright 连接已断
        return False


def _bring_to_front(page: Any) -> None:
    try:
        page.bring_to_front()
    except Exception:  # pragma: no cover - 窗口管理器不给面子不影响扫码
        pass


def _close_quietly(target: Any) -> None:
    try:
        if target is not None:
            target.close()
    except Exception:
        pass


def run_login(*, timeout_s: float = 600.0, novnc: bool = False, display: str | None = None,
              keep_open: bool = False, sleep: Callable[[float], None] = time.sleep) -> int:
    """ headed Chrome + 人工扫码。返回进程退出码。"""
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        log.error("playwright 未安装：pip install playwright && playwright install chrome")
        write_login_status("error", "playwright 未安装")
        return 3

    if display:
        os.environ["DISPLAY"] = display
    headless = resolve_headless()
    try:
        disp = require_display(headless)
    except RuntimeError as e:
        log.error("%s", e)
        write_login_status("error", str(e))
        return 4

    vnc: list[subprocess.Popen] = []
    vnc_started = False
    deadline = time.monotonic() + max(1.0, timeout_s)
    reuse_state = saved_state_has_cookies()
    if reuse_state:
        write_login_status("ok", "已复用已保存的登录态，无需扫码", novnc_url=novnc_url())
    else:
        write_login_status("pending", "等待扫码，请打开 noVNC 链接" if novnc else "请在弹出的浏览器窗口扫码",
                           novnc_url=novnc_url() if novnc else "")
    try:
        with sync_playwright() as pw:
            browser = None
            ctx = None
            page = None
            while True:
                if time.monotonic() >= deadline:
                    write_login_status(
                        "error", f"等待扫码超时（{int(timeout_s)}s），未检测到登录 cookie")
                    log.error("等待扫码超时")
                    return 5
                try:
                    if browser is None or not browser.is_connected():
                        # 浏览器整个退出了（关窗 / 崩溃）：重新 launch 一个。
                        relaunching = browser is not None
                        if browser is not None:
                            _close_quietly(browser)
                        browser = pw.chromium.launch(
                            channel=resolve_channel(), headless=headless,
                            args=browser_launch_args(headless=headless))
                        kwargs = context_kwargs()
                        if reuse_state:
                            kwargs["storage_state"] = str(state_path())
                        ctx = browser.new_context(**kwargs)
                        # 不录 HAR / trace：里面会带 cookie 与签名 URL（§12）。
                        page = ctx.new_page()
                        page.goto(COLLECT_URL if reuse_state else HOME_URL,
                                  wait_until="domcontentloaded", timeout=60_000)
                        _bring_to_front(page)
                        if relaunching:
                            write_login_status(
                                "pending", "浏览器连接断开，已重新打开扫码页",
                                novnc_url=novnc_url())
                        log.info("已打开 %s（DISPLAY=%s）。扫码地址：%s",
                                 COLLECT_URL if reuse_state else HOME_URL, disp, novnc_url())
                        if novnc and not vnc_started:
                            vnc = start_novnc(display=disp)
                            vnc_started = True
                        existing = None
                        if reuse_state:
                            try:
                                existing = cookie_marker_hit(ctx.cookies())
                            except Exception as e:
                                log.warning("读取已保存 cookie 失败：%s", str(e)[:160])
                        if existing:
                            # 已经登录过：直接把窗口停在抖音页供查看，不再要求扫码。
                            log.info("已保存登录态可用（%s），跳过扫码", existing)
                            write_login_status("ok", "已复用已保存的登录态，无需扫码",
                                               novnc_url=novnc_url())
                            while time.monotonic() < deadline:
                                if not _browser_alive(browser, page):
                                    break
                                sleep(5)
                            write_login_status("ok", "已登录（登录窗口已关闭）",
                                               novnc_url=novnc_url())
                            _close_quietly(ctx)
                            _close_quietly(browser)
                            return 0
                        elif reuse_state:
                            log.warning("state.json 里有 cookie，但新 context 读不到，回退等待扫码")
                            write_login_status("pending", "保存的登录态未生效，请重新扫码",
                                               novnc_url=novnc_url())
                    elif page is None or page.is_closed():
                        # 浏览器还活着，但用户把唯一的窗口关了：同一 context 重开一页，
                        # cookie/localStorage 不丢，桌面也不再是空的。
                        page = ctx.new_page()
                        page.goto(HOME_URL, wait_until="domcontentloaded", timeout=60_000)
                        _bring_to_front(page)
                        write_login_status(
                            "pending", "浏览器窗口被关闭，已重新打开扫码页",
                            novnc_url=novnc_url())
                        log.info("浏览器窗口被关闭，已重新打开 %s", HOME_URL)
                except Exception as e:
                    log.warning("浏览器不可用，稍后重新打开：%s", str(e)[:200])
                    _close_quietly(browser)
                    browser = ctx = page = None
                    sleep(min(2.0, max(0.1, deadline - time.monotonic())))
                    continue

                hit = wait_for_login(
                    ctx,
                    timeout_s=min(4.0, max(0.1, deadline - time.monotonic())),
                    sleep=sleep,
                    is_alive=lambda: _browser_alive(browser, page),
                )
                if hit == BROWSER_CLOSED:
                    log.info("扫码窗口被关闭，准备重新打开")
                    sleep(0.5)
                    continue
                if hit is None:
                    # 只是这一小段没等到，回到循环顶部看整体是否超时。
                    continue

                # §7.2.1：命中 cookie 后再等 5s，并 goto 收藏页迫使 localStorage 初始化。
                sleep(SETTLE_SECONDS)
                try:
                    page.goto(COLLECT_URL, wait_until="domcontentloaded", timeout=60_000)
                    page.wait_for_timeout(2000)
                except Exception as e:  # pragma: no cover - 页面慢/被风控都不该让登录失败
                    log.warning("goto 收藏页失败（不阻塞保存）：%s", str(e)[:200])

                try:
                    ua = page.evaluate("() => navigator.userAgent")
                except Exception:  # pragma: no cover
                    ua = ""
                version = getattr(browser, "version", None)
                version = version() if callable(version) else (version or "")
                meta = save_state(ctx, ua=ua, browser_version=str(version))
                log.info("state.json 已原子写入 %s（sha256=%s…）", state_path(),
                         meta["sha256"][:12])
                if keep_open:
                    log.info("--keep-open：浏览器保持打开，Ctrl-C 退出")
                    try:
                        while True:
                            sleep(5)
                    except KeyboardInterrupt:  # pragma: no cover
                        pass
                _close_quietly(ctx)
                _close_quietly(browser)
                return 0
    except Exception as e:
        log.exception("douyin-login 失败")
        write_login_status("error", f"{type(e).__name__}: {str(e)[:200]}")
        return 1
    finally:
        stop_novnc(vnc)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="抖音扫码登录（noVNC）")
    ap.add_argument("--novnc", action="store_true", help="同时拉起 x11vnc + websockify")
    ap.add_argument("--display", default=None, help="覆盖 DISPLAY，例如 :99")
    ap.add_argument("--timeout", type=float, default=float(_env_int("DOUYIN_LOGIN_TIMEOUT_S", 600)))
    ap.add_argument("--keep-open", action="store_true", help="保存后不退出（调试用）")
    ap.add_argument("--status", action="store_true", help="只打印当前登录态后退出")
    args = ap.parse_args(argv)
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
    if args.status:
        print(json.dumps(read_login_status(), ensure_ascii=False, indent=2))
        return 0
    return run_login(timeout_s=args.timeout, novnc=args.novnc, display=args.display,
                     keep_open=args.keep_open)


if __name__ == "__main__":
    raise SystemExit(main())
