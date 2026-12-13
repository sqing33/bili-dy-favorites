# =============================================================================
# bdf/douyin — collector-douyin / douyin-login
# -----------------------------------------------------------------------------
# 关键约束（实测）：
#   1. 基础镜像 mcr.microsoft.com/playwright/python:v1.65.2-noble 只带内置
#      chromium-1255，没有 /opt/google/chrome/chrome。若 channel='chrome'，
#      chromium.launch 会报 "Chromium distribution 'chrome' is not found"。
#      → 构建时执行 `playwright install --with-deps chrome`，且**失败即构建失败**
#        （不回退内置 chromium：那会让登录与采集指纹不一致，§0 裁决第 8 条）。
#   2. headed Chrome 需要 X server；容器 read_only 时 X socket 落在 /tmp tmpfs。
#      → ENTRYPOINT 检测到 DISPLAY 但无 X socket 时拉起 Xvfb，并用 xdpyinfo 门禁。
#   3. 中文字体缺失会把扫码页渲染成方块 → 必须装 Noto CJK 并做构建门禁。
#   4. pip 的 playwright 版本必须与镜像 tag 严格一致（官方文档明确要求）。
#
# 构建：context 必须是仓库根（compose 里写 context: ..）
#   docker build -f docker/douyin.Dockerfile -t bdf/douyin:0.1.0 .
# =============================================================================
FROM mcr.microsoft.com/playwright/python:v1.65.2-noble

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    DEBIAN_FRONTEND=noninteractive \
    TZ=Asia/Shanghai \
    LANG=zh_CN.UTF-8 \
    LC_ALL=zh_CN.UTF-8

# --- 系统依赖：中文字体 / Xvfb / VNC / noVNC / ffmpeg / iproute2 ------------
RUN set -eux; \
    apt-get update; \
    apt-get install -y --no-install-recommends \
        ca-certificates curl \
        fonts-noto-cjk fonts-noto-color-emoji fonts-liberation2 \
        locales tzdata \
        xvfb x11-utils x11vnc novnc websockify dbus-x11 \
        ffmpeg iproute2 tini; \
    sed -i 's/# *\(zh_CN.UTF-8\)/\1/' /etc/locale.gen || true; \
    locale-gen zh_CN.UTF-8; \
    rm -rf /var/lib/apt/lists/*; \
    # 字体门禁：缺中文字体直接构建失败，避免上线后扫码页全是方块
    fc-list :lang=zh | grep -qi 'Noto Sans CJK' \
      || (echo "FATAL: Noto Sans CJK missing" >&2; exit 1)

# --- Playwright 与 Chrome（版本必须与镜像 tag 一致）-------------------------
# fail-closed：**不**回退到内置 chromium。采集与登录必须同 channel（§0 裁决第 8 条），
# 内置 chromium 的指纹与 state.json 里记录的不一致，比构建失败严重得多。
RUN pip install --no-cache-dir "playwright==1.65.2"; \
    python -m playwright install --with-deps chrome; \
    python -m playwright install-deps || true; \
    # 构建门禁：品牌 Chrome 必须真的落在镜像里，否则采集侧 channel='chrome' 必崩
    test -x /opt/google/chrome/chrome \
      || (echo "FATAL: branded Chrome missing after 'playwright install chrome'" >&2; exit 1); \
    /opt/google/chrome/chrome --version \
      || (echo "FATAL: branded Chrome not runnable" >&2; exit 1)

# --- Python 依赖 ------------------------------------------------------------
COPY docker/requirements-douyin.txt /tmp/requirements-douyin.txt
RUN pip install --no-cache-dir -r /tmp/requirements-douyin.txt

WORKDIR /app
COPY app/ /app/app/

# --- Xvfb 入口脚本 ----------------------------------------------------------
# 行为：若 DOUYIN_HEADLESS=0（默认）且 DISPLAY 已设置，
#   0) ulimit -c 0（core dump 会带 cookie）+ 字体门禁 + 品牌 Chrome 门禁
#   1) 检查 $DISPLAY 是否已有 X socket（douyin-login 自带 Xvfb，会跳过）
#   2) 没有则后台拉起 Xvfb（socket 写到 /tmp/.X11-unix，read_only 容器靠 tmpfs）
#   3) xdpyinfo 门禁；失败即退出，绝不静默退回 headless
# Chrome 启动参数（--disable-breakpad 等）在 app/collectors/douyin_login.py 的
# browser_launch_args() 里，登录与采集共用同一份。
COPY docker/entrypoint-douyin.sh /usr/local/bin/entrypoint-douyin.sh
RUN chmod 0755 /usr/local/bin/entrypoint-douyin.sh

RUN useradd -u 1000 -m -s /usr/sbin/nologin bdf 2>/dev/null || true; \
    chown -R 1000:1000 /app
USER 1000:1000

ENTRYPOINT ["/usr/bin/tini", "--", "/usr/local/bin/entrypoint-douyin.sh"]
CMD ["python", "-m", "app.collectors.douyin", "--serve", "--worker", "--port", "8010"]
