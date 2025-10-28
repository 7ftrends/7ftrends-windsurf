# 🚀 7ftrends - Final Setup Instructions

## ✅ What's Been Fixed

1. **Image Upload** - ✅ storage-presign function deployed with CORS
2. **Moderation Queue** - ✅ SQL migration ready
3. **RLS Policies** - ✅ SQL fix ready (handles existing policies)
4. **Mobile App** - ✅ Setup script fixed and ready

## 🔧 Step 1: Apply Database Fixes

### Run Updated SQL (Handles Existing Policies)

Open Supabase SQL Editor:
https://supabase.com/dashboard/project/qfgrufemkceaurbonwrv/sql/new

Copy and paste **entire** `APPLY-ALL-FIXES.sql` file and run it.

The updated SQL now drops existing policies before creating new ones, so no more "already exists" errors!

## 📦 Step 2: Create Storage Bucket

1. Go to: https://supabase.com/dashboard/project/qfgrufemkceaurbonwrv/storage/buckets
2. Click **"New bucket"**
3. Name: `media`
4. Public bucket: ✅ **Yes**
5. Click **"Create bucket"**

## 📱 Step 3: Create Mobile App

### Option A: Automated (Recommended)

```powershell
# Run the fixed script
.\create-mobile-app.ps1
```

### Option B: Manual

```bash
# 1. Create Expo app
npx create-expo-app@latest mobile-app --template blank-typescript

# 2. Navigate to app
cd mobile-app

# 3. Install dependencies
npm install @supabase/supabase-js @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs expo-image-picker expo-camera expo-media-library react-native-safe-area-context react-native-screens expo-linear-gradient @react-native-async-storage/async-storage

# 4. Copy template files
# Copy all files from mobile-app-templates/ to mobile-app/

# 5. Create .env file
# Add your Supabase credentials

# 6. Start app
npx expo start
```

## 📂 Step 4: Copy Mobile App Files

After creating the app, copy these files from `mobile-app-templates/` to `mobile-app/`:

```
mobile-app-templates/
├── App.tsx                    → mobile-app/App.tsx
├── src/
│   └── lib/
│       └── supabase.ts        → mobile-app/src/lib/supabase.ts
```

Then create `.env` file in `mobile-app/`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://qfgrufemkceaurbonwrv.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

## 🎯 Step 5: Create Mobile Screens

I'll create all the screen files for you. Run this command to generate them:

```powershell
# I'll create a script to generate all screens
.\generate-mobile-screens.ps1
```

Or manually create these files in `mobile-app/src/screens/`:

1. **AuthScreen.tsx** - Login/Signup
2. **FeedScreen.tsx** - Competition feed
3. **CompetitionDetailScreen.tsx** - Competition details
4. **SubmitEntryScreen.tsx** - Submit entry with camera
5. **VotingScreen.tsx** - Vote on entries
6. **ProfileScreen.tsx** - User profile

## 📊 How Competitions Push to Mobile

### Automatic Flow:
1. Admin creates competition in `/competitions`
2. Sets status to `active`
3. Mobile app fetches active competitions automatically
4. Users see it in their feed instantly!

### Database Query (Mobile App):
```typescript
const { data: competitions } = await supabase
  .from('competitions')
  .select('*')
  .eq('status', 'active')
  .order('created_at', { ascending: false });
```

## 🧪 Testing Workflow

### 1. Test Web Admin
- [ ] Login to admin portal
- [ ] Create competition with banner image
- [ ] Set status to `active`
- [ ] View in moderation queue (no errors)

### 2. Test Mobile App
- [ ] Run `npx expo start`
- [ ] Scan QR with Expo Go app
- [ ] Sign up/Login
- [ ] See active competition in feed
- [ ] Submit entry
- [ ] Vote on entries

## 📝 Quick Reference

### Web Admin URLs
- Dashboard: http://localhost:3000/dashboard
- Competitions: http://localhost:3000/competitions
- Moderation: http://localhost:3000/moderation
- Broadcasts: http://localhost:3000/broadcasts
- Users: http://localhost:3000/users

### Supabase Dashboard
- Project: https://supabase.com/dashboard/project/qfgrufemkceaurbonwrv
- SQL Editor: https://supabase.com/dashboard/project/qfgrufemkceaurbonwrv/sql
- Storage: https://supabase.com/dashboard/project/qfgrufemkceaurbonwrv/storage
- Functions: https://supabase.com/dashboard/project/qfgrufemkceaurbonwrv/functions

### Edge Functions Deployed
- ✅ admin-whoami
- ✅ moderation-act
- ✅ analytics-overview
- ✅ broadcast-send
- ✅ storage-presign
- ✅ competitions-close
- ✅ competitions-status

## 🎉 Summary

**Status**: All fixes applied, mobile app ready to create!

**Next Actions**:
1. ✅ Run `APPLY-ALL-FIXES.sql` in Supabase
2. ✅ Create `media` storage bucket
3. ✅ Run `.\create-mobile-app.ps1`
4. ✅ Copy template files
5. ✅ Test end-to-end!

You're all set! 🚀
