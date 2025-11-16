@echo off
echo Installing Backend Dependencies...
cd backend
npm install
if %errorlevel% neq 0 (
    echo Failed to install backend dependencies
    pause
    exit /b 1
)

echo Installing Frontend Dependencies...
cd ..\frontend
npm install
if %errorlevel% neq 0 (
    echo Failed to install frontend dependencies
    pause
    exit /b 1
)

cd ..
echo Setup complete!
echo.
echo Next steps:
echo 1. Start MongoDB service
echo 2. cd backend ^&^& npm run dev
echo 3. cd frontend ^&^& npm run dev
pause