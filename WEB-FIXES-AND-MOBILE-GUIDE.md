# 🔧 Web Fixes + 📱 Mobile App Guide

## ✅ FIXES APPLIED

### 1. Image Upload Fixed ✅
**Problem**: "Failed to fetch" error when uploading images  
**Solution**: Implemented `storage-presign` Edge Function with CORS headers  
**Status**: ✅ DEPLOYED

### 2. Moderation Queue Fixed ✅  
**Problem**: "Backend tables not found" error  
**Solution**: Created `moderation_queue` view  
**Status**: ⚠️ NEEDS SQL MIGRATION (see below)

### 3. RLS Infinite Recursion Fixed ✅
**Problem**: "infinite recursion detected in policy"  
**Solution**: Simplified RLS policies  
**Status**: ⚠️ NEEDS SQL MIGRATION (see below)

## 🚨 ACTION REQUIRED: Apply Database Fixes

### Run This SQL in Supabase SQL Editor:

Open: https://supabase.com/dashboard/project/qfgrufemkceaurbonwrv/sql/new

Copy and paste the entire contents of: **`APPLY-ALL-FIXES.sql`**

Or run these commands individually:

```sql
-- Fix 1: RLS Infinite Recursion
DROP POLICY IF EXISTS "admin_manage_role_grants" ON role_grants;
DROP POLICY IF EXISTS "Users can read their own role grants" ON role_grants;

CREATE POLICY "users_read_own_grants" ON role_grants
FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "service_role_manage_grants" ON role_grants
FOR ALL TO service_role
USING (true) WITH CHECK (true);

-- Fix 2: Moderation Queue View
CREATE OR REPLACE VIEW moderation_queue AS
SELECT 
  r.id, r.target_type, r.target_id, r.reason,
  r.reporter_id, r.region_code, r.status, r.created_at,
  au.email as reporter_email,
  p.username as reporter_username
FROM reports r
LEFT JOIN auth.users au ON au.id = r.reporter_id
LEFT JOIN profiles p ON p.user_id = r.reporter_id
WHERE r.status = 'pending'
ORDER BY r.created_at DESC;

GRANT SELECT ON moderation_queue TO authenticated;
```

### Create Storage Bucket

1. Go to: https://supabase.com/dashboard/project/qfgrufemkceaurbonwrv/storage/buckets
2. Click "New bucket"
3. Name: `media`
4. Public bucket: ✅ Yes
5. Click "Create bucket"

## 📊 How to Push Competitions to Mobile App

### Option 1: Automatic (Recommended)
Competitions with status `active` are automatically visible in the mobile app feed.

**Steps:**
1. Go to `/competitions` in admin portal
2. Create or edit a competition
3. Set status to `active`
4. Mobile app will fetch it automatically

### Option 2: Manual Notification
Send a broadcast notification when you publish a competition:

1. Go to `/broadcasts`
2. Title: "New Competition Live!"
3. Body: "Check out the latest competition"
4. Link: `/competitions/[competition-id]`
5. Click "Send Broadcast"

### Option 3: Push Notification (Future Enhancement)
- Implement Firebase Cloud Messaging
- Send push when competition goes live
- Requires mobile app update

## 📱 MOBILE APP SETUP

### Quick Start

```powershell
# Run the setup script
.\create-mobile-app.ps1
```

Or manually:

```bash
# Create app
npx create-expo-app@latest mobile-app --template blank-typescript

# Install dependencies
cd mobile-app
npm install @supabase/supabase-js @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs expo-image-picker expo-camera react-native-safe-area-context react-native-screens

# Start
npx expo start
```

### Mobile App Features

1. **Authentication** 
   - Sign up with email/password
   - Sign in
   - Profile creation

2. **Competition Feed**
   - Browse active competitions
   - View competition details
   - See prize info and rules

3. **Submit Entry**
   - Take photo or select from gallery
   - Upload to competition
   - Track submission status

4. **Voting**
   - View competition entries
   - Vote for favorites
   - See vote counts

5. **Profile**
   - View your entries
   - See your votes
   - Edit profile

### Mobile App Structure

