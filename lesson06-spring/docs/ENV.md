# 环境变量说明

部署 `lesson06-spring` 后端与 `library-frontend` 前端时，可通过环境变量或 `application-local.yml` 覆盖下列配置。

## 后端（Spring Boot）

| 变量 | 说明 | 示例 |
|------|------|------|
| `JWT_SECRET` | JWT 签名密钥（至少 32 字符） | 随机 256bit 字符串 |
| `SPRING_DATASOURCE_URL` | MySQL JDBC URL | `jdbc:mysql://localhost:3306/study_library?...` |
| `SPRING_DATASOURCE_USERNAME` | 数据库用户名 | `root` |
| `SPRING_DATASOURCE_PASSWORD` | 数据库密码 | — |
| `SPRING_DATA_REDIS_HOST` | Redis 主机 | `localhost` / `redis`（Compose 内） |
| `SPRING_DATA_REDIS_PORT` | Redis 端口 | `6379` |
| `SPRING_KAFKA_BOOTSTRAP_SERVERS` | Kafka 地址（借还书事件，可选） | `localhost:9092` |
| `SPRING_RABBITMQ_HOST` | RabbitMQ 主机（借书通知，可选） | `localhost` / `rabbitmq`（Compose 内） |
| `APP_CORS_ALLOWED_ORIGINS` | 允许的前端来源，逗号分隔 | `http://localhost:5173` / `https://你的域名` |

Spring Boot 会自动将上述环境变量映射到 `application.yml` 中对应属性（如 `spring.datasource.url`）。

### CORS

开发环境前端默认 `http://localhost:5173`，已在 `CorsConfig` 中允许。生产部署时请按实际前端域名调整。

### Refresh Token（Redis）

- 键前缀：`refresh:token:`
- 默认有效期：7 天（见 `jwt.refresh-expiration-ms`）

### 数据库 Migration 顺序

在空库上依次执行 `scripts/migration/` 下脚本：

1. `001_add_category.sql`
2. `003_add_book_cover.sql`
3. `004_stock_deleted_borrow_days.sql`
4. `005_repair_stock_from_borrows.sql`
5. `006_book_cover_image_blob.sql`
6. `007_sys_user_enabled.sql`
7. `008_book_isbn_publisher.sql`
8. `009_audit_log.sql`
9. `010_book_review.sql`
10. `011_book_review_hidden.sql`
11. `012_review_moderation.sql`

### 运维端点

| 路径 | 说明 |
|------|------|
| `GET /actuator/health` | 健康检查（无需登录） |
| `GET /actuator/info` | 应用信息 |
| `GET /swagger-ui.html` | OpenAPI 文档 UI |
| `GET /v3/api-docs` | OpenAPI JSON |

## 前端（Vite）

| 变量 | 说明 | 示例 |
|------|------|------|
| `VITE_API_BASE_URL` | 后端 API 基址（构建时注入） | `http://localhost:8080` |

Docker 构建示例：

```bash
docker build --build-arg VITE_API_BASE_URL=http://localhost:8080 -t library-frontend ./library-frontend
```

## Docker Compose 快速启动

完整步骤见项目根目录 **[docs/DOCKER_DEPLOY.md](../../docs/DOCKER_DEPLOY.md)**（含数据库导入、改代码后更新、排错）。

```bash
# 项目根目录
docker compose up --build -d
```

- 前端：http://localhost:5173
- 后端：http://localhost:8080
- Swagger：http://localhost:8080/swagger-ui.html

**注意：** Compose 已包含 **MySQL、Redis、RabbitMQ、Kafka**。借书流程会向 RabbitMQ / Kafka 发消息，需保证对应容器 healthy，且环境变量使用服务名 `rabbitmq`、`kafka`（不能写 `localhost`）。

**云服务器生产部署**见 [docs/DOCKER_DEPLOY.md](../../docs/DOCKER_DEPLOY.md) 第 12 章，使用 `docker-compose.prod.yml` + `.env`。
