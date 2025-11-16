Write-Host "Setting up Student Feedback System..." -ForegroundColor Green

Write-Host "Installing Backend Dependencies..." -ForegroundColor Yellow
Set-Location backend
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to install backend dependencies" -ForegroundColor Red
    exit 1
}

Write-Host "Installing Frontend Dependencies..." -ForegroundColor Yellow
Set-Location ..\frontend
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to install frontend dependencies" -ForegroundColor Red
    exit 1
}

Set-Location ..
Write-Host "Setup complete!" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Start MongoDB service" -ForegroundColor White
Write-Host "2. cd backend && npm run dev" -ForegroundColor White
Write-Host "3. cd frontend && npm run dev" -ForegroundColor White