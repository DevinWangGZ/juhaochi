# 聚好吃 🍜

家庭聚会点餐系统 - 让朋友在聚会前提前选择自己想吃的菜品

## 📋 项目简介

这是一个为家庭聚会场景设计的点餐 Web 应用，主要功能包括：

### 前台功能
- 🏠 首页：展示系统介绍和快速入口
- 📖 菜单页：分类浏览所有菜品
- 🍽️ 菜品详情：查看菜品详细信息
- ✅ 我的选择：管理已选择的菜品
- 👤 个人页面：用户信息和历史记录

### 后台功能
- 🔐 管理员登录
- 📊 数据统计：查看选择情况统计
- 🍜 菜品管理：增删改查菜品
- 🏷️ 分类管理：管理菜品分类

## 🛠️ 技术栈

### 前端
- **框架**: Next.js 14+ (App Router)
- **语言**: TypeScript 5.0+ (strict mode)
- **UI 库**: Ant Design Mobile 5.x
- **样式**: Tailwind CSS 3.x
- **状态管理**: Zustand + TanStack Query
- **表单验证**: React Hook Form + Zod
- **图标**: @ant-design/icons + lucide-react

### 后端
- **API**: Next.js API Routes
- **数据库**: SQLite + Prisma ORM
- **认证**: NextAuth.js
- **密码加密**: bcryptjs

### 工具
- **包管理**: pnpm
- **代码规范**: ESLint + Prettier
- **Git Hook**: husky + lint-staged

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- pnpm >= 8.0.0

### 安装依赖

```bash
pnpm install
```

### 初始化数据库

```bash
# 推送数据库模型
pnpm db:push

# 生成 Prisma Client
pnpm db:generate

# 填充初始数据
pnpm db:seed
```

### 启动开发服务器

```bash
pnpm dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

### 管理后台

访问 [http://localhost:3000/admin/login](http://localhost:3000/admin/login) 登录管理后台。

默认管理员账号：
- 用户名: `admin`
- 密码: `admin123`

## 📁 项目结构

```
src/
├── app/                    # Next.js App Router
│   ├── (user)/            # 用户端路由组
│   ├── admin/             # 管理后台路由组
│   ├── api/               # API 路由
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 首页
│   ├── providers.tsx      # 全局 Provider
│   └── globals.css        # 全局样式
├── components/            # 组件
│   ├── ui/               # 基础 UI 组件
│   ├── dishes/           # 菜品相关组件
│   ├── categories/       # 分类相关组件
│   ├── selections/       # 选择记录相关组件
│   ├── admin/            # 管理后台组件
│   └── layouts/          # 布局组件
├── lib/                  # 工具库
│   ├── prisma.ts        # Prisma Client
│   ├── queryClient.ts   # React Query 配置
│   ├── utils.ts         # 工具函数
│   └── validations.ts   # Zod 验证 Schema
├── hooks/                # 自定义 Hooks
├── stores/               # Zustand 状态管理
│   ├── userStore.ts     # 用户状态
│   └── selectionStore.ts # 选择状态
├── types/                # TypeScript 类型定义
│   └── index.ts
└── constants/            # 常量
    └── index.ts
```

## 🗄️ 数据库

项目使用 SQLite 数据库，通过 Prisma ORM 进行管理。

### 主要数据表

- `categories` - 菜品分类
- `dishes` - 菜品
- `selections` - 用户选择记录
- `admins` - 管理员
- `configs` - 系统配置

### 数据库命令

```bash
# 查看数据库
pnpm db:studio

# 推送模型变更
pnpm db:push

# 生成 Prisma Client
pnpm db:generate

# 重新填充数据
pnpm db:seed
```

## 📝 开发规范

### Git Commit 规范

```
<type>(<scope>): <subject>

# 类型
feat     - 新功能
fix      - 修复 bug
docs     - 文档更新
style    - 代码格式调整
refactor - 重构
perf     - 性能优化
test     - 测试相关
chore    - 构建/工具变动

# 示例
feat(dishes): 添加菜品搜索功能
fix(selection): 修复重复选择问题
```

### 代码规范

- 使用 TypeScript strict mode
- 禁止使用 `any`，使用 `unknown` 或具体类型
- 所有函数必须有明确的返回类型
- 组件必须定义 Props interface
- 使用 Tailwind CSS 进行样式开发

### 命名规范

- 组件文件: `PascalCase.tsx`
- 工具文件: `camelCase.ts`
- 组件: `PascalCase`
- 函数/变量: `camelCase`
- 常量: `UPPER_SNAKE_CASE`
- 布尔值: `is/has/should` 前缀
- 事件处理: `handle` 前缀

## 🎨 设计系统

### 配色方案

- 背景色: `#F5EFE7` (温馨米色)
- 主色调: `#2D2D2D` (深灰黑)
- 强调色: `#FF6B35` (橙红色)
- 卡片背景: `#FFFFFF` (白色)
- 边框/禁用: `#E5E5E5` (浅灰)

### 移动端优先

- 使用 `viewport` meta 标签
- 使用 Ant Design Mobile 组件
- 触摸友好的交互设计
- 响应式布局

## 📦 构建与部署

### 构建生产版本

```bash
pnpm build
```

### 启动生产服务器

```bash
pnpm start
```

### 环境变量

创建 `.env` 文件（参考 `.env.example`）：

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-here"
```

## 📖 更多文档

- [开发规范](./开发规范.md) - 详细的开发规范和最佳实践
- [用户故事](./用户故事.md) - 完整的用户故事和功能需求
- [部署规划](./部署规划.md) - 部署方案和服务器配置
- [SQLite 配置指南](./SQLite配置指南.md) - 数据库配置详解
- [快速参考](./快速参考.md) - 常用命令和快速参考

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

---

Made with ❤️ for family gatherings
