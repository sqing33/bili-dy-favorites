# bili-dy-favorites

B 站 / 抖音收藏夹 AI 分析工具。把收藏内容抓下来、转成结构化卡片，然后可以检索、问答、看全局归纳。

完整设计见 `out/bili-dy-favorites-ai-plan.md`（v2.4）。本文只讲**怎么在本地跑起来**。

---

## 当前状态

| 模块 | 状态 |
|---|---|
| 数据库结构（21 表 / 2 视图 / 15 函数） | ✅ 已在 PG 17 上执行通过 |
| 迁移执行器（checksum + advisory lock） | ✅ 10 个迁移，新库可从零建起 |
| 检索（`search_lexical`，pg_trgm 多词 AND → OR 兜底） | ✅ 真库实测 |
| 问答 RAG + 引用守卫 | ✅ 真实网关实测，带编号引用 |
| 卡片生成 + quote 对齐（三档） | ✅ 真实网关实测，5/5 quote 逐字命中 |
| 全局归纳（map/reduce） | ✅ 真实网关实测，4 条 → 3 组 |
| 任务队列（PG 事实源 + Redis 唤醒） | ✅ claim/block/retry/fail/reap 全部有测试 |
| LAN 暴露（CIDR + Host + 写鉴权 + 限流） | ✅ 6 项拒绝场景有测试 |
| B 站采集器（WBI + 二维码登录） | ✅ 真账号已扫码登录；收藏夹「城市天际线」8 条中 2 条跑通（1 ready、1 partial） |
| 抖音采集器（Playwright） | ⚠️ 代码就绪，**未验证**（缺 `state.json`） |
| ASR / 抽帧 / OCR | ✅ ASR + 抽帧 + OCR 均在真实视频上跑通（49 个 OCR block） |
| 采集前端（扫码登录 / 收藏夹 / 同步进度） | ✅ `/collect`，B 站扫码 + 抖音 noVNC 入口 + 同步触发 |
| Web UI（Jinja2 + HTMX，杂志排版） | ✅ 8 个页面全部 200 |
| 向量检索 | ⛔ P2，本期不做（方案 §18） |

**当前数据是 2 条真实 B 站条目 + 4 条 seed 条目**；真实收藏夹「城市天际线」有 8 条，
其余 6 条还需要在 `/collect` 里重新发起同步。下面「怎么验收」一节把「已证明能跑」和「还没证明」分开列。

---

## 本地运行（不构建镜像）

### 0. 前置

- Python 3.12（本机用 `uv`）
- PostgreSQL 17 + `pg_trgm`
- Redis
- NAS 网关 `http://192.168.1.100:16487`（chat / vision / asr）

本机已有一对测试容器可用：

```bash
# PG 17 + pgvector，映射到 127.0.0.1:55432
docker start bdf-pgtest
# Redis，映射到 127.0.0.1:56379
docker start rqtest-redis
```

连接参数写在 `config/local.env`。**换成 NAS 只需要改这个文件**：

```
PGHOST=192.168.1.100  PGPORT=5433
REDIS_URL=redis://192.168.1.100:6379/3
```

### 1. 装依赖

```bash
make local-install
```

### 2. 网关 key

```bash
mkdir -p secrets/gateway
printf '%s' '<你的网关 key>' > secrets/gateway/api_key
chmod 600 secrets/gateway/api_key
```

key 为空时网关能力关闭，检索/浏览仍可用，问答与卡片会降级。

### 3. 建表

```bash
make local-migrate
```

按文件名顺序执行 `migrations/*.sql`，写 `bdf.schema_migrations`（含 checksum，已应用的不会重跑，内容变了会报错）。

### 4. 灌演示数据（可选）

```bash
make local-seed
```

写入 4 条条目 + 22 个证据块 + 4 张卡片 + 对应 chunks。**不碰平台接口**，用来验证检索/问答/UI。真实数据走采集器。

### 5. 起服务

```bash
make local-api       # http://127.0.0.1:8088
make local-worker    # index + media 两个队列
```

停止：`make local-stop`

