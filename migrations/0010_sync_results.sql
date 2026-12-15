-- One source can appear in many folders and expand into several video parts.
CREATE TABLE bdf.run_sources (
  run_id uuid NOT NULL REFERENCES bdf.platform_runs(id) ON DELETE CASCADE,
  source_key text NOT NULL,
  collection_id uuid NOT NULL REFERENCES bdf.collections(id) ON DELETE CASCADE,
  disposition text NOT NULL CHECK (disposition IN ('new','reused','unavailable')),
  PRIMARY KEY(run_id, source_key, collection_id)
);
CREATE TABLE bdf.run_steps (
  run_id uuid NOT NULL REFERENCES bdf.platform_runs(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES bdf.items(id) ON DELETE CASCADE,
  stage text NOT NULL CHECK (stage IN ('media','card')),
  job_id uuid NOT NULL REFERENCES bdf.jobs(id) ON DELETE CASCADE,
  PRIMARY KEY(run_id,item_id,stage)
);
CREATE INDEX run_steps_job ON bdf.run_steps(job_id);
CREATE INDEX jobs_run_id ON bdf.jobs ((payload->>'run_id')) WHERE payload ? 'run_id';
CREATE INDEX jobs_ingest_source ON bdf.jobs ((payload->>'run_id'),(payload->>'item_key')) WHERE stage='collect_item';
