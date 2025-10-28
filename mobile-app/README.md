# 7ftrends Mobile App

Competition platform mobile app built with React Native and Expo.

## 🚀 Quick Start

### 1. Update .env File

Edit `.env` and add your Supabase anon key:

```env
EXPO_PUBLIC_SUPABASE_URL=https://qfgrufemkceaurbonwrv.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-actual-anon-key-here
```

Get your anon key from:
https://supabase.com/dashboard/project/qfgrufemkceaurbonwrv/settings/api

### 2. Start the App

```bash
npx expo start
```

### 3. Test on Your Phone

1. Install **Expo Go** app (iOS/Android)
2. Scan the QR code
3. App loads on your phone!

## 📱 Features

- ✅ User authentication
- ✅ Browse competitions
- ✅ Submit entries (camera/gallery)
- ✅ Vote on entries
- ✅ User profile

## 🏗️ Architecture

```
src/
├── lib/
│   └── supabase.ts       # Supabase client
├── screens/              # All screens
│   ├── AuthScreen.tsx
│   ├── FeedScreen.tsx
│   ├── CompetitionDetailScreen.tsx
│   ├── SubmitEntryScreen.tsx
│   ├── VotingScreen.tsx
│   └── ProfileScreen.tsx
```

## 🔧 Troubleshooting

### Issue: Module not found
```bash
npm install
```

### Issue: Supabase connection fails
Check `.env` file has correct credentials

### Issue: Camera not working
Grant camera permissions in phone settings

## 📚 Documentation

See `../MOBILE-ARCHITECTURE.md` for complete architecture details.

## 🎯 Testing

1. Sign up with email/password
2. View competition feed
3. Submit an entry
4. Vote on entries
5. View your profile

## 🚀 Deployment

```bash
# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

## 📝 License

MIT
