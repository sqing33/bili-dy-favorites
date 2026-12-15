# bili-dy-favorites

把 B 站和抖音收藏整理成可查原文的个人知识库。可按平台、收藏夹、日期和标签筛选，检索字幕、语音转写和画面文字，再在选定范围内问答。设计稿见 `out/bili-dy-favorites-ai-plan.md`，以下以当前实现为准。

## 本机运行（Windows Git Bash 或 Linux）

准备 uv、Python 3.12、PostgreSQL 17、Redis、FFmpeg 和 ffprobe。抖音交互登录需要本机安装 Chrome。先建独立的空数据库，把库的所有权授予应用角色，确保能安装 pg_trgm。不要让样本库和日常收藏库共用数据目录。

在项目根目录执行一次。已有虚拟环境可复用，已有配置请保留。

~~~bash
uv venv --python 3.12 .venv
uv pip install -r docker/requirements.txt -r docker/requirements-douyin.txt
cp -n config/local.env.example config/local.env
~~~

在 `config/local.env` 中填写 PGHOST、PGPORT、PGDATABASE、PGUSER、REDIS_URL。示例使用本机 5432 和 6379 端口。数据库密码通过本机 PostgreSQL 密码文件或本地环境变量 PGPASSWORD 提供。配置文件、数据目录和密钥不提交。无桌面 Linux 请先按下文准备抖音登录和采集所需的显示环境，再启动统一入口。

~~~bash
uv run --no-project --python .venv --env-file config/local.env python -m app.local
~~~

