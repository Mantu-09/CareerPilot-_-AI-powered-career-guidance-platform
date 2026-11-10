-- ============================================================
-- 026_normalize_cutoff_rounds.sql
-- Normalizes round labels in cf_cutoffs to canonical integer strings ('1', '2', etc.)
-- ============================================================

UPDATE cf_cutoffs
SET round = '1'
WHERE round = 'Round 1';

UPDATE cf_cutoffs
SET round = '2'
WHERE round = 'Round 2';
