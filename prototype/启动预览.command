#!/bin/bash
cd "$(dirname "$0")"
echo "正在启动聚好吃原型预览..."
echo ""
echo "服务器地址："
echo "http://localhost:3000"
echo ""
echo "按 Ctrl+C 可以停止服务器"
echo ""
python3 -m http.server 3000
