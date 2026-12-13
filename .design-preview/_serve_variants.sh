#!/usr/bin/env bash
# 启停全部 bento 混合变体的 dev server（8117-8171）。
# 用 systemd-run --user 起，和 s1-s4 的裸 nohup 进程不同：这 5 个不依赖任何终端会话。
#
#   ./_serve_variants.sh start     启动全部
#   ./_serve_variants.sh stop      停止全部
#   ./_serve_variants.sh restart
#   ./_serve_variants.sh status
set -u

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VARIANTS=(
  "m1-swiss:8117" "m2-soft:8118" "m3-neon:8119" "m4-washi:8120" "m5-brutal:8121"
  "n1-blueprint:8122" "n2-riso:8123" "n3-pixel:8124" "n4-origami:8125" "n5-sketch:8126"
  "p1-deco:8127" "p2-textile:8128" "p3-contour:8129" "p4-circuit:8130" "p5-retro-gui:8131"
  "r1-biomorphic:8132" "r2-zen-garden:8133" "r3-paper-cut:8134" "r4-memphis:8135"
  "r5-terrazzo:8136" "r6-pop-art:8137"
  "t1:8138" "t2:8139" "t3:8140" "t4:8141" "t5:8142"
  "u1-graphite:8143" "u2-drafting:8144" "u3-whitework:8145" "u4-carbon:8146"
  "v1-chalkboard:8147" "v2-watercolor:8148" "v3-neon-hand:8149" "v4-old-map:8150"
  "v5-boiling-line:8151"
  "w1-liquid-chrome:8152" "w2-star-chart:8153" "w3-arch-model:8154" "w4-transit-map:8155"
  "w5-darkroom:8156" "w6-vinyl-sleeve:8157" "w7-storyboard:8158" "w8-corkboard:8159"
  "w9-honeycomb:8160" "w10-flatpack-manual:8161"
  "x1-porcelain:8162" "x2-stained-glass:8163" "x3-rococo:8164" "x4-bamboo-slips:8165"
  "x5-stone-rubbing:8166" "x6-herbarium:8167" "x7-split-flap:8168" "x8-steampunk:8169"
  "x9-batik:8170" "x10-manuscript:8171"
  "y1-card-catalog:8172" "y2-core-log:8173" "y3-woodblock:8174" "y4-barograph:8175"
  "y5-xray-box:8176" "y6-chess:8177" "y7-movable-type:8178" "y8-frost:8179"
  "y9-cassette:8180" "y10-switchboard:8181"
)

unit_name() { echo "preview-$1"; }

start_one() {
  local name="${1%%:*}" port="${1##*:}"
  local unit; unit="$(unit_name "$name")"
  if systemctl --user is-active --quiet "$unit"; then
    echo "  $name 已在运行 (:$port)"
    return
  fi
  systemd-run --user \
    --unit="$unit" \
    --description="design-preview $name (:$port)" \
    --working-directory="$DIR/$name" \
    "$DIR/s1-bento/node_modules/.bin/vite" --host 0.0.0.0 --port "$port" >/dev/null 2>&1
  echo "  $name -> :$port ($unit.service)"
}

stop_one() {
  local name="${1%%:*}"
  systemctl --user stop "$(unit_name "$name")" >/dev/null 2>&1 \
    && echo "  已停 $name" || echo "  $name 本来就没跑"
}

case "${1:-status}" in
  start)
    echo "启动全部变体："
    for v in "${VARIANTS[@]}"; do start_one "$v"; done
    ;;
  stop)
    echo "停止全部变体："
    for v in "${VARIANTS[@]}"; do stop_one "$v"; done
    ;;
  restart)
    "$0" stop; sleep 1; "$0" start
    ;;
  status)
    printf '%-12s %-8s %-8s %s\n' 名称 端口 状态 HTTP
    for v in "${VARIANTS[@]}"; do
      name="${v%%:*}"; port="${v##*:}"
      st="$(systemctl --user is-active "$(unit_name "$name")" 2>/dev/null)"
      [ -z "$st" ] && st="unknown"
      code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 3 "http://127.0.0.1:$port/" 2>/dev/null)"
      [ -z "$code" ] && code="000"
      printf '%-12s %-8s %-8s %s\n' "$name" "$port" "$st" "$code"
    done
    ;;
  *)
    echo "用法: $0 {start|stop|restart|status}" >&2; exit 1
    ;;
esac
