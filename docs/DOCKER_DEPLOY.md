# study_library Docker 完整部署手册

本文档覆盖：**从零 Docker 部署**、**数据库导入**、**改代码后如何更新**、**验收与排错**。按顺序执行即可完成整套部署。

> 项目根目录：`/Users/mac/Documents/studyJava`（下文命令均在此目录执行）

---

## 1. 架构概览

```mermaid
flowchart LR
  Browser["浏览器 :5173"]
  FE["frontend\n(Nginx)"]
  BE["backend\n(Spring Boot :8080)"]
  MySQL["mysql :3306"]
  Redis["redis :6379"]
  RMQ["rabbitmq :5672"]
  Kafka["kafka :9092\n(仅 Docker 内网)"]

  Browser --> FE
  FE --> BE
  BE --> MySQL
  BE --> Redis
  BE --> RMQ
  BE --> Kafka
```

| 容器 | 镜像/构建 | 宿主机端口 | 作用 |
|------|-----------|------------|------|
| `mysql` | `mysql:8.0` | 3306 | 业务数据库 `study_library` |
| `redis` | `redis:7-alpine` | 6379 | 缓存、Refresh Token |
| `rabbitmq` | `rabbitmq:3-management-alpine` | 5672、15672 | 借书通知（**借书必需**） |
| `kafka` | `apache/kafka:3.7.0` | 无（仅内网） | 借还书事件（**借书必需**） |
| `backend` | 构建 `lesson06-spring/` | 8080 | REST API |
| `frontend` | 构建 `library-frontend/` | 5173 | React 静态页 |

**访问地址**

| 用途 | URL |
|------|-----|
| 前端 | http://localhost:5173 |
| 后端 API | http://localhost:8080 |
| Swagger | http://localhost:8080/swagger-ui.html |
| 健康检查 | http://localhost:8080/actuator/health |
| RabbitMQ 管理台 | http://localhost:15672（默认 guest/guest，视镜像策略） |

**测试账号**

| 用户名 | 密码 | 角色 |
|--------|------|------|
| `admin` | `123456` | 管理员 |
| `zhaoyun` | `123456` | 读者 |

---

## 2. 环境准备

### 2.1 必需软件

- **Docker Desktop**（macOS 已安装并启动）
- 可选：本机曾跑通过路线 A 时，需能导出 MySQL 备份

### 2.2 端口冲突处理（重要）

Docker 会占用 **3306、6379、5672、8080、5173**。若本机已通过 Homebrew 安装 MySQL/Redis，需先停止：

```bash
brew services stop mysql    # 释放 3306
brew services stop redis    # 若 6379 冲突
```

检查端口：

```bash
lsof -iTCP:3306 -sTCP:LISTEN
lsof -iTCP:8080 -sTCP:LISTEN
lsof -iTCP:5173 -sTCP:LISTEN
```

无输出表示端口可用。

> **说明**：Kafka 未映射到宿主机 9092，避免与本机 Kafka 冲突；后端在 Docker 网络内通过主机名 `kafka:9092` 连接。

---

## 3. 首次完整部署

### 3.1 克隆/进入项目

```bash
cd /Users/mac/Documents/studyJava
```

确认存在 `docker-compose.yml` 及子目录 `lesson06-spring/`、`library-frontend/`。

### 3.2 构建并启动全部服务

```bash
docker compose up --build -d
```

**首次构建较慢**（后端在容器内 `mvn package` 下载依赖，可能 30 分钟～2 小时，视网络而定）。可查看进度：

```bash
docker compose logs -f backend
```

等待所有服务就绪：

```bash
docker compose ps
```

期望：**6 个服务均为 Up**，且 `mysql`、`redis`、`rabbitmq`、`kafka` 显示 **(healthy)**。

### 3.3 导入数据库（必做）

Docker 首次启动只会创建**空库** `study_library`，没有 `sys_user`、图书等表数据，会导致登录/列表 500。

#### 方案 A：从本机 MySQL 导出再导入（推荐）

若路线 A 本机已有完整数据：

**① 停 Docker MySQL，启动本机 MySQL**

```bash
docker compose stop mysql
brew services start mysql
sleep 5
```

**② 导出（必须用 `-h 127.0.0.1`，避免 socket 报错）**

