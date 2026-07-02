# lesson06-spring · 正式 API 文档

> **基址：** `http://localhost:8080`  
> **Part A 冻结日期：** 2026-06-26  
> **说明：** 下列为正式对外接口；demo 接口见 [README.md](README.md#dev-演示接口可选)

---

## 统一响应格式

多数接口返回：

```json
{
  "code": 0,
  "message": "success",
  "data": { }
}
```

| code | 含义 |
|------|------|
| `0` | 成功 |
| `400` | 参数校验失败 / 业务参数错误 |
| `401` | 未登录或 Token 无效 |
| `403` | 已登录但权限不足 |
| `404` | 资源不存在（如图书 id 不存在） |

**鉴权 Header（需要登录的接口）：**

```http
Authorization: Bearer <JWT>
```

所有正式接口均返回 `ApiResponse` 包装，无例外。

---

## 认证

### POST `/auth/login`

| 项 | 值 |
|----|-----|
| 登录 | 否 |
| 角色 | - |

**Request Body**

```json
{
  "username": "admin",
  "password": "123456"
}
```

**Response 200 · 成功**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "userId": 1,
    "username": "admin",
    "role": "ADMIN",
    "readerId": null,
    "displayName": "管理员",
    "token": "eyJhbGciOiJIUzM4NCJ9...",
    "refreshToken": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
  }
}
```

| 字段 | 说明 |
|------|------|
| token | Access Token，默认有效期 **1 天** |
| refreshToken | 刷新令牌，存 Redis，默认有效期 **7 天** |
| displayName | 顶栏展示名（管理员固定「管理员」，读者为 `reader.name`） |

**Response · 失败（密码错误）**

```json
{
  "code": 401,
  "message": "登录失败：用户名或密码错误",
  "data": null
}
```

**测试账号**

| 用户名 | 密码 | 角色 | readerId |
|--------|------|------|----------|
| admin | 123456 | ADMIN | null |
| zhaoyun | 123456 | READER | 1 |

---

### POST `/auth/register`

| 项 | 值 |
|----|-----|
| 登录 | 否 |
| 角色 | -（仅创建 READER） |

**Request Body**

```json
{
  "username": "newreader",
  "password": "123456",
  "name": "张三",
  "phone": "13800138000"
}
```

| 字段 | 必填 | 说明 |
|------|------|------|
| username | 是 | ≥3 字符，唯一 |
| password | 是 | ≥6 字符，BCrypt 存储 |
| name | 是 | 读者姓名/昵称 |
| phone | 否 | 手机号 |

**Response 200 · 成功**

与登录一致，返回 `token` + `refreshToken` + `displayName`，注册后自动登录。

**Response · 失败示例**

```json
{
  "code": 400,
  "message": "用户名已存在",
  "data": null
}
```

---

### POST `/auth/refresh`

| 项 | 值 |
|----|-----|
| 登录 | 否 |
| 角色 | - |

**Request Body**

```json
{
  "refreshToken": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

**Response 200 · 成功**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "token": "eyJhbGciOiJIUzM4NCJ9...",
    "refreshToken": "new-uuid-refresh-token"
  }
}
```

> 刷新成功后旧 refresh token 作废，需保存新 token 对。

---

### POST `/auth/logout`

| 项 | 值 |
|----|-----|
| 登录 | 否（Body 可选传 refreshToken） |
| 角色 | - |

**Request Body（可选）**

```json
{
  "refreshToken": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

**Response 200**

```json
{
  "code": 0,
  "message": "success",
  "data": "已退出登录"
}
```

---

### GET `/auth/me`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | 任意已登录用户 |

**Response 200**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "userId": 2,
    "username": "zhaoyun",
    "displayName": "赵云",
    "role": "READER",
    "readerId": 1,
    "name": "赵云",
    "phone": null
  }
}
```

---

### PUT `/auth/password`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | 任意已登录用户 |

**Request Body**

```json
{
  "oldPassword": "123456",
  "newPassword": "654321"
}
```

**Response 200 · 成功**

```json
{
  "code": 0,
  "message": "success",
  "data": "密码修改成功"
}
```

---

### PUT `/auth/profile`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | READER（需有 readerId） |

**Request Body**

```json
{
  "name": "张三",
  "phone": "13800138000"
}
```

**Response 200**：返回更新后的 `UserProfileVO`（同 `GET /auth/me`）。

---

### POST `/auth/reset-password`

| 项 | 值 |
|----|-----|
| 登录 | 否 |
| 角色 | - |

凭用户名 + 注册手机号**后四位**重置密码（无需邮件服务）。

**Request Body**

```json
{
  "username": "zhaoyun",
  "phoneSuffix": "8000",
  "newPassword": "654321"
}
```

**Response 200 · 成功**

```json
{
  "code": 0,
  "message": "success",
  "data": "密码重置成功，请使用新密码登录"
}
```

> 账号未绑定手机号或手机号不足 4 位时，需联系管理员重置。

---

## 管理员 · 用户

### GET `/admin/users/page`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

**Query 参数**

| 参数 | 默认 | 说明 |
|------|------|------|
| page | 1 | 页码 |
| size | 10 | 每页条数 |

**Response 200**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "id": 2,
        "username": "zhaoyun",
        "role": "READER",
        "readerId": 1,
        "name": "赵云",
        "phone": null,
        "displayName": "赵云"
      }
    ],
    "total": 1,
    "page": 1,
    "size": 10,
    "totalPages": 1
  }
}
```