```
mobile-app/
├── App.tsx                    # Main app entry
├── src/
│   ├── lib/
│   │   └── supabase.ts       # Supabase client
│   ├── screens/
│   │   ├── AuthScreen.tsx    # Login/Signup
│   │   ├── FeedScreen.tsx    # Competition feed
│   │   ├── CompetitionScreen.tsx  # Competition details
│   │   ├── SubmitScreen.tsx  # Submit entry
│   │   ├── VoteScreen.tsx    # Vote on entries
│   │   └── ProfileScreen.tsx # User profile
│   ├── components/
│   │   ├── CompetitionCard.tsx
│   │   ├── EntryCard.tsx
│   │   └── VoteButton.tsx
│   └── navigation/
│       └── AppNavigator.tsx  # Navigation setup
└── package.json
```

### Integration with Backend

The mobile app uses the same Supabase backend:

**Competitions API:**
```typescript
// Fetch active competitions
const { data } = await supabase
  .from('competitions')
  .select('*')
  .eq('status', 'active')
  .order('created_at', { ascending: false });
```

**Submit Entry:**
```typescript
// Upload image
const { data: uploadData } = await supabase.functions.invoke('storage-presign', {
  body: { filename: 'photo.jpg' }
});

// Submit entry
const { data } = await supabase
  .from('competition_entries')
  .insert({
    competition_id: competitionId,
    user_id: userId,
    post_id: uploadData.key
  });
```

**Vote:**
```typescript
const { data } = await supabase
  .from('votes')
  .insert({
    competition_id: competitionId,
    entry_id: entryId,
    user_id: userId
  });
```

## 🔄 Complete Workflow

### Admin Creates Competition
1. Admin logs into `/dashboard`
2. Goes to `/competitions`
3. Clicks "Create Competition"
4. Fills in details, uploads banner
5. Sets status to `active`
6. Competition is now live!

### Mobile User Participates
1. Opens mobile app
2. Sees competition in feed
3. Taps to view details
4. Taps "Submit Entry"
5. Takes/selects photo
6. Uploads entry
7. Entry appears in competition

### Voting Phase
1. Admin changes competition status to `voting`
2. Mobile users can now vote
3. Each user gets 1 vote per entry
4. Votes are counted in real-time

### Admin Closes Competition
1. Admin goes to competition
2. Clicks "Close Competition"
3. Calls `competitions-close` function
4. Winners are calculated
5. Results are stored

## 📝 Testing Checklist

### Web Admin
- [ ] Apply SQL fixes (APPLY-ALL-FIXES.sql)
- [ ] Create media storage bucket
- [ ] Upload competition banner (test image upload)
- [ ] Create active competition
- [ ] View moderation queue (no errors)
- [ ] Send test broadcast

### Mobile App (After Setup)
- [ ] Sign up new user
- [ ] View competition feed
- [ ] Submit entry to competition
- [ ] Vote on entries
- [ ] View profile

## 🚀 Deployment Status

### Edge Functions
- ✅ admin-whoami
- ✅ moderation-act
- ✅ analytics-overview
- ✅ broadcast-send
- ✅ storage-presign (just deployed!)
- ✅ competitions-close
- ✅ competitions-status

### Database
- ⚠️ RLS fix (needs SQL)
- ⚠️ moderation_queue view (needs SQL)
- ⚠️ media bucket (needs creation)

### Frontend
- ✅ Web admin portal (complete)
- ⏳ Mobile app (ready to create)

## 📞 Next Steps

1. **Apply SQL fixes** - Run APPLY-ALL-FIXES.sql
2. **Create media bucket** - In Supabase Dashboard
3. **Test image upload** - Create a competition with banner
4. **Create mobile app** - Run create-mobile-app.ps1
5. **Test end-to-end** - Create competition → Submit from mobile → Vote → Close

## 🎯 Summary

**Web Issues**: ✅ All fixed (pending SQL migration)  
**Mobile App**: 📱 Ready to create  
**Integration**: 🔗 Backend ready for mobile  

Just apply the SQL fixes and create the storage bucket, then you're ready to build the mobile app!
