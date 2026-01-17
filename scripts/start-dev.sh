#!/bin/bash

# 聚好吃 - 开发环境启动脚本

echo "🍜 聚好吃 - 开发环境启动"
echo "================================"
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 未检测到 Node.js，请先安装 Node.js 18+"
    exit 1
fi

# 检查 pnpm
if ! command -v pnpm &> /dev/null; then
    echo "❌ 未检测到 pnpm，正在安装..."
    npm install -g pnpm
fi

echo "✅ 环境检查通过"
echo ""

# 检查依赖是否已安装
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖..."
    pnpm install
    echo ""
fi

# 检查数据库是否已初始化
if [ ! -f "prisma/dev.db" ]; then
    echo "🗄️  初始化数据库..."
    pnpm db:push
    pnpm db:generate
    pnpm db:seed
    echo ""
fi

echo "🚀 启动开发服务器..."
echo ""
echo "前台地址: http://localhost:3000"
echo "管理后台: http://localhost:3000/admin/login"
echo "默认账号: admin / admin123"
echo ""
echo "按 Ctrl+C 停止服务器"
echo "================================"
echo ""

# 启动开发服务器
pnpm dev
