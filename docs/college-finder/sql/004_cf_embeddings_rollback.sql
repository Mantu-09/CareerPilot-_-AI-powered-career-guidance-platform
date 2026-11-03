-- ============================================================
-- College Finder Semantic Embeddings Rollback — 004_cf_embeddings_rollback.sql
-- Run: psql -d carrierpilot -f 004_cf_embeddings_rollback.sql
-- Drops ONLY cf_* objects added in 004_cf_embeddings.sql
-- ============================================================

DROP TABLE IF EXISTS cf_college_embeddings CASCADE;
