-- ============================================================
-- 007_cf_sources_v2.sql
-- Phase 0 Task C — Additive extension of cf_sources
--
-- Adds: authority_role, authority_name, base_url, license,
--       terms_checked_at, robots_allowed, fetch_method,
--       refresh_cadence, notes
--
-- All new columns are NULLABLE — zero breakage to existing rows.
-- Authority-role-keyed so regulator renames (e.g. VBSA Bill 2025
-- replacing UGC/AICTE/NCTE) only need a data UPDATE, not schema change.
-- ============================================================

-- New enum types (guarded)
DO $$ BEGIN
  CREATE TYPE cf_authority_role AS ENUM (
    'technical_approval',
    'medical_counselling',
    'joint_seat_allocation',
    'accreditation',
    'ranking',
    'open_data',
    'counselling_state',
    'counselling_national',
    'legal_admission',
    'central_admission',
    'fee_regulation',
    'fake_university_list',
    'survey'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE cf_license AS ENUM (
    'GODL-India',
    'site_terms',
    'unknown'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE cf_robots_allowed AS ENUM (
    'true',
    'false',
    'unknown'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE cf_fetch_method AS ENUM (
    'official_table',
    'csv',
    'pdf',
    'html',
    'api',
    'manual_upload'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Add new columns (all nullable — additive only)
ALTER TABLE cf_sources
  ADD COLUMN IF NOT EXISTS authority_role     cf_authority_role,
  ADD COLUMN IF NOT EXISTS authority_name     TEXT,
  ADD COLUMN IF NOT EXISTS base_url           TEXT,
  ADD COLUMN IF NOT EXISTS license            cf_license DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS terms_checked_at   TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS robots_allowed     cf_robots_allowed DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS fetch_method       cf_fetch_method,
  ADD COLUMN IF NOT EXISTS refresh_cadence    TEXT,          -- e.g. 'annual', 'per_round', 'monthly'
  ADD COLUMN IF NOT EXISTS notes              TEXT;

-- Unique index on authority_role (one canonical row per role, nullable excluded)
CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_sources_authority_role
  ON cf_sources (authority_role)
  WHERE authority_role IS NOT NULL;

-- Index for fast lookup by authority_name
CREATE INDEX IF NOT EXISTS idx_cf_sources_authority_name
  ON cf_sources (authority_name);
