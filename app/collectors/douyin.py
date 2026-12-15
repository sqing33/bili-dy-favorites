"""抖音采集器（方案 §7.2 / 里程碑 M2.0）。

与被替换掉的旧版相比，每一条改动都对应方案里的一条硬要求：

1. **收藏夹枚举走 §7.2.3 的 webpack 骨架**：`add_init_script` 钩住
   `window.webpackChunkdouyin_web.push` 拿到页面自己的 `__webpack_require__`，
   按「工厂源码同时含 `/collects/list/` 与 `/collects/video/list/`」挑 moduleId，
   再调 `api.So` / `api.d6`。DOM 选择器只是**降级**路径之一，而且**不再硬编码任何收藏夹**
   （旧版永远写一个叫「抖音收藏」的 self_collection）。
2. **detail / 评论用 `page.on("response")` 拦截** `/aweme/v1/web/aweme/detail/` 与
   `/aweme/v1/web/comment/list/`，不再读 `window.__INIT_PROPS__`；媒体请求由
   `page.route` 拦掉 —— 采集器不下载 CDN（§7.2.2 第 10 步，下载是 worker-media 的活）。
3. **断点续跑**：`bdf.collect_cursors` 是权威（repo.get_cursor / touch_cursor）。
   每页**处理完**才推进游标，中断后从游标继续；重跑靠 upsert 的唯一键不重复入库。
4. **写 collection_items**：抖音条目因此能进收藏夹视图，`search_lexical` 的
   p_collection 过滤对抖音才有效。
5. **错误码表按 §7.2.5 补齐**：RATE_LIMITED 冷却 1800s 且不消耗 attempt；
   HTTP_403 / RISK_VERIFY / CAPTCHA / UNKNOWN_STATUS → pause_risk + record_risk +
   account_state=PAUSED_NEEDS_HUMAN，**0 次自动重试**；DELETED/PRIVATE/GEO 写
   `unavailable_reason` 不重试。
6. **`assert_no_verification` 是 fail-closed 的**：探测本身失败也算风控，直接停。
7. **日预算走 `repo.consume_quota`**，用满即停（PG 挂了则用本地日预算兜底，绝不放开出站）。
8. **PG 不可用时写 spool**，不调用 `fail_job`（fail_job 自己也要写 PG，是死锁式失败）。
9. **headed + Xvfb**，channel / viewport / locale / 时区与 douyin-login 完全一致
   （§0 裁决第 8 条：指纹漂移比省内存更容易触发验证）。指纹定义全部 import 自
   `app.collectors.douyin_login`，两边不会各写一份。

Run: python -m app.collectors.douyin --serve --worker --port 8010
"""
from __future__ import annotations

import argparse
import hmac
import json
import logging
import os
import re
import time
from collections import deque
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Iterable, Mapping, Sequence
from zoneinfo import ZoneInfo

from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel

from ..config import get_settings
from ..models import NormalizedItem
from ..store import repo
from .douyin_login import (
    COOKIE_MARKERS,
    browser_launch_args,
    context_kwargs,
    read_login_status,
    require_display,
    resolve_channel,
    resolve_headless,
    state_meta_path,
    state_path,
)

log = logging.getLogger("bdf.collector.douyin")
app = FastAPI(title="bdf collector-douyin")

PLATFORM = "douyin"
_s = get_settings()


def _require_internal_token(
    x_internal_token: str | None = Header(default=None, alias="X-Internal-Token"),
) -> None:
    """api → collector shared-secret guard. /healthz and /readyz stay open."""
    expected = _s.internal_token
    if (not x_internal_token or not expected
            or not hmac.compare_digest(x_internal_token.encode(), expected.encode())):
        raise HTTPException(status_code=401, detail="unauthorized")


SHANGHAI = ZoneInfo("Asia/Shanghai")

# ---------------------------------------------------------------- 页面与接口
COLLECT_URL = ("https://www.douyin.com/user/self"
               "?showTab=favorite_collection&showSubTab=favorite_folder")
VIDEO_URL = "https://www.douyin.com/video/{id}"
NOTE_URL = "https://www.douyin.com/note/{id}"

API_COLLECTS_LIST = "/aweme/v1/web/collects/list/"
API_COLLECTS_VIDEO_LIST = "/aweme/v1/web/collects/video/list/"
API_DETAIL = "/aweme/v1/web/aweme/detail/"
API_COMMENT = "/aweme/v1/web/comment/list/"
#: page.on("response") 关心的全部接口。
WATCH_MARKERS = (API_COLLECTS_LIST, API_COLLECTS_VIDEO_LIST, API_DETAIL, API_COMMENT)

PAGE_SIZE = 20
DETAIL_TIMEOUT_S = 12.0
DETAIL_POLL_MS = 250
#: detail 拿不到时 reload 一次（§7.2.2 第 9 步）。
DETAIL_RELOADS = 1

MEDIA_URL_RE = re.compile(r"(\.mp4(\?|$)|\.m3u8(\?|$)|/video/tos/|douyinvod\.com|aweme/v1/play)", re.I)
#: DOM 降级路径用的选择器（**只是降级**，且不产出任何硬编码收藏夹）。
DOM_FOLDER_SELECTORS = (
    '[data-e2e="collection-item"]',
    '[data-e2e="collection-folder"]',
    '[data-e2e="collect-folder-item"]',
    '[data-e2e="folder-item"]',
)
BODY_JS = "() => (document.body && document.body.innerText || '').slice(0, 4000)"


# ---------------------------------------------------------------- 运行参数
def _env_int(name: str, default: int) -> int:
    try:
        return int(os.environ.get(name, default))
    except (TypeError, ValueError):
        return default


def _env_str(name: str, default: str = "") -> str:
    v = os.environ.get(name)
    return v.strip() if isinstance(v, str) and v.strip() else default


def page_delay_s() -> float:
    return max(0.0, _env_int("DOUYIN_PAGE_DELAY_MS", _s.douyin_page_delay_ms) / 1000.0)


def item_delay_s() -> float:
    return max(0.0, _env_int("DOUYIN_ITEM_DELAY_MS", _s.douyin_item_delay_ms) / 1000.0)


def comment_delay_s() -> float:
    return max(0.0, _env_int("DOUYIN_COMMENT_DELAY_MS", 1500) / 1000.0)


def daily_request_budget() -> int:
    return max(1, _env_int("DOUYIN_DAILY_REQUEST_BUDGET", 600))


def daily_item_budget() -> int:
    return max(1, _env_int("DOUYIN_DAILY_ITEMS", 120))


def max_folders() -> int:
    return max(1, _env_int("DOUYIN_MAX_FOLDERS", 100))


def max_items_per_collection() -> int:
    return max(1, _env_int("DOUYIN_MAX_ITEMS_PER_COLLECTION", 500))


def comment_limits() -> tuple[int, int]:
    return max(1, _env_int("DOUYIN_COMMENT_MAX_PAGES", 3)), max(1, _env_int("DOUYIN_COMMENT_MAX_ITEMS", 60))


def risk_cooldown_s() -> int:
    return max(60, _env_int("DOUYIN_RISK_COOLDOWN_SEC", 1800))


# ---------------------------------------------------------------- 错误码表（§7.2.5）
AUTH_MISSING = "AUTH_MISSING"
AUTH_EXPIRED = "AUTH_EXPIRED"
RISK_VERIFY = "RISK_VERIFY"
CAPTCHA = "CAPTCHA"
RATE_LIMITED = "RATE_LIMITED"
HTTP_403 = "HTTP_403"
MEDIA_403 = "MEDIA_403"
PAGE_CHANGED = "PAGE_CHANGED"
MODULE_NOT_FOUND = "MODULE_NOT_FOUND"
DETAIL_TIMEOUT = "DETAIL_TIMEOUT"
DELETED = "DELETED"
PRIVATE = "PRIVATE"
GEO = "GEO"
MEDIA_INVALID = "MEDIA_INVALID"
DURATION_MISSING = "DURATION_MISSING"
UNKNOWN_STATUS = "UNKNOWN_STATUS"
DISK_LOW = "DISK_LOW"
DB_BUSY = "DB_BUSY"
PLAYWRIGHT_MISSING = "PLAYWRIGHT_MISSING"
BAD_PAYLOAD = "BAD_PAYLOAD"
DOUYIN_ERROR = "DOUYIN_ERROR"
QUOTA_EXHAUSTED = "QUOTA_EXHAUSTED"
WINDOW_CLOSED = "WINDOW_CLOSED"
COMMENTS_SKIPPED = "COMMENTS_SKIPPED"

#: 处理动作。整套错误码表只在这里定义一次，`handle_error` 是它唯一的执行者。
ACTION_PAUSE_RISK = "pause_risk"      # record_risk + PAUSED_NEEDS_HUMAN + block，0 次自动重试
ACTION_PAUSE_AUTH = "pause_auth"      # AUTH_EXPIRED，等新 state，不丢队列
ACTION_COOLDOWN = "cooldown"          # retry_later：不消耗 attempt
ACTION_BLOCK = "block"                # blocked，等人工/等条件，不消耗 attempt
ACTION_RETRY = "retry"                # fail_job + retry_in_s（消耗 attempt）
ACTION_RETRY_ONCE = "retry_once"      # 原地重解析一次，再降级
ACTION_UNAVAILABLE = "unavailable"    # 写 unavailable_reason，不重试
ACTION_REPAIR = "repair"              # ffprobe 校正 / duration 存 null，不丢条目
ACTION_PAUSE_DISK = "pause_disk"      # 等清理或扩容


@dataclass(frozen=True)
class Action:
    kind: str
    cooldown_s: int | None = None
    retry_in_s: int | None = None
    note: str = ""


ERROR_ACTIONS: dict[str, Action] = {
    AUTH_MISSING: Action(ACTION_BLOCK, note="没有 state.json，等扫码"),
    AUTH_EXPIRED: Action(ACTION_PAUSE_AUTH, note="等新 state，不丢队列"),
    RISK_VERIFY: Action(ACTION_PAUSE_RISK, note="人工 noVNC 处理；不重试"),
    CAPTCHA: Action(ACTION_PAUSE_RISK, note="人工 noVNC 处理；不重试"),
    RATE_LIMITED: Action(ACTION_COOLDOWN, cooldown_s=1800, note="冷却 1800s，不消耗 attempt"),
    HTTP_403: Action(ACTION_PAUSE_RISK, note="平台风控 → pause_risk"),
    MEDIA_403: Action(ACTION_RETRY_ONCE, note="重新解析 detail 1 次，再失败 audio-only/metadata-only"),
    PAGE_CHANGED: Action(ACTION_BLOCK, note="页面改版，人工回归后再开"),
    MODULE_NOT_FOUND: Action(ACTION_BLOCK, note="webpack 模块找不到，不猜接口"),
    DETAIL_TIMEOUT: Action(ACTION_RETRY_ONCE, note="reload 一次；再失败重试 1 次"),
    DELETED: Action(ACTION_UNAVAILABLE, note="写 unavailable_reason=deleted"),
    PRIVATE: Action(ACTION_UNAVAILABLE, note="写 unavailable_reason=private"),
    GEO: Action(ACTION_UNAVAILABLE, note="写 unavailable_reason=region"),
    MEDIA_INVALID: Action(ACTION_REPAIR, note="ffprobe 校正，不丢条目"),
    DURATION_MISSING: Action(ACTION_REPAIR, note="duration 存 null，不丢条目"),
    UNKNOWN_STATUS: Action(ACTION_PAUSE_RISK, note="无法归类的 statusCode → pause_risk，不自动重登"),
    DISK_LOW: Action(ACTION_PAUSE_DISK, note="等清理或扩容"),
    DB_BUSY: Action(ACTION_RETRY, retry_in_s=5, note="退避 500ms 重试 3 次；spool 兜底"),
    PLAYWRIGHT_MISSING: Action(ACTION_BLOCK, note="浏览器不可用（未装 / 无 DISPLAY）"),
    BAD_PAYLOAD: Action(ACTION_BLOCK, note="payload 缺字段，重试也没用"),
    DOUYIN_ERROR: Action(ACTION_RETRY, retry_in_s=300),
    QUOTA_EXHAUSTED: Action(ACTION_BLOCK, note="日预算用满，今天不再出站"),
    WINDOW_CLOSED: Action(ACTION_BLOCK, note="采集窗口外，不发页面 API"),
    COMMENTS_SKIPPED: Action(ACTION_REPAIR, note="评论失败不阻塞 item.ready"),
}

