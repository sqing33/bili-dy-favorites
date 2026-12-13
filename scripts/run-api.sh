#!/usr/bin/env bash
# Local dev runner. Usage: ./scripts/run-api.sh [start|stop|status|restart]
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; source config/local.env; set +a
PIDFILE=/tmp/bdf-api.pid
LOG=/tmp/bdf-api.log
PORT="${APP_PORT:-8088}"

case "${1:-start}" in
  start)
    if [ -f "$PIDFILE" ] && kill -0 "$(cat $PIDFILE)" 2>/dev/null; then
      echo "already running pid=$(cat $PIDFILE)"; exit 0
    fi
    # setsid 把自己扔进新会话，彻底脱离启动它的那个进程组。
    # 只用 nohup 挡不住 SIGTERM：nohup 只忽略 SIGHUP，而调用方的进程组被清理时
    # 发的是 SIGTERM，uvicorn 会「优雅退出」——日志里是干净的 Shutting down，
    # 没有 traceback，看起来像自己崩了，其实是被人从进程组里一起带走了。
    # 实测：这样启的 API 在启动它的那次 shell 调用结束后不久就消失；
    # 同样用 nohup 但落在独立会话里的 worker 则活了 10 小时以上。
    setsid nohup .venv/bin/python -m uvicorn app.main:app \
      --host 0.0.0.0 --port "$PORT" < /dev/null > "$LOG" 2>&1 &
    echo $! > "$PIDFILE"
    sleep 6
    echo "started pid=$(cat $PIDFILE) log=$LOG"
    curl -s -o /dev/null -w "healthz=%{http_code}\n" "http://127.0.0.1:$PORT/healthz"
    ;;
  stop)
    [ -f "$PIDFILE" ] && kill "$(cat $PIDFILE)" 2>/dev/null || true
    rm -f "$PIDFILE"; echo stopped ;;
  restart)
    "$0" stop; sleep 1; "$0" start ;;
  status)
    curl -s "http://127.0.0.1:$PORT/readyz" || echo "down" ;;
esac
