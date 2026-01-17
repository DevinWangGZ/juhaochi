# 聚好吃 - 安装指南 🚀

## 项目框架已创建完成 ✅

恭喜！项目的基础框架已经全部搭建完成。下面是接下来的步骤：

## 📦 1. 安装依赖

在项目根目录下运行：

```bash
pnpm install
```

这将安装所有必要的依赖包，包括：
- Next.js 14+
- React 18
- TypeScript 5+
- Tailwind CSS
- Ant Design Mobile
- Prisma
- Zustand
- TanStack Query
- 以及其他工具库

## 🗄️ 2. 初始化数据库

### 2.1 创建 .env 文件

复制环境变量模板（或手动创建）：

```bash
# .env 文件内容
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-change-in-production"
```

### 2.2 推送数据库模型

```bash
pnpm db:push
```

这会创建 SQLite 数据库文件并建立所有表结构。

### 2.3 生成 Prisma Client

```bash
pnpm db:generate
```

### 2.4 填充初始数据

```bash
pnpm db:seed
```

这将创建：
- 默认管理员账号（username: admin, password: admin123）
- 6个默认分类（凉菜、热菜、汤类、主食、饮品、甜品）
- 示例菜品数据
- 系统配置

## 🚀 3. 启动开发服务器

```bash
pnpm dev
```

服务器将在 [http://localhost:3000](http://localhost:3000) 启动。

## ✅ 4. 验证安装

### 前台页面
访问 [http://localhost:3000](http://localhost:3000)
- 应该能看到"聚好吃"欢迎页面

### 管理后台
访问 [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- 使用默认账号登录（admin / admin123）

### 数据库管理
运行以下命令打开 Prisma Studio：

```bash
pnpm db:studio
```

在浏览器中访问 [http://localhost:5555](http://localhost:5555) 查看数据库。

## 📁 已创建的文件和目录

### 配置文件 ✅
- `package.json` - 项目配置和依赖
- `tsconfig.json` - TypeScript 配置（strict mode）
- `tailwind.config.ts` - Tailwind CSS 配置
- `postcss.config.mjs` - PostCSS 配置
- `next.config.mjs` - Next.js 配置
- `.eslintrc.json` - ESLint 配置
- `.prettierrc` - Prettier 配置
- `.gitignore` - Git 忽略文件
- `.nvmrc` - Node 版本
- `.npmrc` - pnpm 配置

### 数据库相关 ✅
- `prisma/schema.prisma` - 数据库模型定义
- `prisma/seed.ts` - 数据库初始化脚本

### 源代码 ✅
```
src/
├── app/
│   ├── layout.tsx          # 根布局
│   ├── page.tsx            # 首页
│   ├── providers.tsx       # 全局 Provider
│   └── globals.css         # 全局样式
├── components/
│   ├── layouts/
│   │   ├── UserLayout.tsx  # 用户端布局
│   │   └── AdminLayout.tsx # 管理后台布局
│   └── ui/
│       ├── Loading.tsx     # 加载组件
│       ├── Empty.tsx       # 空状态组件
│       └── ErrorMessage.tsx # 错误提示组件
├── lib/
│   ├── prisma.ts          # Prisma Client
│   ├── queryClient.ts     # React Query 配置
│   ├── utils.ts           # 工具函数
│   └── validations.ts     # Zod 验证
├── stores/
│   ├── userStore.ts       # 用户状态管理
│   └── selectionStore.ts  # 选择状态管理
├── types/
│   └── index.ts           # 类型定义
└── constants/
    └── index.ts           # 常量定义
```

## 🎯 接下来要做什么？

项目框架已完成，现在可以开始开发功能模块：

### 前台功能
1. **首页** (`/`)
   - 欢迎页面，展示系统介绍
   - 快速入口

2. **菜单页** (`/menu`)
   - 分类导航
   - 菜品列表
   - 搜索功能

3. **菜品详情页** (`/menu/[id]`)
   - 菜品详细信息
   - 选择操作

4. **我的选择** (`/selection`)
   - 已选菜品列表
   - 修改数量、备注
   - 提交选择

5. **个人页面** (`/profile`)
   - 用户信息
   - 历史记录

### 后台功能
1. **管理员登录** (`/admin/login`)
   - 登录表单
   - 认证逻辑

2. **数据看板** (`/admin/dashboard`)
   - 统计数据展示
   - 热门菜品

3. **菜品管理** (`/admin/dishes`)
   - 菜品列表
   - 增删改查

4. **分类管理** (`/admin/categories`)
   - 分类列表
   - 增删改查

5. **选择记录管理** (`/admin/selections`)
   - 查看所有用户选择
   - 导出功能

### API 路由
需要创建以下 API：
- `/api/categories` - 分类 CRUD
- `/api/dishes` - 菜品 CRUD
- `/api/selections` - 选择记录 CRUD
- `/api/admin/login` - 管理员登录
- `/api/stats/*` - 统计数据

## 📚 相关文档

- [README.md](./README.md) - 项目总览
- [开发规范.md](./开发规范.md) - 详细开发规范
- [用户故事.md](./用户故事.md) - 功能需求
- [部署规划.md](./部署规划.md) - 部署方案
- [SQLite配置指南.md](./SQLite配置指南.md) - 数据库配置

## 🛠️ 常用命令

```bash
# 开发
pnpm dev              # 启动开发服务器
pnpm build            # 构建生产版本
pnpm start            # 启动生产服务器
pnpm lint             # 代码检查
pnpm lint:fix         # 自动修复代码问题
pnpm format           # 格式化代码
pnpm type-check       # TypeScript 类型检查

# 数据库
pnpm db:push          # 推送数据库模型
pnpm db:generate      # 生成 Prisma Client
pnpm db:studio        # 打开数据库管理界面
pnpm db:seed          # 填充初始数据
```

## ❓ 遇到问题？

### 1. 依赖安装失败
```bash
# 清除缓存重新安装
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### 2. 数据库问题
```bash
# 删除数据库重新初始化
rm prisma/dev.db prisma/dev.db-journal
pnpm db:push
pnpm db:seed
```

### 3. TypeScript 错误
```bash
# 重新生成类型
pnpm db:generate
```

### 4. 端口被占用
修改端口：
```bash
pnpm dev -p 3001
```

## 🎉 祝你开发顺利！

项目框架已经完全就绪，所有配置都已按照最佳实践设置好。现在可以专注于功能开发了！
