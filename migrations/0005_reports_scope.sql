SET search_path = bdf, public;

-- 归纳报告必须按 scope 幂等。
--
-- 原表只有 UNIQUE (kind, period_start, period_end)，于是同一天生成两个不同 scope 的
-- overview 会互相覆盖，而 build_overview 的「当天已有就复用」判断又不看 scope，
-- 结果是「查抖音的归纳」可能拿到「查 B 站的归纳」。这是真错，不是性能问题。
--
-- 加一列 scope_key（scope 的稳定哈希，空串 = 全量），并把唯一约束扩成四元组。
-- 已有的行 scope_key 默认 ''，等价于「全量」，语义不变。

ALTER TABLE bdf.reports
  ADD COLUMN IF NOT EXISTS scope_key text NOT NULL DEFAULT '';

ALTER TABLE bdf.reports
  DROP CONSTRAINT IF EXISTS reports_kind_period_start_period_end_key;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'reports_kind_period_scope_key'
      AND conrelid = 'bdf.reports'::regclass
  ) THEN
    ALTER TABLE bdf.reports
      ADD CONSTRAINT reports_kind_period_scope_key
      UNIQUE (kind, period_start, period_end, scope_key);
  END IF;
END
$$;
