-- Fix: Add 'ALL' region to the regions table first
INSERT INTO regions (code, name) 
VALUES ('ALL', 'Global/All Regions')
ON CONFLICT (code) DO NOTHING;

-- Now grant super_admin role with 'ALL' region
INSERT INTO role_grants (user_id, role, region_code)
SELECT id, 'super_admin', 'ALL'
FROM auth.users
WHERE email = 'your-email@example.com'
ON CONFLICT (user_id, role, region_code) DO NOTHING;

-- Verify it was created:
SELECT 
  au.email,
  rg.role,
  rg.region_code,
  rg.granted_at
FROM role_grants rg
JOIN auth.users au ON au.id = rg.user_id
ORDER BY rg.granted_at DESC;
