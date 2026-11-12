-- 014_add_rank_basis_rollback.sql

ALTER TABLE cf_cutoffs DROP CONSTRAINT IF EXISTS chk_cf_cutoffs_rank_basis;
ALTER TABLE cf_cutoffs DROP COLUMN IF EXISTS rank_basis;
