# Deploy Fix for Auth Redirect Loop

## Root Cause Identified ✓

The `admin-whoami` Edge Function was using the anon key to query `role_grants`, but RLS policies only allow `super_admin` to read that table. This caused the function to return empty roles, triggering the redirect loop.

## Solution

I've updated the Edge Function to use `SERVICE_ROLE_KEY` to bypass RLS when reading role grants (while still verifying the user's auth token).

## Deployment Steps

### 1. Set Supabase Secrets

The Edge Function needs these environment variables:

```bash
cd c:\Users\meoja\OneDrive\Desktop\7ftrends_windsurf

# Set the secrets (replace with your actual values from .env.local)
npx supabase secrets set PROJECT_URL=https://qfgrufemkceaurbonwrv.supabase.co
npx supabase secrets set ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
npx supabase secrets set SERVICE_ROLE_KEY=your_service_role_key_here
```

**Where to find SERVICE_ROLE_KEY:**
1. Go to https://supabase.com/dashboard/project/qfgrufemkceaurbonwrv/settings/api
2. Copy the `service_role` key (NOT the anon key)
3. ⚠️ **NEVER commit this key to git** - it bypasses all RLS!

### 2. Deploy the Updated Edge Function

```bash
cd supabase
npx supabase functions deploy admin-whoami
```

### 3. Run the Migration (Optional but Recommended)

This adds a policy allowing users to read their own grants (defense in depth):

```bash
# Via Supabase Dashboard:
# 1. Go to SQL Editor
# 2. Open: supabase/migrations/002_fix_role_grants_rls.sql
# 3. Run it

# OR via CLI (if you have supabase linked):
npx supabase db push
```

### 4. Grant Admin Role to Your User

Run this SQL in Supabase SQL Editor (replace with your email):

```sql
-- First, check if you have any grants
SELECT 
  au.email,
  rg.role,
  rg.region_code
FROM role_grants rg
JOIN auth.users au ON au.id = rg.user_id
WHERE au.email = 'your-email@example.com';

-- If empty, grant super_admin role:
INSERT INTO role_grants (user_id, role, region_code)
SELECT id, 'super_admin', 'ALL'
FROM auth.users
WHERE email = 'your-email@example.com'
ON CONFLICT (user_id, role, region_code) DO NOTHING;

-- Verify it was created:
SELECT 
  au.email,
  rg.role,
  rg.region_code
FROM role_grants rg
JOIN auth.users au ON au.id = rg.user_id
WHERE au.email = 'your-email@example.com';
```

### 5. Test the Fix

1. Clear browser cache and cookies (Ctrl+Shift+Delete)
2. Go to http://localhost:3000/debug-auth
3. Click "Test admin-whoami" - should now return your roles
4. Go to http://localhost:3000/login
5. Sign in
6. Navigate to http://localhost:3000/dashboard
7. Should work! ✓

## Verification Checklist

- [ ] SERVICE_ROLE_KEY secret is set in Supabase
- [ ] admin-whoami function is deployed
- [ ] Your user has a role grant in the database
- [ ] /debug-auth shows your roles correctly
- [ ] /dashboard loads without redirect loop
- [ ] Browser console shows "[RequireRole] Auth check passed"

## Still Having Issues?

1. Check Supabase Edge Function logs:
   - Go to https://supabase.com/dashboard/project/qfgrufemkceaurbonwrv/functions/admin-whoami
   - Click "Logs" tab
   - Look for errors

2. Check browser console for `[RequireRole]` logs

3. Verify secrets are set:
   ```bash
   npx supabase secrets list
   ```

4. Test the function directly via curl:
   ```bash
   curl -X POST https://qfgrufemkceaurbonwrv.supabase.co/functions/v1/admin-whoami \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
     -H "Content-Type: application/json"
   ```
