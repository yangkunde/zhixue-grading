#!/bin/bash

echo "========================================"
echo "   正在启动智学网阅卷后端服务..."
echo "========================================"
echo ""

# 检查服务是否已经在运行
if ss -lptn 'sport = :5000' 2>/dev/null | grep -q LISTEN; then
    echo "✅ 后端服务已经在运行中！"
    echo ""
    echo "服务信息："
    ss -lptn 'sport = :5000'
    echo ""
    echo "📱 现在可以直接去智学网页面使用阅卷功能了！"
    echo ""
    exit 0
fi

echo "⏳ 正在启动服务，请稍候..."

# 切换到项目目录
cd /workspace/projects

# 后台启动服务
coze dev > /app/work/logs/bypass/dev.log 2>&1 &

# 等待服务启动
echo ""
for i in {1..10}; do
    sleep 1
    echo -n "."

    # 检查服务是否启动成功
    if ss -lptn 'sport = :5000' 2>/dev/null | grep -q LISTEN; then
        echo ""
        echo ""
        echo "✅ 后端服务启动成功！"
        echo ""
        echo "📋 服务信息："
        ss -lptn 'sport = :5000'
        echo ""
        echo "🌐 API 地址：http://localhost:5000"
        echo ""
        echo "📱 现在可以去智学网页面使用阅卷功能了！"
        echo ""
        echo "💡 提示：如果需要停止服务，请运行: ./stop-service.sh"
        echo ""
        exit 0
    fi
done

echo ""
echo ""
echo "❌ 服务启动失败！"
echo ""
echo "请查看日志了解详情："
echo "tail -n 50 /app/work/logs/bypass/dev.log"
echo ""
exit 1
