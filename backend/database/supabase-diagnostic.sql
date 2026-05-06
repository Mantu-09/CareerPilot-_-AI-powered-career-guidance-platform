-- ============================================================================
-- CareerPilot — Supabase Diagnostic Queries
-- ============================================================================
-- Run these in Supabase SQL Editor to diagnose the auth sync issue.
-- Execute each section separately to see results.
-- ============================================================================

-- ─── STEP 1: Check what's in auth.users (Supabase Auth internal table) ───────
-- This is what the Supabase Auth dashboard shows.
-- Your app does NOT write here — it uses public.users via Sequelize.
SELECT 
  id,
  email,
  phone,
  raw_user_meta_data->>'full_name' AS full_name,
  raw_user_meta_data->>'avatar_url' AS avatar_url,
  raw_app_meta_data->>'provider' AS provider,
  created_at,
  last_sign_in_at,
  confirmed_at
FROM auth.users
ORDER BY created_at DESC;

-- ─── STEP 2: Check what's in public.users (YOUR app's users table) ───────────
-- This is where your backend (Sequelize) saves users.
-- This is your REAL user data.
SELECT 
  id,
  email,
  phone,
  role,
  status,
  email_verified,
  last_login_at,
  created_at,
  updated_at
FROM public.users
ORDER BY created_at DESC;

-- ─── STEP 3: Check user_profiles table ───────────────────────────────────────
SELECT 
  id,
  user_id,
  first_name,
  last_name,
  avatar_url,
  city,
  state,
  country,
  created_at
FROM public.user_profiles
ORDER BY created_at DESC;

-- ─── STEP 4: Count comparison ────────────────────────────────────────────────
SELECT 'auth.users' AS table_name, COUNT(*) AS row_count FROM auth.users
UNION ALL
SELECT 'public.users', COUNT(*) FROM public.users
UNION ALL
SELECT 'public.user_profiles', COUNT(*) FROM public.user_profiles;

-- ─── STEP 5: Check if RLS is enabled on public tables ────────────────────────
SELECT 
  schemaname,
  tablename,
  rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('users', 'user_profiles')
ORDER BY tablename;

-- ─── STEP 6: Check existing RLS policies ─────────────────────────────────────
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('users', 'user_profiles')
ORDER BY tablename, policyname;

-- ─── STEP 7: Check if any triggers exist on auth.users ──────────────────────
SELECT 
  trigger_name,
  event_manipulation,
  event_object_schema,
  event_object_table,
  action_statement
FROM information_schema.triggers
WHERE event_object_schema = 'auth'
  AND event_object_table = 'users';

-- ─── STEP 8: Users in auth.users but NOT in public.users ────────────────────
-- These are the "orphan" auth users (if any).
SELECT 
  a.id,
  a.email,
  a.created_at AS auth_created_at
FROM auth.users a
LEFT JOIN public.users p ON a.id = p.id OR a.email = p.email
WHERE p.id IS NULL;

-- ─── STEP 9: Check table schemas ────────────────────────────────────────────
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'users'
ORDER BY ordinal_position;