`config/local.env` 默认 `APP_BIND=0.0.0.0`，局域网 / Tailscale 设备可以直接用
`http://192.168.1.102:8088` 访问。

---

## 网络访问

服务默认监听 `0.0.0.0`（可用 `APP_BIND` 覆盖），同一网段 / Tailscale 的设备可以直接打开
`http://<服务器IP>:8088`。非 loopback 的写接口需要先登录（session cookie 或
`Authorization: Bearer <secrets/internal/internal_token>`），loopback 本机请求默认信任。

如果还想再加一层网段白名单，打开 `LAN_MODE=1` 并配置 `ALLOWED_CIDRS`；开了 `LAN_MODE`
却不给白名单时，除 loopback 外一律 403（fail-closed）：

```
APP_BIND=0.0.0.0
LAN_MODE=1
ALLOWED_CIDRS=192.168.1.0/24,100.64.0.0/10,fd7a:115c:a1e0::/48
ALLOWED_HOSTS=localhost,127.0.0.1,192.168.1.102,100.107.245.70
```

`100.64.0.0/10` + `fd7a:115c:a1e0::/48` 是 Tailscale：前者是 tailnet 的 IPv4 CGNAT 段，
后者是它的 IPv6 前缀。放这两个段等于「**整个 tailnet 都能访问**」——Tailscale 自己做了设备认证，
所以这跟放行家庭局域网是一个安全等级。只想给单台设备开的话，把 `/10` 换成 `/32` 单 IP。

`LAN_MODE=1` 时叠加四道闸门，都是 `app/lan.py` + `app/main.py` 里的中间件：

| 闸门 | 行为 |
|---|---|
| peer 地址 | 必须是 loopback 或落在 `ALLOWED_CIDRS` 内 |
| `Host` 头 | 必须是白名单里的主机名，或落在 `ALLOWED_CIDRS` 内的 IP 字面量（挡 DNS rebinding） |
| 写接口 | 非 loopback 必须带 session cookie 或 `Authorization: Bearer <secrets/internal/internal_token>` |
| 跨站写 | 非 loopback 且带 `Origin` 时必须同源，否则 403 `origin_mismatch` |

另外限流（`app/ratelimit.py`，进程内令牌桶，loopback 豁免）：`ask` 10/min、`search` 120/min、
`login` 5/15min、其它写 30/min。

`/setup` 首次初始化时对所有能打开服务的设备开放（手机/笔记本也能直接设密码），
设置成功后自动关闭（再访问会 303 跳到首页，POST 返回 409）。部署后应尽快完成初始化。

```bash
curl -X POST http://192.168.1.102:8088/setup -d 'password=<至少8位>'
# 或浏览器打开 http://<服务器IP>:8088/setup（局域网 / Tailscale 均可）
```

**没设访问密码之前，除 `/setup` 外的写接口全部 401**（页面能看，不能采集/同步）。

两个密钥文件按需持久化，否则每次重启 session 失效、局域网脚本永远拿不到 token：

```bash
mkdir -p secrets/internal
chmod 700 secrets/internal
printf '%s' "$(openssl rand -base64 48 | tr -d '\n/+=')" > secrets/internal/internal_token
printf '%s' "$(openssl rand -base64 48 | tr -d '\n/+=')" > secrets/internal/session.key
chmod 600 secrets/internal/*
```

### 6. 跑测试

```bash
make local-test
```

测试**不跑在运行库上**。`tests/conftest.py` 会把整个会话指向 `bili_dy_fav_test`
（可用 `BDF_TEST_DB` 覆盖），否则 `make local-worker` 的 worker 会认领测试造的 job 然后崩掉。

首次需要建一次测试库（`bdf` 角色默认没有 CREATEDB）：

```bash
docker exec bdf-pgtest psql -U postgres -c 'CREATE DATABASE bili_dy_fav_test OWNER bdf'
```

`pg_trgm` 不用手工装——`migrations/0000_extensions.sql` 会建（PG 13+ 起它是 trusted extension，
库属主就能 `CREATE EXTENSION`）。

### 7. 手工验收（自动化测试之外）

自动化测试覆盖的是逻辑；下面这些必须在真环境里手工过一遍。