#: 错误码 → bdf.items.unavailable_reason 的合法值（表上有 CHECK）。
UNAVAILABLE_BY_CODE = {DELETED: "deleted", PRIVATE: "private", GEO: "region"}
#: 写 risk_events 时的 kind。
RISK_KIND = {RISK_VERIFY: "verify", CAPTCHA: "captcha", HTTP_403: "http_403",
             UNKNOWN_STATUS: "unknown_status", RATE_LIMITED: "rate_limited"}

#: 明确判「登录过期」的 statusCode。其余非 0 一律 UNKNOWN_STATUS → pause_risk（fail-closed）。
AUTH_STATUS_CODES = frozenset({8, 2190, 2203})
#: 明确判「要过验证」的 statusCode。
VERIFY_STATUS_CODES = frozenset({2154, 1101, 1102})


class DouyinError(Exception):
    """带错误码的采集异常。`code` 必须在 ERROR_ACTIONS 里。"""

    def __init__(self, code: str, detail: str = "", *, http_status: int | None = None,
                 signal: str | None = None, status_code: int | None = None,
                 payload: Any = None) -> None:
        super().__init__(f"{code}: {detail}" if detail else code)
        self.code = code
        self.detail = detail or ""
        self.http_status = http_status
        self.signal = signal
        self.status_code = status_code
        self.payload = payload

    @property
    def action(self) -> Action:
        return ERROR_ACTIONS.get(self.code, ERROR_ACTIONS[UNKNOWN_STATUS])


def classify_api_status(status_code: Any) -> str | None:
    """抖音 web 接口信封的 statusCode 归类。0 = 正常，返回 None。

    §7.2.1 的过期探针口径：`statusCode===0 && data===[]` 是**空账号有效**；
    只有明确 auth 码才算过期；其余非 0 一律 pause_risk，不反复扫码。
    """
    try:
        code = int(status_code)
    except (TypeError, ValueError):
        return UNKNOWN_STATUS
    if code == 0:
        return None
    if code in AUTH_STATUS_CODES:
        return AUTH_EXPIRED
    if code in VERIFY_STATUS_CODES:
        return RISK_VERIFY
    return UNKNOWN_STATUS


def classify_http_status(status: Any) -> str:
    """HTTP 层归类。412 是抖音的「请求被风控拦截」，与验证码同级。"""
    try:
        code = int(status)
    except (TypeError, ValueError):
        return UNKNOWN_STATUS
    if code == 429:
        return RATE_LIMITED
    if code == 403:
        return HTTP_403
    if code == 412:
        return RISK_VERIFY
    if code in (401, 407):
        return AUTH_EXPIRED
    if code == 404:
        return DELETED
    if 500 <= code <= 599:
        return DOUYIN_ERROR
    if 200 <= code < 300:
        return DOUYIN_ERROR  # 2xx 却没解析出内容，交给上层按超时/改版处理
    return UNKNOWN_STATUS


# ---------------------------------------------------------------- fail-closed 验证检测
#: URL / iframe / 响应里的强信号。
VERIFY_URL_MARKERS = ("/verify", "verify_check", "captcha", "secsdk", "security-verify",
                      "verify.snssdk", "captcha_verify", "verifycenter")
#: 页面文本信号。
VERIFY_TEXT_MARKERS = ("验证码", "滑块", "安全验证", "点击进行验证", "拖动滑块", "请完成验证",
                       "captcha", "verify", "人机验证", "身份验证")
#: 静态资源类型。抖音正常页面也会加载 secsdk / captcha / verifycenter 的前端文件，
#: 如果对所有响应 URL 扫 marker，每次进收藏页都会误判成风控（真实事故：
#: response:secsdk / response:captcha / response:verifycenter 三条同时命中）。
STATIC_RESOURCE_TYPES = frozenset({"image", "stylesheet", "script", "font", "media"})
#: iframe 自己的 document 响应。它只说明某个 frame 加载了什么，不是页面级证据；
#: 真验证弹层一定在可见 frame 里，由 frame 扫描负责（真实事故：
#: 隐藏的 #nocaptcha-container 的 index.html 路径里同时带 verifycenter 和 captcha）。
SUBFRAME_DOCUMENT_TYPE = "document:frame"
IGNORED_RESPONSE_TYPES = STATIC_RESOURCE_TYPES | {SUBFRAME_DOCUMENT_TYPE}


def _url_path(url: str) -> str:
    """只留 scheme://host/path，去掉 query 和 fragment。

    正常抖音流量的 query 里就带 `verifyFp` / `x-secsdk-web-signature`，
    埋点 URL 的 query 里带 `biz_id=verifycenter_nocaptcha`——这些都不是风控，
    真正能说明响应「是什么」的是 path。
    """
    return str(url or "").split("#", 1)[0].split("?", 1)[0]


def response_verification_urls(resources: Iterable[tuple[str, str]]) -> list[str]:
    """从 (url, resource_type) 里挑出值得做验证检测的响应 URL。

    静态资源、iframe 自己的 document 一律忽略；资源类型未知时保留（fail-closed）；
    返回前去掉 query/fragment，避免正常 API 签名参数误判。
    """
    out: list[str] = []
    for url, rtype in resources:
        if str(rtype or "").lower() in IGNORED_RESPONSE_TYPES:
            continue
        out.append(_url_path(str(url)))
    return out


def frame_urls_by_visibility(page: Any) -> tuple[list[str], list[str]]:
    """按可见性拆出 iframe URL：返回 (可见, 隐藏)。

    正常收藏页常驻一个 `display:none` 的 `#nocaptcha-container` iframe，
    URL 里带 `rc-verifycenter` / `rmc-nocaptcha`；不按可见性过滤的话，
    每次进收藏页都会误停（真实事故：frame:captcha + frame:verifycenter，
    以及这个 iframe 的 document 响应 response:captcha + response:verifycenter）。
    真验证弹层一定可见；判断不了（主 frame 无 element、detached、替身对象）
    一律当可见 = fail-closed。
    """
    visible: list[str] = []
    hidden: list[str] = []
    try:
        frames = list(getattr(page, "frames", None) or ())
    except Exception:  # pragma: no cover - frames 拿不到不影响判定
        return visible, hidden
    for f in frames:
        url = str(getattr(f, "url", "") or "")
        if not url:
            continue
        try:
            is_visible = bool(f.frame_element().is_visible())
        except Exception:
            is_visible = True  # fail-closed：判断不了就当它可见
        (visible if is_visible else hidden).append(url)
    return visible, hidden


def verification_signals(*, url: str = "", title: str = "", body: str = "",
                         frames: Sequence[str] = (), responses: Sequence[str] = ()) -> list[str]:
    """返回命中的风控信号列表；空列表 = 干净。纯函数，便于单测。"""
    hits: list[str] = []

    def scan(value: str, field: str, markers: Iterable[str]) -> None:
        low = (value or "").lower()
        if not low:
            return
        for m in markers:
            if m.lower() in low:
                hits.append(f"{field}:{m}")

    scan(url, "url", VERIFY_URL_MARKERS)
    scan(title, "title", VERIFY_URL_MARKERS + VERIFY_TEXT_MARKERS)
    for f in frames or ():
        scan(str(f), "frame", VERIFY_URL_MARKERS)
    for r in responses or ():
        scan(str(r), "response", VERIFY_URL_MARKERS)
    scan(body, "body", VERIFY_TEXT_MARKERS)
    # 同类信号只留一个，detail 里不至于刷屏
    out: list[str] = []
    for h in hits:
        if h not in out:
            out.append(h)
    return out


def assert_no_verification(page: Any, *, recent_responses: Sequence[str] = (),
                           context: str = "") -> None:
    """§7.2.5 的 fail-closed 检查：goto / evaluate / 滚动 / 点「加载更多」前后都要调。

    **探测本身失败也算风控**：读不到 title/body 说明页面已经不是正常收藏页，
    这时候继续发请求只会让账号更快被标记。宁可停。
    """
    where = f"（{context}）" if context else ""
    url = str(getattr(page, "url", "") or "")
    try:
        title = str(page.title() or "")
    except Exception as e:
        raise DouyinError(RISK_VERIFY, f"验证探测失败{where}：读 title 失败 {type(e).__name__}: {str(e)[:160]}",
                          signal="probe_failed") from e
    try:
        body = str(page.evaluate(BODY_JS) or "")
    except Exception as e:
        raise DouyinError(RISK_VERIFY, f"验证探测失败{where}：读 body 失败 {type(e).__name__}: {str(e)[:160]}",
                          signal="probe_failed") from e
    frames, hidden_frames = frame_urls_by_visibility(page)
    if hidden_frames and recent_responses:
        # 隐藏 iframe 自己的 document 响应也不算页面级风控；它是否在验证
        # 由「可见 frame」这一路负责判断。
        hidden_paths = {_url_path(u) for u in hidden_frames}
        recent_responses = [u for u in recent_responses if _url_path(u) not in hidden_paths]
    signals = verification_signals(url=url, title=title, body=body, frames=frames,
                                  responses=recent_responses)
    if signals:
        raise DouyinError(RISK_VERIFY, f"检测到验证/风控信号{where}：{signals[:6]}",
                          signal=",".join(signals[:6]))


# ---------------------------------------------------------------- webpack 骨架（§7.2.3）
#: add_init_script：保存页面自己的 require（页面脚本之前该全局可能不存在）。
WEBPACK_INIT_SCRIPT = r"""(() => {
  const install = () => {
    const arr = window.webpackChunkdouyin_web;
    if (!Array.isArray(arr) || arr.__dy_hooked) return;
    const orig = arr.push;
    arr.push = function (chunk) {
      const ret = orig.apply(this, arguments);
      try {
        const req = Array.isArray(chunk) && chunk[2];
        if (typeof req === 'function') {
          // chunk[2] 在不同构建里可能是 __webpack_require__ 本身，也可能是 runtime 回调。
          // 只有带 .m 的才是真 require：把 runtime 回调存进去会遮住后面真正的那个。
          if (req.m && typeof req.m === 'object') window.__dy_require = req;
          else if (!window.__dy_require) window.__dy_require_weak = req;
        }
      } catch (e) {}
      return ret;
    };
    arr.__dy_hooked = true;
  };
  install();
  const timer = setInterval(() => { install(); if (window.__dy_require) clearInterval(timer); }, 50);
  try {
    let current = window.webpackChunkdouyin_web;
    Object.defineProperty(window, 'webpackChunkdouyin_web', {
      configurable: true,
      get() { return current; },
      set(v) { current = v; install(); }
    });
  } catch (e) {}
})();"""

#: 断言注入成功用（§7.2.2 第 4 步：不存在立即走响应拦截，不空转）。
JS_HAS_REQUIRE = "() => typeof window.__dy_require === 'function'"


def select_module_id(modules: Mapping[str, Any], *, marker_a: str = API_COLLECTS_LIST,
                     marker_b: str = API_COLLECTS_VIDEO_LIST) -> str | None:
    """挑出「工厂源码同时含两个接口路径」的 moduleId。

    这是 `build_api_js` 里那段 JS 的 Python 镜像：单测两边必须挑出同一个 id
    （tests/test_douyin.py 用 node 跑真 JS 对照）。
    """
    for key, src in (modules or {}).items():
        text = str(src)
        if marker_a in text and marker_b in text:
            return str(key)
    return None


def pick_export_name(exports: Mapping[str, Any], marker: str) -> str | None:
    """导出名被压缩改名时的兜底：扫导出对象里源码含 marker 的函数（§7.2.3）。"""
    for name, value in (exports or {}).items():
        if callable(value) and marker in str(value):
            return str(name)
    return None


