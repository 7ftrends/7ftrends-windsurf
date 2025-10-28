# Complete Clean Restart for Expo

Write-Host "Cleaning Expo completely..." -ForegroundColor Cyan

# Kill any running Expo processes
Write-Host "Stopping any running Expo processes..." -ForegroundColor Yellow
Get-Process | Where-Object {$_.ProcessName -like "*expo*" -or $_.ProcessName -like "*node*"} | Stop-Process -Force -ErrorAction SilentlyContinue

# Remove .expo folder
if (Test-Path ".expo") {
    Write-Host "Removing .expo cache..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force .expo
}

# Remove node_modules/.cache
if (Test-Path "node_modules\.cache") {
    Write-Host "Removing node_modules cache..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force node_modules\.cache
}

# Clear npm cache
Write-Host "Clearing npm cache..." -ForegroundColor Yellow
npm cache clean --force

# Wait a moment
Start-Sleep -Seconds 2

# Start Expo fresh
Write-Host "`nStarting Expo with clean cache..." -ForegroundColor Green
npx expo start --clear

Write-Host "`nExpo is starting fresh! The Java error should be gone." -ForegroundColor Cyan
