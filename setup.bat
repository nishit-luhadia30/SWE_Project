@echo off
echo ========================================
echo Federated Crop Prediction - Setup
echo ========================================
echo.

echo Step 1: Installing frontend dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b 1
)
echo Frontend dependencies installed successfully!
echo.

echo Step 2: Installing server dependencies...
cd server
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install server dependencies
    cd ..
    pause
    exit /b 1
)
cd ..
echo Server dependencies installed successfully!
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Update src/config/firebase.js with your Firebase config
echo 2. Run: npm run dev
echo 3. Open: http://localhost:5173
echo.
echo For detailed instructions, see LOCALHOST_SETUP.md
echo.
pause
