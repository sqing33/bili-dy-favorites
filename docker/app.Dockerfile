# =============================================================================
# bdf/app — api / worker-media / worker-index / collector-bili / mcp / 一次性任务
# -----------------------------------------------------------------------------
# 关键约束（每条都来自实测踩坑，不是风格偏好）：
#   1. postgresql-client-17 必须来自 PGDG 源。bookworm 自带 15、noble 最高 16，
#      用 15 的 pg_dump 连 17.6 会直接 "server version mismatch" 中止备份。
#   2. opencv 用 headless 版；slim 缺 libxcb.so.1 会让 opencv-python 导入失败。
#   3. 必须装 iproute2：preflight 要用 `ip route get 1.1.1.1` 判默认出口。
#   4. 必须装 ffmpeg（slim 没有）与 tini（compose 里 init: true 已提供，这里只是兜底）。
#   5. 不装 torch / onnxruntime-gpu / 任何模型权重：ASR 与 embedding 全走 NAS 网关，
#      RapidOCR 自带的 ONNX 模型随 pip wheel 进入镜像。
#
# 构建：context 必须是仓库根（compose 里写 context: ..）
#   docker build -f docker/app.Dockerfile -t bdf/app:0.1.0 .
# =============================================================================
FROM python:3.12-slim-bookworm

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    DEBIAN_FRONTEND=noninteractive \
    TZ=Asia/Shanghai \
    LANG=C.UTF-8

# --- 系统依赖 ---------------------------------------------------------------
RUN set -eux; \
    apt-get update; \
    apt-get install -y --no-install-recommends \
        ca-certificates curl gnupg lsb-release \
        ffmpeg \
        iproute2 \
        tini \
        libgl1 libglib2.0-0 libxcb1 libsm6 libxext6 libxrender1 \
        locales tzdata; \
    sed -i 's/# *\(zh_CN.UTF-8\)/\1/' /etc/locale.gen || true; \
    locale-gen zh_CN.UTF-8 || true; \
    rm -rf /var/lib/apt/lists/*

# --- PostgreSQL 17 客户端（PGDG）--------------------------------------------
RUN set -eux; \
    install -d /usr/share/postgresql-common/pgdg; \
    curl -fsSL -o /usr/share/postgresql-common/pgdg/apt.postgresql.org.asc \
        https://www.postgresql.org/media/keys/ACCC4CF8.asc; \
    echo "deb [signed-by=/usr/share/postgresql-common/pgdg/apt.postgresql.org.asc] \
http://apt.postgresql.org/pub/repos/apt bookworm-pgdg main" \
        > /etc/apt/sources.list.d/pgdg.list; \
    apt-get update; \
    apt-get install -y --no-install-recommends postgresql-client-17; \
    rm -rf /var/lib/apt/lists/*; \
    pg_dump --version; \
    # 构建门禁：主版本必须是 17，否则备份/恢复会在运行期才炸
    pg_dump --version | grep -q " 17\." || (echo "FATAL: pg_dump is not 17.x" >&2; exit 1)

# --- Python 依赖（生产请用带 hash 的 lock）-----------------------------------
# 说明：这里是可直接构建的版本区间；M0 用 `uv pip compile --generate-hashes`
# 生成 requirements.lock 后改为 `pip install --require-hashes -r requirements.lock`。
COPY docker/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt

WORKDIR /app
COPY app/ /app/app/
COPY prompts/ /app/prompts/
COPY migrations/ /app/migrations/
COPY config/ /app/config/

# 非 root 运行（compose 里也是 user: 1000:1000）
RUN useradd -u 1000 -m -s /usr/sbin/nologin bdf \
 && chown -R 1000:1000 /app
USER 1000:1000

ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8088", "--workers", "1"]