启动时自动应用 0000 至 0012 的迁移。API 和两个采集器仅监听本机，默认端口分别为 8088、8011、8010。另有 media 和 index 两个工作进程。访问 [首页](http://127.0.0.1:8088/) 或 [就绪检查](http://127.0.0.1:8088/readyz)，分别检查 db.ok 和 redis.ok。按 Ctrl+C 停止整组进程。请勿同时通过 Makefile 或 Compose 重复启动同一组服务。

如需演示，可在独立空库上启动后另开终端运行 `uv run --no-project --python .venv --env-file config/local.env python -m app.cli seed`。它只写演示内容。执行其它 CLI 命令时沿用相同的环境文件和解释器。

### 模型网关与数据范围

默认关闭模型请求。仅在允许发送相应内容时，在本地配置 `GATEWAY_BASE_URL`，填 OpenAI 兼容网关的根地址，不含 `/v1`。将密钥单独写入 `secrets/gateway/api_key`，限制为本人可读。按服务实际支持的模型设置 ASR_MODEL、CHAT_MODEL、VISION_MODEL，重启服务后生效。语音转写需要 `/v1/audio/transcriptions`，卡片、视觉分析、生成式问答和回顾使用 `/v1/chat/completions`。网关可能收到音频、抽帧、检索证据或收藏元数据。

未配置网关时仍可使用已有字幕、本地 OCR、抽取式卡片、检索、带引用的摘录和统计回顾。缺少有效转写的内容可能标为部分完成。语义检索采用本地稀疏概念向量与语料共现，混合检索结合关键词和语义结果，无需额外向量 API。

## 从同步到检索

1. 打开 [采集](http://127.0.0.1:8088/collect)，在 B 站卡片发起扫码，由本人完成。Windows 抖音登录需另开终端，在同一目录运行下方命令，在弹出的 Chrome 窗口由本人扫码。Linux 有界面模式需要 DISPLAY，noVNC 方式见下文。无需提供浏览器数据或向他人发送任何凭据。

   ~~~bash
   uv run --no-project --python .venv --env-file config/local.env python -m app.collectors.douyin_login
   ~~~

2. B 站可同步勾选的收藏夹或检查账号下所有收藏夹，抖音可点击同步。默认采用增量模式，重复作品保留多份收藏夹归属，分 P 视频按分集入库。抖音增量只新增和复用，未从列表中看到的历史收藏不会自动移除。
3. 在最近批次点击“查看结果”。发现按作品计数，入库和可检索按条目计数。已入库的内容还要完成媒体分析和索引。遇到失败可只重试失败步骤，遇到登录失效或验证提示需本人处理后恢复。部分完成的条目可按页面给出的 DATA_DIR 相对路径提供本人有权使用的 source.mp4 或图文原图，再点“仅重新分析此条”。已失效作品会单列。
4. 在 [收藏列表](http://127.0.0.1:8088/items) 翻页并筛选。进入检索或问答后可沿用范围。在检索结果中查看命中原句、时间与来源。B 站支持时间跳转，抖音保留原链接及时间标签。转写时间精度取决于字幕段或音频分片。
5. [回顾](http://127.0.0.1:8088/recap) 可生成和下载昨日及上周的回顾，按首次入库时间统计。定时采集默认关闭，可分平台设置每日同步时间。调度器随 API 运行，到点时需服务在线且账号可用。自动回顾可另设 REPORT_CRON，周一同时生成上周回顾。

[定时设置](http://127.0.0.1:8088/recap#schedule) 的时间按 `SCHEDULER_TZ` 输入，默认 `Asia/Shanghai`。抖音采集窗口 `COLLECT_WINDOW` 固定按上海时间判断，默认从 08:30（含）到 23:30（不含），最晚可选 23:29。建议给排队和翻页留足时间。启用时会换算下次触发时间，越界则拒绝保存，仍可关闭原计划。若窗口改变或时区偏移变化，调度器到点会重新判断，越界时记录 `WINDOW_CLOSED` 并跳过。手动或已开始的采集同样受窗口限制。API 和采集器须使用相同的配置，支持 `22:00-06:00` 等跨午夜窗口。此限制不影响 B 站。

### 验收边界

`tests/test_sync_flow.py` 使用模拟平台列表、FFmpeg 合成音视频、预设字幕及转写、模拟 OCR 和真实 PostgreSQL。两平台首批各 5 个作品，各新增 1 个。B 站有 1 个两分 P 作品，共核对 7 个 B 站条目和 6 个抖音条目。每个条目都有独有原话和非零起点，逐条比对转写分段及关键词、语义、混合检索返回的条目 ID、原文和时间。测试还覆盖跨夹去重、重复同步、失败恢复和限定问答。音轨为合成测试音，抖音分片时长和转写均为模拟值，不能证明人声识别效果。

真实验收需要本人正常登录、允许处理的样本和可用转写服务。分别选取两平台各 5 条有语音的作品，核对原句、来源和时间，随后由本人各新增 1 条，再确认每端只新处理 1 条且可按新原话检索。不要用历史演示条目代替真实平台结果。

## 网络访问

`app.local` 固定监听 `127.0.0.1`。Linux 单独运行 `scripts/run-api.sh` 则固定用 `--host 0.0.0.0` 监听所有 IPv4 网卡，端口由 `APP_PORT` 指定，默认 8088。两个入口都不使用 `APP_BIND` 切换监听地址。需要局域网访问时，请先限制网络访问范围并完成主人密码设置，再通过 `http://<服务器IP>:8088` 访问。非 loopback 的写接口需要先登录（session cookie 或
`Authorization: Bearer <secrets/internal/internal_token>`），loopback 本机请求默认信任。

如果还想再加一层网段白名单，打开 `LAN_MODE=1` 并配置 `ALLOWED_CIDRS`；开了 `LAN_MODE`
却不给白名单时，除 loopback 外一律 403（fail-closed）：

```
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

应在开放局域网访问前完成主人密码设置。本机回环请求受信任。

两个密钥文件按需持久化，否则每次重启 session 失效、局域网脚本永远拿不到 token：

```bash
mkdir -p secrets/internal
chmod 700 secrets/internal
printf '%s' "$(openssl rand -base64 48 | tr -d '\n/+=')" > secrets/internal/internal_token
printf '%s' "$(openssl rand -base64 48 | tr -d '\n/+=')" > secrets/internal/session.key
chmod 600 secrets/internal/*
```

## 测试

在独立测试环境安装 `uv pip install pytest pytest-asyncio`。先创建与运行库不同的 `bili_dy_fav_test` 数据库。执行 `uv run --no-project --python .venv --env-file config/local.env python -m pytest tests -q`。测试会清空测试库的任务，禁止将 BDF_TEST_DB 指向运行库。性能用例需单独准备 4 万片段样本。

## 页面

| 路径 | 说明 |
|---|---|
| `/` | 总览：统计 + 目录 + 编辑部小结 |
| `/items` | 分页收藏列表，支持平台、收藏夹、标签、状态和日期筛选 |
| `/items/{id}` | 详情：要点 / 步骤 / 坑 / 金句（带时间戳跳转）/ 字幕 / OCR |
| `/search?q=` | 关键词、语义和混合检索，展示原文和时间 |
| `/ask?question=` | 问答，答案带编号引用 |
| `/overview` | 全局归纳分组 |
| `/collect` | 采集：B 站扫码登录、收藏夹选择、同步触发与进度、抖音 noVNC 入口 |
| `/collect/runs/{run_id}` | 批次明细、结果筛选与单条重试 |
| `/recap` | 日周回顾、下载与分平台定时设置 |
| `/tasks` | 队列状态 |
| `/setup` | 首次设置访问密码 |

API 在 `/api/v1/*`，OpenAPI 在 `/api/docs`。

---

## CLI

```bash
# 在已激活的虚拟环境内，先加载同一份配置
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

## 无桌面 Linux 的抖音登录与采集（可选）

以下按本机脚本和进程环境核对，未在无桌面 Linux 实机完成扫码和采集。容器部署另见 `docker/entrypoint-douyin.sh`。Windows 桌面直接使用上面的扫码命令，无需设置显示号。

1. 在 Linux 上准备 Chrome、Xvfb、xdpyinfo、x11vnc、noVNC 和 websockify。脚本使用项目内的 `.venv/bin/python`，脚本和 `config/local.env` 使用 LF 换行。先限制 6081 端口仅本人可信设备可达。websockify 默认监听 `0.0.0.0:6081`，连接到只监听本机的 5900 端口。VNC 未设置密码，不要暴露到公网或不受信任的网络。
2. 在 `config/local.env` 同时设置以下两项。登录脚本读取 `DOUYIN_DISPLAY`，采集器从启动环境继承 `DISPLAY`。登录脚本无法修改已运行的采集器或上级终端的环境。

   ~~~bash
   DOUYIN_DISPLAY=:99
   DISPLAY=:99
   ~~~

3. 从项目根目录先启动登录流程。脚本会复用已有 X Server，也可在指定显示号启动 Xvfb。确认显示可用后，由本人打开 `http://<服务器IP>:6081/vnc.html?autoconnect=1&resize=scale` 完成扫码，查看状态后关闭登录和 noVNC。

   ~~~bash
   ./scripts/run-douyin-login.sh start
   DISPLAY=:99 xdpyinfo >/dev/null
   # 本人完成扫码后执行
   ./scripts/run-douyin-login.sh status
   ./scripts/run-douyin-login.sh stop
   ~~~

4. 采集期间保持 X Server 可用。`stop` 不会关闭 Xvfb 和 x11vnc。启动前再次检查显示，已运行但缺少正确 `DISPLAY` 的统一入口须先停止，再用同一配置启动。若更换显示号，以下命令也要同步修改。单独启动抖音采集器时同样要传入 `DISPLAY`。

   ~~~bash
   DISPLAY=:99 xdpyinfo >/dev/null && \
     DISPLAY=:99 uv run --no-project --python .venv --env-file config/local.env python -m app.local
   ~~~

主机重启后须重新准备显示环境。没有登录态时，采集任务会阻塞并显示 `AUTH_MISSING`。

---

## 关键设计

**任务事实源在 PG，不在 Redis。** `bdf.jobs` 是唯一真相，Redis 只放一个 job id 做唤醒。
Redis 挂了任务还在，重启后 `maintenance` 会把 `enqueued_at IS NULL` 的重新入队。

**`attempt` 只在真正开始执行时 +1。** `block_job`（登录失效/验证码）和 `retry_later`（限流）
会显式 −1 回退，不消耗重试预算；`reap_expired_jobs` 不再额外 +1。

**引用守卫三档。** quote 先做 NFKC + 去空白的精确子串匹配；失败则用 3-gram Jaccard ≥0.8 的
最佳窗口，保留但标 `quote_verified=false`；再失败直接丢弃。**不做「用块首 100 字兜底」**——
那会把不属于该引用的话挂上去。

检索模式支持 `lexical`、`vector`、`hybrid`。`auto` 兼容旧版词法检索，未知模式返回 400。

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
├── local.py           # 本机前台启动
├── sync_runs.py       # 去重、批次统计与恢复
├── main.py            # FastAPI：API + 页面
├── cli.py             # 命令行
├── worker.py          # media / index 队列消费者
├── maintenance.py     # reap / 清理旧 revision / 重建入队
├── preflight.py       # 外部依赖体检
├── store/             # migrate.py + repo.py（所有 SQL）
├── gateway/           # chat / vision / asr 客户端
├── pipeline/          # understand / card / overview / chunking / quotes / media
├── search/            # lexical.py + semantic.py + rag.py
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
