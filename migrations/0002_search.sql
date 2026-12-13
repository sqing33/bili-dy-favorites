SET search_path = bdf, public;

CREATE OR REPLACE FUNCTION bdf.set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END
$$;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['settings','collections','items','item_platform_state',
                            'jobs','platform_runs','account_state']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON bdf.%I', t || '_touch', t);
    EXECUTE format(
      'CREATE TRIGGER %I BEFORE UPDATE ON bdf.%I FOR EACH ROW EXECUTE FUNCTION bdf.set_updated_at()',
      t || '_touch', t);
  END LOOP;
END
$$;

-- ILIKE 转义（% _ \），禁止把用户输入直接拼进 SQL
CREATE OR REPLACE FUNCTION bdf.escape_like(p text) RETURNS text
LANGUAGE sql IMMUTABLE STRICT AS $$
  SELECT replace(replace(replace(p, chr(92), chr(92) || chr(92)), '%', chr(92) || '%'), '_', chr(92) || '_');
$$;

-- 查询切词：按空白与中英文标点切，最多 8 个 term
CREATE OR REPLACE FUNCTION bdf.query_terms(p_q text)
RETURNS text[] LANGUAGE sql IMMUTABLE AS $$
  SELECT COALESCE(array_agg(t ORDER BY ord) FILTER (WHERE length(t) > 0), ARRAY[]::text[])
  FROM (
    SELECT btrim(term) AS t, ord
    FROM regexp_split_to_table(COALESCE(p_q,''), '[\s,，。;；:：!！?？、/|()（）\[\]“”"''‘’]+')
         WITH ORDINALITY AS x(term, ord)
    WHERE length(btrim(term)) > 0
    ORDER BY ord
    LIMIT 8
  ) s;
$$;

-- term 在文本中的出现次数（不做正则，纯字符串替换）
CREATE OR REPLACE FUNCTION bdf.term_hits(p_text text, p_term text)
RETURNS integer LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE WHEN p_term IS NULL OR p_term = '' THEN 0
              ELSE (char_length(p_text) - char_length(replace(p_text, p_term, '')))
                   / char_length(p_term) END;
$$;

CREATE OR REPLACE VIEW bdf.v_item_status AS
SELECT i.id, i.item_uid, i.platform, i.platform_item_id, i.title, i.state,
       i.published_revision, i.building_revision, i.updated_at,
       s.detail_status, s.media_status, s.subtitle_status, s.asr_status,
       s.ocr_status, s.vision_status, s.card_status, s.error_code, s.last_error,
       COALESCE((SELECT count(*) FROM bdf.chunks c
                 WHERE c.item_id = i.id AND c.revision = i.published_revision), 0) AS chunk_count
FROM bdf.items i
LEFT JOIN bdf.item_platform_state s ON s.item_id = i.id;

-- v_embedding_coverage 属于 P2（§18.3）：本期不存在这个视图。

CREATE OR REPLACE VIEW bdf.v_api_items AS
SELECT i.id AS item_id, i.item_uid, i.platform, i.platform_item_id, i.part_id,
       i.content_type, i.title, i.author_name, i.url, i.canonical_url,
       i.duration_ms, i.published_at, i.first_seen_at AS collected_at,
       i.state, i.unavailable_reason, i.stats,
       (SELECT array_agg(t.name ORDER BY t.name)
          FROM bdf.item_tags it JOIN bdf.tags t ON t.id = it.tag_id
         WHERE it.item_id = i.id) AS tags,
       (SELECT c.title FROM bdf.cards c
         WHERE c.item_id = i.id AND c.is_current AND c.data_revision = i.published_revision) AS card_title,
       (SELECT c.summary FROM bdf.cards c
         WHERE c.item_id = i.id AND c.is_current AND c.data_revision = i.published_revision) AS card_summary,
       EXISTS (SELECT 1 FROM bdf.blocks b
                WHERE b.item_id = i.id AND b.revision = i.published_revision
                  AND b.kind IN ('cc','ai_subtitle','asr')) AS has_transcript
FROM bdf.items i;

