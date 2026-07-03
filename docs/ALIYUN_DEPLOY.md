# 阿里云轻量服务器部署手册（study_library）

> 本文档基于 **2026-07** 实际部署过程整理，覆盖：购买配置、Docker 部署、数据库导入、跨域修复、常见问题与踩坑记录。  
> 项目目录：`studyJava` · 示例公网 IP：`47.103.211.176`（请替换为你的 IP）

---

## 目录

1. [架构与访问方式](#1-架构与访问方式)
2. [购买与初始化](#2-购买与初始化)
3. [环境准备（Docker）](#3-环境准备docker)
4. [上传代码与配置 .env](#4-上传代码与配置-env)
5. [启动服务](#5-启动服务)
6. [导入数据库](#6-导入数据库)
7. [跨域与 API 地址（重要）](#7-跨域与-api-地址重要)
8. [验收清单](#8-验收清单)
9. [日常更新代码（不用 GitHub）](#9-日常更新代码不用-github)
10. [可选：GitHub Actions 自动部署](#10-可选github-actions-自动部署)
11. [踩坑记录与解决方案](#11-踩坑记录与解决方案)
12. [命令速查](#12-命令速查)

---

## 1. 架构与访问方式

### 1.1 生产容器（本期推荐 4 个）

| 容器 | 作用 | 是否对外 |
|------|------|----------|
| `mysql` | 业务库 `study_library` | 否（仅 Docker 内网） |
| `redis` | 缓存、Refresh Token | 否 |
| `backend` | Spring Boot API :8080 | 可选（见下文 API 方案） |
| `frontend` | Nginx 静态页 :80 | 是 |

> **本期已禁用 Kafka / RabbitMQ**（减轻 2核2G 负载）。借还书核心功能不受影响。

### 1.2 推荐访问方式（同源反代，无跨域）

```text
浏览器 → http://公网IP/              前端
       → http://公网IP/api/...       API（Nginx 反代到 backend:8080）
```

`library-frontend/nginx.conf` 已配置：

```nginx
location /api/ {
    proxy_pass http://backend:8080/;
}
```

因此生产环境应设置：

```env
VITE_API_BASE_URL=http://你的公网IP/api
```

**不需要**对访客开放防火墙 8080，也 **不会** 触发浏览器跨域。

### 1.3 是否需要域名

**不需要。** 公网 IP 即可演示与答辩：

```text
http://47.103.211.176
账号：zhaoyun / 123456
```

---

## 2. 购买与初始化

### 2.1 正确规格（不要买错）

| 项 | 正确选择 | 错误示例 |
|----|----------|----------|
| 产品 | 轻量应用服务器 | — |
| 实例类型 | **通用型 2核2G / 40G** | 多公网IP型 2核0.5G（不适用） |
| 镜像 | Ubuntu 24.04（或 22.04）系统镜像 | 应用镜像（WordPress 等） |
| 地域 | 上海（或就近） | — |

### 2.2 防火墙（不是 ECS「安全组」）

轻量服务器在 **实例详情 → 防火墙** 中配置（不在列表页侧边栏的「防火墙模板」）。

| 端口 | 用途 | 是否必须 |
|------|------|----------|
| 22 | SSH | 是 |
| 80 | 前端 | 是 |
| 8080 | 后端直连 API | **否**（走 `/api` 时可不开放） |
| 443 | HTTPS | 可选（无域名可不启） |

### 2.3 初始化步骤

1. 控制台 **重置密码**（root）
2. Mac 终端 SSH：`ssh root@你的公网IP`
3. **建议立即加 swap**（2核2G 防 OOM 卡死）：

```bash
fallocate -l 2G /swapfile 2>/dev/null || dd if=/dev/zero of=/swapfile bs=1M count=2048
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
free -h
```

---

## 3. 环境准备（Docker）

### 3.1 安装 Docker（国内不要用 get.docker.com）

官方脚本在国内常失败：

```text
curl: (35) Recv failure: Connection reset by peer
```

**改用 apt：**

```bash
apt update && apt install -y git curl ca-certificates
apt install -y docker.io docker-compose-v2
systemctl enable docker && systemctl start docker
docker compose version
```

### 3.2 镜像加速（拉取 mysql/redis 等）

控制台获取阿里云镜像加速器地址，写入：

```bash
mkdir -p /etc/docker
cat > /etc/docker/daemon.json << 'EOF'
{
  "registry-mirrors": [
    "https://你的ID.mirror.aliyuncs.com",
    "https://docker.m.daocloud.io"
  ]
}
EOF
systemctl restart docker
```

若某个 tag 报 `not found`，可用 DaoCloud 直连拉取再打 tag：

```bash
docker pull docker.m.daocloud.io/library/redis:7-alpine
docker tag docker.m.daocloud.io/library/redis:7-alpine redis:7-alpine

docker pull docker.m.daocloud.io/library/mysql:8.0
docker tag docker.m.daocloud.io/library/mysql:8.0 mysql:8.0
```

---

## 4. 上传代码与配置 .env

### 4.1 `.env` 只在服务器上，不进 Git

```bash
cd ~/studyJava
cp .env.prod.example .env
nano .env
```

**生产推荐配置（IP 部署）：**

```env
PUBLIC_HOST=47.103.211.176

APP_CORS_ALLOWED_ORIGINS=http://47.103.211.176
VITE_API_BASE_URL=http://47.103.211.176/api

JWT_SECRET=随机至少32字符的密钥
MYSQL_ROOT_PASSWORD=强密码

FRONTEND_PORT=80
BACKEND_PORT=8080
```

> ⚠️ `APP_CORS_ALLOWED_ORIGINS` 不要写 `:80`（浏览器 Origin 通常不带 80 端口）。  
> ⚠️ `VITE_API_BASE_URL` 是 **构建时** 写入前端 JS 的，改后必须 **rebuild frontend**。

### 4.2 从 Mac 上传代码（rsync）

```bash
rsync -avz --progress \
  --exclude 'library-frontend/node_modules' \
  --exclude 'lesson06-spring/target' \
  --exclude '.git' \
  --exclude '.env' \
  /Users/mac/Documents/studyJava/ root@47.103.211.176:~/studyJava/
```

`scp` 若 `Connection closed`，可改用管道：

```bash
ssh root@47.103.211.176 'cat > ~/studyJava.tar.gz' < studyJava.tar.gz
```

---

## 5. 启动服务

### 5.1 首次构建（较慢，30～60 分钟）

构建镜像也可能需要 DaoCloud 拉基础镜像：

```bash
docker pull docker.m.daocloud.io/library/maven:3.9-eclipse-temurin-17
docker tag docker.m.daocloud.io/library/maven:3.9-eclipse-temurin-17 maven:3.9-eclipse-temurin-17

docker pull docker.m.daocloud.io/library/eclipse-temurin:17-jre
docker tag docker.m.daocloud.io/library/eclipse-temurin:17-jre eclipse-temurin:17-jre

docker pull docker.m.daocloud.io/library/node:20-alpine
docker tag docker.m.daocloud.io/library/node:20-alpine node:20-alpine

docker pull docker.m.daocloud.io/library/nginx:1.27-alpine
docker tag docker.m.daocloud.io/library/nginx:1.27-alpine nginx:1.27-alpine
```

### 5.2 分步启动（2核2G 强烈建议）

**不要**一次性 `up -d` 六个服务，容易 CPU/磁盘打满、SSH 卡死。

```bash
cd ~/studyJava

docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env down

docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d mysql redis
sleep 30

docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d backend frontend
sleep 30

docker compose -f docker-compose.yml -f docker-compose.prod.yml ps
```

### 5.3 确认 backend 启动成功

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml logs backend --tail 30
curl -s http://localhost:8080/actuator/health
```

应返回 `{"status":"UP"}`。

---

## 6. 导入数据库

### 6.1 从 Mac 上传备份

```bash
# Mac 上导出（若还没有）
mysqldump -h 127.0.0.1 -P 3306 -uroot -p \
  --set-gtid-purged=OFF study_library > ~/study_library_backup.sql

# 上传到服务器
ssh root@47.103.211.176 'cat > ~/study_library_backup.sql' < ~/study_library_backup.sql
```

### 6.2 去掉 GTID 行（避免 ERROR 3546）

```bash
sed '/SET @@GLOBAL.GTID_PURGED/d; /SET @@SESSION.SQL_LOG_BIN/d; /SET @MYSQLDUMP_TEMP_LOG_BIN/d' \
  ~/study_library_backup.sql > ~/backup_nogtid.sql
```

### 6.3 只开 MySQL 时导入（更稳）

```bash
cd ~/studyJava
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d mysql
sleep 30

docker cp ~/backup_nogtid.sql studyjava-mysql-1:/tmp/backup.sql
docker compose -f docker-compose.yml -f docker-compose.prod.yml \
  exec mysql bash -c "mysql -uroot -p你的密码 study_library < /tmp/backup.sql"

docker compose -f docker-compose.yml -f docker-compose.prod.yml \
  exec mysql mysql -uroot -p你的密码 -e \
  "USE study_library; SELECT username, role FROM sys_user LIMIT 3;"
```

再启动其余服务并重启 backend：

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d redis backend frontend
docker compose -f docker-compose.yml -f docker-compose.prod.yml restart backend
```

> ⚠️ `docker compose down -v` 会 **删除数据库卷**，仅在刻意清空时使用。

---

## 7. 跨域与 API 地址（重要）

### 7.1 问题现象

浏览器控制台：

```text
Access to XMLHttpRequest at 'http://IP:8080/auth/login' from origin 'http://IP'
has been blocked by CORS policy
```

原因：前端在 **80 端口**，API 在 **8080 端口**，浏览器视为不同源。

### 7.2 推荐方案：API 走 `/api`（同源）

| 配置项 | 值 |
|--------|-----|
| `VITE_API_BASE_URL` | `http://公网IP/api` |
| 防火墙 | 只需开放 **80** |
| CORS | 基本不再触发 |

修改 `.env` 后 **必须 rebuild frontend**：

```bash
cd ~/studyJava
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env build frontend
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d --force-recreate frontend
```

验证：

```bash
curl -s http://localhost/api/actuator/health
curl -s -X POST http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"zhaoyun","password":"123456"}'
```

### 7.3 备选方案：继续用 :8080

若坚持 `VITE_API_BASE_URL=http://IP:8080`：

1. 防火墙开放 **8080**
2. `APP_CORS_ALLOWED_ORIGINS=http://IP`（不要写 `:80`）
3. 改 `.env` 后 **`--force-recreate backend`**（`restart` 不会加载新环境变量）

```bash
curl -i -X OPTIONS http://公网IP:8080/auth/login \
  -H "Origin: http://公网IP" \
  -H "Access-Control-Request-Method: POST"
```

响应头应含 `Access-Control-Allow-Origin: http://公网IP`。

---

## 8. 验收清单

**服务器上：**

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml ps
curl -s http://localhost:8080/actuator/health
curl -s http://localhost/api/actuator/health
free -h
```

**Mac / 手机 4G：**

- [ ] http://公网IP 能打开登录页
- [ ] http://公网IP/api/actuator/health → UP
- [ ] `zhaoyun` / `123456` 登录成功
- [ ] 借书、还书正常
- [ ] F12 Network 中 API 请求地址为 `/api/...` 而非 `:8080`

**发给访客：**

```text
http://47.103.211.176
账号：zhaoyun  密码：123456
```

---

## 9. 日常更新代码（不用 GitHub）

### 9.1 Mac 同步代码

```bash
rsync -avz --progress \
  --exclude 'library-frontend/node_modules' \
  --exclude 'lesson06-spring/target' \
  --exclude '.git' --exclude '.env' \
  /Users/mac/Documents/studyJava/ root@47.103.211.176:~/studyJava/
```

### 9.2 服务器重建

```bash
ssh root@47.103.211.176
cd ~/studyJava

# 改了后端 Java
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env build backend
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d --force-recreate backend

# 改了前端或 .env 里 VITE_API_BASE_URL
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env build frontend
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d --force-recreate frontend
```

或使用脚本：

```bash
bash deploy/deploy.sh
```

---

## 10. 可选：GitHub Actions 自动部署

push 到 `main` 后自动 SSH 部署。详见：

- `.github/workflows/deploy.yml`
- `deploy/deploy.sh`

GitHub Secrets 需配置：`SERVER_HOST`、`SERVER_USER`、`SERVER_SSH_KEY`。

---

## 11. 踩坑记录与解决方案

### 11.1 买错实例规格

| 现象 | 原因 | 解决 |
|------|------|------|
| 选了多公网IP型 2核0.5G | 给代理/多 IP 场景用 | 改买 **通用型 2核2G 40G** |

### 11.2 找不到「安全组」

轻量服务器叫 **防火墙**，在 **实例详情页** 内，不在 ECS 安全组。

### 11.3 Docker 官方安装脚本失败

`get.docker.com` 在国内 Connection reset → 用 `apt install docker.io docker-compose-v2`。

### 11.4 镜像拉取 not found / timeout

| 现象 | 解决 |
|------|------|
| `apache/kafka:3.7.0 not found` | 换 tag 或 **注释 Kafka 服务**（本期已禁用） |
| `redis:7-alpine not found` | DaoCloud 拉取 + `docker tag` |
| 构建 backend 失败 | 拉 `maven`、`eclipse-temurin`、`node`、`nginx` 基础镜像 |

### 11.5 Kafka 一直 Waiting / CPU 100%

2核2G 跑 Kafka+RabbitMQ+MySQL+Java 会打满 CPU/磁盘 IOPS。

**解决：**

1. 加 **2G swap**
2. **分步** `up -d`（先 mysql/redis，再 backend/frontend）
3. **禁用 Kafka/RabbitMQ**（见 `docker-compose.yml` 注释）
4. 不用时 `docker compose down` 或控制台 **关机**

控制台可能告警：

- **云盘读写受限**：导入数据库 + 多容器同时启动导致 IOPS 打满
- **CPU 负载高**：Kafka 启动期正常现象；服务起来后会下降

### 11.6 SSH 无响应 / Connection timed out

| 现象 | 原因 | 解决 |
|------|------|------|
| SSH 卡住无密码提示 | 机器卡死 | 控制台 **重启** |
| `banner exchange` 超时 | sshd 无响应 | 重启 → 等 5 分钟 |
| scp Connection closed | 同上 | 用 `ssh 'cat > file' < local` 或 rsync |

### 11.7 数据库导入

| 错误 | 解决 |
|------|------|
| `service "mysql" is not running` | 先 `up -d mysql`，等 healthy |
| 导入卡住 / 终端假死 | 只开 mysql 再导入；用 `docker cp` + 容器内导入 |
| `GTID_PURGED cannot be changed` | `down -v` 清卷 + 去掉 GTID 行 + 重新导入 |
| 导出时加 `--set-gtid-purged=OFF` | 避免再次出现 |

### 11.8 跨域 CORS

| 错误 | 解决 |
|------|------|
| `No 'Access-Control-Allow-Origin'` | `APP_CORS_ALLOWED_ORIGINS=http://IP`（不带 :80） |
| 改了 .env 仍跨域 | 必须 `--force-recreate backend`，不是 `restart` |
| Mac 上 curl localhost:8080 | 测的是本机，不是云；应 curl **公网 IP** |
| `:8080` 外网连不上 | 防火墙未开 8080；**改用 `/api` 反代**（推荐） |

### 11.9 backend 启动失败（KafkaTemplate）

```text
Parameter 0 of constructor in com.study.BorrowKafkaProducer
required a bean of type KafkaTemplate
```

**原因：** 注释 MQ 时只加了 `// @Service`，**原来的 `@Service` 没删掉**，Spring 仍注册 Bean。

**解决：** 去掉 `BorrowKafkaProducer`、`BorrowMqProducer` 上的 `@Service`，rsync 后 **rebuild backend**。

### 11.10 swap 报错 Text file busy

说明 `/swapfile` 已存在或已启用：

```bash
free -h
swapon --show
```

若已有 2G Swap，无需重复创建。

### 11.11 在 Mac 上改 `.env`

`.env` 在 **服务器** `~/studyJava/.env`，不在 Mac。  
Mac 的 `sed -i` 语法也与 Linux 不同，**请 SSH 到服务器再改**。

---

## 12. 命令速查

```bash
# === SSH ===
ssh root@47.103.211.176

# === 状态 ===
cd ~/studyJava
docker compose -f docker-compose.yml -f docker-compose.prod.yml ps
free -h

# === 启动（4 服务） ===
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d mysql redis backend frontend

# === 重建 backend ===
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env build backend
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d --force-recreate backend

# === 重建 frontend（改 VITE_API_BASE_URL 后） ===
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env build frontend
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d --force-recreate frontend

# === 日志 ===
docker compose -f docker-compose.yml -f docker-compose.prod.yml logs backend --tail 50

# === 停止（保留数据） ===
docker compose -f docker-compose.yml -f docker-compose.prod.yml down

# === 验收 ===
curl -s http://localhost/api/actuator/health
curl -s -X POST http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"zhaoyun","password":"123456"}'
```

---

## 相关文档

- [DOCKER_DEPLOY.md](./DOCKER_DEPLOY.md) — 本地 Docker 与通用云部署说明
- [.env.prod.example](../.env.prod.example) — 生产环境变量模板
- [lesson06-spring/API.md](../lesson06-spring/API.md) — 接口文档

---

*最后更新：2026-07-03 · 基于阿里云轻量 2核2G Ubuntu 24.04 实际部署整理*
