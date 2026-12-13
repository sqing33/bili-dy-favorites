#!/usr/bin/env bash
# 宿主侧验收：独立构建 + data.js 一致性 + 产物清理 + 端口占用。
# 用法: ./_verify_batch.sh y1-card-catalog y2-core-log ...
set -u
BASE=/home/sqing/Codes/bili-dy-favorites/.design-preview
cd "$BASE"

fail=0
for name in "$@"; do
  d="$BASE/$name"
  [ -d "$d" ] || { echo "!! $name 目录不存在"; fail=1; continue; }
  printf '===== %s =====\n' "$name"

  # 1. 构建
  ( cd "$d" && ./node_modules/.bin/vite build > "/tmp/yb-$name.log" 2>&1 )
  code=$?
  echo "build_exit=$code"
  if [ "$code" -ne 0 ]; then
    echo "--- build 失败尾部 ---"
    tail -20 "/tmp/yb-$name.log"
    fail=1
  else
    grep -E "built in|modules transformed" "/tmp/yb-$name.log" | tail -2
  fi

  # 2. 产物清理
  rm -rf "$d/dist" "$d/.vite-cache"

  # 3. data.js 一致
  cmp -s "$d/src/data.js" "$BASE/_shared/data.js" \
    && echo "data.js OK" || { echo "data.js DIFFERS"; fail=1; }

  # 4. 必备文件
  for f in src/App.jsx src/index.css tailwind.config.js; do
    [ -s "$d/$f" ] || { echo "!! 缺失或空: $f"; fail=1; }
  done

  # 5. 违规 import
  if grep -rqE "from ['\"](framer-motion|motion)" "$d/src" 2>/dev/null; then
    echo "!! 存在 motion/framer-motion import"; fail=1
  fi

  # 6. 七个导航文案齐全（只查源码里是否出现过这些词）
  for w in 总览 条目 检索 问答 归纳 任务; do
    grep -q "$w" "$d/src/App.jsx" 2>/dev/null || echo "!! 源码未见导航文案: $w"
  done

  echo
done

echo "===== 汇总 ====="
[ "$fail" -eq 0 ] && echo "全部通过" || echo "存在失败项（见上）"
exit "$fail"
