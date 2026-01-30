@echo off
title Test API Connection
color 0A

echo ========================================
echo    Test API Connection
echo ========================================
echo.

echo Testing connection to http://localhost:5000
echo.

curl -I http://localhost:5000

echo.
echo ========================================
echo.
if %errorlevel% equ 0 (
    echo [SUCCESS] API is running!
    echo.
    echo You can now use the grading service:
    echo 1. Open browser and go to zhiXue website
    echo 2. Click the blue button in bottom-left corner
    echo 3. Start grading!
) else (
    echo [FAIL] API is not running
    echo.
    echo Please contact me for help
)
echo.
echo Press any key to exit...
pause >nul
