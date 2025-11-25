@echo off
echo ========================================
echo Starting Aggregation Server
echo ========================================
echo.
echo Make sure you have:
echo 1. Created serviceAccountKey.json in server folder
echo 2. Updated database URL in server/aggregator.js
echo.
cd server
call npm start
