-- 014_add_rank_basis.sql
-- Add nullable rank_basis column to cf_cutoffs for distinguishing Common Rank List (CRL) vs Category Ranks.

ALTER TABLE cf_cutoffs
ADD COLUMN IF NOT EXISTS rank_basis VARCHAR(30);

ALTER TABLE cf_cutoffs
DROP CONSTRAINT IF EXISTS chk_cf_cutoffs_rank_basis;

ALTER TABLE cf_cutoffs
ADD CONSTRAINT chk_cf_cutoffs_rank_basis
CHECK (rank_basis IS NULL OR rank_basis IN ('common_rank', 'category_rank'));

COMMENT ON COLUMN cf_cutoffs.rank_basis IS 'Distinguishes common_rank (CRL for OPEN / OPEN-PwD) from category_rank (OBC-NCL, EWS, SC, ST, etc.)';
