-- Grant yourself super_admin role
-- Replace 'your-email@example.com' with your actual email

-- First, check what email you used to sign up:
SELECT id, email, created_at 
FROM auth.users 
ORDER BY created_at DESC 
LIMIT 5;

-- STEP 1: Add 'ALL' region to regions table
INSERT INTO regions (code, name) 
VALUES ('ALL', 'Global/All Regions')
ON CONFLICT (code) DO NOTHING;

-- STEP 2: Grant super_admin role (replace the email):
INSERT INTO role_grants (user_id, role, region_code)
SELECT id, 'super_admin', 'ALL'
FROM auth.users
WHERE email = 'your-email@example.com'
ON CONFLICT (user_id, role, region_code) DO NOTHING;

-- Verify it was created:
SELECT 
  au.email,
  rg.role,
  COALESCE(rg.region_code, 'GLOBAL') as region,
  rg.granted_at
FROM role_grants rg
JOIN auth.users au ON au.id = rg.user_id
ORDER BY rg.granted_at DESC;
