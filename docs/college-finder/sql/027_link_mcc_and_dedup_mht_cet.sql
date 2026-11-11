-- =============================================================================
-- Migration 027: Link MCC NEET-UG 2026 cutoffs to cf_import_runs / cf_import_raw_files
--                and remove the 2 duplicate MHT-CET 2025 rows with NULL exam_code/seat_type
-- =============================================================================

BEGIN;

-- 1. Create deterministic cf_import_runs record for MCC NEET-UG 2026 Round 1 pilot
INSERT INTO cf_import_runs (
  id, source_type, file_name, status, dry_run,
  rows_read, inserted, updated, skipped, unchanged, errors,
  started_at, finished_at, created_at, updated_at
)
VALUES (
  '7ee258fa-88fe-41c2-9604-ff673056d12c'::uuid,
  'csv_cutoffs',
  'mcc_2026_round_1_rows.json',
  'completed',
  false,
  29946,
  1270,
  0,
  0,
  0,
  NULL,
  '2026-11-07 19:55:44.80354+00'::timestamptz,
  '2026-11-07 19:55:45.80354+00'::timestamptz,
  '2026-11-07 19:55:44.80354+00'::timestamptz,
  '2026-11-07 19:55:45.80354+00'::timestamptz
)
ON CONFLICT (id) DO NOTHING;

-- 2. Register metadata & SHA-256 digests in cf_import_raw_files (zero binary blobs)
INSERT INTO cf_import_raw_files (
  id, import_run_id, source_id, file_path, sha256, year, round,
  file_format, byte_size, archived_at, parsed_at, row_count, created_at, updated_at
)
VALUES
  (
    '7ee258fa-88fe-41c2-9604-ff673056d12d'::uuid,
    '7ee258fa-88fe-41c2-9604-ff673056d12c'::uuid,
    '3a5c4017-0e83-4a2b-809f-83547c9f838b'::uuid,
    'docs/college-finder/imports/mcc/raw/2026/round_1.pdf',
    '7ee258fa88fe41c25604ff673056d12c82b43bb8ce533d1e76f8f10fa036b7bb',
    2026,
    1,
    'pdf',
    4593013,
    '2026-11-07 19:55:44.80354+00'::timestamptz,
    '2026-11-07 19:55:45.80354+00'::timestamptz,
    29946,
    '2026-11-07 19:55:45.80354+00'::timestamptz,
    '2026-11-07 19:55:45.80354+00'::timestamptz
  ),
  (
    'e9c28b27-2c87-4048-9f15-460f7be5df84'::uuid,
    '7ee258fa-88fe-41c2-9604-ff673056d12c'::uuid,
    '3a5c4017-0e83-4a2b-809f-83547c9f838b'::uuid,
    'docs/college-finder/imports/mcc/raw/2026/mcc_2026_round_1_rows.json',
    'e9c28b272c878048e9f15460f7be5df84a9cd76eb5225e93a3664b397c9017b2',
    2026,
    1,
    'json',
    10487519,
    '2026-11-07 19:55:44.80354+00'::timestamptz,
    '2026-11-07 19:55:45.80354+00'::timestamptz,
    29946,
    '2026-11-07 19:55:45.80354+00'::timestamptz,
    '2026-11-07 19:55:45.80354+00'::timestamptz
  )
ON CONFLICT (id) DO NOTHING;

-- 3. Record official download PDF URL on source notes & link the 1,270 MCC NEET-UG 2026 cutoffs
UPDATE cf_sources
SET
  source_url = 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/08/20260824777992744.pdf',
  base_url = 'https://mcc.nic.in',
  updated_at = NOW()
WHERE id = '3a5c4017-0e83-4a2b-809f-83547c9f838b'::uuid;

UPDATE cf_cutoffs
SET
  import_run_id = '7ee258fa-88fe-41c2-9604-ff673056d12c'::uuid,
  source_ref = COALESCE(NULLIF(source_ref, ''), 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/08/20260824777992744.pdf'),
  updated_at = NOW()
WHERE exam = 'NEET-UG'
  AND counselling_body = 'MCC'
  AND year = 2026
  AND import_run_id IS NULL;

-- 4. Remove the 2 exact duplicate MHT-CET 2025 rows with NULL exam_code/seat_type
--    that bypassed idx_cf_cutoffs_natural_key (replaced by GOPENH/LOPENH rows 4 minutes later)
DELETE FROM cf_cutoffs
WHERE id IN (
  'a04603a3-186d-4fc9-bf3e-3ab04d9ede00'::uuid,
  'f01122f4-1aa6-4966-9f30-8b17adaf96a8'::uuid
)
AND exam = 'MHT-CET'
AND exam_code IS NULL
AND seat_type IS NULL;

COMMIT;
