# 7ftrends Mobile App Setup
Write-Host "Creating 7ftrends Mobile App..." -ForegroundColor Cyan

# Create mobile app with Expo
Write-Host "`nStep 1: Creating Expo app..." -ForegroundColor Yellow
npx create-expo-app@latest mobile-app --template blank-typescript

# Navigate to mobile app
Set-Location mobile-app

# Install dependencies
Write-Host "`nStep 2: Installing dependencies..." -ForegroundColor Yellow
npm install @supabase/supabase-js @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs expo-image-picker expo-camera expo-media-library react-native-safe-area-context react-native-screens expo-linear-gradient @react-native-async-storage/async-storage

Write-Host "`nMobile app created successfully!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. Copy files from mobile-app-templates folder" -ForegroundColor White
Write-Host "2. Create .env file with Supabase credentials" -ForegroundColor White
Write-Host "3. Run: npx expo start" -ForegroundColor White
Write-Host "4. Scan QR code with Expo Go app on your phone" -ForegroundColor White
