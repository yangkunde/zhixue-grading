@echo off
title Check Setup - ZhiXue Grading
color 0B

echo ========================================
echo    Check Setup - ZhiXue Grading
echo ========================================
echo.
echo This window will NOT close automatically
echo.

REM Show current directory
echo [Current Directory]
cd
echo.

REM List files in current directory
echo [Files in Current Directory]
dir /b
echo.

REM Check if key files exist
echo [Check Key Files]
if exist "package.json" (
    echo [OK] package.json exists
) else (
    echo [FAIL] package.json NOT found
)

if exist "src" (
    echo [OK] src folder exists
) else (
    echo [FAIL] src folder NOT found
)

if exist "start-service.bat" (
    echo [OK] start-service.bat exists
) else (
    echo [FAIL] start-service.bat NOT found
)
echo.

REM Check Node.js
echo [Check Node.js]
where node >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Node.js installed
    node --version
) else (
    echo [FAIL] Node.js NOT found
    echo    Please install from: https://nodejs.org/
)
echo.

REM Check pnpm
echo [Check pnpm]
where pnpm >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] pnpm installed
    pnpm --version
) else (
    echo [FAIL] pnpm NOT found
    echo    Install command: npm install -g pnpm
)
echo.

REM Check coze
echo [Check coze CLI]
where coze >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] coze CLI installed
    coze --version
) else (
    echo [FAIL] coze CLI NOT found
    echo.
    echo    MAIN PROBLEM FOUND:
    echo    coze CLI is not installed on your computer
    echo.
    echo    SOLUTION:
    echo    Please run the cloud deployment solution
)
echo.

REM Check port
echo [Check Port 5000]
netstat -ano | findstr ":5000" | findstr "LISTENING" >nul
if %errorlevel% equ 0 (
    echo [WARN] Port 5000 is already in use
    netstat -ano | findstr ":5000" | findstr "LISTENING"
) else (
    echo [OK] Port 5000 is available
)
echo.

echo ========================================
echo    Diagnosis Complete
echo ========================================
echo.

if exist "package.json" (
    echo [OK] Your project files seem complete
    echo.
    echo MAIN ISSUE:
    echo    coze CLI is not installed
    echo.
) else (
    echo [FAIL] Your project files are INCOMPLETE
    echo.
    echo ISSUE:
    echo    Missing package.json file
    echo    This means:
    echo    1. Incomplete download
    echo    2. Extraction error
    echo    3. This is not a full project
    echo.
    echo    SOLUTION:
    echo    Please re-download the complete project files
)
echo.

echo ========================================
echo    Solutions
echo ========================================
echo.

echo Solution 1: Cloud Deployment (RECOMMENDED)
echo   - No local installation needed
echo   - Works on any device
echo   - I can deploy backend to cloud server
echo   - You just need to change API URL in userscript
echo.

echo Solution 2: Download Complete Project
echo   - If package.json is missing
echo   - Redownload the complete project
echo.

echo Solution 3: Manual Testing
echo   - Send me screenshots of answer sheets
echo   - I will grade them manually
echo   - Not automated
echo.

echo ========================================
echo.
echo Please COPY ALL the text above and send it to me
echo I will provide the exact solution based on your situation
echo.
echo Press any key to exit...
pause >nul
