@echo off
chcp 65001 >nul
title 智学网阅卷服务 - 环境检查
color 0B

echo ========================================
echo    检查运行环境...
echo ========================================
echo.

echo [1/4] 检查 Node.js...
where node >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Node.js 已安装
    node --version
) else (
    echo ❌ 未找到 Node.js
    echo    请先安装 Node.js: https://nodejs.org/
    echo    下载 LTS 版本即可
)
echo.

echo [2/4] 检查 pnpm 命令...
where pnpm >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ pnpm 已安装
    pnpm --version
) else (
    echo ❌ 未找到 pnpm
    echo    安装命令：npm install -g pnpm
)
echo.

echo [3/4] 检查 coze 命令...
where coze >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ coze CLI 已安装
    coze --version
) else (
    echo ❌ 未找到 coze CLI
    echo    这可能是因为：
    echo    - coze CLI 未安装
    echo    - coze CLI 未添加到系统 PATH
    echo.
    echo    安装方法：根据官方文档安装 coze CLI
)
echo.

echo [4/4] 检查端口 5000...
netstat -ano | findstr ":5000" | findstr "LISTENING" >nul
if %errorlevel% equ 0 (
    echo ⚠️  端口 5000 已被占用
    echo    占用信息：
    netstat -ano | findstr ":5000" | findstr "LISTENING"
) else (
    echo ✅ 端口 5000 可用
)
echo.

echo ========================================
echo    检查完成
echo ========================================
echo.
echo 如果所有检查都通过 ✅，可以运行 start-service.bat
echo 如果有失败项 ❌，请先解决相应问题
echo.
pause