---

### POST `/admin/users`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

管理员代建读者账号（与自助注册逻辑类似）。

**Request Body**

```json
{
  "username": "liubei",
  "password": "123456",
  "name": "刘备",
  "phone": ""
}
```

---

### POST `/admin/users/{id}/reset-password`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

**Request Body**

```json
{
  "newPassword": "123456"
}
```

---

### PUT `/admin/users/{id}`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

启用/禁用读者账号（管理员不可禁用）。

**Request Body**

```json
{
  "enabled": false
}
```

---

## 分类

### GET `/categories`

| 项 | 值 |
|----|-----|
| 登录 | 否 |
| 角色 | - |

**Response 200**

```json
{
  "code": 0,
  "message": "success",
  "data": [
    { "id": 1, "name": "文学", "sortOrder": 1 },
    { "id": 4, "name": "未分类", "sortOrder": 99 }
  ]
}
```

---

### POST `/category`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

**Request Body**

```json
{
  "name": "艺术",
  "sortOrder": 4
}
```

---

### PUT `/category/{id}`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

**Request Body** 同 POST。

---

### DELETE `/category/{id}`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

删除前会将该分类下的图书移至「未分类」。「未分类」本身不可删除。

---

## 图书

### GET `/books`

| 项 | 值 |
|----|-----|
| 登录 | 否 |
| 角色 | - |

**Query 参数（可选）**

| 参数 | 说明 |
|------|------|
| categoryId | 按分类筛选，如 `GET /books?categoryId=1` |

**Response 200**

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": 1,
      "title": "三国演义",
      "author": "罗贯中",
      "categoryId": 1,
      "categoryName": "文学",
      "hasCover": true,
      "stock": 3
    }
  ]
}
```

| 字段 | 说明 |
|------|------|
| hasCover | 是否有封面上传 |
| stock | 可借库存（总册数 − 未还借阅数） |

---

### GET `/books/rank`

| 项 | 值 |
|----|-----|
| 登录 | 否 |
| 角色 | - |

**Query 参数**

| 参数 | 说明 | 默认 |
|------|------|------|
| top | 返回 Top N（1–20） | `10` |

按 Redis 借阅热度（ZSet `book:rank:`，member 为 `bookId`）排序，返回完整 `BookVO` 列表。

**Response 200**

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": 1,
      "title": "三国演义",
      "author": "罗贯中",
      "hasCover": true,
      "stock": 2
    }
  ]
}
```

---

### GET `/books/page`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

**Query 参数**

| 参数 | 默认 | 说明 |
|------|------|------|
| page | 1 | 页码 |
| size | 10 | 每页条数 |
| categoryId | - | 可选，按分类筛选 |
| keyword | - | 可选，标题/作者/ISBN/出版社模糊搜索 |
| lowStock | - | 为 `true` 时仅返回库存 ≤ stockMax 的图书 |
| stockMax | 3 | 低库存阈值（配合 lowStock） |

**Response 200**：`PageResult<BookVO>`（含 `isbn`、`publisher` 等字段）。

---

### GET `/books/next-id`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

建议下一可用图书 id（管理台新建图书用）。

---

