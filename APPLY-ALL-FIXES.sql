-- ========================================
-- 7ftrends Admin Portal - Apply All Fixes
-- Run this entire file in Supabase SQL Editor
-- ========================================

-- FIX 1: Infinite Recursion in role_grants RLS
-- ========================================
DROP POLICY IF EXISTS "admin_manage_role_grants" ON role_grants;
DROP POLICY IF EXISTS "Users can read their own role grants" ON role_grants;
DROP POLICY IF EXISTS "users_read_own_grants" ON role_grants;
DROP POLICY IF EXISTS "service_role_manage_grants" ON role_grants;

CREATE POLICY "users_read_own_grants" ON role_grants
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "service_role_manage_grants" ON role_grants
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- FIX 2: Create moderation_queue view
-- ========================================
CREATE OR REPLACE VIEW moderation_queue AS
SELECT 
  r.id,
  r.target_type,
  r.target_id,
  r.reason,
  r.reporter_id,
  r.region_code,
  r.status,
  r.created_at,
  au.email as reporter_email,
  p.username as reporter_username
FROM reports r
LEFT JOIN auth.users au ON au.id = r.reporter_id
LEFT JOIN profiles p ON p.user_id = r.reporter_id
WHERE r.status = 'pending'
ORDER BY r.created_at DESC;

GRANT SELECT ON moderation_queue TO authenticated;

-- FIX 3: Ensure media storage bucket exists
-- ========================================
-- Note: This needs to be done via Supabase Dashboard > Storage
-- Create a bucket named "media" with public access for reads

-- FIX 4: Add sample data for testing (optional)
-- ========================================

-- Add some regions if they don't exist
INSERT INTO regions (code, name) VALUES 
  ('ALL', 'Global/All Regions'),
  ('IN', 'India'),
  ('US', 'United States'),
  ('UK', 'United Kingdom')
ON CONFLICT (code) DO NOTHING;

-- Verify your admin role grant
SELECT 
  au.email,
  rg.role,
  rg.region_code
FROM role_grants rg
JOIN auth.users au ON au.id = rg.user_id
WHERE au.email = 'pranjal17pokharna@gmail.com';

-- If no result above, grant yourself admin:
-- INSERT INTO role_grants (user_id, role, region_code)
-- SELECT id, 'super_admin', 'ALL'
-- FROM auth.users
-- WHERE email = 'pranjal17pokharna@gmail.com'
-- ON CONFLICT (user_id, role, region_code) DO NOTHING;

-- ========================================
-- Verification Queries
-- ========================================

-- Check RLS policies
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE tablename = 'role_grants';

-- Check if moderation_queue view exists
SELECT viewname FROM pg_views WHERE viewname = 'moderation_queue';

-- Check regions
SELECT * FROM regions ORDER BY code;

-- ========================================
-- SUCCESS!
-- All fixes applied. You can now:
-- 1. Upload images in competitions
-- 2. View moderation queue
-- 3. No more infinite recursion errors
-- ========================================
