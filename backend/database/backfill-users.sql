-- ============================================================================
-- CareerPilot — Backfill auth.users into public.users
-- ============================================================================
-- Run this in Supabase SQL Editor to copy any orphan auth.users into your
-- Sequelize-managed public.users table.
-- Only needed if some users exist in auth.users but not in public.users.
-- ============================================================================

-- First, check how many orphan users exist:
SELECT COUNT(*) AS orphan_count
FROM auth.users a
LEFT JOIN public.users p ON a.email = p.email
WHERE p.id IS NULL;

-- Backfill orphan auth.users into public.users
-- Uses gen_random_uuid() for the id since public.users uses its own UUIDs
-- Password is set to a random hash (users would need to reset or use OAuth)
INSERT INTO public.users (
  id,
  email,
  password,
  role,
  status,
  email_verified,
  phone_verified,
  session_version,
  created_at,
  updated_at
)
SELECT
  gen_random_uuid(),
  a.email,
  -- Random bcrypt-like placeholder (user must reset password or use OAuth)
  '$2a$10$placeholder' || encode(gen_random_bytes(20), 'hex'),
  'student',
  'pending_verification',
  CASE WHEN a.confirmed_at IS NOT NULL THEN TRUE ELSE FALSE END,
  FALSE,
  0,
  a.created_at,
  NOW()
FROM auth.users a
LEFT JOIN public.users p ON a.email = p.email
WHERE p.id IS NULL
ON CONFLICT (email) DO NOTHING;

-- Also create user_profiles for the backfilled users
INSERT INTO public.user_profiles (
  id,
  user_id,
  first_name,
  last_name,
  country,
  avatar_url,
  profile_completed,
  profile_completion_percentage,
  onboarding_completed,
  onboarding_step,
  created_at,
  updated_at
)
SELECT
  gen_random_uuid(),
  p.id,
  COALESCE(
    SPLIT_PART(COALESCE(a.raw_user_meta_data->>'full_name', a.raw_user_meta_data->>'name', ''), ' ', 1),
    ''
  ),
  COALESCE(
    NULLIF(
      TRIM(SUBSTRING(COALESCE(a.raw_user_meta_data->>'full_name', a.raw_user_meta_data->>'name', '') FROM POSITION(' ' IN COALESCE(a.raw_user_meta_data->>'full_name', a.raw_user_meta_data->>'name', '')) + 1)),
      ''
    ),
    ''
  ),
  'India',
  COALESCE(a.raw_user_meta_data->>'avatar_url', a.raw_user_meta_data->>'picture'),
  FALSE,
  0,
  FALSE,
  0,
  NOW(),
  NOW()
FROM auth.users a
JOIN public.users p ON a.email = p.email
LEFT JOIN public.user_profiles up ON up.user_id = p.id
WHERE up.id IS NULL;

-- Verify the results:
SELECT 'public.users' AS tbl, COUNT(*) AS cnt FROM public.users
UNION ALL
SELECT 'public.user_profiles', COUNT(*) FROM public.user_profiles
UNION ALL
SELECT 'auth.users', COUNT(*) FROM auth.users;
