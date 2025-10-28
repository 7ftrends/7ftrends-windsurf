# 📱 7ftrends Mobile App Templates

## Setup Instructions

1. Run `create-mobile-app.ps1` to create the Expo app
2. Copy all files from this `mobile-app-templates` folder to the `mobile-app` folder
3. Update `app.json` with your app name and configuration
4. Run `npx expo start`

## File Structure

```
mobile-app/
├── App.tsx                           # Main entry point
├── app.json                          # Expo configuration
├── package.json                      # Dependencies
├── src/
│   ├── lib/
│   │   └── supabase.ts              # Supabase client config
│   ├── screens/
│   │   ├── AuthScreen.tsx           # Login/Signup
│   │   ├── FeedScreen.tsx           # Competition feed
│   │   ├── CompetitionDetailScreen.tsx
│   │   ├── SubmitEntryScreen.tsx
│   │   ├── VotingScreen.tsx
│   │   └── ProfileScreen.tsx
│   ├── components/
│   │   ├── CompetitionCard.tsx
│   │   ├── EntryCard.tsx
│   │   └── Header.tsx
│   ├── navigation/
│   │   └── AppNavigator.tsx
│   └── types/
│       └── index.ts                 # TypeScript types
```

## Features

- ✅ Authentication (Supabase Auth)
- ✅ Competition Feed
- ✅ Submit Entries (Camera + Gallery)
- ✅ Voting System
- ✅ User Profile
- ✅ Notifications (Broadcasts)

## Environment Variables

Create `.env` file:

```
EXPO_PUBLIC_SUPABASE_URL=https://qfgrufemkceaurbonwrv.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Testing

1. Install Expo Go on your phone
2. Run `npx expo start`
3. Scan QR code
4. Test all features

## Integration

The app connects to the same Supabase backend as the admin portal.
All competitions created in the admin portal will appear in the mobile app feed.
