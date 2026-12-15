-- Sparse retrieval features. The generated column backfills existing chunks and
-- follows inserts and edits automatically, including COPY and revision rebuilds.
-- Keep tokenization in sync with app.search.semantic._terms. C collation makes
-- the regex ranges independent of the database locale.
CREATE FUNCTION bdf.semantic_terms(body text) RETURNS text[]
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE AS $$
  WITH words AS (
    SELECT m[1] AS word
    FROM regexp_matches(lower(body COLLATE "C"), '[一-鿿]+|[a-z0-9]+', 'g') AS m
  )
  SELECT ARRAY(
    SELECT DISTINCT CASE WHEN chinese THEN substr(word, pos, 2) ELSE word END
    FROM (SELECT word, word ~ '^[一-鿿]' AS chinese FROM words WHERE length(word) >= 2) w
    CROSS JOIN LATERAL generate_series(1, CASE WHEN chinese THEN length(word)-1 ELSE 1 END) pos
    WHERE chinese OR length(word) <= 128  -- Keep large opaque strings below GIN's key size limit.
  );
$$;

ALTER TABLE bdf.chunks ADD COLUMN semantic_terms text[]
  GENERATED ALWAYS AS (bdf.semantic_terms(text)) STORED;
CREATE INDEX chunks_semantic_terms_idx ON bdf.chunks USING gin (semantic_terms);