**已验证（演示数据，能重复跑）**

```bash
set -a; . ./config/local.env; set +a

# 体检：PG / Redis / 网关三件套
python -m app.cli preflight --json

# 检索：中文整句 + 多词 AND→OR 兜底
curl -sG http://127.0.0.1:8088/api/v1/search --data-urlencode 'q=显存不够先做什么'

# 问答：真实网关，答案必须带编号引用且引用能在原文里找到
curl -s -X POST http://127.0.0.1:8088/api/v1/ask \
  -H 'Content-Type: application/json' -d '{"question":"显存不够先做什么？"}' | jq

# 卡片重生成：看 quality_status 和每条 quote 的 verified
python -m app.cli card --item <item_id>

# 全局归纳
python -m app.cli overview --force && python -m app.cli stats

# 导出 Obsidian
python -m app.cli export
```

**验收要点**（不是看「有没有报错」，是看数据对不对）

| 检查项 | 合格标准 |
|---|---|
| 检索命中 | `snippet` 里能看到查询词附近的原文，不是整块贴上来 |
| 引用守卫 | 每条 `citations[].quote` 都能在 `bdf.blocks` 里 `ILIKE` 到 |
| quote 时间戳 | `start_ms` 由代码回填，非 null（LLM 不输出时间戳） |
| 卡片质量 | `quality_status=ok`，`quotes_dropped` 不超过一半 |
| 归纳分组 | 每个 group 的 `item_ids` 都真实存在（fabricated id 会被丢弃） |
| 队列语义 | `attempt` 只在真正 claim 时 +1；`blocked` 的 job `attempt=0` |

**未验证（缺前置条件，不能算通过）**

| 项 | 缺什么 | 怎么补 |
|---|---|---|
| 抖音真实采集 | `secrets/douyin/state.json` | headed Chrome + Xvfb + noVNC 扫码 |
| B 站收藏夹全量 | 「城市天际线」8 条只跑通 2 条 | 在 `/collect` 重新同步剩余 6 条 |
| ASR 长音频分片 | 一段 > 8 分钟且有人声的真实音频成功转写 | 采集到真实视频后自动覆盖 |
| NAS 目标库 | 5433 的 `bdf` 密码 | 见文首「换成 NAS」 |

---

## 页面

| 路径 | 说明 |
|---|---|
| `/` | 总览：统计 + 目录 + 编辑部小结 |
| `/items` | 条目列表，可按平台过滤 |
| `/items/{id}` | 详情：要点 / 步骤 / 坑 / 金句（带时间戳跳转）/ 字幕 / OCR |
| `/search?q=` | 词法检索，给原文片段 |
| `/ask?question=` | 问答，答案带编号引用 |
| `/overview` | 全局归纳分组 |
| `/collect` | 采集：B 站扫码登录、收藏夹选择、同步触发与进度、抖音 noVNC 入口 |
| `/tasks` | 队列状态 |
| `/setup` | 首次设置访问密码 |

API 在 `/api/v1/*`，OpenAPI 在 `/api/docs`。

---

## CLI

```bash
set -a; . ./config/local.env; set +a

python -m app.cli migrate            # 建表
python -m app.cli migrate-status     # 看哪些应用了
python -m app.cli preflight --json   # 体检 PG / Redis / 网关
python -m app.cli seed               # 演示数据
python -m app.cli stats              # 条目数 / 阶段覆盖 / 队列
python -m app.cli overview --force   # 全局归纳
python -m app.cli card --item <id>   # 重新生成卡片
python -m app.cli understand --item <id>   # 跑理解流水线
python -m app.cli export [--item <id>]     # 导出 Markdown
python -m app.cli jobs list|retry|reap
python -m app.cli backup             # pg_dump -Fc
```

---

## 采集真实数据

### 网页入口（推荐）

打开 **`/collect`**：

