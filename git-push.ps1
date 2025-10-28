# Git Push Script for 7ftrends

Write-Host "Preparing to push 7ftrends to Git..." -ForegroundColor Cyan

# Check if git is initialized
if (-not (Test-Path ".git")) {
    Write-Host "Initializing Git repository..." -ForegroundColor Yellow
    git init
    Write-Host "Git initialized!" -ForegroundColor Green
}

# Add all files
Write-Host "`nStaging all files..." -ForegroundColor Yellow
git add .

# Show status
Write-Host "`nGit Status:" -ForegroundColor Yellow
git status

# Commit
$commitMessage = "Complete 7ftrends platform: Web admin + Mobile app + Phase 2 features"
Write-Host "`nCommitting with message: $commitMessage" -ForegroundColor Yellow
git commit -m $commitMessage

# Check if remote exists
$remoteExists = git remote | Select-String -Pattern "origin"

if (-not $remoteExists) {
    Write-Host "`nNo remote repository configured." -ForegroundColor Yellow
    Write-Host "Please add your GitHub repository URL:" -ForegroundColor Yellow
    Write-Host "git remote add origin https://github.com/yourusername/7ftrends.git" -ForegroundColor White
    Write-Host "`nThen run:" -ForegroundColor Yellow
    Write-Host "git push -u origin main" -ForegroundColor White
} else {
    # Push to remote
    Write-Host "`nPushing to remote repository..." -ForegroundColor Yellow
    
    # Check current branch
    $currentBranch = git branch --show-current
    
    if ($currentBranch -eq "master") {
        git branch -M main
        $currentBranch = "main"
    }
    
    git push -u origin $currentBranch
    
    Write-Host "`nSuccessfully pushed to origin/$currentBranch!" -ForegroundColor Green
}

Write-Host "`nDone!" -ForegroundColor Green
Write-Host "`nProject structure:" -ForegroundColor Cyan
Write-Host "- Web Admin: 7ftrends/" -ForegroundColor White
Write-Host "- Mobile App: mobile-app/" -ForegroundColor White
Write-Host "- Backend: supabase/" -ForegroundColor White
Write-Host "- Docs: *.md files" -ForegroundColor White