def build_api_js(fn_name: str, params: Mapping[str, Any], *,
                 marker_a: str = API_COLLECTS_LIST,
                 marker_b: str = API_COLLECTS_VIDEO_LIST,
                 export_marker: str | None = None) -> str:
    """每页一次 evaluate；游标、休眠与断点全在 Python 侧（§7.2.3）。

    返回 `{ok, module, how, export, res}` 或 `{error, stage, ...}`。
    """
    a_js = json.dumps(marker_a)
    b_js = json.dumps(marker_b)
    x_js = json.dumps(export_marker or marker_a)
    fn_js = json.dumps(fn_name)
    params_js = json.dumps(dict(params), ensure_ascii=False)
    return f"""(async () => {{
  const A = {a_js}, B = {b_js}, X = {x_js};
  const NAME = {fn_js}, PARAMS = {params_js};
  const req = window.__dy_require;
  if (typeof req !== 'function') return {{ error: 'MODULE_NOT_FOUND', stage: 'require' }};
  const mods = (req && req.m) || {{}};
  const ids = Object.keys(mods);
  const src = (k) => {{ try {{ return String(mods[k]); }} catch (e) {{ return ''; }} }};
  let id = null;
  for (const k of ids) {{ const s = src(k); if (s.indexOf(A) >= 0 && s.indexOf(B) >= 0) {{ id = k; break; }} }}
  let api = null, how = 'module', name = NAME;
  if (id !== null) {{ try {{ api = req(id); }} catch (e) {{ api = null; }} }}
  if (!api || typeof api[name] !== 'function') {{
    // 兜底：导出名被压缩改名 —— 只扫源码里出现过 marker 的模块，避免 req() 全量副作用
    api = null; how = 'export';
    for (const k of ids) {{
      if (src(k).indexOf(X) < 0) continue;
      let m = null;
      try {{ m = req(k); }} catch (e) {{ continue; }}
      if (!m || (typeof m !== 'object' && typeof m !== 'function')) continue;
      let keys = [];
      try {{ keys = Object.keys(m); }} catch (e) {{ continue; }}
      for (const key of keys) {{
        let v = null;
        try {{ v = m[key]; }} catch (e) {{ continue; }}
        if (typeof v !== 'function') continue;
        let s = ''; try {{ s = String(v); }} catch (e) {{}}
        if (s.indexOf(X) >= 0) {{ api = m; id = k; name = key; break; }}
      }}
      if (api) break;
    }}
  }}
  if (!api) return {{ error: 'MODULE_NOT_FOUND', stage: 'module', modules: ids.length }};
  const fn = api[name];
  if (typeof fn !== 'function') return {{ error: 'MODULE_NOT_FOUND', stage: 'export', module: id }};
  let res = null;
  try {{ res = await fn(PARAMS); }}
  catch (e) {{ return {{ error: 'CALL_FAILED', stage: 'call', module: id, detail: String((e && e.message) || e).slice(0, 300) }}; }}
  return {{ ok: true, module: id, how: how, export: name, res: res }};
}})()"""


# ---------------------------------------------------------------- 解析（纯函数）
def _to_int(value: Any, default: int | None = None) -> int | None:
    if value is None or value == "":
        return default
    try:
        return int(float(value))
    except (TypeError, ValueError):
        return default


def _norm_cursor(value: Any, fallback: str = "0") -> str:
    """游标统一成字符串。0 是合法游标，所以只把 None / "" 当缺失。"""
    if value is None or value == "":
        return fallback
    return str(value)


def envelope(payload: Any) -> tuple[int, list, Any, bool]:
    """拆抖音接口信封，容忍 camelCase / snake_case / data 里再套一层 list。"""
    if not isinstance(payload, dict):
        return 0, [], None, False
    raw_status = payload.get("status_code", payload.get("statusCode", payload.get("status", 0)))
    status = _to_int(raw_status, 0) or 0
    cursor = payload.get("cursor", payload.get("cursor_id", payload.get("cursorId")))
    has_more = bool(payload.get("has_more", payload.get("hasMore", False)))
    data = payload.get("data")
    list_keys = ("aweme_list", "collects_list", "collects", "items", "list", "folders")
    if data is None:
        for key in list_keys:
            if isinstance(payload.get(key), list):
                data = payload[key]
                break
    if isinstance(data, dict):
        for key in list_keys + ("data",):
            if isinstance(data.get(key), list):
                data = data[key]
                break
    if not isinstance(data, list):
        data = []
    return status, data, cursor, has_more


@dataclass(frozen=True)
class Folder:
    folder_id: str
    name: str
    video_total: int = 0
    cover: str | None = None
    raw: dict = field(default_factory=dict)


@dataclass(frozen=True)
class FolderPage:
    folders: list[Folder]
    cursor: str | None
    has_more: bool
    status_code: int = 0


@dataclass(frozen=True)
class ListItem:
    aweme_id: str
    title: str = ""
    desc: str = ""
    author_name: str = ""
    duration_ms: int | None = None
    raw: dict = field(default_factory=dict)


@dataclass(frozen=True)
class ItemPage:
    items: list[ListItem]
    cursor: str | None
    has_more: bool
    status_code: int = 0


def _folder_id_of(node: Mapping[str, Any]) -> str | None:
    """`collectionFolderId` 为 0 也保留（默认收藏夹可能就是 0），只跳过空值。"""
    for key in ("collectionFolderId", "collection_folder_id", "collectsId", "collects_id",
                "folder_id", "folderId", "id"):
        if key in node:
            v = node.get(key)
            if v is None or v == "":
                continue
            return str(v)
    return None


def _folder_name_of(node: Mapping[str, Any]) -> str:
    for key in ("collectionFolderName", "collection_folder_name", "folderName", "folder_name",
                "name", "title"):
        v = node.get(key)
        if isinstance(v, str) and v.strip():
            return v.strip()
    return ""


def parse_folder_page(payload: Any) -> FolderPage:
    status, data, cursor, has_more = envelope(payload)
    folders: list[Folder] = []
    for node in data:
        if not isinstance(node, dict):
            continue
        fid = _folder_id_of(node)
        if fid is None:
            continue
        total = 0
        for key in ("videoTotal", "video_total", "total", "item_count", "aweme_count"):
            if key in node:
                total = _to_int(node.get(key), 0) or 0
                break
        cover = None
        for key in ("cover", "cover_url", "coverUrl"):
            urls = collect_url_lists(node.get(key))
            if urls:
                cover = urls[0]
                break
        folders.append(Folder(folder_id=fid, name=_folder_name_of(node) or f"收藏夹 {fid}",
                              video_total=total, cover=cover, raw=node))
    return FolderPage(folders=folders, cursor=None if cursor is None else str(cursor),
                      has_more=has_more, status_code=status)


def _aweme_id_of(node: Mapping[str, Any]) -> str | None:
    for key in ("awemeId", "aweme_id", "groupId", "group_id", "itemId", "id"):
        v = node.get(key)
        if v is None or v == "":
            continue
        return str(v)
    return None


def parse_item_page(payload: Any) -> ItemPage:
    status, data, cursor, has_more = envelope(payload)
    items: list[ListItem] = []
    for node in data:
        if not isinstance(node, dict):
            continue
        aid = _aweme_id_of(node)
        if not aid:
            continue
        author = node.get("authorInfo") or node.get("author_info") or node.get("author") or {}
        nickname = ""
        if isinstance(author, dict):
            nickname = str(author.get("nickname") or author.get("name") or "")
        video = node.get("video") if isinstance(node.get("video"), dict) else {}
        items.append(ListItem(
            aweme_id=aid,
            title=str(node.get("itemTitle") or node.get("item_title") or node.get("title") or "")[:300],
            desc=str(node.get("desc") or "")[:2000],
            author_name=nickname,
            duration_ms=_to_int((video or {}).get("duration")),
            raw=node,
        ))
    return ItemPage(items=items, cursor=None if cursor is None else str(cursor),
                    has_more=has_more, status_code=status)


def extract_aweme_detail(payload: Any, aweme_id: str | None = None) -> dict | None:
    """从 detail 响应里取出 aweme_detail；id 对不上就当没拿到（避免串台）。"""
    if not isinstance(payload, dict):
        return None
    detail = payload.get("aweme_detail") or payload.get("awemeDetail")
    if not isinstance(detail, dict):
        inner = payload.get("data")
        if isinstance(inner, dict):
            detail = inner.get("aweme_detail") or inner.get("awemeDetail")
    if not isinstance(detail, dict):
        return None
    if aweme_id:
        got = _aweme_id_of(detail)
        if got and str(got) != str(aweme_id):
            return None
    return detail


def parse_comments(payload: Any) -> list[dict]:
    """评论列表；保留内嵌 reply_comment（默认不翻二级，§7.2.2 第 11 步）。"""
    status, data, _cursor, _has_more = envelope(payload)
    if not data and isinstance(payload, dict) and isinstance(payload.get("comments"), list):
        data = payload["comments"]
    out: list[dict] = []

    def push(node: Mapping[str, Any], reply_to: str | None) -> None:
        text = str(node.get("text") or "").strip()
        if not text:
            return
        user = node.get("user") if isinstance(node.get("user"), dict) else {}
        out.append({
            "cid": str(node.get("cid") or node.get("comment_id") or ""),
            "text": text,
            "digg": _to_int(node.get("digg_count"), 0) or 0,
            "create_time": _to_int(node.get("create_time")),
            "user": str((user or {}).get("nickname") or ""),
            "reply_to": reply_to,
        })
        for r in node.get("reply_comment") or node.get("replyComment") or []:
            if isinstance(r, dict):
                push(r, str(node.get("cid") or ""))

    for node in data:
        if isinstance(node, dict):
            push(node, None)
    return out


# ---------------------------------------------------------------- 字段归一化（§7.2.4）
def collect_url_lists(node: Any, out: list[str] | None = None) -> list[str]:
    """递归收集 url_list，去重且保序。"""
    if out is None:
        out = []
    if isinstance(node, dict):
        ul = node.get("url_list") or node.get("urlList")
        if isinstance(ul, list):
            for u in ul:
                if isinstance(u, str) and u and u not in out:
                    out.append(u)
        for k, v in node.items():
            if k in ("url_list", "urlList"):
                continue
            collect_url_lists(v, out)
    elif isinstance(node, list):
        for v in node:
            collect_url_lists(v, out)
    return out


def pick_cover(video: Mapping[str, Any] | None) -> str | None:
    """封面取值顺序：origin_cover → video_cover → cover → dynamic_cover（§7.2.4）。"""
    v = video or {}
    for key in ("origin_cover", "video_cover", "cover", "dynamic_cover"):
        urls = collect_url_lists(v.get(key))
        if urls:
            return urls[0]
    return None


def image_urls(detail: Mapping[str, Any]) -> list[str]:
    """images / image_post_info 的图，display_image 优先（§7.2.4）。"""
    out: list[str] = []
    ipi = detail.get("image_post_info") if isinstance(detail.get("image_post_info"), dict) else {}
    for key in ("display_image", "displayImage"):
        if isinstance(ipi, dict) and ipi.get(key):
            collect_url_lists(ipi[key], out)
    for im in detail.get("images") or []:
        if isinstance(im, dict):
            for key in ("display_image", "displayImage"):
                if im.get(key):
                    collect_url_lists(im[key], out)
            collect_url_lists(im, out)
        else:
            collect_url_lists(im, out)
    if isinstance(ipi, dict):
        collect_url_lists(ipi.get("images"), out)
    seen: set[str] = set()
    res: list[str] = []
    for u in out:
        if u not in seen:
            seen.add(u)
            res.append(u)
    return res


URL_IN_TEXT_RE = re.compile(r"https?://[^\s，。；、\"'<>）)】\]]+")


def extract_links(desc: str, anchor_info: Any = None) -> list[dict]:
    """外链只从 desc 正则与 anchor_info 提取，**不主动访问**（§7.2.4）。"""
    out: list[dict] = []
    seen: set[str] = set()
    for m in URL_IN_TEXT_RE.findall(desc or ""):
        u = m.rstrip(".,;)")
        if u and u not in seen:
            seen.add(u)
            out.append({"url": u, "source": "desc"})

    def walk(node: Any) -> None:
        if isinstance(node, dict):
            for k in ("url", "web_url", "href", "schema_url", "open_url", "link"):
                v = node.get(k)
                if isinstance(v, str) and v.startswith("http") and v not in seen:
                    seen.add(v)
                    out.append({"url": v, "source": "anchor_info",
                                "title": node.get("title") or node.get("keyword")})
            for v in node.values():
                walk(v)
        elif isinstance(node, list):
            for v in node:
                walk(v)

    walk(anchor_info)
    return out


def detail_unavailable_reason(detail: Mapping[str, Any], *, page_text: str = "") -> str | None:
    """返回 items.unavailable_reason 的合法值（deleted/private/region），没有就 None。"""
    d = detail or {}
    st = d.get("status") if isinstance(d.get("status"), dict) else {}
    if _to_int((st or {}).get("is_delete")) == 1:
        return "deleted"
    priv = _to_int((st or {}).get("private_status"))
    if priv not in (None, 0):
        return "private"
    blob = " ".join([str(d.get("status_msg") or d.get("statusMsg") or ""), page_text or ""])
    if any(k in blob for k in ("已删除", "已被删除", "不存在", "已失效", "作品被删除",
                                 "内容已下架", "作品已下架")):
        return "deleted"
    if any(k in blob for k in ("私密", "仅作者可见", "仅好友可见", "好友可见")):
        return "private"
    if any(k in blob for k in ("所在地区", "地区限制", "无法查看", "暂不支持你所在")):
        return "region"
    return None


