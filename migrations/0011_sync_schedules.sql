-- One opt-in daily schedule per platform. NULL means discover all remote folders.
CREATE TABLE IF NOT EXISTS bdf.sync_schedules (
  platform text PRIMARY KEY CHECK (platform IN ('bilibili','douyin')),
  enabled boolean NOT NULL DEFAULT false,
  run_at time NOT NULL DEFAULT '09:00' CHECK (extract(second FROM run_at) = 0),
  folder_ids text[] CHECK (folder_ids IS NULL OR cardinality(folder_ids) > 0),
  last_triggered timestamp,
  last_result text,
  last_run_id uuid REFERENCES bdf.platform_runs(id) ON DELETE SET NULL,
  jobs_created integer NOT NULL DEFAULT 0
);