1. B 站卡片点「扫码登录」，浏览器里直接显示二维码并轮询状态；
2. 登录后勾选收藏夹，点「同步选中」或「全量同步」；
3. 抖音卡片给出 noVNC 扫码入口（`<服务器IP>:6081`，局域网 / Tailscale 都能直接打开）；先运行
   `./scripts/run-douyin-login.sh start`，扫完码后点「同步抖音」。关掉扫码窗口后登录进程会自动
   重新打开页面；如果进程已超时退出，点卡片里的「重启登录」即可，不用回命令行；
4. 页面下方展示最近同步运行的进度，运行中每 4 秒自动刷新。

采集器只在内网/回环暴露，api 通过内部 token 代理登录与收藏夹接口；健康检查仍开放。

### B 站（命令行）

```bash
# 0. 采集器启动时带上 --worker，否则只提供登录接口、不消费 collect 队列
.venv/bin/python -m app.collectors.bilibili --serve --worker --port 8011

# 1. 扫码登录（与网页等价；采集器接口需要内部 token）
TOK=$(cat secrets/internal/internal_token)
curl -X POST -H "X-Internal-Token: $TOK" http://127.0.0.1:8011/api/v1/bili/login/qr
# 把返回的 qr_png_base64 渲染出来，用 B 站 App 扫
curl -H "X-Internal-Token: $TOK" http://127.0.0.1:8011/api/v1/bili/login/qr/<qrcode_key>

# 2. 触发同步（主 API 仍是登录鉴权；loopback 免 token，局域网脚本带 Bearer）
curl -X POST http://127.0.0.1:8088/api/v1/sync \
  -H 'Content-Type: application/json' -d '{"platforms":["bilibili"]}'
```

cookie 落在 `secrets/bilibili/cookies.json`（0600）。

### 抖音

需要 headed Chrome + Xvfb + noVNC 扫码，产出的 `secrets/douyin/state.json` 被采集器只读使用。
容器化流程见 `docker/entrypoint-douyin.sh`；本机直接跑用脚本（Xvfb + x11vnc + websockify 一起拉起）：

```bash
./scripts/run-douyin-login.sh start     # 起 Xvfb :99、x11vnc 5900、noVNC 6081、headed Chrome
./scripts/run-douyin-login.sh status    # 看进程与 login_status.json
./scripts/run-douyin-login.sh stop      # 关登录流程与 noVNC

# 扫码页（把 <服务器IP> 换成局域网或 Tailscale 地址）：
# http://<服务器IP>:6081/vnc.html?autoconnect=1&resize=scale
```

noVNC 的 6081 绑 `0.0.0.0`，局域网 / Tailscale 可直接访问；原始 VNC 5900 仍只绑回环，
只让同机 websockify 连接。

登录进程会盯着浏览器窗口：关掉窗口后几秒内会自动重开抖音首页，不会留下空桌面；如果
`douyin-login` 本身退出（扫码超时/崩溃），在 `/collect` 的抖音卡片点「重启登录」即可
（本机直跑模式会调用上面的脚本；compose 模式请重启 `douyin-login` 服务）。扫码成功后
`/collect` 每 3 秒轮询一次登录态，会自动从「等待扫码」翻成「已登录」，不用手动刷新。

**没有登录态时任务会 `blocked`（`AUTH_MISSING`），不会假装成功。**

---

## 关键设计

**任务事实源在 PG，不在 Redis。** `bdf.jobs` 是唯一真相，Redis 只放一个 job id 做唤醒。
Redis 挂了任务还在，重启后 `maintenance` 会把 `enqueued_at IS NULL` 的重新入队。

**`attempt` 只在真正开始执行时 +1。** `block_job`（登录失效/验证码）和 `retry_later`（限流）
会显式 −1 回退，不消耗重试预算；`reap_expired_jobs` 不再额外 +1。

**引用守卫三档。** quote 先做 NFKC + 去空白的精确子串匹配；失败则用 3-gram Jaccard ≥0.8 的
最佳窗口，保留但标 `quote_verified=false`；再失败直接丢弃。**不做「用块首 100 字兜底」**——
那会把不属于该引用的话挂上去。

**检索只有词法。** `mode=vector|hybrid` 返回 400 `p2_not_implemented`，不静默降级。
中文整句没有空格时（"显存不够先做什么"）先用原句查，无命中再用 jieba 关键词逐个查后合并。

