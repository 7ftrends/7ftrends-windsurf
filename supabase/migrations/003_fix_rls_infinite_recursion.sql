-- Fix infinite recursion in role_grants RLS policies
-- The issue: policies were checking role_grants to determine access to role_grants (circular)

-- Drop the problematic policies
DROP POLICY IF EXISTS "admin_manage_role_grants" ON role_grants;
DROP POLICY IF EXISTS "Users can read their own role grants" ON role_grants;

-- Create new policies without recursion
-- 1. Users can read their own grants (simple check, no recursion)
CREATE POLICY "users_read_own_grants" ON role_grants
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- 2. Only service role can manage grants (bypasses RLS anyway)
-- This policy is mainly for documentation/safety
CREATE POLICY "service_role_manage_grants" ON role_grants
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Note: Super admins should use the service role key for managing grants
-- The admin UI will call an Edge Function that uses SERVICE_ROLE_KEY
