-- Fix: Allow users to read their own role grants
-- This is required for the admin-whoami Edge Function to work

-- Add policy for users to read their own grants
CREATE POLICY "Users can read their own role grants"
ON role_grants
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Note: The existing admin_manage_role_grants policy still restricts
-- INSERT/UPDATE/DELETE to super_admins only, which is correct.
