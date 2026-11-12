-- =============================================================================
-- Rollback 027: Unlink MCC NEET-UG 2026 import_run_id and drop run/raw records
-- =============================================================================

BEGIN;

UPDATE cf_cutoffs
SET import_run_id = NULL,
    source_ref = NULL
WHERE import_run_id = '7ee258fa-88fe-41c2-9604-ff673056d12c'::uuid;

DELETE FROM cf_import_raw_files
WHERE import_run_id = '7ee258fa-88fe-41c2-9604-ff673056d12c'::uuid;

DELETE FROM cf_import_runs
WHERE id = '7ee258fa-88fe-41c2-9604-ff673056d12c'::uuid;

UPDATE cf_sources
SET source_url = 'https://mcc.nic.in/MCCWebSite/HomePage/Index.aspx'
WHERE id = '3a5c4017-0e83-4a2b-809f-83547c9f838b'::uuid;

COMMIT;
