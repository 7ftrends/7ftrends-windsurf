# Nuclear Reset - Complete Fresh Start

Write-Host "NUCLEAR RESET - This will completely reset everything..." -ForegroundColor Red
Write-Host "This will:" -ForegroundColor Yellow
Write-Host "  1. Kill all processes" -ForegroundColor Yellow
Write-Host "  2. Delete node_modules" -ForegroundColor Yellow
Write-Host "  3. Delete package-lock.json" -ForegroundColor Yellow
Write-Host "  4. Delete all cache folders" -ForegroundColor Yellow
Write-Host "  5. Reinstall everything fresh" -ForegroundColor Yellow
Write-Host "  6. Start Expo clean" -ForegroundColor Yellow
Write-Host ""

$confirm = Read-Host "Continue? (y/n)"
if ($confirm -ne "y") {
    Write-Host "Cancelled." -ForegroundColor Red
    exit
}

Write-Host "`nStep 1: Killing all Node/Expo processes..." -ForegroundColor Cyan
Get-Process | Where-Object {$_.ProcessName -like "*expo*" -or $_.ProcessName -like "*node*"} | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

Write-Host "Step 2: Deleting node_modules..." -ForegroundColor Cyan
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force node_modules
}

Write-Host "Step 3: Deleting package-lock.json..." -ForegroundColor Cyan
if (Test-Path "package-lock.json") {
    Remove-Item package-lock.json
}

Write-Host "Step 4: Deleting all cache folders..." -ForegroundColor Cyan
if (Test-Path ".expo") {
    Remove-Item -Recurse -Force .expo
}
if (Test-Path ".expo-shared") {
    Remove-Item -Recurse -Force .expo-shared
}

Write-Host "Step 5: Clearing npm cache..." -ForegroundColor Cyan
npm cache clean --force

Write-Host "Step 6: Reinstalling all dependencies..." -ForegroundColor Cyan
npm install

Write-Host "Step 7: Installing missing peer dependencies..." -ForegroundColor Cyan
npm install react-native-screens@~4.16.0

Write-Host "`nStep 8: Starting Expo with clean slate..." -ForegroundColor Green
npx expo start --clear

Write-Host "`nNuclear reset complete! The Java error should be GONE!" -ForegroundColor Green
