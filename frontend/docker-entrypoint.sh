#!/bin/sh
# MelodyFlow 容器启动入口 - 输出访问信息后启动 Nginx
set -e

echo ""
echo "=============================================="
echo "  MelodyFlow Startup Success"
echo "=============================================="
echo "  Frontend: http://localhost:3000"
echo "  Music API: http://localhost:3001"
echo "=============================================="
echo ""

exec nginx -g "daemon off;"
