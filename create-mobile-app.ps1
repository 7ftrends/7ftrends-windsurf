# Create 7ftrends Mobile App
Write-Host "📱 Creating 7ftrends Mobile App..." -ForegroundColor Cyan

# Create mobile app with Expo
Write-Host "`n1. Creating Expo app..." -ForegroundColor Yellow
npx create-expo-app@latest mobile-app --template blank-typescript

# Navigate to mobile app
cd mobile-app

# Install dependencies
Write-Host "`n2. Installing dependencies..." -ForegroundColor Yellow
npm install @supabase/supabase-js `
  @react-navigation/native `
  @react-navigation/stack `
  @react-navigation/bottom-tabs `
  expo-image-picker `
  expo-camera `
  expo-media-library `
  react-native-safe-area-context `
  react-native-screens `
  expo-linear-gradient `
  @react-native-async-storage/async-storage

Write-Host "`n✅ Mobile app created!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. cd mobile-app" -ForegroundColor White
Write-Host "2. Copy app files from templates folder" -ForegroundColor White
Write-Host "3. npx expo start" -ForegroundColor White
Write-Host "4. Scan QR with Expo Go app" -ForegroundColor White