-- ---------- 队列函数：claim / claim_one / renew / block / retry_later / fail / reap / health ----------
-- p_queue 必填：collect 由采集器领、media 由 worker-media 领、index 由 worker-index 领。
-- 实测（不带 queue 过滤）：一次调用会同时领走 media 与 index 的任务。
CREATE OR REPLACE FUNCTION bdf.claim_jobs(
  p_queue text,
  p_limit integer DEFAULT 50,
  p_lease_s integer DEFAULT NULL,
  p_platform text DEFAULT NULL
) RETURNS SETOF bdf.jobs
LANGUAGE sql AS $$
  UPDATE bdf.jobs j
  SET status = 'running',
      attempt = j.attempt + 1,
      lease_until = now() + make_interval(secs => GREATEST(COALESCE(p_lease_s, j.lease_seconds), 60)),
      heartbeat_at = now(),
      updated_at = now()
  WHERE j.id IN (
    SELECT id FROM bdf.jobs
    WHERE status IN ('queued','retry_wait')
      AND due_at <= now()
      AND queue = p_queue
      AND (p_platform IS NULL OR platform = p_platform)
    ORDER BY priority, due_at
    FOR UPDATE SKIP LOCKED
    LIMIT LEAST(GREATEST(p_limit, 1), 500)
  )
  RETURNING j.*;
$$;

-- RQ 正常路径：worker 真正开始执行时按 job_id 领取（不是入队时）
CREATE OR REPLACE FUNCTION bdf.claim_one(
  p_job_id uuid, p_lease_s integer DEFAULT NULL
) RETURNS SETOF bdf.jobs
LANGUAGE sql AS $$
  UPDATE bdf.jobs j
  SET status = 'running',
      attempt = j.attempt + 1,
      lease_until = now() + make_interval(secs => GREATEST(COALESCE(p_lease_s, j.lease_seconds), 60)),
      heartbeat_at = now(),
      updated_at = now()
  WHERE j.id = p_job_id
    AND status IN ('queued','retry_wait')
    AND due_at <= now()
  RETURNING j.*;
$$;

CREATE OR REPLACE FUNCTION bdf.renew_lease(
  p_job_id uuid, p_lease_s integer DEFAULT NULL
) RETURNS boolean
LANGUAGE sql AS $$
  UPDATE bdf.jobs j
  SET lease_until = now() + make_interval(secs => GREATEST(COALESCE(p_lease_s, j.lease_seconds), 60)),
      heartbeat_at = now(),
      updated_at = now()
  WHERE j.id = p_job_id AND status = 'running'
  RETURNING true;
$$;

-- blocked（登录失效/验证码/磁盘低）：退回 attempt，不消耗重试预算
CREATE OR REPLACE FUNCTION bdf.block_job(
  p_job_id uuid, p_reason text, p_code text DEFAULT NULL
) RETURNS boolean
LANGUAGE sql AS $$
  UPDATE bdf.jobs
  SET status = 'blocked',
      blocked_reason = p_reason,
      error_code = COALESCE(p_code, error_code),
      attempt = GREATEST(attempt - 1, 0),
      lease_until = NULL, heartbeat_at = NULL, updated_at = now()
  WHERE id = p_job_id AND status = 'running'
  RETURNING true;
$$;

-- 限流/平台 429/网关退避：同样退回 attempt，按 due_at 重排
CREATE OR REPLACE FUNCTION bdf.retry_later(
  p_job_id uuid, p_delay_s integer, p_code text DEFAULT NULL, p_error text DEFAULT NULL
) RETURNS boolean
LANGUAGE sql AS $$
  UPDATE bdf.jobs
  SET status = 'retry_wait',
      attempt = GREATEST(attempt - 1, 0),
      due_at = now() + make_interval(secs => GREATEST(p_delay_s, 1)),
      enqueued_at = NULL, lease_until = NULL, heartbeat_at = NULL,
      error_code = COALESCE(p_code, error_code),
      last_error = COALESCE(p_error, last_error),
      updated_at = now()
  WHERE id = p_job_id AND status = 'running'
  RETURNING true;
$$;

-- 真实失败：消耗 attempt；未超限且给了 retry_in_s 则转 enqueued
CREATE OR REPLACE FUNCTION bdf.fail_job(
  p_job_id uuid, p_code text, p_error text DEFAULT NULL, p_retry_in_s integer DEFAULT NULL
) RETURNS text
LANGUAGE plpgsql AS $$
DECLARE v_attempt smallint; v_max smallint;
BEGIN
  SELECT attempt, max_attempts INTO v_attempt, v_max
    FROM bdf.jobs WHERE id = p_job_id AND status = 'running';
  IF NOT FOUND THEN RETURN 'not_running'; END IF;

  IF p_retry_in_s IS NOT NULL AND v_attempt < v_max THEN
    UPDATE bdf.jobs SET status='retry_wait',
      due_at = now() + make_interval(secs => p_retry_in_s),
      enqueued_at = NULL, lease_until = NULL, heartbeat_at = NULL,
      error_code = p_code, last_error = p_error, updated_at = now()
    WHERE id = p_job_id;
    RETURN 'retry_wait';
  END IF;

  UPDATE bdf.jobs SET status='failed', finished_at = now(),
    lease_until = NULL, heartbeat_at = NULL,
    error_code = p_code, last_error = p_error, updated_at = now()
  WHERE id = p_job_id;
  RETURN 'failed';
