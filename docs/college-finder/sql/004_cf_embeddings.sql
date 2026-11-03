-- ============================================================
-- College Finder Semantic Embeddings — 004_cf_embeddings.sql
-- Run: psql -d carrierpilot -f 004_cf_embeddings.sql
-- Idempotent: safe to run multiple times.
-- ============================================================

-- Step 1: Ensure vector extension exists
CREATE EXTENSION IF NOT EXISTS vector;

-- Step 2: cf_college_embeddings table
CREATE TABLE IF NOT EXISTS cf_college_embeddings (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id    UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
  namespace     VARCHAR(50) NOT NULL DEFAULT 'college-finder-v1',
  document_text TEXT NOT NULL,
  embedding     vector(768),
  model         VARCHAR(100) NOT NULL DEFAULT 'gemini-embedding-001',
  data_hash     VARCHAR(64) NOT NULL,
  metadata      JSONB NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(college_id, namespace)
);

-- Step 3: Indexes
CREATE INDEX IF NOT EXISTS idx_cf_college_embeddings_namespace
  ON cf_college_embeddings(namespace);

CREATE INDEX IF NOT EXISTS idx_cf_college_embeddings_data_hash
  ON cf_college_embeddings(data_hash);

CREATE INDEX IF NOT EXISTS idx_cf_college_embeddings_metadata
  ON cf_college_embeddings USING gin(metadata);

-- HNSW vector cosine similarity index
DO $$ BEGIN
  CREATE INDEX IF NOT EXISTS idx_cf_college_embeddings_vector_hnsw
    ON cf_college_embeddings
    USING hnsw (embedding vector_cosine_ops)
    WITH (m = 16, ef_construction = 64);
EXCEPTION WHEN undefined_object THEN
  -- Fallback if vector extension is unavailable
  NULL;
END $$;
