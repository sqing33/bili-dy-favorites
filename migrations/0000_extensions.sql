-- 0005: required extension.
--
-- Earlier the extension was assumed to pre-exist (the dev container image ships it),
-- so `migrate` on a brand-new database failed at the first GIN index with
--   operator class "gin_trgm_ops" does not exist for access method "gin".
-- pg_trgm is a trusted extension since PG 13, so the database owner can create it
-- without superuser rights.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_trgm') THEN
        RAISE EXCEPTION 'pg_trgm is required but could not be created; install postgresql-contrib';
    END IF;
END
$$;
