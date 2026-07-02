# lesson06-spring · 简单版图书管理后端

Spring Boot 3 + MyBatis + JWT 的图书借阅 REST API。Part A 后端规范化已完成（2026-06-26）。

---

## 环境要求

| 组件 | 版本/说明 |
|------|-----------|
| JDK | 17+ |
| Maven | 3.8+ |
| MySQL | 8.x，库名 `study_library` |
| Redis | 6.x+（缓存 + JWT 无关，缓存用） |
| RabbitMQ / Kafka | 可选，不影响主流程登录/借还 |

---

## 快速启动

### 1. 本地敏感配置

复制并编辑（此文件已在 `.gitignore`，勿提交）：

`src/main/resources/application-local.yml`

```yaml
spring:
  datasource:
    password: <你的 MySQL 密码>
  profiles:
    active: dev   # 可选：开启 demo 接口

jwt:
  secret: study-library-jwt-secret-key-at-least-32-chars!!
```

### 2. 编译运行

```bash
cd lesson06-spring
mvn clean compile
mvn spring-boot:run
```

默认端口：**8080**

### 2.1 数据库迁移（图书分类，首次执行）

```bash
mysql -uroot -p study_library < scripts/migration/001_add_category.sql
```

会创建 `category` 表、给 `book` 增加 `category_id`，并插入默认分类（文学 / 科技 / 历史 / 未分类）。

### 3. 健康检查

```bash
curl -s http://localhost:8080/books | python3 -c "import sys,json; print(json.load(sys.stdin)['code'])"
# 预期输出：0
```

---

## 测试账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | 123456 | 管理员 |
| zhaoyun | 123456 | 读者（赵云） |

密码在库中为 BCrypt 哈希；明文为 `123456`。

---

## 联调命令（DoD 精简版）

```bash
BASE=http://localhost:8080

# 登录
ADMIN_TOKEN=$(curl -s -X POST $BASE/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"123456"}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['token'])")

READER_TOKEN=$(curl -s -X POST $BASE/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"zhaoyun","password":"123456"}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['token'])")

# 书单（无需 Token）
curl -s $BASE/books

# 增书（admin）
curl -s -X POST $BASE/book \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"id":88,"title":"测试书","author":"作者A"}'

# 借书（读者，只传 bookId）
curl -s -X POST $BASE/borrow \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $READER_TOKEN" \
  -d '{"bookId":1}'

# 我的借阅
curl -s $BASE/borrows/mine -H "Authorization: Bearer $READER_TOKEN"
```

完整 14 项验收见流程文档 **阶段 7** 或 [API.md](API.md)。

---

## 项目结构（Part A 完成后）

```text
com.study
├── StudyApplication.java
├── config/                 Security、Redis、Password
├── common/                 ApiResponse、异常
├── security/               JWT
├── presentation/
│   ├── auth/               登录
│   ├── book/               图书 Controller、VO、DTO
│   ├── borrow/             借还 Controller、DTO
│   └── dev/                demo（@Profile("dev")）
├── application/
│   ├── book/               BookService
│   └── borrow/             BorrowApplicationService
└── infrastructure/         Borrow 持久化等
```

---

## dev 演示接口（可选）

`spring.profiles.active=dev` 时启用，**需带 Token**（阶段 6 已从公开白名单移除）：

| 方法 | 路径 |
|------|------|
| GET | `/hello` |
| GET | `/redis-test` |
| GET | `/borrows/recent` |
| GET | `/book/hash/{id}` |
| GET | `/books/rank` |
| GET | `/book/object/{id}` |
| … | 见 `DevDemoController` |

未启用 `dev` profile 时，上述路径返回 **404**。

---

## 相关文档

| 文档 | 说明 |
|------|------|
| [API.md](API.md) | 正式接口请求/响应 |
| [../lesson06-spring-规范化与前端对接流程.md](../lesson06-spring-规范化与前端对接流程.md) | 规范化阶段 0～8 |
| [../DAY19-JWT用法与链路说明.md](../DAY19-JWT用法与链路说明.md) | JWT 链路复习 |

---

## Part B（未开始）

前端对接前需在后端增加 **CORS**（`http://localhost:5173` 等），见流程文档阶段 9。
