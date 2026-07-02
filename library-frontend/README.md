# library-frontend

React + Vite + TypeScript + Tailwind CSS 移动端优先前端框架，对接 [lesson06-spring](../lesson06-spring) 后端 API。

## 环境要求

- Node.js **22.22**（见 `.nvmrc`）
- 后端运行在 `http://localhost:8080`

```bash
nvm use
```

## 快速启动

```bash
cd library-frontend
npm install
npm run dev
```

浏览器打开 [http://localhost:5173](http://localhost:5173)（端口固定 5173，与后端 CORS 一致）。

## 环境变量

`.env.development`：

```env
VITE_API_BASE_URL=http://localhost:8080
```

## 技术栈

| 类别 | 库 |
|------|-----|
| 框架 | React 19 + Vite + TypeScript |
| 样式 | Tailwind CSS v4（Mobile-first） |
| 路由 | React Router v7 |
| 客户端状态 | Zustand + persist（`library-auth`） |
| 服务端状态 | TanStack Query v5 |
| HTTP | Axios + `ApiResponse` 拦截 |

## 目录结构

```text
src/
├── api/              # axios 客户端 + auth/books/borrows API
├── components/layout/  # AppHeader、MobileNav、NavItems
├── layouts/          # AppLayout、AuthLayout
├── lib/              # queryClient、queryKeys
├── pages/            # PlaceholderPage（占位）
├── router/           # 路由表 + 守卫
├── stores/           # authStore
└── types/            # ApiResponse、Book、Borrow 等类型
```

## 路由

| 路径 | 说明 | 守卫 |
|------|------|------|
| `/login` | 登录（占位） | 已登录跳 `/books` |
| `/books` | 书单（占位） | 需登录 |
| `/books/:id` | 详情（占位） | 需登录 |
| `/borrows/mine` | 我的借阅（占位） | 需登录 |
| `/admin/books` | 图书管理（占位） | ADMIN |
| `/admin/borrows` | 全部借阅（占位） | ADMIN |

## 移动端调试

1. Chrome DevTools → Toggle device toolbar
2. 选择 **iPhone SE（375px）** 测汉堡菜单
3. 选择 **Responsive 1024px+** 测桌面顶栏

## 测试路由守卫（无登录 UI 时）

在 DevTools → Application → Local Storage 添加 key `library-auth`：

```json
{
  "state": {
    "token": "test",
    "userId": 1,
    "username": "zhaoyun",
    "role": "READER",
    "readerId": 1
  },
  "version": 0
}
```

刷新后可访问 `/books`；`role: "ADMIN"` 可访问 `/admin/*`。

## 构建

```bash
npm run build
npm run preview
```

## 下一阶段

- 按 Figma 设计实现业务页面
- 接入真实 API（`api/*.ts` 已就绪）
- Toast、Loading、表单校验