END
$$;

-- 回收：租约与心跳双过期才回收；attempt 到上限直接 failed
CREATE OR REPLACE FUNCTION bdf.reap_expired_jobs(p_limit integer DEFAULT 100)
RETURNS TABLE(reaped_id uuid, new_status text)
LANGUAGE sql AS $$
  WITH expired AS (
    SELECT id FROM bdf.jobs
    WHERE status = 'running'
      AND lease_until < now()
      AND (heartbeat_at IS NULL OR heartbeat_at < now() - interval '5 minutes')
    ORDER BY lease_until
    FOR UPDATE SKIP LOCKED
    LIMIT LEAST(GREATEST(p_limit,1),500)
  ), upd AS (
    UPDATE bdf.jobs j
    SET status = CASE WHEN j.attempt >= j.max_attempts THEN 'failed' ELSE 'queued' END,
        lease_until = NULL, enqueued_at = NULL, due_at = now(),
        error_code = CASE WHEN j.attempt >= j.max_attempts THEN 'lease_expired' ELSE j.error_code END,
        updated_at = now()
    FROM expired e WHERE j.id = e.id
    RETURNING j.id, j.status
  )
  SELECT id, status FROM upd;
$$;

-- 非破坏性探活：只读计数，绝不领取任务
CREATE OR REPLACE FUNCTION bdf.queue_health(p_queue text)
RETURNS TABLE(queued bigint, running bigint, retry_wait bigint, failed bigint,
              oldest_due_s double precision)
LANGUAGE sql STABLE AS $$
  SELECT count(*) FILTER (WHERE status='queued'),
         count(*) FILTER (WHERE status='running'),
         count(*) FILTER (WHERE status='retry_wait'),
         count(*) FILTER (WHERE status='failed'),
         EXTRACT(EPOCH FROM (now() - min(due_at)
           FILTER (WHERE status IN ('queued','retry_wait'))))
  FROM bdf.jobs WHERE queue = p_queue;
$$;

-- ---------- 词法检索：多词 AND（密度排序后截断）→ 无命中退 OR ----------
-- 候选截断必须先按命中密度排序再 LIMIT，否则常见词返回的是任意 4000 行（评审指出的缺陷）。
CREATE OR REPLACE FUNCTION bdf.search_lexical(
  p_q text,
  p_limit integer DEFAULT 20,
  p_platform text DEFAULT NULL,
  p_collection uuid DEFAULT NULL,
  p_tag text DEFAULT NULL,
  p_from timestamptz DEFAULT NULL,
  p_to timestamptz DEFAULT NULL,
  p_cand_limit integer DEFAULT 4000
) RETURNS TABLE (
  chunk_id bigint, item_id uuid, doc_type text, title text,
  start_ms integer, end_ms integer, score real, body text, lex_rank integer, mode text
)
LANGUAGE plpgsql STABLE AS $$
DECLARE
  v_terms text[] := bdf.query_terms(p_q);
  v_n int := COALESCE(array_length(bdf.query_terms(p_q), 1), 0);
