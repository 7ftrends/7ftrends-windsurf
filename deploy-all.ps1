# Deploy all Edge Functions and apply migrations
# Run this from the project root

Write-Host "🚀 Deploying 7ftrends Admin Portal" -ForegroundColor Cyan
Write-Host ""

# Step 1: Apply database migrations
Write-Host "📊 Applying database migrations..." -ForegroundColor Yellow
Write-Host "Please run this SQL in Supabase SQL Editor:" -ForegroundColor Green
Write-Host "File: supabase/migrations/003_fix_rls_infinite_recursion.sql" -ForegroundColor Green
Write-Host ""
Read-Host "Press Enter after running the migration"

# Step 2: Deploy Edge Functions
Write-Host ""
Write-Host "☁️  Deploying Edge Functions..." -ForegroundColor Yellow

Write-Host "  → Deploying admin-whoami..." -ForegroundColor Cyan
npx supabase functions deploy admin-whoami

Write-Host "  → Deploying moderation-act..." -ForegroundColor Cyan
npx supabase functions deploy moderation-act

Write-Host "  → Deploying analytics-overview..." -ForegroundColor Cyan
npx supabase functions deploy analytics-overview

Write-Host "  → Deploying broadcast-send..." -ForegroundColor Cyan
npx supabase functions deploy broadcast-send

Write-Host ""
Write-Host "✅ Deployment complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Start dev server: npm run dev (in 7ftrends folder)" -ForegroundColor White
Write-Host "2. Open: http://localhost:3000/dashboard" -ForegroundColor White
Write-Host "3. Test all features" -ForegroundColor White
