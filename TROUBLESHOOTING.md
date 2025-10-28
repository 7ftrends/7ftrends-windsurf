# Authentication Redirect Loop - Troubleshooting Guide

## Problem
After logging in at `/login`, navigating to `/dashboard`, `/competitions`, or `/moderation` redirects back to `/login` in an infinite loop.

## Root Cause Analysis

The `RequireRole` component calls `admin-whoami` Edge Function to verify user roles. The loop occurs when this check fails.

## Diagnostic Steps

### Step 1: Check Browser Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Try to access `/dashboard`
4. Look for `[RequireRole]` log messages

**Expected logs if working:**
```
[RequireRole] Starting auth check...
[RequireRole] Session: EXISTS
[RequireRole] Calling admin-whoami...
[RequireRole] admin-whoami response: { data: {...}, error: null }
[RequireRole] User roles: ["admin"]
[RequireRole] Allowed roles: ["super_admin", "admin", "moderator"]
[RequireRole] Has permission: true
[RequireRole] Auth check passed, rendering children
```

### Step 2: Use Debug Page
1. Navigate to http://localhost:3000/debug-auth
2. Click "Check Session" - should show your user email
3. Click "Test admin-whoami" - this will reveal the exact error
4. Click "Check role_grants" - shows if you have roles in the database

## Common Issues & Solutions

### Issue 1: admin-whoami Edge Function Not Deployed

**Symptom:** Console shows error like "Function not found" or 404

**Solution:**
```bash
# Deploy the Edge Function
cd supabase
npx supabase functions deploy admin-whoami

# Or deploy all functions
npx supabase functions deploy
```

### Issue 2: Missing Environment Variables in Supabase

**Symptom:** admin-whoami returns 500 error or "PROJECT_URL is not defined"

**Solution:**
```bash
# Set secrets in Supabase
npx supabase secrets set PROJECT_URL=https://qfgrufemkceaurbonwrv.supabase.co
npx supabase secrets set ANON_KEY=your_anon_key_here

# Or via Supabase Dashboard:
# 1. Go to Project Settings > Edge Functions
# 2. Add secrets: PROJECT_URL, ANON_KEY
```

### Issue 3: No Role Grants for User

**Symptom:** admin-whoami succeeds but returns empty roles array

**Solution:**
```sql
-- Run this in Supabase SQL Editor
-- Replace 'your-email@example.com' with your actual email

INSERT INTO role_grants (user_id, role, region_code)
SELECT id, 'super_admin', 'ALL'
FROM auth.users
WHERE email = 'your-email@example.com';
```

### Issue 4: RLS Policies Blocking role_grants Query

**Symptom:** admin-whoami returns error or empty even though data exists

**Solution:**
```sql
-- Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'role_grants';

-- If RLS is blocking, add policy:
CREATE POLICY "Allow authenticated users to read their own grants"
ON role_grants
FOR SELECT
TO authenticated
USING (user_id = auth.uid());
```

### Issue 5: CORS or Network Issues

**Symptom:** Network error when calling admin-whoami

**Solution:**
- Check Supabase project is active (not paused)
- Verify NEXT_PUBLIC_SUPABASE_URL in .env.local matches your project
- Check browser Network tab for failed requests

## Quick Fix: Temporary Bypass (Development Only)

If you need to continue development while fixing the backend:

**Option A: Mock the admin-whoami response**
Edit `components/RequireRole.tsx` temporarily:

```typescript
// TEMPORARY - Remove after fixing backend
const { data, error } = { 
  data: { user_id: "mock", roles: [{ role: "admin", region_code: "ALL" }] }, 
  error: null 
};
// await supabase.functions.invoke("admin-whoami");
```

**Option B: Skip role check entirely (UNSAFE)**
```typescript
// TEMPORARY - Remove after fixing backend
useEffect(() => {
  setOk(true); // Skip all checks
}, []);
```

## Verification

After applying fixes:
1. Clear browser cache and cookies
2. Sign out and sign in again at `/login`
3. Navigate to `/dashboard`
4. Should see the dashboard without redirect
5. Check console - should see "Auth check passed" message

## Still Having Issues?

1. Check the server logs in your terminal running `npm run dev`
2. Verify your Supabase project is not paused
3. Test the Edge Function directly via Supabase Dashboard
4. Share the exact error from `/debug-auth` page
