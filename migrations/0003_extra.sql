SET search_path = bdf, public;

CREATE OR REPLACE FUNCTION bdf.touch_cursor(
  p_platform text, p_collection_key text, p_cursor_key text,
  p_value text, p_has_more boolean, p_last_item text
) RETURNS void LANGUAGE sql AS $$
  INSERT INTO bdf.collect_cursors
    (platform, collection_key, cursor_key, cursor_value, has_more, last_item_key, updated_at)
  VALUES (p_platform, p_collection_key, p_cursor_key, p_value, p_has_more, p_last_item, now())
  ON CONFLICT (platform, collection_key, cursor_key)
  DO UPDATE SET cursor_value = EXCLUDED.cursor_value,
                has_more      = EXCLUDED.has_more,
                last_item_key = EXCLUDED.last_item_key,
                updated_at    = now();
$$;

-- 原子配额：返回 false 表示今天已用满。
-- 单条 UPDATE + WHERE used + amount <= limit 由行锁串行化；实测 8 个并发调用在 limit=3 时
-- 恰好 3 次 true、5 次 false，used 停在上限。
CREATE OR REPLACE FUNCTION bdf.consume_daily_quota(
  p_platform text, p_bucket text, p_limit integer, p_amount integer DEFAULT 1
) RETURNS boolean
LANGUAGE plpgsql AS $$
DECLARE
  v_day date := (now() AT TIME ZONE 'Asia/Shanghai')::date;
  v_ok boolean;
BEGIN
  INSERT INTO bdf.daily_usage (platform, bucket, day, used, limit_value)
  VALUES (p_platform, p_bucket, v_day, 0, p_limit)
  ON CONFLICT (platform, bucket, day) DO NOTHING;

  UPDATE bdf.daily_usage
     SET used = used + p_amount, limit_value = p_limit, updated_at = now()
   WHERE platform = p_platform AND bucket = p_bucket AND day = v_day
     AND used + p_amount <= p_limit
  RETURNING true INTO v_ok;

  RETURN COALESCE(v_ok, false);
END
$$;
