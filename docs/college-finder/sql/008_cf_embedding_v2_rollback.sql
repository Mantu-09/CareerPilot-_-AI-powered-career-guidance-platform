-- Migration 008 Rollback: Semantic Vector Embedding v2 (gemini-embedding-2, 768-dim)
-- Source migration: docs/college-finder/sql/008_cf_embedding_v2.sql
--
-- Design note:
--   008_cf_embedding_v2.sql migrated embedding generation scripts to the 768-dimensional
--   gemini-embedding-2 space in-place on `cf_college_embeddings` (retaining the single
--   HNSW index created by 004_cf_indexes.sql with zero table/column DDL changes).
--   Therefore, rolling back 008_cf_embedding_v2 requires no destructive DDL; only
--   verifying that `cf_college_embeddings` remains queryable and optionally cleaning
--   v2 model-version rows if reverting to an earlier embedding generator.

BEGIN;

-- Safe non-destructive verification that the 768-dim embedding table remains intact:
DO $$
DECLARE
  v_dim INT;
BEGIN
  SELECT atttypmod INTO v_dim
  FROM pg_attribute
  WHERE attrelid = 'cf_college_embeddings'::regclass
    AND attname = 'embedding';

  IF v_dim IS NULL THEN
    RAISE EXCEPTION 'cf_college_embeddings.embedding column missing';
  END IF;
END $$;

COMMIT;
