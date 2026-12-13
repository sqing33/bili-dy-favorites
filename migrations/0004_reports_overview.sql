-- §9.3 全局归纳把结果写进 reports(kind='overview')，但 0001 的 CHECK 只允许 daily/weekly。
-- 0001 在真实库上已应用，不能改历史迁移，所以用增量迁移放宽约束。
SET search_path = bdf, public;

ALTER TABLE bdf.reports DROP CONSTRAINT IF EXISTS reports_kind_check;
ALTER TABLE bdf.reports
  ADD CONSTRAINT reports_kind_check CHECK (kind IN ('daily','weekly','overview'));