### GET `/books/deleted/page` · GET `/books/deleted`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

已软删图书分页 / 全量列表。

---

### POST `/book/{id}/restore`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

恢复已软删图书。

---

### GET `/book/{id}`

| 项 | 值 |
|----|-----|
| 登录 | 否 |
| 角色 | - |

**Response 200**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "title": "三国演义",
    "author": "罗贯中",
    "categoryId": 1,
    "categoryName": "文学",
    "hasCover": true,
    "stock": 3,
    "activeBorrowCount": 0
  }
}
```

| 字段 | 说明 |
|------|------|
| activeBorrowCount | 当前未归还借阅笔数（仅详情接口返回） |

**Response 404（书不存在）**

```json
{
  "code": 404,
  "message": "找不到 id=999 的图书",
  "data": null
}
```

---

### GET `/book/{id}/cover`

| 项 | 值 |
|----|-----|
| 登录 | 否 |
| 角色 | - |

返回封面二进制（`Content-Type` 为上传时的 MIME），无封面时 404。

---

### POST `/book/{id}/cover`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

**Content-Type:** `multipart/form-data`，字段名 `cover`，最大 1MB。

---

### POST `/book`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

**Request Body**

```json
{
  "id": 88,
  "title": "测试书",
  "author": "作者A",
  "categoryId": 2
}
```

| 字段 | 必填 | 说明 |
|------|------|------|
| id | 是 | 客户端指定主键 |
| title | 是 | 非空字符串 |
| author | 是 | 非空字符串 |
| categoryId | 否 | 分类 id；省略则归入「未分类」 |

**Response 200 · 成功**

```json
{
  "code": 0,
  "message": "success",
  "data": "添加成功：《测试书》"
}
```

**Response 403（读者 Token）**

```json
{
  "code": 403,
  "message": "权限不足",
  "data": null
}
```

---

### PUT `/book/{id}`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

**Request Body**

```json
{
  "title": "三国演义（改）",
  "author": "罗贯中",
  "categoryId": 1
}
```

| 字段 | 必填 | 说明 |
|------|------|------|
| title | 是 | 非空字符串 |
| author | 是 | 非空字符串 |
| categoryId | 否 | 传入则更新分类 |

**Response 200 · 成功**

```json
{
  "code": 0,
  "message": "success",
  "data": "更新成功：《三国演义（改）》"
}
```

---

### DELETE `/book/{id}`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | ADMIN |

**Response 200 · 成功**

```json
{
  "code": 0,
  "message": "success",
  "data": "删除成功：《三国演义》"
}
```

---

## 借阅

### POST `/borrow`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | READER（admin 无 readerId 会 403） |

**Request Body**

```json
{
  "bookId": 1
}
```

> `readerId` 从 JWT 取，**不要**在 Body 里传。

**Response 200 · 成功**

```json
{
  "code": 0,
  "message": "success",
  "data": "借书成功：《1》"
}
```

**Response 401（无 Token）**

```json
{
  "code": 401,
  "message": "未登录或 token 已过期",
  "data": null
}
```

---

### POST `/return`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | **ADMIN** |

> 读者不可自助还书；仅管理员可在管理台还书。

**Request Body**

```json
{
  "borrowId": 47
}
```

**Response 200 · 成功**

```json
{
  "code": 0,
  "message": "success",
  "data": "还书成功，借阅记录 id=47"
}
```

**Response · 失败示例**

```json
{
  "code": 404,
  "message": "借阅记录不存在",
  "data": null
}
```

```json
{
  "code": 403,
  "message": "权限不足",
  "data": null
}
```

```json
{
  "code": 400,
  "message": "归还失败：已经归还过了",
  "data": null
}
```

---

### GET `/borrows/page`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | **ADMIN** |

**Query 参数**

| 参数 | 默认 | 说明 |
|------|------|------|
| page | 1 | 页码 |
| size | 10 | 每页条数 |
| status | all | `all` / `active` / `returned` / `due_soon`（1–3 天到期）/ `overdue`（已逾期） |
| sort | latest | `latest`（借出时间倒序）/ `dueAsc`（应还日升序，在借优先） |
| keyword | - | 可选，书名或读者名模糊搜索 |

**Response 200**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [ { "id": 47, "title": "三国演义", "name": "赵云", "borrowDate": "2026-06-26 18:04:00", "returnDate": null } ],
    "total": 1,
    "page": 1,
    "size": 10,
    "totalPages": 1,
    "activeTotal": 1
  }
}
```

