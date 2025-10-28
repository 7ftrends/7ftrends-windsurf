# Clean up duplicate documentation files

$filesToDelete = @(
    "ACTUAL-FIXES-APPLIED.md",
    "ALL-ISSUES-FIXED.md",
    "COMPLETE-DEPLOYMENT.md",
    "DEPLOY-FIX.md",
    "FINAL-CHECKLIST.md",
    "FINAL-DEPLOYMENT-SUMMARY.md",
    "FINAL-MOBILE-SETUP.md",
    "FINAL-SETUP-INSTRUCTIONS.md",
    "FINAL-STATUS-AND-NEXT-STEPS.md",
    "GIT-PUSH-INSTRUCTIONS.md",
    "MOBILE-APP-COMPLETE-GUIDE.md",
    "MOBILE-APP-SETUP.md",
    "QUICK-FIX.md",
    "README-AUTH-FIX.md",
    "SUCCESS-SUMMARY.md",
    "TROUBLESHOOTING.md",
    "WEB-FIXES-AND-MOBILE-GUIDE.md"
)

foreach ($file in $filesToDelete) {
    if (Test-Path $file) {
        Remove-Item $file
        Write-Host "Deleted: $file" -ForegroundColor Yellow
    }
}

Write-Host "`nCleanup complete! Kept only essential docs:" -ForegroundColor Green
Write-Host "- README.md" -ForegroundColor Cyan
Write-Host "- COMPLETE-PROJECT-GUIDE.md" -ForegroundColor Cyan
Write-Host "- REMAINING-DEVELOPMENT.md" -ForegroundColor Cyan
Write-Host "- MOBILE-ARCHITECTURE.md" -ForegroundColor Cyan
Write-Host "- PHASE-2-DEVELOPMENT-PLAN.md" -ForegroundColor Cyan
Write-Host "- PHASE-2-IMPLEMENTATION-SUMMARY.md" -ForegroundColor Cyan
