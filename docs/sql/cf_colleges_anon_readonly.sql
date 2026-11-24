-- ==============================================================================
-- Migration: Enable Read-Only Row Level Security (RLS) for cf_colleges (anon role)
-- File: docs/sql/cf_colleges_anon_readonly.sql
-- Status: REFERENCE SPECIFICATION — DO NOT APPLY AUTOMATICALLY
--
-- Rollout Instructions:
-- Apply this script via Supabase SQL Editor in production when rotating keys.
-- This restricts the public/anon role to strictly SELECT on lookup columns
-- (id, slug, aishe_code) while ensuring no write capabilities exist.
-- ==============================================================================

-- 1. Ensure Row Level Security is enabled on cf_colleges
ALTER TABLE public.cf_colleges ENABLE ROW LEVEL SECURITY;

-- 2. Drop any pre-existing anon policies to avoid duplicate/conflicting rules
DROP POLICY IF EXISTS anon_read_college_lookup ON public.cf_colleges;
DROP POLICY IF EXISTS anon_select_cf_colleges ON public.cf_colleges;

-- 3. Create a strict SELECT-only policy for unauthenticated (anon) lookups
CREATE POLICY anon_read_college_lookup
  ON public.cf_colleges
  FOR SELECT
  TO anon
  USING (true);

-- 4. Grant SELECT strictly on lookup columns to anon role
GRANT SELECT (id, slug, aishe_code) ON public.cf_colleges TO anon;

-- 5. Revoke any potential write privileges from anon role
-- NOTE: In Supabase, the anon role should never possess INSERT, UPDATE, or DELETE
-- permissions on core directory tables. If any were previously granted, revoke them:
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.cf_colleges FROM anon;

-- 6. Verification Queries (run in Supabase SQL editor to verify):
-- SELECT relrowsecurity FROM pg_class WHERE relname = 'cf_colleges'; -- Returns true
-- SELECT grantee, privilege_type, column_name FROM information_schema.column_privileges WHERE table_name = 'cf_colleges' AND grantee = 'anon';
-- Expected: SELECT on id, SELECT on slug, SELECT on aishe_code
