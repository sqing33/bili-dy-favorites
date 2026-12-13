CREATE SCHEMA IF NOT EXISTS bdf;
SET search_path = bdf, public;

CREATE TABLE IF NOT EXISTS bdf.schema_migrations (
  version     integer PRIMARY KEY,
  name        text NOT NULL,
  checksum    text NOT NULL,
  applied_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bdf.settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------- 收藏夹 ----------
CREATE TABLE IF NOT EXISTS bdf.collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL CHECK (platform IN ('bilibili','douyin')),
  platform_collection_id text NOT NULL,
  kind text NOT NULL CHECK (kind IN
    ('favorite','season','collection','bangumi','cheese','article','liked','other')),
  name text NOT NULL,
  owner_platform_id text,
  item_count integer NOT NULL DEFAULT 0 CHECK (item_count >= 0),
  enabled boolean NOT NULL DEFAULT true,
  last_synced_at timestamptz,
  raw jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (platform, kind, platform_collection_id)
);

-- ---------- 条目 ----------
CREATE TABLE IF NOT EXISTS bdf.items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_uid text NOT NULL UNIQUE,
  platform text NOT NULL CHECK (platform IN ('bilibili','douyin')),
  platform_item_id text NOT NULL,
  part_id text NOT NULL DEFAULT '',
  part_index integer NOT NULL DEFAULT 0 CHECK (part_index >= 0),
  content_type text NOT NULL DEFAULT 'video'
    CHECK (content_type IN ('video','image_post','article','opus','bangumi','cheese','audio')),
  url text NOT NULL,
  canonical_url text,
  title text NOT NULL DEFAULT '',
  author_name text,
  author_id text,
  published_at timestamptz,
  duration_ms integer CHECK (duration_ms IS NULL OR duration_ms >= 0),
  description text,
  unavailable_reason text CHECK (unavailable_reason IS NULL OR unavailable_reason IN
    ('deleted','private','paid','drm','region','not_supported','login_required')),
  stats jsonb NOT NULL DEFAULT '{}'::jsonb,
  extra jsonb NOT NULL DEFAULT '{}'::jsonb,
  content_hash text NOT NULL CHECK (content_hash ~ '^[0-9a-f]{64}$'),
  simhash bigint,
  duplicate_of uuid REFERENCES bdf.items(id) ON DELETE SET NULL,
  state text NOT NULL DEFAULT 'new'
    CHECK (state IN ('new','collecting','processing','ready','partial','failed','blocked','archived')),
  published_revision integer NOT NULL DEFAULT 0 CHECK (published_revision >= 0),
  building_revision integer CHECK (building_revision IS NULL OR building_revision > 0),
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  archived_at timestamptz,
  UNIQUE (platform, platform_item_id, part_id),
  CHECK (building_revision IS NULL OR building_revision > published_revision)
);
CREATE INDEX IF NOT EXISTS items_state_idx ON bdf.items (state);
CREATE INDEX IF NOT EXISTS items_platform_idx ON bdf.items (platform, platform_item_id);
CREATE INDEX IF NOT EXISTS items_published_idx ON bdf.items (published_at DESC);
CREATE INDEX IF NOT EXISTS items_dup_idx ON bdf.items (duplicate_of) WHERE duplicate_of IS NOT NULL;
CREATE INDEX IF NOT EXISTS items_title_trgm_idx ON bdf.items USING gin (title gin_trgm_ops);

