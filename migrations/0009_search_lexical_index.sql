SET search_path = bdf, public;

-- Make search_lexical able to use chunks_text_trgm_idx.
--
-- The original body filtered with
--     c.text ILIKE ALL (SELECT '%'||x||'%' FROM unnest(v_terms) x)
-- which is a correlated SubPlan. PostgreSQL cannot turn that into an index
-- condition, so *every* lexical query was a Seq Scan on bdf.chunks, no matter how
-- rare the term. Measured on the 40k-chunk A5 fixture:
--
--   direct ILIKE, rare term   -> Bitmap Index Scan on chunks_text_trgm_idx
--   direct ILIKE, common term -> Seq Scan (correct: the index is not worth it)
--   AND of direct ILIKEs      -> Bitmap Index Scan on chunks_text_trgm_idx
--   the SubPlan form          -> Seq Scan, always
--
-- A5 requires the rare term to use the trgm index, so the predicate has to be an
-- explicit conjunction. The term list is only known at runtime, so the AND/OR
-- predicate is assembled with format()/%L (safely quoted) and the rest of the query
-- runs through EXECUTE ... USING, which keeps every user-supplied filter a bound
-- parameter exactly as before.
--
-- Semantics are unchanged: same two passes (AND, then OR fallback), same scoring,
-- same filters, same signature, same return columns.

CREATE OR REPLACE FUNCTION bdf.search_lexical(
  p_q text,
  p_limit integer DEFAULT 20,
  p_platform text DEFAULT NULL,
  p_collection uuid DEFAULT NULL,
  p_tag text DEFAULT NULL,
  p_from timestamptz DEFAULT NULL,
  p_to timestamptz DEFAULT NULL,
  p_cand_limit integer DEFAULT 4000
) RETURNS TABLE (
  chunk_id bigint, item_id uuid, doc_type text, title text,
  start_ms integer, end_ms integer, score real, body text, lex_rank integer, mode text
)
LANGUAGE plpgsql STABLE AS $$
DECLARE
  v_terms text[] := bdf.query_terms(p_q);
  v_n int := COALESCE(array_length(bdf.query_terms(p_q), 1), 0);
  v_and text;
  v_or  text;
BEGIN
  IF btrim(COALESCE(p_q,'')) = '' OR v_n = 0 THEN
    RETURN;
  END IF;

  -- Explicit AND / OR over the terms so the planner sees ordinary indexable
  -- predicates instead of a SubPlan. %L quotes each pattern as a literal.
  SELECT string_agg(format('c.text ILIKE %L', '%' || bdf.escape_like(t) || '%'), ' AND '),
         string_agg(format('c.text ILIKE %L', '%' || bdf.escape_like(t) || '%'), ' OR ')
    INTO v_and, v_or
    FROM unnest(v_terms) t;

  -- 第一遍 AND：候选按命中密度预排序后截断（不是任意截断）
  RETURN QUERY EXECUTE format($q$
    WITH cand AS (
      SELECT c.id, c.item_id, c.doc_type, c.title, c.start_ms, c.end_ms, c.text,
             COALESCE(sum(bdf.term_hits(c.text, t) * char_length(t))
                      FILTER (WHERE bdf.term_hits(c.text, t) > 0), 0) AS hit_chars
      FROM bdf.chunks c
      JOIN bdf.items i ON i.id = c.item_id AND c.revision = i.published_revision
      CROSS JOIN unnest($8::text[]) t
      WHERE i.state IN ('ready','partial')
        AND i.duplicate_of IS NULL
        AND ($2::text IS NULL OR i.platform = $2)
        AND ($3::uuid IS NULL OR EXISTS (
              SELECT 1 FROM bdf.collection_items ci
              WHERE ci.item_id = i.id AND ci.collection_id = $3 AND ci.active))
        AND ($4::text IS NULL OR $4 = ANY(c.tags))
        AND ($5::timestamptz IS NULL OR i.published_at >= $5)
        AND ($6::timestamptz IS NULL OR i.published_at <  $6)
        AND (%s)
      GROUP BY c.id, c.item_id, c.doc_type, c.title, c.start_ms, c.end_ms, c.text
      ORDER BY hit_chars DESC, char_length(c.text) ASC
      LIMIT GREATEST($7, $1)
    ), scored AS (
      SELECT k.id, k.item_id, k.doc_type, k.title, k.start_ms, k.end_ms, k.text,
             LEAST(1.0, 4.0 * k.hit_chars::numeric / GREATEST(char_length(k.text),1))::real AS sc
      FROM cand k
    )
    SELECT s.id, s.item_id, s.doc_type, s.title, s.start_ms, s.end_ms,
           s.sc, s.text,
           row_number() OVER (ORDER BY s.sc DESC, char_length(s.text) ASC, s.start_ms NULLS LAST)::integer,
           'and'::text
    FROM scored s
    ORDER BY sc DESC, char_length(text) ASC, start_ms NULLS LAST
    LIMIT GREATEST($1,1)
  $q$, v_and)
  USING p_limit, p_platform, p_collection, p_tag, p_from, p_to, p_cand_limit, v_terms;

  IF FOUND THEN RETURN; END IF;

  -- 第二遍 OR 兜底
  RETURN QUERY EXECUTE format($q$
    WITH cand AS (
      SELECT c.id, c.item_id, c.doc_type, c.title, c.start_ms, c.end_ms, c.text,
             count(*) FILTER (WHERE bdf.term_hits(c.text, t) > 0) AS hit_terms,
             COALESCE(sum(bdf.term_hits(c.text, t) * char_length(t))
                      FILTER (WHERE bdf.term_hits(c.text, t) > 0), 0) AS hit_chars
      FROM bdf.chunks c
      JOIN bdf.items i ON i.id = c.item_id AND c.revision = i.published_revision
      CROSS JOIN unnest($8::text[]) t
      WHERE i.state IN ('ready','partial')
        AND i.duplicate_of IS NULL
        AND ($2::text IS NULL OR i.platform = $2)
        AND ($3::uuid IS NULL OR EXISTS (
              SELECT 1 FROM bdf.collection_items ci
              WHERE ci.item_id = i.id AND ci.collection_id = $3 AND ci.active))
        AND ($4::text IS NULL OR $4 = ANY(c.tags))
        AND ($5::timestamptz IS NULL OR i.published_at >= $5)
        AND ($6::timestamptz IS NULL OR i.published_at <  $6)
        AND (%s)
      GROUP BY c.id, c.item_id, c.doc_type, c.title, c.start_ms, c.end_ms, c.text
      ORDER BY hit_terms DESC, hit_chars DESC
      LIMIT GREATEST($7, $1)
    ), scored AS (
      SELECT k.*, (0.5 * k.hit_terms::real / $9::real
                   + 0.5 * LEAST(1.0, 4.0 * k.hit_chars::real / GREATEST(char_length(k.text),1)))::real AS sc
      FROM cand k
    )
    SELECT s.id, s.item_id, s.doc_type, s.title, s.start_ms, s.end_ms,
           s.sc, s.text,
           row_number() OVER (ORDER BY s.sc DESC, s.hit_terms DESC, char_length(s.text) ASC)::integer,
           'or'::text
    FROM scored s
    ORDER BY sc DESC, hit_terms DESC, char_length(text) ASC
    LIMIT GREATEST($1,1)
  $q$, v_or)
  USING p_limit, p_platform, p_collection, p_tag, p_from, p_to, p_cand_limit, v_terms, v_n;
END
$$;