def normalize_aweme_detail(detail: Mapping[str, Any], *, aweme_id: str | None = None) -> NormalizedItem:
    """aweme_detail → NormalizedItem（§7.2.4 的字段清单逐条对应）。"""
    d = detail or {}
    aid = str(_aweme_id_of(d) or aweme_id or "")
    desc = str(d.get("desc") or "")
    author = d.get("author") if isinstance(d.get("author"), dict) else {}
    video = d.get("video") if isinstance(d.get("video"), dict) else {}
    stats_raw = d.get("statistics") if isinstance(d.get("statistics"), dict) else {}
    music = d.get("music") if isinstance(d.get("music"), dict) else {}

    create_time = _to_int(d.get("create_time"))
    published_at = datetime.fromtimestamp(create_time, tz=timezone.utc) if create_time else None
    published_local = (datetime.fromtimestamp(create_time, tz=SHANGHAI).isoformat()
                       if create_time else None)

    duration_ms = _to_int((video or {}).get("duration"))
    duration_missing = duration_ms is None or duration_ms <= 0
    if duration_missing:
        duration_ms = None

    images = image_urls(d)
    content_type = "image_post" if images else "video"

    share_url = str(d.get("share_url") or "")
    if not share_url:
        si = d.get("share_info") if isinstance(d.get("share_info"), dict) else {}
        share_url = str((si or {}).get("share_url") or "")
    if not share_url:
        share_url = (NOTE_URL if content_type == "image_post" else VIDEO_URL).format(id=aid)

    play_urls = collect_url_lists((video or {}).get("play_addr"))
    bit_rate_urls: list[str] = []
    for br in (video or {}).get("bit_rate") or []:
        if isinstance(br, dict):
            collect_url_lists(br.get("play_addr"), bit_rate_urls)
    for u in bit_rate_urls:
        if u not in play_urls:
            play_urls.append(u)

    music_urls = collect_url_lists((music or {}).get("play_url"))
    anchor_info = d.get("anchor_info")
    links = extract_links(desc, anchor_info)

    stats = {
        "digg_count": _to_int(stats_raw.get("digg_count"), 0) or 0,
        "comment_count": _to_int(stats_raw.get("comment_count"), 0) or 0,
        "collect_count": _to_int(stats_raw.get("collect_count"), 0) or 0,
        "share_count": _to_int(stats_raw.get("share_count"), 0) or 0,
        "play_count": _to_int(stats_raw.get("play_count"), 0) or 0,
    }

    extra: dict[str, Any] = {
        "aweme_id": aid,
        "sec_uid": str((author or {}).get("sec_uid") or ""),
        "author_uid": str((author or {}).get("uid") or ""),
        "published_at_local": published_local,
        "cover": pick_cover(video),
        "play_urls": play_urls,
        "bit_rate_urls": bit_rate_urls,
        "music": {
            "title": str((music or {}).get("title") or ""),
            "author": str((music or {}).get("author") or ""),
            "play_urls": music_urls,
        },
        "images": images,
        "share_url": share_url,
        "links": links,
        "anchor_info": anchor_info if isinstance(anchor_info, (dict, list)) else None,
        "duration_missing": duration_missing,
        "content_type": content_type,
        "statistics": stats,
    }
    if duration_missing:
        extra["duration_note"] = DURATION_MISSING

    return NormalizedItem(
        platform=PLATFORM,
        platform_item_id=aid,
        part_id="",
        part_index=0,
        content_type=content_type,
        url=share_url,
        canonical_url=(VIDEO_URL if content_type == "video" else NOTE_URL).format(id=aid),
        title=(desc[:300] or f"抖音 {aid}"),
        author_name=str((author or {}).get("nickname") or "") or None,
        author_id=str((author or {}).get("uid") or "") or None,
        published_at=published_at,
        duration_ms=duration_ms,
        description=desc,
        stats=stats,
        extra=extra,
    )


# ---------------------------------------------------------------- 采集窗口
def parse_collect_window(spec: str | None = None) -> tuple[tuple[int, int], tuple[int, int]]:
    """`COLLECT_WINDOW=08:30-23:30` → ((8,30),(23,30))。解析不了就全天。"""
    raw = (spec if spec is not None else _s.collect_window) or ""
    m = re.match(r"^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$", raw)
    if not m:
        return (0, 0), (24, 0)
    a = (int(m.group(1)), int(m.group(2)))
    b = (int(m.group(3)), int(m.group(4)))
    return a, b


def in_collect_window(now: datetime | None = None) -> bool:
    """窗口外不发页面 API（§7.2.5）。跨零点窗口（22:00-06:00）也支持。"""
    now = now or datetime.now(SHANGHAI)
    local = now.astimezone(SHANGHAI) if now.tzinfo else now.replace(tzinfo=SHANGHAI)
    (sh, sm), (eh, em) = parse_collect_window()
    cur = local.hour * 60 + local.minute
    start = sh * 60 + sm
    end = eh * 60 + em
    if start == end:
        return True
    if start < end:
        return start <= cur < end
    return cur >= start or cur < end


# ---------------------------------------------------------------- 存储层（repo 优先，spool 兜底）
_PG_FAILED = object()


def state_doc(path: Path | None = None) -> dict[str, Any]:
    p = path or state_path()
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (FileNotFoundError, PermissionError, json.JSONDecodeError, OSError):
        return {}


def state_ok(path: Path | None = None) -> bool:
    """state.json 存在且带登录 cookie。"""
    doc = state_doc(path)
    cookies = doc.get("cookies")
    if not isinstance(cookies, list) or not cookies:
        return False
    names = {str(c.get("name")) for c in cookies if isinstance(c, dict)}
    return bool(names & set(COOKIE_MARKERS))


def _item_record(ni: NormalizedItem) -> dict[str, Any]:
    """NormalizedItem → spool 的 JSON 记录（published_at 要变 ISO 字符串）。"""
    rec = asdict(ni)
    rec["published_at"] = ni.published_at.isoformat() if ni.published_at else None
    return rec


class DouyinStore:
    """repo 优先、spool 兜底的写入层。

    为什么要有它：采集器写 items/blocks 失败时如果直接 `fail_job`，PG 一挂整条链就断，
    而且 `fail_job` 自己也要写 PG（死锁式失败）。这里把「已经拿在手里的事实」交给 spool，
    PG 恢复后由 `app.spool.replay_to_db` 幂等回放。

    另有两个**安全方向**的降级值得注意：
      * `consume_quota` 在 PG 不可用时改用进程内日预算 —— 绝不因为 PG 挂了就放开出站请求；
      * `record_risk` 无论 PG 写不写得进去都会置位本地风控标记，让会话立刻停。
    """

    def __init__(self, repo_mod: Any = None, spool_mod: Any = None, *, platform: str = PLATFORM,
                 state_file: Path | None = None, db_fetch_all: Callable[..., Any] | None = None,
                 db_execute: Callable[..., Any] | None = None,
                 now: Callable[[], float] = time.time, pg_retry_after_s: float = 60.0) -> None:
        if repo_mod is None:
            repo_mod = repo
        if spool_mod is None:
            from .. import spool as _spool

            spool_mod = _spool
        if db_fetch_all is None or db_execute is None:
            from ..db import execute as _execute, fetch_all as _fetch_all

            db_fetch_all = db_fetch_all or _fetch_all
            db_execute = db_execute or _execute
        self.repo = repo_mod
        self.spool = spool_mod
        self.platform = platform
        self.state_file = state_file or state_path()
        self._fetch_all = db_fetch_all
        self._execute = db_execute
        self._now = now
        self.pg_retry_after_s = pg_retry_after_s
        self.pg_failures = 0
        self.last_pg_error: str | None = None
        self.spooled = 0
        self.calls: deque[tuple[str, dict]] = deque(maxlen=500)
        self._pg_failed_at = 0.0
        self._local_quota: dict[str, int] = {}
        self._local_risk: dict[str, Any] | None = None

    # -------------------------------------------------- 基础设施
    def _pg_worth_trying(self) -> bool:
        if self._pg_failed_at == 0.0:
            return True
        return (self._now() - self._pg_failed_at) >= self.pg_retry_after_s

    def _call(self, fn_name: str, *args: Any, **kwargs: Any) -> Any:
        """调 repo；失败返回哨兵 _PG_FAILED（区别于「成功但返回 None」）。"""
        if not self._pg_worth_trying():
            return _PG_FAILED
        fn = getattr(self.repo, fn_name, None)
        if fn is None:
            log.error("repo 没有 %s()，跳过", fn_name)
            return _PG_FAILED
        try:
            out = fn(*args, **kwargs)
            self.calls.append((fn_name, {"args": [str(a)[:80] for a in args], "kwargs": list(kwargs)}))
            return out
        except Exception as e:
            self.pg_failures += 1
            self._pg_failed_at = self._now()
            self.last_pg_error = f"{type(e).__name__}: {str(e)[:200]}"
            log.warning("PG 调用失败 %s：%s（转 spool / 降级）", fn_name, self.last_pg_error)
            return _PG_FAILED

    def _exec(self, sql: str, params: Sequence[Any] = ()) -> Any:
        if not self._pg_worth_trying():
            return _PG_FAILED
        try:
            return self._execute(sql, params)
        except Exception as e:
            self.pg_failures += 1
            self._pg_failed_at = self._now()
            self.last_pg_error = f"{type(e).__name__}: {str(e)[:200]}"
            log.warning("PG 执行失败：%s", self.last_pg_error)
            return _PG_FAILED

    def _query(self, sql: str, params: Sequence[Any] = ()) -> Any:
        if not self._pg_worth_trying():
            return _PG_FAILED
        try:
            return self._fetch_all(sql, params)
        except Exception as e:
            self.pg_failures += 1
            self._pg_failed_at = self._now()
            self.last_pg_error = f"{type(e).__name__}: {str(e)[:200]}"
            log.warning("PG 查询失败：%s", self.last_pg_error)
            return _PG_FAILED

    def _spool(self, kind: str, record: Mapping[str, Any]) -> None:
        try:
            self.spool.append(kind, dict(record))
            self.spooled += 1
        except Exception as e:  # pragma: no cover - 磁盘满
            log.error("spool 写入失败 kind=%s：%s", kind, str(e)[:200])

    def pg_healthy(self) -> bool:
        return self.pg_failures == 0

    # -------------------------------------------------- 游标（断点权威）
    def get_cursor(self, collection_key: str, cursor_key: str = "default") -> dict | None:
        out = self._call("get_cursor", self.platform, collection_key, cursor_key)
        if out is _PG_FAILED or out is None:
            return None
        return dict(out)

    def touch_cursor(self, collection_key: str, cursor_key: str, value: str | None,
                     has_more: bool, last_item: str | None = None) -> bool:
        out = self._call("touch_cursor", self.platform, collection_key, cursor_key,
                         value, has_more, last_item)
        return out is not _PG_FAILED

    def clear_cursor(self, collection_key: str, cursor_key: str = "default") -> bool:
        out = self._call("clear_cursor", self.platform, collection_key, cursor_key)
        return out is not _PG_FAILED

    # -------------------------------------------------- 配额
    def consume_quota(self, bucket: str, limit: int, amount: int = 1) -> bool:
        out = self._call("consume_quota", self.platform, bucket, limit, amount)
        if out is not _PG_FAILED:
            return bool(out)
        key = f"{bucket}:{datetime.now(SHANGHAI).date().isoformat()}"
        used = self._local_quota.get(key, 0)
        if used + amount > limit:
            return False
        self._local_quota[key] = used + amount
        return True

    # -------------------------------------------------- 风控 / 账号态
    def record_risk(self, kind: str, severity: str = "critical", *, signal: str | None = None,
                    detail: Mapping[str, Any] | None = None, job_id: str | None = None,
                    incident_dir: str | None = None) -> Any:
        # 先置本地标记：PG 写不进去也必须停（fail-closed）。
        self._local_risk = {"kind": kind, "severity": severity, "signal": signal,
                            "detail": dict(detail or {}), "job_id": job_id,
                            "incident_dir": incident_dir, "ts": datetime.now(timezone.utc).isoformat()}
        out = self._call("record_risk", self.platform, kind, severity, signal=signal,
                         detail=dict(detail or {}), job_id=job_id, incident_dir=incident_dir)
        return None if out is _PG_FAILED else out

    def risk_open(self) -> bool:
        if self._local_risk:
            return True
        out = self._call("has_open_risk", self.platform)
        if out is _PG_FAILED:
            return False
        return bool(out)

    def local_risk(self) -> dict | None:
        return self._local_risk

    def set_account_state(self, state: str, **kwargs: Any) -> Any:
        out = self._call("set_account_state", self.platform, state, **kwargs)
        return None if out is _PG_FAILED else out

    def account_state(self) -> dict | None:
        out = self._call("get_account_state", self.platform)
        if out is _PG_FAILED or out is None:
            return None
        return dict(out)

    def state_ok(self) -> bool:
        return state_ok(self.state_file)

    # -------------------------------------------------- 事实写入
    def upsert_collection(self, kind: str, platform_collection_id: str, name: str, *,
                          owner_platform_id: str | None = None, item_count: int = 0,
                          raw: Mapping[str, Any] | None = None) -> dict | None:
        rec = {"platform": self.platform, "kind": kind,
               "platform_collection_id": str(platform_collection_id), "name": name,
               "owner_platform_id": owner_platform_id, "item_count": int(item_count or 0),
               "raw": dict(raw or {})}
        out = self._call("upsert_collection", **rec)
        if out is _PG_FAILED:
            self._spool("collection", rec)
            return None
        return dict(out) if out else None

    def upsert_item(self, ni: NormalizedItem) -> dict | None:
        out = self._call("upsert_item", ni)
        if out is _PG_FAILED:
            self._spool("item", _item_record(ni))
            return None
        return dict(out) if out else None

    def link_item(self, collection_id: str, item_id: str, position: int | None = None) -> bool:
        rec = {"collection_id": str(collection_id), "item_id": str(item_id), "position": position}
        out = self._call("link_item", **rec)
        if out is _PG_FAILED:
            self._spool("link", rec)
            return False
        return True

    def insert_block(self, item_id: str, revision: int, kind: str, ordinal: int, text: str,
                     **kwargs: Any) -> bool:
        rec = {"item_id": str(item_id), "revision": int(revision), "kind": kind,
               "ordinal": int(ordinal), "text": text, **kwargs}
        out = self._call("insert_block", **rec)
        if out is _PG_FAILED:
            self._spool("block", rec)
            return False
        return True

    def ensure_stage_state(self, item_id: str) -> Any:
        out = self._call("ensure_stage_state", str(item_id), self.platform)
        return None if out is _PG_FAILED else out

    def set_stage(self, item_id: str, stage: str, status: str, **kwargs: Any) -> Any:
        out = self._call("set_stage", str(item_id), stage, status, **kwargs)
        return None if out is _PG_FAILED else out

    def mark_unavailable(self, item_id: str, reason: str) -> bool:
        return self._exec(
            "UPDATE bdf.items SET unavailable_reason=%s, updated_at=now() WHERE id=%s",
            (reason, str(item_id)),
        ) is not _PG_FAILED

    def resolve_collection_id(self, platform_collection_id: str) -> str | None:
        out = self._query(
            "SELECT id FROM bdf.collections WHERE platform=%s AND platform_collection_id=%s",
            (self.platform, str(platform_collection_id)),
        )
        if out is _PG_FAILED or not out:
            return None
        return str(out[0]["id"])

    def existing_aweme_ids(self, collection_id: str | None) -> set[str]:
        """收藏夹里已有的 aweme_id。PG 不可用时返回空集：宁可多重抓一次（upsert 幂等），
        也不要在信息不全时做「跳过」判断。"""
        if not collection_id:
            return set()
        out = self._query(
            """
            SELECT i.platform_item_id AS aid
            FROM bdf.collection_items ci JOIN bdf.items i ON i.id = ci.item_id
            WHERE ci.collection_id = %s AND ci.active
            """,
            (str(collection_id),),
        )
        if out is _PG_FAILED or not out:
            return set()
        return {str(r["aid"]) for r in out}

    # -------------------------------------------------- 任务
    def create_job(self, **kwargs: Any) -> dict | None:
        out = self._call("create_job", **kwargs)
        if out is _PG_FAILED:
            return None
        return dict(out) if out else None

    def enqueue(self, job: Mapping[str, Any]) -> bool:
        try:
            from .. import queue as q

            return bool(q.enqueue_job(dict(job)))
        except Exception as e:
            log.warning("入队失败 job=%s：%s（PG 里仍有行，maintenance 会重建唤醒）",
                        job.get("id"), str(e)[:160])
            return False

    def finish_job(self, job_id: str) -> bool:
        return self._call("finish_job", str(job_id)) is not _PG_FAILED

    def block_job(self, job_id: str, reason: str, code: str | None = None) -> bool:
        return self._call("block_job", str(job_id), reason, code) is not _PG_FAILED

    def fail_job(self, job_id: str, code: str, error: str | None = None,
                 retry_in_s: int | None = None) -> bool:
        return self._call("fail_job", str(job_id), code, error, retry_in_s) is not _PG_FAILED

    def retry_later(self, job_id: str, delay_s: int, code: str | None = None,
                    error: str | None = None) -> bool:
        return self._call("retry_later", str(job_id), int(delay_s), code, error) is not _PG_FAILED


