-- 015_delete_orphan_cutoffs.sql
-- Removes cutoffs associated with colleges not present in cf_institute_codes (scheme='JOSAA')
BEGIN;

DELETE FROM cf_cutoffs
WHERE college_id NOT IN (
  SELECT college_id FROM cf_institute_codes WHERE scheme = 'JOSAA'
);

COMMIT;
