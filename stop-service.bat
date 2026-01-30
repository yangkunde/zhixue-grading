@echo off
chcp 65001 >nul
title 智学网阅卷服务 - 停止

echo ========================================
echo    正在关闭智学网阅卷后端服务...
echo ========================================
echo.

REM 检查服务是否在运行
netstat -ano | findstr ":5000" | findstr "LISTENING" >nul
if %errorlevel% neq 0 (
    echo ℹ️  后端服务没有在运行
    echo.
    pause
    exit /b 0
)

echo 📋 当前运行的服务：
netstat -ano | findstr ":5000" | findstr "LISTENING"
echo.

REM 获取占用5000端口的进程ID
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5000" ^| findstr "LISTENING"') do (
    set PID=%%a
)

if defined PID (
    echo ⏳ 正在停止服务 (进程 ID: %PID%)...
    taskkill /PID %PID% /F >nul 2>&1

    REM 等待服务停止
    timeout /t 2 /nobreak >nul

    REM 再次检查
    netstat -ano | findstr ":5000" | findstr "LISTENING" >nul
    if %errorlevel% neq 0 (
        echo.
        echo ✅ 后端服务已成功关闭！
        echo.
    ) else (
        echo.
        echo ❌ 无法关闭服务，请手动处理
        echo.
    )
) else (
    echo.
    echo ⚠️  无法找到服务进程
    echo.
)

pause
