SET search_path = bdf, public;

-- 区分「文件本该在却丢了」和「按保留策略主动删掉了」。
--
-- 冲突来源：§7.1.5 规定 BILI_KEEP_VIDEO=0 时理解签收后删视频（§8.13 的 10GB 预算靠它），
-- 而 M1.3 / §12.6 要求 assets 里有 sha256 好在恢复后校验媒体。两者天然打架：
-- 照删，那一行 sha256 就永远对不上，verify_assets() 只能报 missing，-- 于是「恢复不完整」和「正常删过」这两种完全不同的情况混成一个数字，验收没法判读。
--
-- 加一个显式标记：ephemeral=true 的资产允许文件不存在。
ALTER TABLE bdf.assets
  ADD COLUMN IF NOT EXISTS ephemeral boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN bdf.assets.ephemeral IS
  'true = 按保留策略允许被删除（§7.1.5 BILI_KEEP_VIDEO=0 / §8.13 磁盘预算）。verify_assets() 对这类行文件缺失时记 ephemeral_missing（预期内），而不是 missing（疑似丢失或恢复不完整）。';
