@echo off
chcp 65001 >nul
title 智学网阅卷服务 - 启动
color 0A

echo ========================================
echo    正在启动智学网阅卷后端服务...
echo ========================================
echo.

REM 检查是否在正确的目录
if not exist "start-service.bat" (
    echo ❌ 错误：请在正确的目录下运行此脚本
    echo    请确保此脚本和项目文件在同一个文件夹中
    echo.
    pause
    exit /b 1
)

echo ✅ 已找到项目文件
echo.

REM 检查 coze 命令是否可用
where coze >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误：未找到 coze 命令
    echo.
    echo 请确保：
    echo    1. 已安装 Coze CLI
    echo    2. coze 命令已添加到系统 PATH
    echo.
    echo 检查方法：在新的命令行窗口中输入 coze --help
    echo.
    pause
    exit /b 1
)

echo ✅ coze 命令可用
echo.

REM 检查服务是否已经在运行
netstat -ano | findstr ":5000" | findstr "LISTENING" >nul
if %errorlevel% equ 0 (
    echo ✅ 后端服务已经在运行中！
    echo.
    echo 📋 服务信息：
    netstat -ano | findstr ":5000" | findstr "LISTENING"
    echo.
    echo 📱 现在可以直接去智学网页面使用阅卷功能了！
    echo.
    echo 按任意键退出...
    pause >nul
    exit /b 0
)

echo ⏳ 正在启动服务，请稍候...
echo.
echo 启动命令：coze dev
echo.

REM 先测试 coze dev 命令是否能运行
coze --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误：coze 命令无法正常工作
    echo.
    echo 请检查 coze CLI 的安装状态
    echo.
    pause
    exit /b 1
)

REM 创建日志目录
if not exist "logs" mkdir logs

REM 启动服务（在新窗口中运行，这样可以看到实时输出）
echo.
echo 正在启动服务窗口...
echo.
start "智学网阅卷服务 - 运行中" cmd /k "coze dev"

REM 等待服务启动
set /a count=0
echo 等待服务启动...
:wait_loop
timeout /t 1 /nobreak >nul
set /a count+=1
echo - 检查中 (%count%/10)...

REM 检查服务是否启动成功
netstat -ano | findstr ":5000" | findstr "LISTENING" >nul
if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo ✅ 后端服务启动成功！
    echo ========================================
    echo.
    echo 📋 服务信息：
    netstat -ano | findstr ":5000" | findstr "LISTENING"
    echo.
    echo 🌐 API 地址：http://localhost:5000
    echo.
    echo 📱 现在可以去智学网页面使用阅卷功能了！
    echo.
    echo 💡 提示：
    echo    - 请不要关闭弹出的小黑窗口，关闭窗口服务也会停止
    echo    - 如果需要停止服务，请双击运行: stop-service.bat
    echo.
    echo 按任意键退出...
    pause >nul
    exit /b 0
)

if %count% lss 10 (
    goto wait_loop
)

echo.
echo ========================================
echo ❌ 服务启动失败或超时
echo ========================================
echo.
echo 可能的原因：
echo    1. coze dev 命令执行失败
echo    2. 端口 5000 被其他程序占用
echo    3. 依赖包未正确安装
echo.
echo 建议：
echo    1. 查看弹出的小黑窗口中的错误信息
echo    2. 尝试重新安装依赖：pnpm install
echo    3. 检查端口 5000 是否被占用
echo.
echo 按任意键退出...
pause >nul
exit /b 1