CREATE TABLE IF NOT EXISTS bdf.collection_items (
  collection_id uuid NOT NULL REFERENCES bdf.collections(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES bdf.items(id) ON DELETE CASCADE,
  position integer,
  active boolean NOT NULL DEFAULT true,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (collection_id, item_id)
);
CREATE INDEX IF NOT EXISTS collection_items_item_idx ON bdf.collection_items (item_id, active);

-- ---------- 阶段状态（一个 item 一行） ----------
CREATE TABLE IF NOT EXISTS bdf.item_platform_state (
  item_id uuid PRIMARY KEY REFERENCES bdf.items(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN ('bilibili','douyin')),
  detail_status   text NOT NULL DEFAULT 'pending' CHECK (detail_status IN ('pending','running','ok','failed','skipped','unavailable')),
  media_status    text NOT NULL DEFAULT 'pending' CHECK (media_status IN ('pending','running','ok','failed','skipped','unavailable')),
  subtitle_status text NOT NULL DEFAULT 'pending' CHECK (subtitle_status IN ('pending','running','ok','failed','skipped','unavailable')),
  comments_status text NOT NULL DEFAULT 'pending' CHECK (comments_status IN ('pending','running','ok','failed','skipped','unavailable')),
  asr_status      text NOT NULL DEFAULT 'pending' CHECK (asr_status IN ('pending','running','ok','failed','skipped','unavailable')),
  ocr_status      text NOT NULL DEFAULT 'pending' CHECK (ocr_status IN ('pending','running','ok','failed','skipped','unavailable')),
  vision_status   text NOT NULL DEFAULT 'pending' CHECK (vision_status IN ('pending','running','ok','failed','skipped','unavailable')),
  card_status     text NOT NULL DEFAULT 'pending' CHECK (card_status IN ('pending','running','ok','failed','skipped','unavailable')),
  -- 每个阶段的执行明细（原 understand_runs 表，合并进来）：
  -- [{"stage":"asr","status":"failed","error_code":"gateway_400",
  --   "error_detail":{...},"metrics":{"audio_s":480,"chars":1200},"started_at":"…","finished_at":"…"}]
  -- 写入口径：进入阶段时 upsert 一条 running，结束时同一事务改成终态；不追加重复条目。
  -- 只保留**最近一次** revision 的明细；历史 revision 的明细随 revision 切换一起清掉。
  stage_runs jsonb NOT NULL DEFAULT '[]'::jsonb,
  error_code text,
  retry_count integer NOT NULL DEFAULT 0 CHECK (retry_count >= 0),
  last_error text,
  raw_dir text,
  media_dir text,
  fetched_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS item_platform_state_stage_runs_idx
  ON bdf.item_platform_state USING gin (stage_runs jsonb_path_ops);

-- ---------- 资产 ----------
CREATE TABLE IF NOT EXISTS bdf.assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- 直接挂在条目上（单用户场景下一个资产基本只属于一条内容，不再单独建关联表）
  item_id uuid NOT NULL REFERENCES bdf.items(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('video','audio','cover','frame','subtitle','image','document','other')),
  role text NOT NULL DEFAULT 'main'
    CHECK (role IN ('main','preview','frame','subtitle','other')),
  path text NOT NULL UNIQUE,
  mime text,
  bytes bigint NOT NULL DEFAULT 0 CHECK (bytes >= 0),
  sha256 text NOT NULL UNIQUE CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  width integer, height integer, duration_ms integer,
  meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS assets_item_idx ON bdf.assets (item_id, kind, role);

-- ---------- 证据块 ----------
CREATE TABLE IF NOT EXISTS bdf.blocks (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  uid text NOT NULL UNIQUE,
  item_id uuid NOT NULL REFERENCES bdf.items(id) ON DELETE CASCADE,
  revision integer NOT NULL CHECK (revision > 0),
  kind text NOT NULL CHECK (kind IN
    ('asr','cc','ai_subtitle','ocr','visual','description','comment','external','cover_ocr','note')),
  ordinal integer NOT NULL CHECK (ordinal >= 0),
  start_ms integer CHECK (start_ms IS NULL OR start_ms >= 0),
  end_ms   integer CHECK (end_ms   IS NULL OR end_ms   >= 0),
  image_index integer,
  text text NOT NULL CHECK (length(text) > 0),
  lang text,
  confidence real CHECK (confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
  producer text NOT NULL,
  asset_id uuid REFERENCES bdf.assets(id) ON DELETE SET NULL,
  meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  text_hash text NOT NULL CHECK (text_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_ms IS NULL OR start_ms IS NULL OR end_ms >= start_ms),
  UNIQUE NULLS NOT DISTINCT (item_id, revision, kind, ordinal, start_ms, end_ms, text_hash)
);
CREATE INDEX IF NOT EXISTS blocks_item_idx ON bdf.blocks (item_id, revision, kind, ordinal);
CREATE INDEX IF NOT EXISTS blocks_time_idx ON bdf.blocks (item_id, start_ms, end_ms);

-- ---------- 检索块 ----------
CREATE TABLE IF NOT EXISTS bdf.chunks (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  chunk_uid text NOT NULL UNIQUE,
  item_id uuid NOT NULL REFERENCES bdf.items(id) ON DELETE CASCADE,
  revision integer NOT NULL CHECK (revision > 0),
  doc_type text NOT NULL CHECK (doc_type IN
    ('transcript','ocr','visual','card','comment','description','external')),
  ordinal integer NOT NULL CHECK (ordinal >= 0),
  title text NOT NULL DEFAULT '',
  text text NOT NULL CHECK (length(text) > 0 AND char_length(text) <= 4000),
  search_text text NOT NULL,
  text_tok tsvector,
  tags text[] NOT NULL DEFAULT '{}',
  start_ms integer CHECK (start_ms IS NULL OR start_ms >= 0),
  end_ms   integer CHECK (end_ms   IS NULL OR end_ms   >= 0),
  image_index integer,
  primary_block_uid text,
  block_uids text[] NOT NULL DEFAULT '{}',
  -- 上限 480 是给 P2 接 embedding 预留的余量（bge-m3 上限 512）；本期只作为切块上界
  token_count integer NOT NULL DEFAULT 0 CHECK (token_count >= 0 AND token_count <= 480),
  text_hash text NOT NULL CHECK (text_hash ~ '^[0-9a-f]{64}$'),
  lang text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_ms IS NULL OR start_ms IS NULL OR end_ms >= start_ms),
  UNIQUE NULLS NOT DISTINCT (item_id, revision, doc_type, ordinal, start_ms, text_hash)
);
CREATE INDEX IF NOT EXISTS chunks_item_idx ON bdf.chunks (item_id, revision, doc_type, ordinal);
CREATE INDEX IF NOT EXISTS chunks_text_trgm_idx  ON bdf.chunks USING gin (text gin_trgm_ops);
CREATE INDEX IF NOT EXISTS chunks_title_trgm_idx ON bdf.chunks USING gin (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS chunks_tok_idx        ON bdf.chunks USING gin (text_tok);
CREATE INDEX IF NOT EXISTS chunks_tags_idx       ON bdf.chunks USING gin (tags);
-- ---------- 卡片 ----------
-- ---------- 转写结果（A4/A7 的可验证口径） ----------
CREATE TABLE IF NOT EXISTS bdf.transcripts (
  item_id uuid NOT NULL REFERENCES bdf.items(id) ON DELETE CASCADE,
  revision integer NOT NULL CHECK (revision > 0),
  source text NOT NULL CHECK (source IN ('platform_cc','platform_ai','asr_gateway','none')),
  language text,
  coverage real CHECK (coverage IS NULL OR (coverage >= 0 AND coverage <= 1)),
  timestamp_precision text NOT NULL DEFAULT 'none'
    CHECK (timestamp_precision IN ('segment','slice','chunk','none')),
  asr_status text NOT NULL DEFAULT 'pending'
    CHECK (asr_status IN ('pending','ok','partial','failed','skipped')),
  asr_model text,
  asr_chunks integer NOT NULL DEFAULT 0,
  asr_errors jsonb NOT NULL DEFAULT '[]'::jsonb,
  text_chars integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (item_id, revision)
);
CREATE INDEX IF NOT EXISTS transcripts_status_idx ON bdf.transcripts (asr_status);

-- 阶段级明细不再单独建表：`item_platform_state.stage_runs` 保存每阶段的
-- status/error/metrics/耗时。理由：`item_platform_state` 已经有 8 个阶段状态列，
-- 再开一张「每阶段一行」的表等于把同一件事描述两遍，且两张表要靠 item_id+revision 手工对齐。
-- 需要按阶段筛选时用 `stage_runs @> '[{"stage":"asr","status":"failed"}]'`（jsonb 上建 GIN）。
-- 详细设计见 §6.3 的 `stage_runs` 列说明。

CREATE TABLE IF NOT EXISTS bdf.cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES bdf.items(id) ON DELETE CASCADE,
  version integer NOT NULL CHECK (version > 0),
  data_revision integer NOT NULL CHECK (data_revision > 0),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  schema_version text NOT NULL DEFAULT 'card-v1',
  title text NOT NULL DEFAULT '',
  summary text NOT NULL DEFAULT '',
  points      jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(points) = 'array'),
  scenarios   jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(scenarios) = 'array'),
  steps       jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(steps) = 'array'),
  pitfalls    jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(pitfalls) = 'array'),
  extensions  jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(extensions) = 'array'),
  quotes      jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(quotes) = 'array'),
  links       jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(links) = 'array'),
  tags        jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(tags) = 'array'),
  extra jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(extra) = 'object'),
  card  jsonb NOT NULL CHECK (jsonb_typeof(card) = 'object'),
  model text NOT NULL,
  prompt_version text NOT NULL,
  input_hash text NOT NULL CHECK (input_hash ~ '^[0-9a-f]{64}$'),
  quality_status text NOT NULL DEFAULT 'ok'
    CHECK (quality_status IN ('ok','degraded','partial','insufficient_content')),
  is_current boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (item_id, version),
  UNIQUE (item_id, input_hash, prompt_version, model)
);
CREATE UNIQUE INDEX IF NOT EXISTS cards_current_uq ON bdf.cards (item_id) WHERE is_current;
CREATE INDEX IF NOT EXISTS cards_tags_idx ON bdf.cards USING gin (tags);

