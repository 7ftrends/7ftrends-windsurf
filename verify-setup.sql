-- Quick verification script
-- Run this to check if everything is set up correctly

-- 1. Check if 'ALL' region exists
SELECT 'Region Check' as test, 
       CASE WHEN EXISTS (SELECT 1 FROM regions WHERE code = 'ALL') 
            THEN '✓ ALL region exists' 
            ELSE '✗ ALL region missing - run fix-regions.sql' 
       END as status;

-- 2. Check your user email
SELECT 'Your Email' as test, email as status
FROM auth.users 
ORDER BY created_at DESC 
LIMIT 1;

-- 3. Check if you have a role grant
SELECT 'Role Grant Check' as test,
       CASE WHEN EXISTS (
         SELECT 1 FROM role_grants rg
         JOIN auth.users au ON au.id = rg.user_id
         WHERE au.email = (SELECT email FROM auth.users ORDER BY created_at DESC LIMIT 1)
       ) THEN '✓ Role grant exists' 
         ELSE '✗ No role grant - run grant-admin.sql with your email' 
       END as status;

-- 4. Show your actual role grants
SELECT 
  'Your Roles' as info,
  au.email,
  rg.role,
  rg.region_code
FROM role_grants rg
JOIN auth.users au ON au.id = rg.user_id
WHERE au.email = (SELECT email FROM auth.users ORDER BY created_at DESC LIMIT 1);
