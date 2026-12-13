#!/usr/bin/env bash
# Local worker runner. Usage: ./scripts/run-worker.sh <media|index> [start|stop|status|restart]
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; source config/local.env; set +a
Q="${1:-index}"
ACTION="${2:-start}"
PIDFILE="/tmp/bdf-worker-$Q.pid"
LOG="/tmp/bdf-worker-$Q.log"

case "$ACTION" in
  start)
    if [ -f "$PIDFILE" ] && kill -0 "$(cat $PIDFILE)" 2>/dev/null; then
      echo "already running pid=$(cat $PIDFILE)"; exit 0
    fi
    # setsid：脱离启动它的进程组。nohup 只挡 SIGHUP，挡不住进程组被清理时的
    # SIGTERM —— worker 会被静默带走，队列随即停摆，而 /tasks 页面看不出原因。
    setsid nohup .venv/bin/python -m app.worker --queue "$Q" \
      < /dev/null > "$LOG" 2>&1 &
    echo $! > "$PIDFILE"
    sleep 3
    echo "worker[$Q] started pid=$(cat $PIDFILE) log=$LOG"
    ;;
  stop)
    [ -f "$PIDFILE" ] && kill "$(cat $PIDFILE)" 2>/dev/null || true
    rm -f "$PIDFILE"; echo "worker[$Q] stopped" ;;
  restart)
    "$0" "$Q" stop; sleep 1; "$0" "$Q" start ;;
  status)
    [ -f "$PIDFILE" ] && kill -0 "$(cat $PIDFILE)" 2>/dev/null && echo running || echo down ;;
esac
