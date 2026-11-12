-- ============================================================
-- 008_cf_embedding_v2.sql
-- Phase 0 Task B — Second HNSW index for gemini-embedding-2
--                  namespace: 'college-finder-v2'
--
-- gemini-embedding-2 natively outputs up to 3072 dims but supports
-- Matryoshka truncation to any value 128–3072. We pin to 768 dims
-- (same as the existing v1 index) so both namespaces share one column
-- and one HNSW index — no extra storage, no schema change.
--
-- TRADEOFF NOTE (recorded per O-4):
--   768 dims via Matryoshka truncation retains ~96% of full-dim
--   quality per Google benchmarks. If quality proves insufficient,
--   bump CF_EMBED_DIM to 1536 and add a second index on a new column.
--   That would double embedding storage but give near-full quality.
--
-- The existing idx_cf_college_embeddings_vector_hnsw index covers
-- ALL rows regardless of namespace (no partial WHERE), so it already
-- serves college-finder-v2 rows. No new index DDL is required unless
-- dim changes.
-- ============================================================

-- Record the namespace in a comment row (no schema change needed)
-- The 'college-finder-v2' namespace is written by syncEmbeddings.ts
-- when CF_EMBED_MODEL=gemini-embedding-2.

-- Verify the embedding column dimension matches CF_EMBED_DIM=768.
-- If a future operator changes dim, they must recreate the HNSW index.
DO $$
DECLARE
  col_dim INT;
BEGIN
  SELECT atttypmod
    INTO col_dim
    FROM pg_attribute a
    JOIN pg_class c ON a.attrelid = c.oid
   WHERE c.relname = 'cf_college_embeddings'
     AND a.attname = 'embedding';

  IF col_dim IS NOT NULL AND col_dim <> 768 THEN
    RAISE WARNING 'cf_college_embeddings.embedding dimension is %, not 768. Verify CF_EMBED_DIM matches.', col_dim;
  END IF;
END $$;
