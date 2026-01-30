@echo off
chcp 65001 >nul
title 智学网阅卷服务 - 诊断模式
color 0C

echo ========================================
echo    智学网阅卷服务 - 诊断模式
echo ========================================
echo.
echo 此窗口不会自动关闭，请仔细查看错误信息
echo.

REM 显示当前目录
echo [当前目录]
cd
echo.

REM 显示当前目录的文件
echo [当前目录的文件]
dir /b
echo.

REM 检查关键文件是否存在
echo [检查关键文件]
if exist "start-service.bat" (
    echo ✅ start-service.bat
) else (
    echo ❌ start-service.bat (不存在)
)

if exist "stop-service.bat" (
    echo ✅ stop-service.bat
) else (
    echo ❌ stop-service.bat (不存在)
)

if exist "package.json" (
    echo ✅ package.json
) else (
    echo ❌ package.json (不存在 - 这是核心文件！)
)

if exist "src" (
    echo ✅ src 文件夹
) else (
    echo ❌ src 文件夹 (不存在 - 这是核心文件夹！)
)
echo.

REM 检查 Node.js
echo [检查 Node.js]
where node >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Node.js 已安装
    node --version
) else (
    echo ❌ 未找到 Node.js
    echo    请安装: https://nodejs.org/
)
echo.

REM 检查 pnpm
echo [检查 pnpm]
where pnpm >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ pnpm 已安装
    pnpm --version
) else (
    echo ❌ 未找到 pnpm
    echo    安装命令: npm install -g pnpm
)
echo.

REM 检查 coze 命令
echo [检查 coze CLI]
where coze >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ coze CLI 已安装
    coze --version
) else (
    echo ❌ 未找到 coze CLI
    echo.
    echo    这就是问题所在！
    echo.
    echo    你的电脑上没有安装 Coze CLI。
    echo    Coze CLI 是运行这个后端服务的必要工具。
    echo.
    echo    请继续往下看解决方案...
)
echo.

REM 检查端口
echo [检查端口 5000]
netstat -ano | findstr ":5000" | findstr "LISTENING" >nul
if %errorlevel% equ 0 (
    echo ⚠️  端口 5000 已被占用
    netstat -ano | findstr ":5000" | findstr "LISTENING"
) else (
    echo ✅ 端口 5000 可用
)
echo.

echo ========================================
echo    诊断完成
echo ========================================
echo.

if exist "package.json" (
    echo ✅ 你的项目文件看起来是完整的
    echo.
    echo 🔴 主要问题可能是：
    echo    1. 你的电脑上没有安装 Coze CLI
    echo    2. 或者 coze 命令没有添加到系统 PATH
    echo.
) else (
    echo ❌ 你的项目文件不完整！
    echo.
    echo    缺少 package.json 文件。
    echo    这说明：
    echo    1. 压缩包下载不完整
    echo    2. 或者解压时出错
    echo    3. 或者这不是完整的项目文件
    echo.
    echo    请重新下载完整的项目文件！
)
echo.

echo ========================================
echo    解决方案
echo ========================================
echo.

if not exist "package.json" (
    echo 方案 1: 重新下载完整的项目
    echo   - 确保下载的是完整的项目压缩包
    echo   - 解压后应该包含 package.json 文件
    echo.
)

echo 方案 2: 使用远程服务器（推荐）
echo   - 如果你有远程服务器或云主机
echo   - 我可以帮你把后端部署到服务器上
echo   - 然后你只需要修改油猴脚本的 API 地址
echo.

echo 方案 3: 安装 Coze CLI（如果项目文件完整）
echo   - 如果你有 package.json 文件
echo   - 可以尝试安装 Coze CLI
echo   - 但这可能比较复杂
echo.

echo ========================================
echo.
echo 请把上面所有的输出内容复制给我
echo 我会根据具体情况给你提供解决方案
echo.
echo 按任意键退出...
pause >nul
