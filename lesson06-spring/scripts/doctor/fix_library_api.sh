#!/usr/bin/env bash
# 修复 /books 500、/categories 404：重启后端并清理图书相关 Redis 缓存
set -euo pipefail
cd "$(dirname "$0")/../.."

echo ">>> 清理图书 Redis 缓存..."
if command -v redis-cli >/dev/null 2>&1; then
  redis-cli DEL books::all >/dev/null 2>&1 || true
  redis-cli --scan --pattern 'book::*' 2>/dev/null | while read -r key; do
    redis-cli DEL "$key" >/dev/null 2>&1 || true
  done
  redis-cli --scan --pattern 'null:book:*' 2>/dev/null | while read -r key; do
    redis-cli DEL "$key" >/dev/null 2>&1 || true
  done
  echo "    缓存键已清理"
else
  echo "    未找到 redis-cli，请手动清理 books::all 与 book::*"
fi

echo ">>> 编译并启动后端（Ctrl+C 停止旧进程后再运行）..."
echo "    cd lesson06-spring && mvn spring-boot:run"
echo ""
echo ">>> 验证："
echo "    curl -s http://localhost:8080/categories"
echo "    curl -s http://localhost:8080/books | head -c 200"
