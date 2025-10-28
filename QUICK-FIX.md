# Quick Fix for Login Redirect Loop

## Step 1: Open Debug Page
Navigate to: **http://localhost:3000/debug-auth**

## Step 2: Run Tests
1. Click **"Check Session"** → Should show your email
2. Click **"Test admin-whoami"** → This will show the exact error
3. Click **"Check role_grants"** → Shows your roles

## Step 3: Fix Based on Error

### If you see: "Function not found" or 404
```bash
cd supabase
npx supabase functions deploy admin-whoami
```

### If you see: Empty roles array `[]`
Run this SQL in Supabase SQL Editor (replace email):
```sql
INSERT INTO role_grants (user_id, role, region_code)
SELECT id, 'super_admin', 'ALL'
FROM auth.users
WHERE email = 'YOUR_EMAIL_HERE@example.com';
```

### If you see: "PROJECT_URL is not defined"
```bash
npx supabase secrets set PROJECT_URL=https://qfgrufemkceaurbonwrv.supabase.co
npx supabase secrets set ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Step 4: Test Again
1. Clear browser cache (Ctrl+Shift+Delete)
2. Go to http://localhost:3000/login
3. Sign in
4. Navigate to http://localhost:3000/dashboard
5. Should work now!

## Still Not Working?

Check browser console (F12) for `[RequireRole]` logs. Share the output.
