SET search_path = bdf, public;

-- 让备份成为一等公民 job。
--
-- 方案 §13 M0.5 的验收原文是「due_at 改到 1 分钟后备份能自动产出」，也就是备份必须走
-- bdf.jobs 的 due_at 语义：和别的任务一样可重试、失败可见、能在 /tasks 里看到。
-- 但 0001 给 jobs.type 的 CHECK 只有 9 个值，没有 backup，调度器只能退而求其次，
-- 在线程里直接跑 pg_dump —— 那样备份失败不会重试，/tasks 里也看不见。
ALTER TABLE bdf.jobs DROP CONSTRAINT IF EXISTS jobs_type_check;

ALTER TABLE bdf.jobs
  ADD CONSTRAINT jobs_type_check CHECK (type IN (
    'ingest.item', 'understand.item', 'card.build',
    'export.item', 'export.full',
    'report.generate', 'report.overview',
    'maintenance', 'spool.replay',
    'backup'
  ));