# ---------------------------------------------------------------- 响应拦截
def _is_subframe_document(response: Any, resource_type: str) -> bool:
    """该响应是否是 iframe 里的 document；判断不了就当主文档（fail-closed）。"""
    if resource_type.lower() != "document":
        return False
    try:
        return response.frame.parent_frame is not None
    except Exception:
        return False


class ResponseCapture:
    """收集 page.on("response") 命中的响应，body 延后到轮询时再读。

    在事件回调里同步读 body 有死锁风险（sync API），所以这里只攒引用。
    """

    def __init__(self) -> None:
        self._pending: list[tuple[str, Any, int]] = []
        self.urls: deque[str] = deque(maxlen=300)
        self.resources: deque[tuple[str, str]] = deque(maxlen=300)

    def add(self, url: str, response: Any, status: int, resource_type: str = "") -> None:
        self.urls.append(url)
        rtype = str(resource_type or "")
        if _is_subframe_document(response, rtype):
            rtype = SUBFRAME_DOCUMENT_TYPE
        self.resources.append((url, rtype))
        if any(m in url for m in WATCH_MARKERS):
            self._pending.append((url, response, status))

    def note(self, url: str) -> None:
        self.urls.append(url)
        self.resources.append((url, ""))

    def drain(self, marker: str) -> list[tuple[Any, int]]:
        """取出并清空命中 marker 的 (payload, http_status)。"""
        out: list[tuple[Any, int]] = []
        keep: list[tuple[str, Any, int]] = []
        for url, resp, status in self._pending:
            if marker in url:
                payload = _read_json(resp)
                if payload is not None:
                    out.append((payload, status))
            else:
                keep.append((url, resp, status))
        self._pending = keep
        return out

    def reset(self, marker: str | None = None) -> None:
        if marker is None:
            self._pending = []
        else:
            self._pending = [p for p in self._pending if marker not in p[0]]

    def pending_count(self) -> int:
        return len(self._pending)


def _read_json(response: Any) -> Any:
    for attr in ("json", "text"):
        try:
            value = getattr(response, attr)()
        except Exception:
            continue
        if attr == "json":
            return value
        try:
            return json.loads(value)
        except Exception:
            return None
    return None


