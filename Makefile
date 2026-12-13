# --project-directory . 是**必须**的：compose 把 build.context 与所有 bind mount 解析到
# project directory。compose 文件在 out/ 下，不带这个参数时 ./data 会变成 out/data、
# build.context 会变成 out/。改这个变量前先跑 make config-context 复核。
COMPOSE ?= docker compose --project-directory . -f out/docker-compose.yml
PY ?= .venv/bin/python

# 可选覆盖：cp config/runtime.env.example config/runtime.env 后编辑；make 会读取并导出。
# 注意：compose 本身不依赖这个文件，所有变量都有默认值。
-include config/runtime.env
export

.PHONY: config config-context preflight migrate up down ps logs login build backup restore spool-replay stats overview \
        local-install local-migrate local-seed local-api local-worker local-test local-stop local-stats \
        local-overview local-card health

# ---------------------------------------------------------------- 本地运行（不构建镜像）
# 依赖：Python 3.12 + uv；PG/Redis 见 config/local.env
local-install:
	uv venv --python 3.12 .venv
	uv pip install --python $(PY) -r docker/requirements.txt

local-migrate:
	set -a; . ./config/local.env; set +a; $(PY) -m app.cli migrate

local-seed:
	set -a; . ./config/local.env; set +a; $(PY) -m app.cli seed

local-api:
	./scripts/run-api.sh start

local-worker:
	./scripts/run-worker.sh index start
	./scripts/run-worker.sh media start

local-stop:
	-./scripts/run-api.sh stop
	-./scripts/run-worker.sh index stop
	-./scripts/run-worker.sh media stop

local-test:
	set -a; . ./config/local.env; set +a; $(PY) -m pytest tests/ -q

local-stats:
	set -a; . ./config/local.env; set +a; $(PY) -m app.cli stats

local-overview:
	set -a; . ./config/local.env; set +a; $(PY) -m app.cli overview --force

local-card:
	@test -n "$(ITEM)" || (echo "用法: make local-card ITEM=<item_id>"; exit 1)
	set -a; . ./config/local.env; set +a; $(PY) -m app.cli card --item $(ITEM)

# ---------------------------------------------------------------- Docker（暂不构建镜像）
# 只校验语法，不需要 app/ 代码
config:
	$(COMPOSE) config --quiet

# M0 自检：build.context 必须解析到仓库根（方案 §13）。不是仓库根就别 build，会报
# "lstat <dir>/docker: no such file or directory"。
config-context:
	@$(COMPOSE) config --format json | $(PY) -c "import json,sys; d=json.load(sys.stdin); print('\n'.join(sorted({s['build']['context'] for s in d['services'].values() if 'build' in s})))"
	@echo "期望：$(CURDIR)"

# NAS 依赖体检（TCP 5433/6379/16487、pg_trgm、Redis PING；embedding 属 P2 不探测）
preflight:
	$(COMPOSE) run --rm preflight

# 唯一执行 DDL 的服务
migrate:
	$(COMPOSE) run --rm migrate

up:
	$(COMPOSE) up -d --build

down:
	$(COMPOSE) down

ps:
	$(COMPOSE) ps

logs:
	$(COMPOSE) logs -f --tail=200

login:
	$(COMPOSE) stop collector-douyin
	$(COMPOSE) --profile login up douyin-login

build:
	$(COMPOSE) build

backup:
	$(COMPOSE) --profile ops run --rm backup

# 只恢复到**已存在的空库**（§12.6 / M0.6）：目标库必须已建好、为空、且装了 pg_trgm，
# 否则 fail-closed 不写任何东西。用法：make restore DUMP=<file.dump> TARGET=bili_dy_fav_restore
# 加 DRY=1 只做校验并打印 pg_restore 命令。
restore:
	@test -n "$(DUMP)" -a -n "$(TARGET)" || (echo "用法: make restore DUMP=<dump> TARGET=<db> [DRY=1]"; exit 1)
	$(COMPOSE) run --rm -T --entrypoint python api -m app.cli restore --dump "$(DUMP)" --target "$(TARGET)" $(if $(DRY),--dry-run,)

# 与 compose healthcheck 同一套探针，本地也能跑
health:
	$(PY) -m app.health http http://127.0.0.1:$(or $(APP_PORT),8088)/healthz --timeout 4

reembed:
	@echo "reembed 属 P2（方案 §18）——本期没有向量表，命令不可用。" && exit 1

overview:
	$(COMPOSE) exec -T api python -m app.cli overview --force

spool-replay:
	$(COMPOSE) exec -T api python -m app.cli spool replay --all

stats:
	$(COMPOSE) exec -T api python -m app.cli stats

# A5 检索性能夹具（§1.3）：4 万 chunk = 2000 条 x 20 chunk。
# 用独立库，别灌进共享测试库 —— 2000 条夹具条目会占满翻页窗口，
# 把依赖 items[0] 的用例全部打挂（实测过 5 个）。
perf-fixture:
	set -a; . ./config/local.env; set +a; \
	PGDATABASE=$${PERF_DB:-bili_dy_fav_perf} $(PY) -m app.cli migrate
	set -a; . ./config/local.env; set +a; \
	PGDATABASE=$${PERF_DB:-bili_dy_fav_perf} $(PY) -m app.perf build
	set -a; . ./config/local.env; set +a; \
	BDF_PERF=1 PGDATABASE=$${PERF_DB:-bili_dy_fav_perf} $(PY) -m pytest tests/perf -q
