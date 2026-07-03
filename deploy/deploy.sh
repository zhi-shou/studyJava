#!/usr/bin/env bash
# 云服务器上执行：拉代码后重建并启动 Docker 服务
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

COMPOSE=(docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env)

if [[ ! -f .env ]]; then
  echo "ERROR: 缺少 .env，请先在服务器执行: cp .env.prod.example .env 并填写公网 IP 等配置"
  exit 1
fi

echo ">>> 构建 backend / frontend（首次或依赖变更可能较久）"
"${COMPOSE[@]}" build backend frontend

echo ">>> 启动服务（默认不启 Kafka / RabbitMQ，省 2核2G 资源）"
"${COMPOSE[@]}" up -d mysql redis backend frontend

echo ">>> 当前状态"
"${COMPOSE[@]}" ps

echo ">>> 健康检查"
sleep 5
curl -sf http://localhost:8080/actuator/health && echo || echo "WARN: backend health 未就绪，可稍后 docker compose logs backend --tail 50"

echo ">>> 部署完成"