# ---------------------------------------------------------------- 浏览器会话
class DouyinSession:
    """一个浏览器 / 一个 context / 一个 page，串行（§7.2.5「速率」）。

    所有出站动作都走 `_before` / `_after`：窗口、日预算、风控门禁、
    fail-closed 的 `assert_no_verification` 都在那里，漏不掉。
    """

    def __init__(self, *, store: DouyinStore, state_file: Path | None = None,
                 sleep: Callable[[float], None] = time.sleep,
                 now: Callable[[], float] = time.monotonic,
                 headless: bool | None = None, channel: str | None = None,
                 playwright_factory: Callable[[], Any] | None = None) -> None:
        self.store = store
        self.state_file = state_file or store.state_file
        self.sleep = sleep
        self.now = now
        self.headless = resolve_headless() if headless is None else headless
        self.channel = channel or resolve_channel()
        self._pw_factory = playwright_factory
        self.capture = ResponseCapture()
        self.page: Any = None
        self.browser: Any = None
        self.ctx: Any = None
        self._pw: Any = None
        self._pw_ctx: Any = None
        self._allow_media = False
        self._api_errors: list[tuple[str, int]] = []
        self._comment_pages, self._comment_items = comment_limits()

    # -------------------------------------------------- 生命周期
    def open(self) -> "DouyinSession":
        factory = self._pw_factory
        if factory is None:
            try:
                from playwright.sync_api import sync_playwright

                factory = sync_playwright
            except ImportError as e:
                raise DouyinError(PLAYWRIGHT_MISSING, f"playwright 未安装：{e}") from e
        try:
            require_display(self.headless)
        except RuntimeError as e:
            raise DouyinError(PLAYWRIGHT_MISSING, str(e)) from e
        self._pw_ctx = factory()
        self._pw = self._pw_ctx.start() if hasattr(self._pw_ctx, "start") else self._pw_ctx
        try:
            self.browser = self._pw.chromium.launch(
                channel=self.channel, headless=self.headless,
                args=browser_launch_args(headless=self.headless),
            )
        except Exception as e:
            raise DouyinError(PLAYWRIGHT_MISSING,
                              f"启动 {self.channel} 失败：{type(e).__name__}: {str(e)[:200]}") from e
        kwargs = context_kwargs()
        if self.state_file and Path(self.state_file).exists():
            kwargs["storage_state"] = str(self.state_file)
        # 不录 HAR、不开 trace：里面会带 cookie 与签名 URL（§12）。
        self.ctx = self.browser.new_context(**kwargs)
        self.page = self.ctx.new_page()
        self._install(self.page)
        self.goto(COLLECT_URL)
        return self

    def close(self) -> None:
        for closer in (getattr(self.ctx, "close", None), getattr(self.browser, "close", None)):
            try:
                if closer:
                    closer()
            except Exception:  # pragma: no cover
                pass
        try:
            if self._pw_ctx is not None and hasattr(self._pw_ctx, "__exit__"):
                self._pw_ctx.__exit__(None, None, None)
            elif self._pw is not None and hasattr(self._pw, "stop"):
                self._pw.stop()
        except Exception:  # pragma: no cover
            pass
        self.page = self.browser = self.ctx = None

    def __enter__(self) -> "DouyinSession":
        return self.open()

    def __exit__(self, *exc: Any) -> None:
        self.close()

    # -------------------------------------------------- 页面装配
    def _install(self, page: Any) -> None:
        page.add_init_script(WEBPACK_INIT_SCRIPT)
        page.on("response", self._on_response)
        page.route("**/*", self._on_route)

    def _on_response(self, response: Any) -> None:
        try:
            url = str(response.url)
            status = int(response.status)
        except Exception:  # pragma: no cover
            return
        try:
            resource_type = str(response.request.resource_type or "")
        except Exception:  # pragma: no cover
            resource_type = ""
        self.capture.add(url, response, status, resource_type)
        if status >= 400 and any(m in url for m in WATCH_MARKERS):
            self._api_errors.append((url, status))

    def _on_route(self, route: Any, request: Any) -> None:
        try:
            if not self._allow_media and _is_media_request(request):
                route.abort()
                return
            route.continue_()
        except Exception:  # pragma: no cover - 路由已失效
            pass

    # -------------------------------------------------- 门禁
    def _before(self, what: str) -> None:
        if self.store.risk_open():
            raise DouyinError(RISK_VERIFY, f"存在未确认的风控事件，拒绝出站（{what}）",
                              signal="open_risk")
        if not in_collect_window():
            raise DouyinError(WINDOW_CLOSED, f"采集窗口外，不发页面 API（{what}）")
        if not self.store.consume_quota("requests", daily_request_budget()):
            raise DouyinError(QUOTA_EXHAUSTED, f"日请求预算用满（{what}）")
        self.assert_clean(what)

    def _after(self, what: str) -> None:
        self.assert_clean(what)

    def assert_clean(self, what: str = "") -> None:
        assert_no_verification(
            self.page,
            recent_responses=response_verification_urls(self.capture.resources),
            context=what,
        )

    def _check_api_errors(self) -> None:
        """拦截到的 4xx/5xx 立刻归类，不让失败静默滑过去。"""
        while self._api_errors:
            url, status = self._api_errors.pop(0)
            code = classify_http_status(status)
            if code in (DOUYIN_ERROR, DELETED):
                continue
            raise DouyinError(code, f"{url.split('?')[0]} → HTTP {status}", http_status=status)

    # -------------------------------------------------- 导航
    def goto(self, url: str, *, timeout_ms: int = 45_000) -> None:
        try:
            self.page.goto(url, wait_until="domcontentloaded", timeout=timeout_ms)
        except Exception as e:
            msg = str(e)
            if "net::ERR_ABORTED" in msg or "Timeout" in msg:
                raise DouyinError(DETAIL_TIMEOUT, f"goto {url} 超时/中断：{msg[:160]}") from e
            raise DouyinError(DOUYIN_ERROR, f"goto {url} 失败：{msg[:200]}") from e
        try:
            self.page.wait_for_timeout(500)
        except Exception:  # pragma: no cover
            pass
        what = f"goto {url.split('?')[0]}"
        try:
            self.assert_clean(what)
        except DouyinError as e:
            # SPA 在 domcontentloaded 之后还会做客户端跳转，执行上下文被销毁是
            # 正常加载过程，不是风控；等一拍重试一次，仍失败才按 fail-closed 停。
            if e.signal != "probe_failed":
                raise
            try:
                self.page.wait_for_timeout(1500)
            except Exception:  # pragma: no cover
                pass
            self.assert_clean(what)

    def _evaluate(self, js: str, *, what: str) -> Any:
        try:
            return self.page.evaluate(js)
        except DouyinError:
            raise
        except Exception as e:
            raise DouyinError(DOUYIN_ERROR, f"evaluate 失败（{what}）：{str(e)[:200]}") from e

    # -------------------------------------------------- webpack 调用
    def has_require(self) -> bool:
        try:
            return bool(self._evaluate(JS_HAS_REQUIRE, what="require 探针"))
        except DouyinError:
            return False

    def call_api(self, fn_name: str, params: Mapping[str, Any], *,
                 export_marker: str) -> Any:
        """调 api.So / api.d6。返回信封 payload；MODULE_NOT_FOUND 返回 None 让调用方降级。"""
        js = build_api_js(fn_name, params, export_marker=export_marker)
        out = self._evaluate(js, what=f"api.{fn_name}")
        if not isinstance(out, dict):
            raise DouyinError(MODULE_NOT_FOUND, f"api.{fn_name} 返回不是对象：{type(out).__name__}")
        if out.get("error") == "MODULE_NOT_FOUND":
            return None
        if out.get("error") == "CALL_FAILED":
            raise DouyinError(DOUYIN_ERROR, f"api.{fn_name} 调用失败：{out.get('detail')}")
        if not out.get("ok"):
            raise DouyinError(UNKNOWN_STATUS, f"api.{fn_name} 返回异常：{str(out)[:200]}")
        self._after(f"api.{fn_name}")
        return out.get("res")

    # -------------------------------------------------- 收藏夹列表
    def folders(self) -> list[Folder]:
        """§7.2.2 第 6 步。三条路径：webpack → 响应拦截 → DOM。"""
        self._before("folders")
        folders: list[Folder] = []
        saw_page = False  # 是否拿到过一条明确有效的 /collects/list/ 结果
        if self.has_require():
            cursor = "0"
            for _ in range(20):
                res = self.call_api("So", {"cursor": _to_int(cursor, 0) or 0, "offset": PAGE_SIZE},
                                    export_marker=API_COLLECTS_LIST)
                if res is None:
                    break
                page = parse_folder_page(res)
                self._check_status(page.status_code, "api.So")
                saw_page = True
                folders.extend(page.folders)
                if not page.has_more or len(folders) >= max_folders():
                    break
                nxt = _norm_cursor(page.cursor, cursor)
                if nxt == cursor:
                    break
                cursor = nxt
                self.sleep(page_delay_s())
        if folders:
            return folders[: max_folders()]
        if saw_page:
            # webpack 路径已明确返回「0 个收藏夹」：合法空态，不用再点「加载更多」。
            return []

        # 降级 1：拦截页面自己的 /collects/list/ 响应
        self._trigger_more()
        for payload, status in self._drain_folder_pages():
            if status >= 400:
                raise DouyinError(classify_http_status(status),
                                  f"/collects/list/ → HTTP {status}", http_status=status)
            page = parse_folder_page(payload)
            self._check_status(page.status_code, "/collects/list/")
            saw_page = True
            folders.extend(page.folders)
        if folders:
            return folders[: max_folders()]

        # 接口明确返回了「0 个收藏夹」= 合法空态（页面显示「暂无收藏夹」），不是改版。
        # 交给 discover 正常收尾（它会 finish_job），别把整个平台拖进 PAGE_CHANGED。
        if saw_page:
            return []

        # 降级 2：DOM 选择器（**不再硬编码收藏夹**，拿不到 id 就跳过）
        folders = self._folders_from_dom()
        if folders:
            return folders[: max_folders()]
        raise DouyinError(PAGE_CHANGED,
                          "收藏夹枚举三条路径全失败（webpack require / 响应拦截 / DOM 选择器）")

    def _drain_folder_pages(self, *, wait_ms: int = 500, attempts: int = 16) -> list[tuple[Any, int]]:
        """取 /collects/list/ 的拦截结果；SPA 挂载慢时给它几秒把请求发出来。"""
        out = self.capture.drain(API_COLLECTS_LIST)
        for _ in range(attempts):
            if out:
                break
            try:
                self.page.wait_for_timeout(wait_ms)
            except Exception:  # pragma: no cover - 页面已关闭就别等了
                break
            out = self.capture.drain(API_COLLECTS_LIST)
        return out

    def _folders_from_dom(self) -> list[Folder]:
        out: list[Folder] = []
        seen: set[str] = set()
        for sel in DOM_FOLDER_SELECTORS:
            try:
                cards = self.page.query_selector_all(sel)
            except Exception:
                continue
            for card in cards or []:
                fid = None
                for attr in ("data-id", "data-folder-id", "data-collection-id"):
                    try:
                        fid = card.get_attribute(attr)
                    except Exception:
                        fid = None
                    if fid:
                        break
                if not fid or fid in seen:
                    continue
                seen.add(fid)
                name = ""
                try:
                    name = (card.inner_text() or "").strip().splitlines()[0][:120]
                except Exception:
                    name = ""
                out.append(Folder(folder_id=str(fid), name=name or f"收藏夹 {fid}", raw={"dom": sel}))
            if out:
                break
        return out

    def _trigger_more(self) -> None:
        """滚动到底 + 点「加载更多」，触发页面自己的请求（§7.2.3 降级路径）。"""
        for js in (
            "() => window.scrollTo(0, document.body.scrollHeight)",
            "() => { const els = Array.from(document.querySelectorAll('[data-e2e],button,div'));"
            " const hit = els.find(e => /加载更多|查看更多|更多/.test(e.textContent || ''));"
            " if (hit) { hit.click(); return true; } return false; }",
        ):
            try:
                self.page.evaluate(js)
                self.page.wait_for_timeout(1200)
            except Exception:  # pragma: no cover
                continue
        self.assert_clean("触发加载更多")

    def _check_status(self, status_code: int, where: str) -> None:
        code = classify_api_status(status_code)
        if code:
            raise DouyinError(code, f"{where} statusCode={status_code}", status_code=status_code)

    # -------------------------------------------------- 夹内分页
    def folder_page(self, folder_id: str, cursor: str) -> ItemPage:
        self._before(f"folder_page {folder_id}")
        if self.has_require():
            res = self.call_api("d6", {"collectsId": str(folder_id),
                                       "cursor": _to_int(cursor, 0) or 0,
                                       "offset": PAGE_SIZE},
                                export_marker=API_COLLECTS_VIDEO_LIST)
            if res is not None:
                page = parse_item_page(res)
                self._check_status(page.status_code, "api.d6")
                return page
        # 降级：拦截 /collects/video/list/
        self._trigger_more()
        drained = self.capture.drain(API_COLLECTS_VIDEO_LIST)
        if drained:
            payload, status = drained[-1]
            if status >= 400:
                raise DouyinError(classify_http_status(status),
                                  f"/collects/video/list/ → HTTP {status}", http_status=status)
            page = parse_item_page(payload)
            self._check_status(page.status_code, "/collects/video/list/")
            return page
        raise DouyinError(PAGE_CHANGED, f"夹内分页两条路径都失败（folder={folder_id} cursor={cursor}）")

    # -------------------------------------------------- 详情
    def detail(self, aweme_id: str) -> dict:
        """§7.2.2 第 8/9 步：拦截 detail 响应；12s 没拿到 reload 一次；再退 currentSrc/DOM。"""
        if not self.store.consume_quota("items", daily_item_budget()):
            raise DouyinError(QUOTA_EXHAUSTED, "日条目预算用满")
        self._before(f"detail {aweme_id}")
        url = VIDEO_URL.format(id=aweme_id)
        last_error: DouyinError | None = None
        for attempt in range(DETAIL_RELOADS + 1):
            self.capture.reset(API_DETAIL)
            if attempt == 0:
                self.goto(url)
            else:
                log.info("detail %s 第 %s 次 reload", aweme_id, attempt)
                try:
                    self.page.reload(wait_until="domcontentloaded", timeout=45_000)
                except Exception as e:
                    last_error = DouyinError(DETAIL_TIMEOUT, f"reload 失败：{str(e)[:160]}")
                    continue
            deadline = self.now() + DETAIL_TIMEOUT_S
            while self.now() < deadline:
                try:
                    self.page.wait_for_timeout(DETAIL_POLL_MS)
                except Exception:  # pragma: no cover
                    break
                for payload, status in self.capture.drain(API_DETAIL):
                    if status >= 400:
                        raise DouyinError(classify_http_status(status),
                                          f"/aweme/detail/ → HTTP {status}", http_status=status)
                    self._check_status(_to_int((payload or {}).get("status_code"), 0) or 0,
                                       "/aweme/detail/")
                    detail = extract_aweme_detail(payload, aweme_id)
                    if detail:
                        self._after(f"detail {aweme_id}")
                        return detail
                self._check_api_errors()
            last_error = DouyinError(DETAIL_TIMEOUT, f"{aweme_id} 在 {DETAIL_TIMEOUT_S}s 内没拿到 detail")
        # 退路：媒体地址 / 图文 DOM（此时临时放行 media）
        fallback = self._detail_fallback(aweme_id)
        if fallback:
            return fallback
        raise last_error or DouyinError(DETAIL_TIMEOUT, f"{aweme_id} detail 超时")

    def _detail_fallback(self, aweme_id: str) -> dict | None:
        """§7.2.2 第 9 步的退路：video.currentSrc（临时放行 media）与图文 img。"""
        self._allow_media = True
        try:
            try:
                self.page.wait_for_timeout(1500)
                src = self.page.evaluate("() => document.querySelector('video')?.currentSrc || ''")
            except Exception:
                src = ""
            imgs: list[str] = []
            if not src:
                try:
                    imgs = self.page.evaluate(
                        "() => Array.from(document.querySelectorAll('img')).map(i => i.src)"
                        ".filter(s => s && s.indexOf('http') === 0).slice(0, 12)") or []
                except Exception:
                    imgs = []
            text = ""
            try:
                text = str(self.page.evaluate(BODY_JS) or "")[:2000]
            except Exception:
                text = ""
            if not src and not imgs:
                reason = detail_unavailable_reason({}, page_text=text)
                if reason:
                    raise DouyinError({"deleted": DELETED, "private": PRIVATE, "region": GEO}[reason],
                                      f"页面文本判定不可用：{reason}")
                return None
            return {
                "aweme_id": aweme_id,
                "desc": "",
                "video": {"play_addr": {"url_list": [src] if src else []},
                          "duration": 0},
                "images": [{"url_list": imgs}] if imgs else [],
                "statistics": {},
                "author": {},
                "_fallback": True,
            }
        finally:
            self._allow_media = False

    # -------------------------------------------------- 评论
    def comments(self, aweme_id: str) -> list[dict]:
        """最多 3 页 60 条，保留内嵌 reply_comment（§7.2.2 第 11 步）。失败由调用方记 skipped。"""
        self.capture.reset(API_COMMENT)
        out: list[dict] = []
        for _ in range(self._comment_pages):
            try:
                self.page.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
                self.page.wait_for_timeout(int(comment_delay_s() * 1000))
            except Exception as e:
                raise DouyinError(COMMENTS_SKIPPED, f"滚动评论区失败：{str(e)[:160]}") from e
            for payload, status in self.capture.drain(API_COMMENT):
                if status >= 400:
                    raise DouyinError(COMMENTS_SKIPPED, f"/comment/list/ → HTTP {status}",
                                      http_status=status)
                out.extend(parse_comments(payload))
            if len(out) >= self._comment_items:
                break
            self.assert_clean("滚动评论区")
        return out[: self._comment_items]

    # -------------------------------------------------- 风控现场
    def capture_incident(self, code: str) -> str | None:
        """把现场（截图 + HTML + 最近请求 URL）落到 data/state/douyin-incidents/<ts>-<code>/。"""
        try:
            base = Path(_env_str("DATA_DIR", str(_s.data_dir))) / "state" / "douyin-incidents"
            d = base / f"{datetime.now(SHANGHAI).strftime('%Y%m%d-%H%M%S')}-{code}"
            d.mkdir(parents=True, exist_ok=True)
            (d / "meta.json").write_text(json.dumps({
                "code": code,
                "url": str(getattr(self.page, "url", "") or ""),
                "recent_urls": list(self.capture.urls)[-80:],
                "created_at": datetime.now(timezone.utc).isoformat(),
            }, ensure_ascii=False, indent=2), encoding="utf-8")
            try:
                self.page.screenshot(path=str(d / "page.png"), full_page=False)
            except Exception:
                pass
            try:
                html = self.page.content()
                (d / "page.html").write_text(html[:2_000_000], encoding="utf-8")
            except Exception:
                pass
            return str(d)
        except Exception as e:  # pragma: no cover
            log.warning("保存风控现场失败：%s", str(e)[:160])
            return None

    # -------------------------------------------------- 指纹一致性
    def check_fingerprint_consistency(self) -> dict[str, Any]:
        """state.meta 记录的 UA 与当前浏览器 UA 比对。漂移只报警 + 记 DEGRADED，不改 UA。"""
        meta = {}
        try:
            meta = json.loads(state_meta_path().read_text(encoding="utf-8"))
        except Exception:
            meta = {}
        try:
            ua = str(self.page.evaluate("() => navigator.userAgent") or "")
        except Exception:
            ua = ""
        expected = str(meta.get("ua") or "")
        drift = bool(expected and ua and expected != ua)
        if drift:
            log.warning("UA 漂移：state.meta=%s current=%s", expected[:60], ua[:60])
        return {"ua": ua, "expected_ua": expected, "drift": drift,
                "channel": self.channel, "headless": self.headless}


