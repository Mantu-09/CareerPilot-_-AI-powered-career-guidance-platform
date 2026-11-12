-- ============================================================
-- 026_normalize_cutoff_rounds_rollback.sql
-- Reverts normalization if needed (for provenance records)
-- ============================================================

-- Reversible mapping for state adapter sources
UPDATE cf_cutoffs
SET round = 'Round 1'
WHERE round = '1' AND exam IN ('MHT-CET', 'KCET', 'TNEA', 'WBJEE', 'UPTAC', 'CLAT', 'AILET', 'CUET');

UPDATE cf_cutoffs
SET round = 'Round 2'
WHERE round = '2' AND exam IN ('MHT-CET', 'KCET', 'TNEA', 'WBJEE', 'UPTAC', 'CLAT', 'AILET', 'CUET');