CREATE TABLE IF NOT EXISTS bdf.tags (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 64),
  kind text NOT NULL DEFAULT 'topic' CHECK (kind IN ('topic','tool','person','org','format','other')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS tags_name_uq ON bdf.tags (lower(name));

CREATE TABLE IF NOT EXISTS bdf.item_tags (
  item_id uuid NOT NULL REFERENCES bdf.items(id) ON DELETE CASCADE,
  tag_id bigint NOT NULL REFERENCES bdf.tags(id) ON DELETE CASCADE,
  source text NOT NULL CHECK (source IN ('llm','user','platform','rule')),
  confidence real CHECK (confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (item_id, tag_id, source)
);
CREATE INDEX IF NOT EXISTS item_tags_tag_idx ON bdf.item_tags (tag_id);

-- 外链不再单独建表：`cards.card->'links'` 已保存内容里出现的链接候选，
-- 需要抓正文时把结果写进 `assets`（kind='document'）并通过 `blocks(kind='external')` 落证据。

-- ---------- 任务（事实源；Redis 只是唤醒） ----------
CREATE TABLE IF NOT EXISTS bdf.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dedupe_key text NOT NULL,
  type text NOT NULL CHECK (type IN
    ('ingest.item','understand.item','card.build','export.item','export.full',
     'report.generate','report.overview','maintenance','spool.replay')),
  -- collect = 采集器自己消费；media = worker-media；index = worker-index
  queue text NOT NULL CHECK (queue IN ('collect','media','index')),
  platform text CHECK (platform IN ('bilibili','douyin')),
  item_id uuid REFERENCES bdf.items(id) ON DELETE CASCADE,
  stage text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued','running','retry_wait','done','failed','cancelled','blocked')),
  priority smallint NOT NULL DEFAULT 100 CHECK (priority BETWEEN 0 AND 999),
  attempt smallint NOT NULL DEFAULT 0 CHECK (attempt >= 0),
  max_attempts smallint NOT NULL DEFAULT 3 CHECK (max_attempts > 0),
  input_hash text NOT NULL DEFAULT '',
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  error_code text,
  last_error text,
  lease_seconds integer NOT NULL DEFAULT 1920 CHECK (lease_seconds BETWEEN 60 AND 7200),
  lease_until timestamptz,
  heartbeat_at timestamptz,
  blocked_reason text,
  due_at timestamptz NOT NULL DEFAULT now(),
  enqueued_at timestamptz,
  trace_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS jobs_active_dedupe ON bdf.jobs (dedupe_key)
  WHERE status IN ('queued','running','retry_wait','blocked');
CREATE INDEX IF NOT EXISTS jobs_dispatch_idx ON bdf.jobs (queue, priority, due_at)
  WHERE status IN ('queued','retry_wait');
CREATE INDEX IF NOT EXISTS jobs_lease_idx ON bdf.jobs (lease_until) WHERE status = 'running';
CREATE INDEX IF NOT EXISTS jobs_item_idx ON bdf.jobs (item_id, created_at DESC);

-- job_events 不建表：状态流转写结构化日志（`job_id`/`from`/`to`/`attempt`/`duration_ms`
-- 作为日志字段），需要排障时按 job_id grep 日志。单用户场景没有第二个审计员会查这张表。

-- ---------- 运行与风控 ----------
CREATE TABLE IF NOT EXISTS bdf.platform_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL CHECK (platform IN ('bilibili','douyin')),
  mode text NOT NULL CHECK (mode IN ('full','incremental')),
  phase text NOT NULL DEFAULT 'discover',
  status text NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued','running','paused_auth','paused_risk','paused_disk','stalled','done','failed')),
  cursor jsonb NOT NULL DEFAULT '{}'::jsonb,
  stats jsonb NOT NULL DEFAULT '{}'::jsonb,
  error text,
  started_at timestamptz NOT NULL DEFAULT now(),
  heartbeat_at timestamptz,
  finished_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS platform_runs_idx ON bdf.platform_runs (platform, status, heartbeat_at);

CREATE TABLE IF NOT EXISTS bdf.collect_cursors (
  platform text NOT NULL CHECK (platform IN ('bilibili','douyin')),
  collection_key text NOT NULL,
  cursor_key text NOT NULL DEFAULT 'default',
  cursor_value text,
  has_more boolean NOT NULL DEFAULT true,
  last_item_key text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (platform, collection_key, cursor_key)
);

CREATE TABLE IF NOT EXISTS bdf.account_state (
  platform text PRIMARY KEY CHECK (platform IN ('bilibili','douyin')),
  state text NOT NULL DEFAULT 'UNKNOWN'
    CHECK (state IN ('UNKNOWN','OK','DEGRADED','PAUSED_NEEDS_HUMAN','AUTH_EXPIRED','AUTH_MISSING','DISABLED')),
  reason_code text, reason_text text,
  last_ok_at timestamptz, last_check_at timestamptz,
  paused_at timestamptz, pause_until timestamptz,
  cookie_sha256 text,
  session_meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bdf.risk_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ts timestamptz NOT NULL DEFAULT now(),
  platform text NOT NULL,
  kind text NOT NULL,
  severity text NOT NULL CHECK (severity IN ('info','warn','critical')),
  signal text,
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  job_id uuid,
  incident_dir text,
  ack_at timestamptz,
  ack_note text
);
CREATE INDEX IF NOT EXISTS risk_events_open_idx ON bdf.risk_events (platform, ack_at, ts DESC);

CREATE TABLE IF NOT EXISTS bdf.daily_usage (
  platform text NOT NULL,
  bucket text NOT NULL,
  day date NOT NULL,
  used integer NOT NULL DEFAULT 0 CHECK (used >= 0),
  limit_value integer,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (platform, bucket, day)
);

-- instance_lock 不建表：只有「本机 + NAS 同时跑同一套服务」时才需要防双活。
-- 本期只在本机跑；将来真要双活时再补这张表（见 §20.2）。

-- consent 不建表：在 `settings` 里放一个键即可：
--   key='consent', value={"version":"2026-11-20","accepted_at":"…","accepted_by":"owner","scope":{...}}

-- ai_usage 不建表：每次网关调用打一条结构化日志（kind/model/tokens/latency/ok）。
-- 视觉每日 200 次的限额改用 Redis 计数键 `bdf:cnt:vision:YYYYMMDD`（TTL 3 天，
-- 丢了也只是当天多调几次，不是事实数据）——见 §8.13 与 §10.5。

-- ---------- 产品表 ----------
-- api_tokens 不建表：单用户不需要可撤销的多令牌体系。
-- Web 会话用 itsdangerous 签名 cookie（密钥在 secrets/internal/session.key）；
-- MCP 与脚本用一个内部 token，明文只存在 secrets/internal/internal_token（0600），
-- 服务启动时读进内存做常量时间比较。轮换 = 改文件 + 重启（见 §12.5）。

-- conversations / messages 不建表：本期只做单轮问答（§9.2 的 RAG 组装不依赖历史）。
-- 每次问答的答案、引用、置信度作为**一次结构化的回答对象**直接返回并写结构化日志；
-- 需要留档时由 `reports`（kind='qa'）存成一份 Markdown。
-- 多轮对话属 P2，届时再用它自己的迁移加这两张表（见 §20.2）。

CREATE TABLE IF NOT EXISTS bdf.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('daily','weekly','overview')),
  period_start date NOT NULL,
  period_end date NOT NULL,
  content_md text NOT NULL,
  stats jsonb NOT NULL DEFAULT '{}'::jsonb,
  degraded boolean NOT NULL DEFAULT false,
  model text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kind, period_start, period_end)
);

CREATE TABLE IF NOT EXISTS bdf.export_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  format text NOT NULL CHECK (format IN ('obsidian','markdown_zip','jsonl','csv')),
  target text NOT NULL CHECK (target IN ('vault','zip')),
  scope jsonb NOT NULL DEFAULT '{}'::jsonb,
  options jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','done','failed')),
  file_path text, manifest jsonb, size_bytes bigint, error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);

-- export_manifest 合并进 export_jobs：一次导出就是一行，
-- `export_jobs.manifest`（jsonb）里存 {item_id: {content_hash, path, size_bytes}}，
-- 用于「相同 hash 跳过、--force 重写、--prune 删除 archived」的幂等判断（§9.7）。

-- audit_log 不建表：写结构化日志（action/target/ip/detail 作为日志字段）。
-- 单用户自建工具没有第二个审计员；需要追溯时按 action grep 日志即可。