def _is_media_request(request: Any) -> bool:
    try:
        if str(getattr(request, "resource_type", "") or "") == "media":
            return True
    except Exception:  # pragma: no cover
        pass
    try:
        return bool(MEDIA_URL_RE.search(str(request.url)))
    except Exception:  # pragma: no cover
        return False


# ---------------------------------------------------------------- 游标遍历（纯逻辑）
@dataclass
class WalkStats:
    pages: int = 0
    seen: int = 0
    accepted: int = 0
    stopped: str | None = None
    last_cursor: str | None = None
    finished: bool = False


def walk_pages(fetch_page: Callable[[str], ItemPage], store: DouyinStore, *,
               collection_key: str, cursor_key: str = "items",
               start_cursor: str | None = None, max_pages: int = 1000,
               on_page: Callable[[ItemPage], int] | None = None,
               should_stop: Callable[[], str | None] | None = None,
               delay_s: float = 0.0, sleep: Callable[[float], None] | None = None,
               mode: str = "incremental") -> WalkStats:
    """按游标翻页，**每页处理完才推进游标**。

    断点语义：
      * 游标只在 `on_page` 正常返回之后写。中途崩了 → 那一页下次重跑（upsert 幂等，不重复入库）。
      * 只续跑未完成的扫描。已扫到底的收藏夹下一轮从首页重新检查新增内容。
      * 服务端返回相同游标还声称 has_more → `cursor_stalled`，不再请求，避免死循环。
    """
    sleep = sleep or time.sleep
    stats = WalkStats()
    resume = None if start_cursor is not None else store.get_cursor(collection_key, cursor_key)
    if mode == "full" or (resume and not resume.get("has_more", True)):
        resume = None
    cursor = _norm_cursor(start_cursor if start_cursor is not None
                          else (resume or {}).get("cursor_value"))
    while stats.pages < max_pages:
        if should_stop is not None:
            reason = should_stop()
            if reason:
                stats.stopped = reason
                return stats
        page = fetch_page(cursor)
        stats.pages += 1
        stats.seen += len(page.items)
        accepted = on_page(page) if on_page is not None else len(page.items)
        stats.accepted += int(accepted or 0)
        next_cursor = _norm_cursor(page.cursor, cursor)
        store.touch_cursor(collection_key, cursor_key, next_cursor, bool(page.has_more),
                           page.items[-1].aweme_id if page.items else None)
        stats.last_cursor = next_cursor
        if not page.has_more:
            stats.finished = True
            return stats
        if next_cursor == cursor:
            stats.stopped = "cursor_stalled"
            return stats
        cursor = next_cursor
        if delay_s:
            sleep(delay_s)
    stats.stopped = "max_pages"
    return stats


# ---------------------------------------------------------------- 错误处理（错误码表的唯一执行者）
def pause_risk(store: DouyinStore, job_id: str | None, err: DouyinError, *,
               session: DouyinSession | None = None) -> str:
    """风控暂停：record_risk + account_state=PAUSED_NEEDS_HUMAN + block_job。

    **0 次自动重试**：这里既不 `fail_job` 也不重新发请求；后续任何出站动作都会被
    `DouyinStore.risk_open()` 挡住，直到人工 `ack_risk`。
    """
    kind = RISK_KIND.get(err.code, err.code.lower())
    incident = session.capture_incident(err.code) if session is not None else None
    detail = {"code": err.code, "detail": err.detail[:500], "http_status": err.http_status,
              "status_code": err.status_code, "signal": err.signal}
    store.record_risk(kind, "critical", signal=err.signal or err.code, detail=detail,
                      job_id=job_id, incident_dir=incident)
    store.set_account_state("PAUSED_NEEDS_HUMAN", reason_code=err.code,
                            reason_text=err.detail[:300] or err.code)
    if job_id:
        store.block_job(job_id, err.code, err.code)
    log.error("pause_risk：%s（%s）—— 已暂停，等人工 noVNC 处理；不做任何自动重试",
              err.code, err.detail[:200])
    return ACTION_PAUSE_RISK


def handle_error(store: DouyinStore, job_id: str | None, err: DouyinError, *,
                 session: DouyinSession | None = None) -> str:
    """按 ERROR_ACTIONS 执行。返回实际采取的动作名（便于测试与日志）。"""
    action = err.action
    if action.kind == ACTION_PAUSE_RISK:
        return pause_risk(store, job_id, err, session=session)
    if action.kind == ACTION_PAUSE_AUTH:
        store.set_account_state("AUTH_EXPIRED", reason_code=err.code,
                                reason_text=err.detail[:300] or err.code)
        if job_id:
            store.block_job(job_id, err.code, err.code)
        return action.kind
    if action.kind == ACTION_COOLDOWN:
        delay = action.cooldown_s or risk_cooldown_s()
        if job_id:
            store.retry_later(job_id, delay, err.code, err.detail[:300])
        log.warning("%s：冷却 %ss（不消耗 attempt）", err.code, delay)
        return action.kind
    if action.kind == ACTION_BLOCK:
        if job_id:
            store.block_job(job_id, err.code, err.code)
        return action.kind
    if action.kind == ACTION_RETRY:
        if job_id:
            store.fail_job(job_id, err.code, err.detail[:300], retry_in_s=action.retry_in_s or 300)
        return action.kind
    if action.kind == ACTION_UNAVAILABLE:
        # 走到这里说明没有 item 行可写（由 collect_item 的 _record_unavailable 负责建行）
        if job_id:
            store.finish_job(job_id)
        return action.kind
    if action.kind in (ACTION_REPAIR, ACTION_RETRY_ONCE, ACTION_PAUSE_DISK):
        if job_id:
            store.fail_job(job_id, err.code, err.detail[:300], retry_in_s=action.retry_in_s)
        return action.kind
    if job_id:
        store.block_job(job_id, err.code, err.code)
    return ACTION_BLOCK


def _guard(store: DouyinStore, job_id: str, *, what: str) -> str | None:
    """任务级前置门禁。返回非 None = 已经处理完，调用方直接 return。"""
    if store.risk_open():
        store.block_job(job_id, RISK_VERIFY, RISK_VERIFY)
        log.warning("%s：存在未确认风控事件，拒绝执行", what)
        return RISK_VERIFY
    acct = store.account_state() or {}
    state = str(acct.get("state") or "")
    if state in ("PAUSED_NEEDS_HUMAN", "DISABLED", "AUTH_EXPIRED"):
        code = str(acct.get("reason_code") or AUTH_EXPIRED)
        store.block_job(job_id, code, code)
        log.warning("%s：账号态 %s（%s），拒绝执行", what, state, code)
        return code
    if not store.state_ok():
        store.set_account_state("AUTH_MISSING", reason_code=AUTH_MISSING,
                                reason_text="state.json 缺失或没有登录 cookie")
        store.block_job(job_id, AUTH_MISSING, AUTH_MISSING)
        log.warning("%s：没有可用登录态，等扫码（不 crash-loop）", what)
        return AUTH_MISSING
    if not in_collect_window():
        store.block_job(job_id, WINDOW_CLOSED, WINDOW_CLOSED)
        return WINDOW_CLOSED
    return None


def _stop_reason(store: DouyinStore) -> str | None:
    if store.risk_open():
        return RISK_VERIFY
    if not in_collect_window():
        return WINDOW_CLOSED
    return None


