# EXTREME FIX - Complete Expo Wipe and Reinstall
# Run as Administrator for best results

Write-Host "================================" -ForegroundColor Red
Write-Host "EXTREME FIX - COMPLETE EXPO WIPE" -ForegroundColor Red
Write-Host "================================" -ForegroundColor Red
Write-Host ""
Write-Host "This will:" -ForegroundColor Yellow
Write-Host "1. Kill all Node/Expo processes" -ForegroundColor Yellow
Write-Host "2. Delete ALL Expo caches (global + local)" -ForegroundColor Yellow
Write-Host "3. Delete node_modules" -ForegroundColor Yellow
Write-Host "4. Reinstall everything fresh" -ForegroundColor Yellow
Write-Host ""

$confirm = Read-Host "Continue? (y/n)"
if ($confirm -ne "y") {
    exit
}

Write-Host "`nStep 1: Killing all processes..." -ForegroundColor Cyan
taskkill /F /IM node.exe /T 2>$null
taskkill /F /IM expo.exe /T 2>$null
Start-Sleep -Seconds 2

Write-Host "Step 2: Deleting global Expo caches..." -ForegroundColor Cyan
$paths = @(
    "$env:USERPROFILE\.expo",
    "$env:LOCALAPPDATA\Expo",
    "$env:APPDATA\Expo",
    "$env:USERPROFILE\.expo-shared"
)

foreach ($path in $paths) {
    if (Test-Path $path) {
        Remove-Item -Recurse -Force $path -ErrorAction SilentlyContinue
        Write-Host "  Deleted: $path" -ForegroundColor Yellow
    }
}

Write-Host "Step 3: Clearing npm cache..." -ForegroundColor Cyan
npm cache clean --force

Write-Host "Step 4: Navigating to mobile-app..." -ForegroundColor Cyan
Set-Location "$PSScriptRoot\mobile-app"

Write-Host "Step 5: Deleting local project files..." -ForegroundColor Cyan
$localPaths = @(
    "node_modules",
    ".expo",
    ".expo-shared",
    "package-lock.json",
    ".metro-health-check*"
)

foreach ($path in $localPaths) {
    if (Test-Path $path) {
        Remove-Item -Recurse -Force $path -ErrorAction SilentlyContinue
        Write-Host "  Deleted: $path" -ForegroundColor Yellow
    }
}

Write-Host "Step 6: Installing fresh dependencies..." -ForegroundColor Cyan
npm install

Write-Host "Step 7: Installing exact Expo version..." -ForegroundColor Cyan
npm install expo@~51.0.0

Write-Host "Step 8: Fixing potential issues..." -ForegroundColor Cyan
npx expo-doctor

Write-Host "`n================================" -ForegroundColor Green
Write-Host "EXTREME FIX COMPLETE!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
Write-Host ""
Write-Host "Now start Expo with:" -ForegroundColor Cyan
Write-Host "  npx expo start --port 19000 --clear" -ForegroundColor White
Write-Host ""
Write-Host "If STILL not working, try:" -ForegroundColor Yellow
Write-Host "  npx expo start --tunnel" -ForegroundColor White
Write-Host ""
