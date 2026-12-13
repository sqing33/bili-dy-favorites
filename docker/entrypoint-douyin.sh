#!/bin/sh
# douyin 镜像入口：按需准备 X server，然后 exec 真正的命令。
#
# 设计约束（方案 §0 裁决第 8 条 / §7.2.1）：
#   - 采集与登录必须同一模式（headed + Xvfb、同镜像、同 channel、同 UA）。这里如果静默退回
#     headless，state.json 里的指纹与采集侧就不一致，更容易触发平台验证 —— 所以一律 fail-closed。
#   - 容器以 read_only 运行，X socket 必须落在 /tmp（compose 已声明 tmpfs）。
#   - 不产生 core dump：崩溃转储里会带 cookie 与签名 URL。
#   - 不录 trace / HAR：同上，且会拖慢每一次 goto。
set -eu

# ---- 0. 崩溃转储关掉（配合 Chrome 的 --disable-breakpad）----------------------
# 容器里 ulimit -c 可能是 unlimited；core 文件既占磁盘又泄密。
ulimit -c 0 2>/dev/null || true

: "${DOUYIN_HEADLESS:=0}"
: "${DISPLAY:=:99}"
: "${XVFB_SCREEN:=1440x900x24}"
: "${DOUYIN_BROWSER_CHANNEL:=chrome}"

# 采集器与登录脚本都读这两个变量；显式置 0，避免任何一层"顺手"打开录制。
DOUYIN_RECORD_HAR="${DOUYIN_RECORD_HAR:-0}"
DOUYIN_RECORD_TRACE="${DOUYIN_RECORD_TRACE:-0}"
export DOUYIN_RECORD_HAR DOUYIN_RECORD_TRACE DOUYIN_BROWSER_CHANNEL

has_x() {
  # X socket 形如 /tmp/.X11-unix/X99
  disp_num="${1#:}"
  disp_num="${disp_num%%.*}"
  [ -S "/tmp/.X11-unix/X${disp_num}" ]
}

# ---- 1. 字体门禁：缺中文字体扫码页会渲染成方块 ---------------------------------
if ! fc-list :lang=zh 2>/dev/null | grep -qi 'Noto Sans CJK'; then
  echo "[entrypoint] FATAL: Noto Sans CJK 缺失，扫码页会显示方块。" >&2
  echo "[entrypoint] 镜像构建时已有同样的门禁，出现这条说明字体被裁掉了。" >&2
  exit 78
fi

# ---- 2. 浏览器门禁：品牌 Chrome 必须存在 -------------------------------------
# 镜像构建时 `playwright install chrome` 失败会直接构建失败（不再回退内置 chromium）。
# 这里再查一次运行时路径：内置 chromium 与登录时的指纹不同，宁可起不来也不要混用。
chrome_bin=""
for cand in /opt/google/chrome/chrome /usr/bin/google-chrome /usr/bin/google-chrome-stable; do
  if [ -x "$cand" ]; then chrome_bin="$cand"; break; fi
done
if [ -z "$chrome_bin" ] && [ "$DOUYIN_BROWSER_CHANNEL" = "chrome" ]; then
  echo "[entrypoint] FATAL: 找不到品牌 Chrome（channel=$DOUYIN_BROWSER_CHANNEL）。" >&2
  echo "[entrypoint] 不回退到内置 chromium：指纹与登录态不一致会更容易触发验证。" >&2
  exit 78
fi
[ -n "$chrome_bin" ] && echo "[entrypoint] chrome: $chrome_bin" >&2

# ---- 3. X server -------------------------------------------------------------
if [ "$DOUYIN_HEADLESS" != "1" ]; then
  export DISPLAY
  if ! has_x "$DISPLAY"; then
    echo "[entrypoint] starting Xvfb on ${DISPLAY} (${XVFB_SCREEN})" >&2
    mkdir -p /tmp/.X11-unix
    Xvfb "$DISPLAY" -screen 0 "$XVFB_SCREEN" -nolisten tcp >/tmp/xvfb.log 2>&1 &
    # 最多等 5 秒
    i=0
    while [ "$i" -lt 50 ] && ! has_x "$DISPLAY"; do
      i=$((i + 1))
      sleep 0.1
    done
  else
    echo "[entrypoint] reusing existing X server on ${DISPLAY}" >&2
  fi

  # 门禁：X 不可用就失败退出，不要继续启动一个注定起不来的 headed Chrome
  if ! xdpyinfo -display "$DISPLAY" >/dev/null 2>&1; then
    echo "[entrypoint] FATAL: no usable X server on ${DISPLAY}; headed Chrome cannot start." >&2
    echo "[entrypoint] Fix: ensure /tmp is writable (tmpfs) or set DOUYIN_HEADLESS=1 explicitly." >&2
    exit 78
  fi
  echo "[entrypoint] X server ready on ${DISPLAY} (${XVFB_SCREEN})" >&2
else
  echo "[entrypoint] DOUYIN_HEADLESS=1: skipping Xvfb (fingerprint may diverge from login)" >&2
fi

# ---- 4. noVNC 依赖自检（只有 douyin-login 用，缺了只告警）----------------------
for tool in x11vnc websockify; do
  command -v "$tool" >/dev/null 2>&1 || echo "[entrypoint] WARN: $tool 不在 PATH，--novnc 会降级" >&2
done

exec "$@"
