-- ============================================================
-- 013_sources_cleanup_rollback.sql
-- Restores the 17 ad-hoc NIRF and 6 ad-hoc AISHE source rows
-- and re-links cf_rankings.source_id to their respective ad-hoc source IDs.
-- ============================================================

BEGIN;

-- 1. Restore the 6 ad-hoc AISHE sources
INSERT INTO cf_sources (id, source_name, source_url, document_type, license, robots_allowed, fetch_method, created_at, updated_at)
VALUES
  ('0a46d0dd-947b-4622-bac7-6aefa444e445', 'AISHE university import — aishe_all_universities.xlsx', 'https://aishe.gov.in', 'xlsx', 'unknown', 'unknown', 'manual_upload', NOW(), NOW()),
  ('00d33807-b6fd-488f-b5c4-48228dc31da8', 'AISHE university import — aishe_all_universities.xlsx', 'https://aishe.gov.in', 'xlsx', 'unknown', 'unknown', 'manual_upload', NOW(), NOW()),
  ('fc9d0f9e-ef87-462c-ba1f-d80c1b0d0d7f', 'AISHE college import — aishe_all_colleges.xlsx', 'https://aishe.gov.in', 'xlsx', 'unknown', 'unknown', 'manual_upload', NOW(), NOW()),
  ('2d542524-840e-4413-9a85-ac8d9b5ee871', 'AISHE standalone import — aishe_all_standalone.xlsx', 'https://aishe.gov.in', 'xlsx', 'unknown', 'unknown', 'manual_upload', NOW(), NOW()),
  ('825600b3-9787-47c3-844b-a6fe76366c8e', 'AISHE college import — aishe_all_colleges.xlsx', 'https://aishe.gov.in', 'xlsx', 'unknown', 'unknown', 'manual_upload', NOW(), NOW()),
  ('c1db387d-0068-4240-903a-f303e8f07f6d', 'AISHE standalone import — aishe_all_standalone.xlsx', 'https://aishe.gov.in', 'xlsx', 'unknown', 'unknown', 'manual_upload', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- 2. Restore the 17 ad-hoc NIRF sources
INSERT INTO cf_sources (id, source_name, source_url, document_type, license, robots_allowed, fetch_method, created_at, updated_at)
VALUES
  ('522925c2-15ca-4c0e-8301-4ff56fb7e22a', 'NIRF India Rankings 2025 - OVERALL', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('070bef5d-7060-49fa-bdf8-0f1c8c7c7b59', 'NIRF India Rankings 2025 - UNIVERSITY', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('293f7665-c28b-41b2-a294-25539882e72e', 'NIRF India Rankings 2025 - COLLEGE', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('7844087f-1e75-49a5-898e-5d11af67f8c5', 'NIRF India Rankings 2025 - ENGINEERING', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('c351053b-b08e-41d2-923b-513135bbd653', 'NIRF India Rankings 2025 - MANAGEMENT', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('c3680816-8bf9-4b27-9846-36e0dbe42c21', 'NIRF India Rankings 2025 - PHARMACY', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('2ecd5954-b2ec-480f-9412-38d022c5ffc7', 'NIRF India Rankings 2025 - MEDICAL', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('f665774b-3a3b-4e1a-a822-fd6884e663f0', 'NIRF India Rankings 2025 - STATE_PUBLIC_UNIVERSITY', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('99ca7b69-0cee-440b-9b95-5fb81fb37530', 'NIRF India Rankings 2025 - RESEARCH', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('9f3e120f-a614-410f-a412-6ec359315215', 'NIRF India Rankings 2025 - LAW', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('9090e68e-6b06-4a5f-b6c9-ab4cefd3c9b1', 'NIRF India Rankings 2025 - ARCHITECTURE', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('67c75b85-9502-4a38-ae39-a9e79292af19', 'NIRF India Rankings 2025 - DENTAL', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('6356eceb-6144-4a55-b8fd-ce4dc2f0e4e2', 'NIRF India Rankings 2025 - AGRICULTURE', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('0a66f026-ebcb-4e32-87b7-0345abf7df48', 'NIRF India Rankings 2025 - INNOVATION', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('853b7b01-322c-4061-8674-de06d54e5ba0', 'NIRF India Rankings 2025 - SDGS', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('0b03f72d-b68f-410d-9b77-95068a39ed95', 'NIRF India Rankings 2025 - OPEN_UNIVERSITY', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW()),
  ('7f554704-1d7e-4b6a-bc44-cdac4fe5e27b', 'NIRF India Rankings 2025 - SKILL_UNIVERSITY', 'https://www.nirfindia.org/', 'nirf', 'unknown', 'unknown', 'csv', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- 3. Re-link cf_rankings back by category
UPDATE cf_rankings SET source_id = '522925c2-15ca-4c0e-8301-4ff56fb7e22a' WHERE LOWER(category) = 'overall';
UPDATE cf_rankings SET source_id = '070bef5d-7060-49fa-bdf8-0f1c8c7c7b59' WHERE LOWER(category) = 'university';
UPDATE cf_rankings SET source_id = '293f7665-c28b-41b2-a294-25539882e72e' WHERE LOWER(category) = 'college';
UPDATE cf_rankings SET source_id = '7844087f-1e75-49a5-898e-5d11af67f8c5' WHERE LOWER(category) = 'engineering';
UPDATE cf_rankings SET source_id = 'c351053b-b08e-41d2-923b-513135bbd653' WHERE LOWER(category) = 'management';
UPDATE cf_rankings SET source_id = 'c3680816-8bf9-4b27-9846-36e0dbe42c21' WHERE LOWER(category) = 'pharmacy';
UPDATE cf_rankings SET source_id = '2ecd5954-b2ec-480f-9412-38d022c5ffc7' WHERE LOWER(category) = 'medical';
UPDATE cf_rankings SET source_id = 'f665774b-3a3b-4e1a-a822-fd6884e663f0' WHERE LOWER(category) = 'state_public_university';
UPDATE cf_rankings SET source_id = '99ca7b69-0cee-440b-9b95-5fb81fb37530' WHERE LOWER(category) = 'research';
UPDATE cf_rankings SET source_id = '9f3e120f-a614-410f-a412-6ec359315215' WHERE LOWER(category) = 'law';
UPDATE cf_rankings SET source_id = '9090e68e-6b06-4a5f-b6c9-ab4cefd3c9b1' WHERE LOWER(category) = 'architecture';
UPDATE cf_rankings SET source_id = '67c75b85-9502-4a38-ae39-a9e79292af19' WHERE LOWER(category) = 'dental';
UPDATE cf_rankings SET source_id = '6356eceb-6144-4a55-b8fd-ce4dc2f0e4e2' WHERE LOWER(category) = 'agriculture';
UPDATE cf_rankings SET source_id = '0a66f026-ebcb-4e32-87b7-0345abf7df48' WHERE LOWER(category) = 'innovation';
UPDATE cf_rankings SET source_id = '853b7b01-322c-4061-8674-de06d54e5ba0' WHERE LOWER(category) = 'sdgs';
UPDATE cf_rankings SET source_id = '0b03f72d-b68f-410d-9b77-95068a39ed95' WHERE LOWER(category) = 'open_university';
UPDATE cf_rankings SET source_id = '7f554704-1d7e-4b6a-bc44-cdac4fe5e27b' WHERE LOWER(category) = 'skill_university';

COMMIT;
