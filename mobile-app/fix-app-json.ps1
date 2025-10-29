# Fix app.json by using minimal configuration

Write-Host "Fixing app.json..." -ForegroundColor Cyan

# Backup current app.json
if (Test-Path "app.json") {
    Copy-Item "app.json" "app.json.backup"
    Write-Host "Created backup: app.json.backup" -ForegroundColor Yellow
}

# Use minimal app.json
Copy-Item "app.minimal.json" "app.json" -Force
Write-Host "Replaced with minimal app.json" -ForegroundColor Green

Write-Host "`nMinimal app.json contains:" -ForegroundColor Cyan
Get-Content "app.json"

Write-Host "`nNow try:" -ForegroundColor Green
Write-Host "  npx expo start --clear" -ForegroundColor White