# ---------------------------------------------------------------- 任务：枚举收藏夹
def discover(job: Mapping[str, Any], payload: Mapping[str, Any], *, store: DouyinStore,
             session: DouyinSession, sleep: Callable[[float], None] = time.sleep) -> dict[str, Any]:
    """§7.2.2 第 4–7 步：枚举收藏夹 → 逐夹翻页 → 给新 aweme_id 建 collect_item 子任务。"""
    job_id = str(job["id"])
    guard = _guard(store, job_id, what="discover")
    if guard:
        return {"stopped": guard}
    mode = str(payload.get("mode") or "incremental")
    run_id = str(payload.get("run_id") or "")
    only = str(payload.get("folder_id") or "") or None

    try:
        folders = session.folders()
    except DouyinError as e:
        return {"action": handle_error(store, job_id, e, session=session)}
    if only:
        picked = [f for f in folders if f.folder_id == only]
        if not picked:
            store.fail_job(job_id, "FOLDER_NOT_FOUND", "找不到指定收藏夹")
            return {"stopped": "FOLDER_NOT_FOUND"}
        folders = picked
    if not folders:
        log.warning("没有枚举到任何收藏夹")
        store.finish_job(job_id)
        return {"folders": 0}

    summary: dict[str, Any] = {"folders": len(folders), "new_jobs": 0, "stopped": None}
    for folder in folders:
        col = store.upsert_collection("favorite", folder.folder_id, folder.name,
                                      item_count=folder.video_total, raw=folder.raw)
        col_id = str(col["id"]) if col else None
        if col_id is None:
            store.fail_job(job_id, "STORE_FAILED", "未能保存收藏夹", retry_in_s=120)
            return {"stopped": "STORE_FAILED"}
        if mode == "full":
            store.clear_cursor(folder.folder_id, "items")
        # 增量：全量枚举页码，只对新 aweme_id 抓详情（列表排序未验证，不做时间假设）。
        # 「连续 2 次全量未见才 active=false」是 M2.1 的语义，需要一个跨轮次的缺席计数器；
        # 抖音侧这里刻意**只增不删**：收藏夹列表接口一旦限流/改版返回残缺页，
        # deactivate_missing 会把整夹标成 inactive（bilibili 采集器已经踩过这个坑）。
        from ..sync_runs import tracked
        known = set() if tracked(run_id) else store.existing_aweme_ids(col_id)

        def on_page(page: ItemPage, folder: Folder = folder, col_id: str | None = col_id,
                    known: set[str] = known) -> int:
            created = 0
            from ..sync_runs import register_sources
            pending = set(register_sources(run_id, col_id, [it.aweme_id for it in page.items],
                                            refresh=mode == "full")) if col_id else set()
            for it in page.items:
                if it.aweme_id not in pending or (it.aweme_id in known and mode != "full"):
                    continue
                if col_id is None:
                    continue
                child = store.create_job(
                    dedupe_key=f"ingest:{PLATFORM}:{it.aweme_id}:{run_id}",
                    type_="ingest.item", queue="collect", platform=PLATFORM,
                    stage="collect_item",
                    payload={"run_id": run_id, "folder_id": folder.folder_id,
                             "collection_id": col_id, "aweme_id": it.aweme_id,
                             "item_key": it.aweme_id, "title": it.title[:120]},
                )
                if not child and not store._pg_worth_trying():
                    raise RuntimeError("未能保存详情任务，保留上一页游标")
                if child:
                    store.enqueue(child)
                    created += 1
            return created

        try:
            stats = walk_pages(
                lambda cur, fid=folder.folder_id: session.folder_page(fid, cur),
                store, collection_key=folder.folder_id, cursor_key="items",
                max_pages=max(1, max_items_per_collection() // PAGE_SIZE + 1),
                on_page=on_page, delay_s=page_delay_s(), sleep=sleep,
                should_stop=lambda: _stop_reason(store), mode=mode,
            )
        except DouyinError as e:
            action = handle_error(store, job_id, e, session=session)
            summary["stopped"] = e.code
            summary["action"] = action
            return summary
        summary["new_jobs"] += stats.accepted
        log.info("收藏夹 %s(%s)：%s 页 / %s 条 / 新建 %s 个任务 / 游标 %s%s",
                 folder.name, folder.folder_id, stats.pages, stats.seen, stats.accepted,
                 stats.last_cursor, f" / 停止于 {stats.stopped}" if stats.stopped else "")
        if stats.stopped:
            store.block_job(job_id, stats.stopped, stats.stopped)
            summary["stopped"] = stats.stopped
            return summary

    store.finish_job(job_id)
    return summary


# ---------------------------------------------------------------- 任务：单条详情
def _record_unavailable(store: DouyinStore, job_id: str, aweme_id: str,
                        payload: Mapping[str, Any], code: str,
                        detail: str = "") -> dict[str, Any]:
    """DELETED / PRIVATE / GEO：建一条 stub item 并写 unavailable_reason，不重试。"""
    reason = UNAVAILABLE_BY_CODE.get(code, "not_supported")
    ni = NormalizedItem(
        platform=PLATFORM, platform_item_id=aweme_id, part_id="", content_type="video",
        url=VIDEO_URL.format(id=aweme_id), canonical_url=VIDEO_URL.format(id=aweme_id),
        title=(str(payload.get("title") or "")[:300] or f"抖音 {aweme_id}"),
        description=None, stats={}, extra={"unavailable_code": code, "unavailable_detail": detail[:300]},
    )
    row = store.upsert_item(ni)
    item_id = str(row["id"]) if row else None
    if item_id:
        store.mark_unavailable(item_id, reason)
        store.ensure_stage_state(item_id)
        store.set_stage(item_id, "detail", "unavailable", error_code=code,
                        error_detail={"detail": detail[:300]})
        col_id = payload.get("collection_id") or None
        if not col_id and payload.get("folder_id"):
            col_id = store.resolve_collection_id(str(payload["folder_id"]))
        if col_id:
            store.link_item(str(col_id), item_id)
        from ..sync_runs import attach_job
        attach_job(payload.get("run_id"), item_id, "unavailable", None, None)
    store.finish_job(job_id)
    log.info("%s：%s → unavailable_reason=%s（不重试）", code, aweme_id, reason)
    return {"unavailable": reason, "item_id": item_id}


def collect_item(job: Mapping[str, Any], payload: Mapping[str, Any], *, store: DouyinStore,
                 session: DouyinSession, sleep: Callable[[float], None] = time.sleep) -> dict[str, Any]:
    """§7.2.2 第 8–11 步：detail 拦截 → 归一化 → 落库 + collection_items + 评论块 → 入队 media。"""
    job_id = str(job["id"])
    aweme_id = str(payload.get("aweme_id") or payload.get("item_key") or "")
    if not aweme_id:
        store.block_job(job_id, BAD_PAYLOAD, BAD_PAYLOAD)
        return {"error": BAD_PAYLOAD}
    guard = _guard(store, job_id, what=f"collect_item {aweme_id}")
    if guard:
        return {"stopped": guard}

    try:
        detail = session.detail(aweme_id)
    except DouyinError as e:
        if e.code in UNAVAILABLE_BY_CODE:
            return _record_unavailable(store, job_id, aweme_id, payload, e.code, e.detail)
        return {"action": handle_error(store, job_id, e, session=session)}
    except Exception as e:  # 兜底：未知异常按 DOUYIN_ERROR 走重试预算
        return {"action": handle_error(store, job_id,
                                       DouyinError(DOUYIN_ERROR, f"{type(e).__name__}: {str(e)[:200]}"))}

    page_text = ""
    reason = detail_unavailable_reason(detail, page_text=page_text)
    if reason:
        code = {"deleted": DELETED, "private": PRIVATE, "region": GEO}[reason]
        return _record_unavailable(store, job_id, aweme_id, payload, code, "aweme_detail 标记不可用")

    ni = normalize_aweme_detail(detail, aweme_id=aweme_id)
    # Only persist direct media objects accepted by the anonymous reader.
    from ..pipeline.authorized_media import public_urls
    play = public_urls(ni.extra.pop("play_urls", []))[:6]
    images = public_urls(ni.extra.pop("images", []), preserve_positions=True)
    for field in ("bit_rate_urls", "cover", "anchor_info", "share_url"):
        ni.extra.pop(field, None)
    ni.extra.get("music", {}).pop("play_urls", None)
    ni.url = ni.canonical_url
    if not ni.platform_item_id:
        store.block_job(job_id, BAD_PAYLOAD, BAD_PAYLOAD)
        return {"error": BAD_PAYLOAD}

    row = store.upsert_item(ni)
    if row is None:
        # PG 不可用：item 已进 spool。link/block 需要 item_id，只能等 replay 之后再补。
        log.warning("%s 已写入 spool（PG 不可用），link/block 等 replay 后补", aweme_id)
        store.finish_job(job_id)
        return {"spooled": True}
    item_id = str(row["id"])
    revision = int(row.get("published_revision") or 0) + 1

    store.ensure_stage_state(item_id)
    store.set_stage(item_id, "detail", "ok",
                    metrics={"play_urls": len(play),
                             "images": len(images),
                             "duration_ms": ni.duration_ms})

    # 简介块（§7.2.2 第 8 步：blocks(description/comment)）
    if ni.description:
        store.insert_block(item_id, revision, "description", 0, ni.description[:8000],
                           producer="platform", lang="zh")

    # 评论：失败只记 skipped，不阻塞 item.ready
    comments: list[dict] = []
    try:
        comments = session.comments(aweme_id)
    except DouyinError as e:
        log.info("%s 评论跳过：%s", aweme_id, e.detail[:120])
        store.set_stage(item_id, "comments", "skipped", error_code=e.code)
    except Exception as e:  # pragma: no cover
        log.info("%s 评论异常：%s", aweme_id, str(e)[:120])
        store.set_stage(item_id, "comments", "skipped", error_code=COMMENTS_SKIPPED)
    for i, c in enumerate(comments):
        store.insert_block(item_id, revision, "comment", i, c["text"][:4000],
                           producer="platform", lang="zh",
                           meta={"cid": c.get("cid"), "digg": c.get("digg"),
                                 "user": c.get("user"), "reply_to": c.get("reply_to")})
    if comments:
        store.set_stage(item_id, "comments", "ok", metrics={"count": len(comments)})

    # collection_items —— 抖音条目进收藏夹视图的关键
    col_id = payload.get("collection_id") or None
    if not col_id and payload.get("folder_id"):
        col_id = store.resolve_collection_id(str(payload["folder_id"]))
    if col_id:
        store.link_item(str(col_id), item_id)
    else:
        log.warning("%s 没有 collection_id，无法写 collection_items", aweme_id)

    # Worker receives no browser context or signed links.
    media_job = store.create_job(
        dedupe_key=f"understand:{item_id}:{revision}",
        type_="understand.item", queue="media", platform=PLATFORM, item_id=item_id,
        stage="media",
        payload={"item_id": item_id, "platform": PLATFORM, "run_id": payload.get("run_id"),
                 "play_urls": play, "images": images},
    )
    from ..sync_runs import attach_job
    attach_job(payload.get("run_id"), item_id, "media", media_job, f"understand:{item_id}:{revision}")
    if media_job:
        store.enqueue(media_job)
    store.finish_job(job_id)
    sleep(item_delay_s())
    return {"item_id": item_id, "comments": len(comments), "revision": revision}


# ---------------------------------------------------------------- worker
def handle_ingest(job: Mapping[str, Any], *, store: DouyinStore | None = None,
                  session: DouyinSession | None = None,
                  sleep: Callable[[float], None] = time.sleep) -> dict[str, Any]:
    """stage=discover → 枚举收藏夹；其余 → 抓单条。"""
    store = store or DouyinStore()
    payload = dict(job.get("payload") or {})
    stage = str(job.get("stage") or payload.get("stage") or "discover")
    job_id = str(job["id"])
    owns = session is None
    if owns:
        try:
            session = DouyinSession(store=store).open()
        except DouyinError as e:
            return {"action": handle_error(store, job_id, e)}
        except Exception as e:
            return {"action": handle_error(
                store, job_id, DouyinError(PLAYWRIGHT_MISSING,
                                           f"{type(e).__name__}: {str(e)[:200]}"))}
    try:
        if stage == "discover":
            return discover(job, payload, store=store, session=session, sleep=sleep)
        return collect_item(job, payload, store=store, session=session, sleep=sleep)
    finally:
        if owns and session is not None:
            session.close()


def worker_loop(poll_seconds: float = 2.0, *, store: DouyinStore | None = None) -> None:
    """PG 驱动的简单循环；Redis 唤醒只是提示（与 collector-bili 一致）。"""
    log.info("collector-douyin worker starting")
    store = store or DouyinStore()
    while True:
        try:
            jobs = store.repo.claim_jobs("collect", limit=1, platform=PLATFORM)
            if not jobs:
                time.sleep(poll_seconds)
                continue
            job = jobs[0]
            log.info("claimed job %s stage=%s", job["id"], job.get("stage"))
            handle_ingest(job, store=store)
        except KeyboardInterrupt:
            break
        except Exception:
            log.exception("worker loop error")
            time.sleep(5)


# ---------------------------------------------------------------- HTTP
class SyncBody(BaseModel):
    mode: str = "incremental"
    folder_id: str | None = None


@app.get("/healthz")
def healthz():
    return {"ok": True, "service": "collector-douyin", "browser": "idle"}


@app.get("/readyz")
def readyz():
    from ..db import health as db_health

    db_ok, _msg = db_health()
    auth = state_ok()
    return {"ok": bool(db_ok and auth), "db": db_ok, "auth": "ok" if auth else "missing"}


@app.get("/api/v1/douyin/login/status", dependencies=[Depends(_require_internal_token)])
def login_status():
    """UI 的登录态读接口。PG 可用时把账号态/风控一起带出来（login 容器本身不碰 PG）。"""
    out = read_login_status()
    try:
        acct = DouyinStore().account_state() or {}
    except Exception:
        acct = {}
    out["account_state"] = acct.get("state")
    out["reason_code"] = acct.get("reason_code")
    out["paused_at"] = acct.get("paused_at")
    out["pause_until"] = acct.get("pause_until")
    return out


@app.get("/api/v1/douyin/collections", dependencies=[Depends(_require_internal_token)])
def collections():
    return repo.list_collections(PLATFORM)


@app.get("/api/v1/douyin/risk", dependencies=[Depends(_require_internal_token)])
def risk():
    return {"account": repo.get_account_state(PLATFORM),
            "events": repo.list_risk_events(PLATFORM, open_only=True, limit=20)}


@app.post("/api/v1/douyin/sync", dependencies=[Depends(_require_internal_token)])
def sync(body: SyncBody):
    """Trigger the same tracked scan as web and scheduled runs."""
    from ..sync_runs import start_sync
    try:
        result = start_sync(PLATFORM, [body.folder_id] if body.folder_id else None, body.mode)
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc
    return {"ok": True, "job_id": result.get("job_id"), "run_id": result["run_id"],
            "note": result.get("skipped")}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--serve", action="store_true")
    ap.add_argument("--port", type=int, default=8010)
    ap.add_argument("--worker", action="store_true")
    ap.add_argument("--host", default="0.0.0.0")
    args = ap.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
    if args.serve and args.worker:
        import threading

        import uvicorn

        threading.Thread(target=worker_loop, daemon=True).start()
        uvicorn.run(app, host=args.host, port=args.port)
    elif args.worker:
        worker_loop()
    else:
        import uvicorn

        uvicorn.run(app, host=args.host, port=args.port)


if __name__ == "__main__":
    main()