```bash
mysqldump -h 127.0.0.1 -P 3306 -uroot -p study_library > ~/study_library_backup.sql
ls -lh ~/study_library_backup.sql   # 应有几百 KB 以上
```

**③ 关本机 MySQL，再启 Docker MySQL**

```bash
brew services stop mysql
docker compose start mysql
# 等待 healthy
docker compose ps
```

**④ 导入 Docker MySQL**

```bash
docker compose exec -T mysql mysql -uroot -proot study_library < ~/study_library_backup.sql
```

**⑤ 验证**

```bash
docker compose exec mysql mysql -uroot -proot -e \
  "USE study_library; SELECT username, role FROM sys_user LIMIT 5;"
```

#### 方案 B：已有备份文件

若 `~/study_library_backup.sql` 已存在且大小正常，从 **3.3 ④** 开始即可。

#### 方案 C：空库 + Migration（仅适合有完整基础表结构时）

Migration 脚本在 `lesson06-spring/scripts/migration/`，**不能替代**初始建表与用户数据。若只有 migration 没有基础 schema，请仍用方案 A。

若有完整基础 dump，在 Docker MySQL 就绪后按顺序执行：

```bash
cd lesson06-spring
for f in scripts/migration/00*.sql scripts/migration/01*.sql; do
  echo ">>> $f"
  docker compose exec -T mysql mysql -uroot -proot study_library < "$f"
done
```

种子数据（可选）：

```bash
docker compose exec -T mysql mysql -uroot -proot study_library < scripts/seed/002_seed_100_books.sql
```

### 3.4 重启后端（导入后建议）

```bash
docker compose restart backend
```

### 3.5 首次部署验收

**基础设施**

```bash
docker compose ps
curl -s http://localhost:8080/actuator/health
# 期望：{"status":"UP"}
```

**接口**

```bash
curl -s http://localhost:8080/books | head -c 200
curl -s -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"123456"}'
# 期望：code 为 0，且返回 token
```

**浏览器**

