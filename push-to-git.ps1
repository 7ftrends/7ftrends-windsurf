# Push to Git - Clean Version

Write-Host "Committing changes..." -ForegroundColor Cyan

git commit -m "feat: Complete 7ftrends platform - Web admin, Mobile app, Phase 2 features"

if ($LASTEXITCODE -eq 0) {
    Write-Host "Commit successful!" -ForegroundColor Green
    
    # Check if remote exists
    $remoteExists = git remote | Select-String -Pattern "origin"
    
    if (-not $remoteExists) {
        Write-Host "`nNo remote repository configured." -ForegroundColor Yellow
        Write-Host "Add your GitHub repository:" -ForegroundColor Yellow
        Write-Host "  git remote add origin https://github.com/yourusername/7ftrends.git" -ForegroundColor White
        Write-Host "`nThen push with:" -ForegroundColor Yellow
        Write-Host "  git push -u origin main" -ForegroundColor White
    } else {
        Write-Host "`nPushing to remote..." -ForegroundColor Yellow
        
        $currentBranch = git branch --show-current
        
        if ([string]::IsNullOrEmpty($currentBranch)) {
            Write-Host "No current branch. Creating main branch..." -ForegroundColor Yellow
            git checkout -b main
            $currentBranch = "main"
        }
        
        git push -u origin $currentBranch
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "`nSuccessfully pushed to origin/$currentBranch!" -ForegroundColor Green
        } else {
            Write-Host "`nPush failed. You may need to set up remote first:" -ForegroundColor Red
            Write-Host "  git remote add origin https://github.com/yourusername/7ftrends.git" -ForegroundColor White
            Write-Host "  git push -u origin main" -ForegroundColor White
        }
    }
} else {
    Write-Host "Commit failed or nothing to commit" -ForegroundColor Red
}

Write-Host "`nDone!" -ForegroundColor Cyan