---

### POST `/return/batch`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | **ADMIN** |

**Request Body**

```json
{
  "borrowIds": [47, 48]
}
```

---

### GET `/borrows/mine/page`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | READER |

**Query 参数**

| 参数 | 说明 | 默认 |
|------|------|------|
| page | 页码 | `1` |
| size | 每页条数（最大 100） | `10` |
| status | `all` / `active` / `returned` | `all` |
| keyword | 书名或借阅 ID 模糊搜索 | - |

**Response 200**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [],
    "total": 0,
    "page": 1,
    "size": 10,
    "totalPages": 0
  }
}
```

---

### GET `/borrows/mine`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | READER（admin 无 readerId 会 403） |

**Response 200**

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": 47,
      "title": "三国演义",
      "name": "赵云",
      "borrowDate": "2026-06-26 18:04:00",
      "returnDate": null
    }
  ]
}
```

**Response 403（admin 无读者身份）**

```json
{
  "code": 403,
  "message": "当前账号无读者身份，请使用全部借阅接口",
  "data": null
}
```

---

### GET `/borrows`

| 项 | 值 |
|----|-----|
| 登录 | 是 |
| 角色 | **ADMIN** |

**Response 200**

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": 47,
      "title": "三国演义",
      "name": "赵云",
      "borrowDate": "2026-06-26 18:04:00",
      "returnDate": null
    }
  ]
}
```

**Response 403（读者 Token）**

```json
{
  "code": 403,
  "message": "权限不足",
  "data": null
}
```

---

## 正式接口清单

| 方法 | 路径 | 登录 | 角色 |
|------|------|------|------|
| POST | `/auth/login` | 否 | - |
| POST | `/auth/register` | 否 | - |
| POST | `/auth/refresh` | 否 | - |
| POST | `/auth/logout` | 否 | - |
| GET | `/auth/me` | 是 | 任意 |
| PUT | `/auth/password` | 是 | 任意 |
| PUT | `/auth/profile` | 是 | READER |
| POST | `/auth/reset-password` | 否 | - |
| GET | `/admin/users/page` | 是 | ADMIN |
| POST | `/admin/users` | 是 | ADMIN |
| PUT | `/admin/users/{id}` | 是 | ADMIN |
| POST | `/admin/users/{id}/reset-password` | 是 | ADMIN |
| GET | `/categories` | 否 | - |
| POST | `/category` | 是 | ADMIN |
| PUT | `/category/{id}` | 是 | ADMIN |
| DELETE | `/category/{id}` | 是 | ADMIN |
| GET | `/books` | 否 | -（可选 `?categoryId=`） |
| GET | `/books/rank` | 否 | -（可选 `?top=`，1–20） |
| GET | `/books/page` | 是 | ADMIN |
| GET | `/books/next-id` | 是 | ADMIN |
| GET | `/books/deleted` | 是 | ADMIN |
| GET | `/books/deleted/page` | 是 | ADMIN |
| GET | `/book/{id}` | 否 | - |
| GET | `/book/{id}/cover` | 否 | - |
| POST | `/book/{id}/cover` | 是 | ADMIN |
| POST | `/book` | 是 | ADMIN |
| PUT | `/book/{id}` | 是 | ADMIN |
| DELETE | `/book/{id}` | 是 | ADMIN |
| POST | `/book/{id}/restore` | 是 | ADMIN |
| POST | `/borrow` | 是 | READER |
| POST | `/return` | 是 | **ADMIN** |
| POST | `/return/batch` | 是 | **ADMIN** |
| GET | `/borrows/mine` | 是 | READER |
| GET | `/borrows/mine/page` | 是 | READER |
| GET | `/borrows/page` | 是 | ADMIN |
| GET | `/borrows` | 是 | ADMIN |

> 公开白名单（Security）：`POST /auth/login`、`POST /auth/register`、`POST /auth/reset-password`、`POST /auth/refresh`、`POST /auth/logout`、`GET /books`、`GET /books/rank`、`GET /book/{id}`、`GET /book/{id}/cover`、`GET /categories`、`GET /swagger-ui/**`、`GET /v3/api-docs/**`、`GET /actuator/health`、`GET /actuator/info`
