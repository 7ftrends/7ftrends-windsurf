-- Run this in Supabase SQL Editor to diagnose auth issues
-- Copy the output and share if you need help

-- 1. Check if role_grants table exists
SELECT 
  'role_grants table' as check_name,
  CASE WHEN EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'role_grants'
  ) THEN '✓ EXISTS' ELSE '✗ MISSING' END as status;

-- 2. Check if there are any role grants
SELECT 
  'role_grants count' as check_name,
  COUNT(*)::text || ' grants' as status
FROM role_grants;

-- 3. List all role grants (for debugging)
SELECT 
  rg.user_id,
  au.email,
  rg.role,
  rg.region_code,
  rg.created_at
FROM role_grants rg
LEFT JOIN auth.users au ON au.id = rg.user_id
ORDER BY rg.created_at DESC
LIMIT 10;

-- 4. Check RLS policies on role_grants
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE tablename = 'role_grants';

-- 5. Check if RLS is enabled
SELECT 
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public' 
AND tablename = 'role_grants';

-- QUICK FIX: Grant admin role to a specific user
-- Uncomment and replace with your email:
/*
INSERT INTO role_grants (user_id, role, region_code)
SELECT id, 'super_admin', 'ALL'
FROM auth.users
WHERE email = 'your-email@example.com'
ON CONFLICT (user_id, role, region_code) DO NOTHING;
*/

-- Verify the grant was created:
/*
SELECT 
  au.email,
  rg.role,
  rg.region_code
FROM role_grants rg
JOIN auth.users au ON au.id = rg.user_id
WHERE au.email = 'your-email@example.com';
*/
