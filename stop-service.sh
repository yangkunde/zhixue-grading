#!/bin/bash

echo "========================================"
echo "   正在关闭智学网阅卷后端服务..."
echo "========================================"
echo ""

# 检查服务是否在运行
if ! ss -lptn 'sport = :5000' 2>/dev/null | grep -q LISTEN; then
    echo "ℹ️  后端服务没有在运行"
    echo ""
    exit 0
fi

echo "📋 当前运行的服务："
ss -lptn 'sport = :5000'
echo ""

# 获取进程ID
PID=$(ss -lptn 'sport = :5000' 2>/dev/null | grep -oP 'pid=\K[0-9]+')

if [ -n "$PID" ]; then
    echo "⏳ 正在停止服务 (进程 ID: $PID)..."
    kill "$PID"

    # 等待服务停止
    for i in {1..5}; do
        sleep 1
        if ! ss -lptn 'sport = :5000' 2>/dev/null | grep -q LISTEN; then
            echo ""
            echo "✅ 后端服务已成功关闭！"
            echo ""
            exit 0
        fi
    done

    echo ""
    echo "⚠️  服务关闭超时，强制停止..."
    pkill -9 -f "next-server"
    sleep 1
fi

if ! ss -lptn 'sport = :5000' 2>/dev/null | grep -q LISTEN; then
    echo ""
    echo "✅ 后端服务已成功关闭！"
    echo ""
else
    echo ""
    echo "❌ 无法关闭服务，请手动处理"
    echo ""
fi