**LLM 不输出时间戳。** `start_ms/end_ms` 全部由代码从 `blocks` 回填。

---

## 目录

```
app/
├── config.py          # 环境变量 + 密钥文件
├── db.py              # psycopg 连接池
├── models.py          # item_uid / content_hash / 时间标签
├── queue.py           # RQ（bdf:rq: 前缀）
├── auth.py            # argon2 + itsdangerous 密码会话
├── lan.py             # LAN 白名单闸门（CIDR + Host；/setup 首次开放、初始化后自动关闭）
├── ratelimit.py       # 进程内令牌桶
├── main.py            # FastAPI：API + 页面
├── cli.py             # 命令行
├── worker.py          # media / index 队列消费者
├── maintenance.py     # reap / 清理旧 revision / 重建入队
├── preflight.py       # 外部依赖体检
├── store/             # migrate.py + repo.py（所有 SQL）
├── gateway/           # chat / vision / asr 客户端
├── pipeline/          # understand / card / overview / chunking / quotes / media
├── search/            # lexical.py + rag.py
├── collectors/        # bilibili.py / douyin.py
├── platform/bili/     # WBI 签名 + B 站 API
├── export/            # Obsidian Markdown
├── templates/         # Jinja2
└── static/            # app.css + htmx
migrations/            # 0000 pg_trgm / 0001 结构 / 0002 检索+队列 / 0003 游标+配额 / 0004 reports.kind
prompts/               # card-v1.2 / card_screen_v1.1 / vision_frame_v1.0 / overview-v1.0 / qa-v1.0
tests/                 # 单测 + 真库集成测试 + API 测试
config/local.env       # 本地连接参数
scripts/               # run-api.sh / run-worker.sh
```

---

## 已修的实现问题（都是真跑出来的）

1. **`save_card` 的 `ON CONFLICT DO NOTHING`** 会让重复生成时旧卡片保持 `is_current=false`，
   导致归纳查不到卡片。改成 `DO UPDATE SET is_current=true`。
2. **`chunk_uid` 不含 text_hash**，同 revision 重新生成卡片会撞 `chunks_chunk_uid_key`。加上 hash 后缀。
3. **RQ 3.x 的 `key_prefix` 参数是无效的**，命名空间取自类属性
   `Queue.redis_queue_namespace_prefix` / `Job.redis_job_namespace_prefix`。子类化后 key 才落到 `bdf:rq:*`。
4. **网关返回 `reasoning_content` 并可能吃光 `max_tokens`**，导致 `content` 为空且
   `finish_reason=length`。现在检测到就自动用 3 倍预算重试一次，仍为空则报错而不是静默返回空串。
5. **引用编号重排后正文没同步**，出现正文 `[2]` 对应引用 `[1]`。现在 `_guard_citations` 会重写正文标记。
6. **`reports.kind` 的 CHECK 只允许 daily/weekly**，但 §9.3 要求 `overview`。用 `0004` 增量迁移放宽，
   没有改已应用的 `0001`。
7. **`Settings` 的字段默认值在类定义时就固化了**（`pg_database: str = os.environ.get(...)`），
   进程内改环境变量无效，测试无法指向独立库。全部改成 `field(default_factory=...)`。
8. **测试和运行库共用一个库**，后台 worker 会认领测试造的 job 并崩在 `invalid input syntax for type uuid: "None"`。
   现在 conftest 强制切到 `bili_dy_fav_test`，并且建库失败时报硬错误而不是悄悄回落到运行库。
9. **`dispatch` 假设 `item_id` 一定存在**，手工/夹具造的 job 会让整个轮询循环抛异常。
   现在缺字段直接 `INVALID_JOB` 失败，不进重试。
10. **`{"platforms": []}` 被 `or` 当成 falsy**，误触发全平台同步。改用 `is None` 判断，
    并拒掉未知平台名（400 `unknown_platform`）。
11. **新库没有 `pg_trgm`**，`migrate` 在第一个 GIN 索引就失败。补 `0000_extensions.sql`（必须排第一）。