BEGIN
  IF btrim(COALESCE(p_q,'')) = '' OR v_n = 0 THEN
    RETURN;
  END IF;

  -- 第一遍 AND：候选按命中密度预排序后截断（不是任意截断）
  RETURN QUERY
  WITH cand AS (
    SELECT c.id, c.item_id, c.doc_type, c.title, c.start_ms, c.end_ms, c.text,
           COALESCE(sum(bdf.term_hits(c.text, t) * char_length(t)) FILTER (WHERE bdf.term_hits(c.text, t) > 0), 0) AS hit_chars
    FROM bdf.chunks c
    JOIN bdf.items i ON i.id = c.item_id AND c.revision = i.published_revision
    CROSS JOIN unnest(v_terms) t
    WHERE i.state IN ('ready','partial')
      AND i.duplicate_of IS NULL
      AND (p_platform   IS NULL OR i.platform = p_platform)
      AND (p_collection IS NULL OR EXISTS (
            SELECT 1 FROM bdf.collection_items ci
            WHERE ci.item_id = i.id AND ci.collection_id = p_collection AND ci.active))
      AND (p_tag  IS NULL OR p_tag = ANY(c.tags))
      AND (p_from IS NULL OR i.published_at >= p_from)
      AND (p_to   IS NULL OR i.published_at <  p_to)
      AND c.text ILIKE ALL (SELECT '%' || bdf.escape_like(x) || '%' FROM unnest(v_terms) x)
    GROUP BY c.id, c.item_id, c.doc_type, c.title, c.start_ms, c.end_ms, c.text
    ORDER BY hit_chars DESC, char_length(c.text) ASC   -- 先按密度排序，再截断
    LIMIT GREATEST(p_cand_limit, p_limit)
  ), scored AS (
    SELECT k.id, k.item_id, k.doc_type, k.title, k.start_ms, k.end_ms, k.text,
           LEAST(1.0, 4.0 * k.hit_chars::numeric / GREATEST(char_length(k.text),1))::real AS sc
    FROM cand k
  )
  SELECT s.id, s.item_id, s.doc_type, s.title, s.start_ms, s.end_ms,
         s.sc, s.text,
         row_number() OVER (ORDER BY s.sc DESC, char_length(s.text) ASC, s.start_ms NULLS LAST)::integer,
         'and'::text
  FROM scored s
  ORDER BY sc DESC, char_length(text) ASC, start_ms NULLS LAST
  LIMIT GREATEST(p_limit,1);

  IF FOUND THEN RETURN; END IF;

  -- 第二遍 OR 兜底
  RETURN QUERY
  WITH cand AS (
    SELECT c.id, c.item_id, c.doc_type, c.title, c.start_ms, c.end_ms, c.text,
           count(*) FILTER (WHERE bdf.term_hits(c.text, t) > 0) AS hit_terms,
           COALESCE(sum(bdf.term_hits(c.text, t) * char_length(t)) FILTER (WHERE bdf.term_hits(c.text, t) > 0), 0) AS hit_chars
    FROM bdf.chunks c
    JOIN bdf.items i ON i.id = c.item_id AND c.revision = i.published_revision
    CROSS JOIN unnest(v_terms) t
    WHERE i.state IN ('ready','partial')
      AND i.duplicate_of IS NULL
      AND (p_platform   IS NULL OR i.platform = p_platform)
      AND (p_collection IS NULL OR EXISTS (
            SELECT 1 FROM bdf.collection_items ci
            WHERE ci.item_id = i.id AND ci.collection_id = p_collection AND ci.active))
      AND (p_tag  IS NULL OR p_tag = ANY(c.tags))
      AND (p_from IS NULL OR i.published_at >= p_from)
      AND (p_to   IS NULL OR i.published_at <  p_to)
      AND c.text ILIKE ANY (SELECT '%' || bdf.escape_like(x) || '%' FROM unnest(v_terms) x)
    GROUP BY c.id, c.item_id, c.doc_type, c.title, c.start_ms, c.end_ms, c.text
    ORDER BY hit_terms DESC, hit_chars DESC
    LIMIT GREATEST(p_cand_limit, p_limit)
  ), scored AS (
    SELECT k.*, (0.5 * k.hit_terms::real / v_n::real
                 + 0.5 * LEAST(1.0, 4.0 * k.hit_chars::real / GREATEST(char_length(k.text),1)))::real AS sc
    FROM cand k
  )
  SELECT s.id, s.item_id, s.doc_type, s.title, s.start_ms, s.end_ms,
         s.sc, s.text,
         row_number() OVER (ORDER BY s.sc DESC, s.hit_terms DESC, char_length(s.text) ASC)::integer,
         'or'::text
  FROM scored s
  ORDER BY sc DESC, hit_terms DESC, char_length(text) ASC
  LIMIT GREATEST(p_limit,1);
END
$$;

-- ---------- 向量检索 / 混合检索：P2（§18.2），本期不建 ----------
-- search_vector(p_qvec vector(1024), ...) 与 search_hybrid(p_q, p_qvec, ...) 的完整定义见 §18.2。
-- 本期只保留上面的 search_lexical；API 的 mode=vector/hybrid 返回 400（验收 A6）。

INSERT INTO bdf.settings (key, value) VALUES
  ('schema_version',      to_jsonb(3)),
  ('chunk_max_tokens',    to_jsonb(480))
ON CONFLICT (key) DO NOTHING;
