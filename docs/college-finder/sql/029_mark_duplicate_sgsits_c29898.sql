-- C8c: Mark duplicate SGSITS AISHE record C-29898 as status = 'duplicate'
-- Canonical record: Shri G. S. Institute of Technology & Science, 23, Park Road, Indore - 452003 (C-36143)
-- Duplicate record: Shri G.S.I.T.S. , Park Road, Indore (C-29898) — 0 child rows across all tables.

BEGIN;

ALTER TABLE cf_colleges
  ADD COLUMN IF NOT EXISTS duplicate_of_id UUID REFERENCES cf_colleges(id) ON DELETE SET NULL;

ALTER TABLE cf_colleges
  DROP CONSTRAINT IF EXISTS chk_cf_colleges_status;

ALTER TABLE cf_colleges
  ADD CONSTRAINT chk_cf_colleges_status
  CHECK (status IN ('active', 'hidden', 'duplicate'));

UPDATE cf_colleges
SET
  status = 'duplicate',
  duplicate_of_id = '76bba612-1eb8-4af4-bc52-915c12c781ff',
  updated_at = NOW()
WHERE id = '2ec1f066-7712-4ee0-96c9-73e35e63071b'
  AND aishe_code = 'C-29898';

INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
VALUES (
  gen_random_uuid(),
  'college',
  '2ec1f066-7712-4ee0-96c9-73e35e63071b',
  'merge',
  '{"status": "active", "aishe_code": "C-29898", "duplicate_of_id": null}'::jsonb,
  '{"status": "duplicate", "aishe_code": "C-29898", "duplicate_of_id": "76bba612-1eb8-4af4-bc52-915c12c781ff", "canonical_aishe_code": "C-36143"}'::jsonb,
  NULL,
  NOW()
);

COMMIT;
