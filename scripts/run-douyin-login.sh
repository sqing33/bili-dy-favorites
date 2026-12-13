#!/usr/bin/env bash
# Local headed Douyin QR login + LAN-accessible noVNC.
#
# Usage: ./scripts/run-douyin-login.sh [start|stop|status|restart]
#
# Layout on this host (no Docker):
#   Xvfb :99            headed Chrome 的虚拟屏幕
#   x11vnc 127.0.0.1:5900   只给同机 websockify 连，不直接暴露
#   websockify 0.0.0.0:6081 → localhost:5900   局域网 / Tailscale 扫码页
#   douyin_login --display :99                打开抖音首页并等扫码
#
# compose 里对应的是 douyin-login 服务；这个脚本只服务本机直接 uvicorn 的模式。
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; source config/local.env; set +a

ACTION="${1:-start}"
DISPLAY_NUM="${DOUYIN_DISPLAY:-:99}"
VNC_PORT="${DOUYIN_VNC_PORT:-5900}"
NOVNC_PORT="${DOUYIN_NOVNC_PORT:-6081}"
WEB_ROOT="${NOVNC_WEB_ROOT:-/usr/share/novnc}"
LOG=/tmp/bdf-douyin-login.log
PID=/tmp/bdf-douyin-login.pid
NOVNC_PID=/tmp/bdf-douyin-novnc.pid

is_running() { [ -f "$1" ] && kill -0 "$(cat "$1")" 2>/dev/null; }

start() {
  if ! DISPLAY="$DISPLAY_NUM" xdpyinfo >/dev/null 2>&1; then
    setsid nohup Xvfb "$DISPLAY_NUM" -screen 0 1440x900x24 -nolisten tcp -ac \
      < /dev/null > /tmp/bdf-xvfb.log 2>&1 &
    sleep 1
    if ! DISPLAY="$DISPLAY_NUM" xdpyinfo >/dev/null 2>&1; then
      echo "Xvfb $DISPLAY_NUM 启动失败，见 /tmp/bdf-xvfb.log" >&2
      exit 1
    fi
  fi

  # 原始 VNC 是 websockify 的内部上游，只绑回环，不直接对外；对外入口是 websockify。
  if ! ss -ltn 2>/dev/null | grep -q ":$VNC_PORT "; then
    setsid nohup x11vnc -display "$DISPLAY_NUM" -rfbport "$VNC_PORT" \
      -localhost -nopw -forever -shared -repeat -noxdamage -quiet \
      < /dev/null > /tmp/bdf-x11vnc.log 2>&1 &
    sleep 1
  fi

  if ! curl -sf -o /dev/null "http://127.0.0.1:$NOVNC_PORT/vnc.html"; then
    setsid nohup websockify --web="$WEB_ROOT" "0.0.0.0:$NOVNC_PORT" "localhost:$VNC_PORT" \
      < /dev/null > /tmp/bdf-douyin-novnc.log 2>&1 &
    echo $! > "$NOVNC_PID"
    sleep 1
  fi

  if is_running "$PID"; then
    echo "douyin-login already running pid=$(cat "$PID")"
  else
    DISPLAY="$DISPLAY_NUM" NOVNC_HOST_PORT="$NOVNC_PORT" NOVNC_PATH="${NOVNC_PATH:-/vnc.html}" \
      setsid nohup .venv/bin/python -m app.collectors.douyin_login \
        --display "$DISPLAY_NUM" --timeout "${DOUYIN_LOGIN_TIMEOUT_S:-1800}" \
        < /dev/null > "$LOG" 2>&1 &
    echo $! > "$PID"
    sleep 2
    echo "douyin-login started pid=$(cat "$PID") log=$LOG"
  fi
  echo "扫码页：http://<本机地址>:$NOVNC_PORT/vnc.html?autoconnect=1&resize=scale"
}

stop() {
  if is_running "$PID"; then
    pid=$(cat "$PID")
    # douyin_login 是 setsid 起的，PID 就是进程组号；连 Chrome 一起收掉，
    # 否则只杀 Python 会在 Xvfb 上留下一个关不掉的空浏览器进程。
    kill -TERM -- "-$pid" 2>/dev/null || kill "$pid" 2>/dev/null || true
  fi
  rm -f "$PID"
  if is_running "$NOVNC_PID"; then kill "$(cat "$NOVNC_PID")" 2>/dev/null || true; fi
  rm -f "$NOVNC_PID"
  echo "douyin-login stopped"
}

status() {
  if is_running "$PID"; then echo "process: running pid=$(cat "$PID")"; else echo "process: down"; fi
  .venv/bin/python -m app.collectors.douyin_login --status || true
}

case "$ACTION" in
  start) start ;;
  stop) stop ;;
  restart) stop; sleep 1; start ;;
  status) status ;;
  *) echo "usage: $0 [start|stop|status|restart]" >&2; exit 2 ;;
esac