1. 打开 http://localhost:5173  
2. 使用 `zhaoyun` / `123456` 登录  
3. 借一本书 → 应提示成功（若 500，见 [第 8 节](#8-常见问题)）  
4. 使用 `admin` 登录 → 可还书、管理评论  

**持久化（可选）**

```bash
docker compose restart backend frontend
# 刷新页面，确认刚才借阅记录仍在
```

---

## 4. 日常运维命令

```bash
# 查看状态
docker compose ps

# 查看日志（可加 -f 跟踪）
docker compose logs backend --tail 100
docker compose logs frontend --tail 50

# 停止（保留数据卷）
docker compose stop

# 启动
docker compose up -d

# 停止并删除容器（mysql_data 卷保留，数据不丢）
docker compose down

# ⚠️ 删除容器 + 数据卷（MySQL 数据清空，慎用）
docker compose down -v
```

---

## 5. 改代码后的更新流程

改代码后**必须重建对应镜像**，仅 `restart` 不会生效。

### 5.1 决策表

| 改动类型 | 需要重建 | 命令 |
|----------|----------|------|
| 后端 Java / `application.yml` | `backend` | 见 5.2 |
| 前端 React / 样式 / 路由 | `frontend` | 见 5.3 |
| 前后端都改 | 两者 | 见 5.4 |
| 新增 SQL migration | 通常不必重建 | 见 5.5 |
| 仅 `docker-compose.yml` 环境变量 | 对应服务 | 见 5.6 |
| 依赖变更（`pom.xml` / `package.json`） | 对应服务 + 建议 `--no-cache` | 见 5.2 / 5.3 |

### 5.2 仅改后端

```bash
cd /Users/mac/Documents/studyJava

# 重建并启动 backend（其他服务不动）
docker compose build backend
docker compose up -d backend

# 查看启动日志
docker compose logs -f backend
```

**本地先验证再打包（可选，更快反馈）**

```bash
cd lesson06-spring
mvn -q -DskipTests package
mvn spring-boot:run
```

确认无误后再 `docker compose build backend`。

**强制无缓存重建**（依赖或 Dockerfile 变更时）

```bash
docker compose build --no-cache backend
docker compose up -d backend
```

> 后端镜像构建会在容器内执行 `mvn package`，耗时较长，属正常现象。

### 5.3 仅改前端

前端 API 地址在**构建时**通过 `VITE_API_BASE_URL` 注入（见 `docker-compose.yml`）。本地 Docker 部署保持 `http://localhost:8080` 即可。

```bash
cd /Users/mac/Documents/studyJava

docker compose build frontend
docker compose up -d frontend
```

浏览器 **强制刷新**（Cmd+Shift+R）或清缓存，避免旧 JS 缓存。

**本地先验证（可选）**

```bash
cd library-frontend
npm run dev
# 访问 http://localhost:5173
```

### 5.4 前后端都改

```bash
cd /Users/mac/Documents/studyJava

docker compose build backend frontend
docker compose up -d backend frontend
```

或一次性：

```bash
docker compose up --build -d
```

### 5.5 新增数据库 Migration

在**已有数据**的 Docker MySQL 上追加执行新脚本，**不需要**重建 backend（除非代码依赖新字段且旧镜像未包含）。

```bash
cd /Users/mac/Documents/studyJava/lesson06-spring

# 示例：执行 012
docker compose exec -T mysql mysql -uroot -proot study_library \
  < scripts/migration/012_review_moderation.sql
```

验证：

```bash
docker compose exec mysql mysql -uroot -proot -e \
  "USE study_library; SHOW TABLES LIKE 'admin_notification';"
```

若 migration 与**新后端代码**配套，顺序为：

1. 先执行 SQL migration  
2. 再 `docker compose build backend && docker compose up -d backend`

### 5.6 修改 docker-compose.yml（环境变量 / 新增服务）

```bash
# 例如改了 SPRING_RABBITMQ_HOST 或新增 kafka
docker compose up -d
# 若改了 build 相关，加 --build
docker compose up --build -d backend
```

### 5.7 改代码后的标准验收

每次更新后至少检查：

```bash
curl -s http://localhost:8080/actuator/health
curl -s http://localhost:8080/books | head -c 100
```

浏览器：登录 → 借书 → 还书（admin）→ 刷新确认数据正确。

---

## 6. 推荐工作流（开发 → Docker 验证）

```text
1. 本机路线 A 开发调试（mvn spring-boot:run + npm run dev）
      ↓
2. 功能稳定后提交代码
      ↓
3. docker compose build [backend|frontend]
      ↓
4. docker compose up -d
      ↓
5. 按第 3.5 / 5.7 节验收
      ↓
6. 答辩 / 演示前：docker compose ps 截图 + 核心流程截图
```

**混合模式（省时间）**：只 Docker 跑 `mysql` + `redis` + `rabbitmq` + `kafka`，本机跑前后端：

```bash
docker compose up -d mysql redis rabbitmq kafka
cd lesson06-spring && mvn spring-boot:run
cd library-frontend && npm run dev
```

本机 `application-local.yml` 中数据库指向 `localhost:3306` 即可。

---

## 7. 配置文件说明

| 文件 | 作用 |
|------|------|
| `docker-compose.yml` | 六服务编排、环境变量、端口 |
| `lesson06-spring/Dockerfile` | 后端多阶段：Maven 构建 → JRE 运行 |
| `library-frontend/Dockerfile` | Node 构建 → Nginx 托管 |
| `library-frontend/nginx.conf` | SPA 路由、可选 `/api/` 反代 |
| `lesson06-spring/docs/ENV.md` | 环境变量详细说明 |
| `lesson06-spring/scripts/migration/*.sql` | 数据库增量脚本 |

**Docker 后端关键环境变量**（已在 compose 中配置，一般无需改）

```yaml
SPRING_DATASOURCE_URL: jdbc:mysql://mysql:3306/study_library?...
SPRING_DATASOURCE_USERNAME: root
SPRING_DATASOURCE_PASSWORD: root
SPRING_DATA_REDIS_HOST: redis
SPRING_RABBITMQ_HOST: rabbitmq          # 必须是服务名，不能写 localhost
SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:9092
SPRING_KAFKA_LISTENER_AUTO_STARTUP: "false"
SPRING_RABBITMQ_LISTENER_SIMPLE_AUTO_STARTUP: "false"
JWT_SECRET: study-library-docker-jwt-secret-key-at-least-32-chars!!
```

**前端构建参数**

```yaml
VITE_API_BASE_URL: http://localhost:8080   # 浏览器访问后端的地址
```

若部署到服务器，改为实际域名，例如 `https://api.example.com`，并重建 frontend。

---

## 8. 常见问题

### 8.1 登录正常，借书 500

**原因**：借书流程会发 RabbitMQ / Kafka 消息；Compose 未启动对应服务，或环境变量仍指向 `localhost`。

**处理**：

```bash
docker compose ps   # 确认 rabbitmq、kafka 均为 healthy
docker compose logs backend --tail 50 | grep -i "Amqp\|Kafka\|borrow"
```

确保 `docker-compose.yml` 中有 `rabbitmq`、`kafka` 服务，且：

- `SPRING_RABBITMQ_HOST: rabbitmq`
- `SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:9092`

然后：

```bash
docker compose up -d rabbitmq kafka backend
```

### 8.2 `Can't connect to local MySQL server through socket`

本机 MySQL 未启动。导出备份时用 TCP：

```bash
mysqldump -h 127.0.0.1 -P 3306 -uroot -p study_library > ~/study_library_backup.sql
```

### 8.3 3306 端口被占用

```bash
brew services stop mysql
docker compose up -d mysql
```

本机与 Docker **不能同时**占用 3306。

### 8.4 `/books` 或登录 500，health 为 DOWN

数据库未导入或表不存在：

```bash
docker compose exec mysql mysql -uroot -proot -e \
  "USE study_library; SHOW TABLES;"
```

无 `sys_user` 等表 → 回到 [3.3 导入数据库](#33-导入数据库必做)。

### 8.5 后端构建极慢

Docker 内首次 `mvn package` 需下载依赖。可：

- 保持 Docker Desktop 网络畅通  
- 先用本机 `mvn package` 确认能编译  
- 避免频繁 `docker compose build --no-cache backend`

### 8.6 前端改了但页面没变化

```bash
docker compose build frontend
docker compose up -d frontend
```

浏览器 Cmd+Shift+R 强刷。

### 8.7 后端日志大量 Kafka / RabbitMQ 警告

Consumer 连不上时的重试日志。已设置 `LISTENER_AUTO_STARTUP=false` 减少干扰；只要借还书成功可忽略。若要彻底干净，需保证对应中间件 healthy。

### 8.8 清空重来（开发环境）

```bash
docker compose down -v          # 删除 mysql 数据卷
docker compose up --build -d
# 重新执行 3.3 导入数据库
```

---

## 9. 答辩 / 演示检查清单

- [ ] `docker compose ps`：6 服务 Up，4 个中间件 healthy  
- [ ] `curl http://localhost:8080/actuator/health` → UP  
- [ ] http://localhost:5173 登录成功  
- [ ] 读者借书、管理员还书成功  
- [ ] `docker compose restart backend` 后数据仍在  
- [ ] （可选）Swagger、评论审核、铃铛通知演示  

---

## 10. 一键命令速查

```bash
# === 首次部署 ===
cd /Users/mac/Documents/studyJava
brew services stop mysql
docker compose up --build -d
docker compose exec -T mysql mysql -uroot -proot study_library < ~/study_library_backup.sql
docker compose restart backend

# === 改后端 ===
docker compose build backend && docker compose up -d backend

# === 改前端 ===
docker compose build frontend && docker compose up -d frontend

# === 执行新 migration ===
docker compose exec -T mysql mysql -uroot -proot study_library < lesson06-spring/scripts/migration/0XX_xxx.sql

# === 验收 ===
docker compose ps
curl -s http://localhost:8080/actuator/health
curl -s -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"123456"}'
```

---

## 11. 相关文档

- [lesson06-spring/docs/ENV.md](../lesson06-spring/docs/ENV.md) — 环境变量明细  
- [lesson06-spring/README.md](../lesson06-spring/README.md) — 本机开发启动  
- [lesson06-spring/API.md](../lesson06-spring/API.md) — 接口说明  

---

## 12. 云服务器部署（公网访问）

本章说明如何把应用部署到 **阿里云 / 腾讯云 / 华为云** 等 VPS，让任何人通过公网 IP 或域名访问。

### 12.1 架构（生产）

```mermaid
flowchart TB
  User["访客浏览器"]
  SG["云安全组\n开放 80 / 8080 / 22"]
  FE["frontend :80"]
  BE["backend :8080"]
  Internal["mysql / redis / rabbitmq / kafka\n仅 Docker 内网"]

  User --> SG --> FE
  User --> SG --> BE
  FE --> BE
  BE --> Internal
```

| 对比本地 | 云服务器 |
|----------|----------|
| `localhost` | 公网 IP 或域名 |
| 中间件端口可映射到本机 | **不应对外**开放 3306/6379 等 |
| CORS / API 地址写死 localhost | 必须通过 **环境变量** 配置 |

项目已提供：

| 文件 | 作用 |
|------|------|
| `docker-compose.prod.yml` | 关闭中间件对外端口，注入生产环境变量 |
| `.env.prod.example` | 环境变量模板，复制为 `.env` 后修改 |
| `deploy/nginx-https.example.conf` | 可选：Nginx + HTTPS 双域名反代 |

---

### 12.2 购买与初始化服务器

**推荐配置（毕设/demo 够用）**

| 项 | 建议 |
|----|------|
| 系统 | Ubuntu 22.04 LTS |
| CPU / 内存 | 2 核 4 GB 及以上 |
| 磁盘 | 40 GB+ |
| 带宽 | 3 Mbps+ |

**安全组入站规则（必配）**

| 端口 | 用途 |
|------|------|
| 22 | SSH 登录 |
| 80 | 前端（`FRONTEND_PORT=80` 时） |
| 8080 | 后端 API |
| 5173 | 仅当 `FRONTEND_PORT=5173` 时需要 |

**不要**对 `0.0.0.0/0` 开放：3306、6379、5672、9092。

**SSH 登录后安装 Docker**

```bash
# Ubuntu 示例
sudo apt update && sudo apt install -y git curl
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
# 重新登录 SSH 使 docker 组生效
docker compose version
```

---

### 12.3 上传项目到服务器

**方式 A：Git（推荐）**

```bash
cd ~
git clone <你的仓库地址> studyJava
cd studyJava
```

**方式 B：本机 scp 打包上传**

```bash
# 在本机 Mac 执行（排除 node_modules、target）
cd /Users/mac/Documents
tar czf studyJava.tar.gz \
  --exclude=studyJava/library-frontend/node_modules \
  --exclude=studyJava/lesson06-spring/target \
  studyJava
scp studyJava.tar.gz root@你的公网IP:~/
# 在服务器：
ssh root@你的公网IP
tar xzf studyJava.tar.gz && cd studyJava
```

---

### 12.4 配置生产环境变量

```bash
cd ~/studyJava
cp .env.prod.example .env
vim .env   # 或 nano .env
```

**示例：仅用公网 IP（无域名）**

假设公网 IP 为 `123.456.789.012`，前端映射 80 端口：

```env
PUBLIC_HOST=123.456.789.012

APP_CORS_ALLOWED_ORIGINS=http://123.456.789.012
VITE_API_BASE_URL=http://123.456.789.012:8080

JWT_SECRET=随机生成至少32字符的密钥-xxxxxx
MYSQL_ROOT_PASSWORD=强密码-xxxxxx

FRONTEND_PORT=80
BACKEND_PORT=8080
```

> **关键**：`VITE_API_BASE_URL` 是构建时写入前端 JS 的，必须是**访客浏览器能访问**的地址，不能写 `localhost` 或 Docker 内部主机名 `backend`。

> **关键**：`APP_CORS_ALLOWED_ORIGINS` 必须与访客打开前端的 URL **完全一致**（含协议、域名、端口；80 端口可省略 `:80` 视浏览器而定，建议与实测一致）。

---

### 12.5 构建并启动（生产 Compose）

```bash
cd ~/studyJava
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up --build -d
```

首次构建约 30～120 分钟，查看进度：

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml logs -f backend
```

确认状态：

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml ps
```

---

### 12.6 导入数据库

**把本机备份传到服务器**

```bash
# 在本机 Mac
scp ~/study_library_backup.sql root@123.456.789.012:~/
```

**在服务器导入**

```bash
cd ~/studyJava
docker compose -f docker-compose.yml -f docker-compose.prod.yml \
  exec -T mysql mysql -uroot -p"${MYSQL_ROOT_PASSWORD}" study_library \
  < ~/study_library_backup.sql
```

若 `.env` 里 `MYSQL_ROOT_PASSWORD` 未 export 到 shell，可直接写密码：

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml \
  exec -T mysql mysql -uroot -p你的密码 study_library < ~/study_library_backup.sql
```

验证：

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml \
  exec mysql mysql -uroot -p你的密码 -e \
  "USE study_library; SELECT username, role FROM sys_user;"
```

重启后端：

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml restart backend
```

---

### 12.7 公网验收

在**手机 4G 网络**（不要连服务器同 VPC 内网）打开：

```
http://123.456.789.012          # 前端（FRONTEND_PORT=80）
http://123.456.789.012:8080/actuator/health   # 后端
```

命令行：

```bash
curl -s http://123.456.789.012:8080/actuator/health
curl -s -X POST http://123.456.789.012:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"123456"}'
```

浏览器：登录 → 借书 → 还书。

**发给别人的链接**

```
http://123.456.789.012
```

账号：`zhaoyun` / `123456`

---

### 12.8 绑定域名 + HTTPS（可选，推荐答辩）

**1. 域名 DNS 解析**

| 记录 | 类型 | 值 |
|------|------|-----|
| `library.example.com` | A | 服务器公网 IP |
| `api.library.example.com` | A | 服务器公网 IP |

**2. 修改 `.env` 并重建**

```env
APP_CORS_ALLOWED_ORIGINS=https://library.example.com
VITE_API_BASE_URL=https://api.library.example.com
FRONTEND_PORT=5173
BACKEND_PORT=8080
```

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up --build -d frontend backend
```

**3. 安装 Nginx + Let's Encrypt**

```bash
sudo apt install -y nginx certbot python3-certbot-nginx
sudo cp deploy/nginx-https.example.conf /etc/nginx/sites-available/library
sudo vim /etc/nginx/sites-available/library   # 改 example.com 为你的域名
sudo ln -sf /etc/nginx/sites-available/library /etc/nginx/sites-enabled/
sudo certbot --nginx -d library.example.com -d api.library.example.com
sudo nginx -t && sudo systemctl reload nginx
```

访客访问：`https://library.example.com`

---

### 12.9 云上改代码后如何更新

与第 5 节相同，但命令统一加生产 compose 与 env 文件：

```bash
cd ~/studyJava
git pull   # 若用 Git

# 仅后端
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env build backend
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d backend

# 仅前端（改了页面或 .env 里 VITE_API_BASE_URL）
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env build frontend
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d frontend

# 改了 .env 中 CORS / JWT / 密码
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d
```

**改了 `VITE_API_BASE_URL` 或 `APP_CORS_ALLOWED_ORIGINS` 后必须 rebuild 对应镜像。**

---

### 12.10 生产安全清单

- [ ] 修改默认 `JWT_SECRET`、`MYSQL_ROOT_PASSWORD`
- [ ] 安全组仅开放 22 / 80 / 8080（或 443）
- [ ] 中间件 3306、6379 等不对公网开放
- [ ] 演示结束后可 `docker compose down` 关机省费用
- [ ] 不要把 `.env`、数据库备份提交到 Git

---

### 12.11 云上常见问题

| 现象 | 原因 | 处理 |
|------|------|------|
| 页面能开，登录失败 / Network Error | `VITE_API_BASE_URL` 仍是 localhost | 改 `.env` 后 `build frontend` |
| 登录 CORS 报错 | `APP_CORS_ALLOWED_ORIGINS` 与浏览器地址不一致 | 改 `.env` 后 `build backend` |
| 外网 timeout | 安全组未放行 80/8080 | 云控制台检查入站规则 |
| 借书 500 | rabbitmq/kafka 未 healthy | `docker compose ps`，看 backend 日志 |
| 构建 OOM | 内存不足 4GB | 升配或加 swap |

---

### 12.12 生产部署一键速查

```bash
# === 服务器上首次部署 ===
cd ~/studyJava
cp .env.prod.example .env && vim .env
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up --build -d
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec -T mysql \
  mysql -uroot -p你的密码 study_library < ~/study_library_backup.sql
docker compose -f docker-compose.yml -f docker-compose.prod.yml restart backend

# === 发给访客 ===
echo "http://$(grep PUBLIC_HOST .env | cut -d= -f2)"
```

---

*最后更新：2026-07-02 · 含本地 Docker 六服务 + 云服务器生产部署（第 12 章）*
