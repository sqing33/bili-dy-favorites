SET search_path = bdf, public;

-- M2.1：连续 N 次全量同步都没见到，才把 active 置 false。
--
-- 原来的 deactivate_missing 是一次性的：这一轮没出现在远端列表里就立刻失活。
-- 列表接口一旦限流、返回残缺页或改版，整夹会被标成 inactive —— B 站采集器已经
-- 踩过一次（空 keep-list 更是把整夹清掉）。缺席计数把「这一轮没看到」和
-- 「用户真的删了」区分开：单次缺席只是计数，连续缺席才算删除。
ALTER TABLE bdf.collection_items
  ADD COLUMN IF NOT EXISTS miss_count integer NOT NULL DEFAULT 0;

COMMENT ON COLUMN bdf.collection_items.miss_count IS
  '连续多少轮全量同步没有在远端见到该条目。见到即清零；达到阈值（默认 2）才置 active=false。';
