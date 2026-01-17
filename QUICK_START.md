# 聚好吃 - 快速启动 🚀

## 一键启动（推荐）

```bash
# 使用启动脚本（自动检查环境、安装依赖、初始化数据库）
./scripts/start-dev.sh
```

## 手动启动

### 1. 安装依赖
```bash
pnpm install
```

### 2. 初始化数据库
```bash
pnpm db:push
pnpm db:generate
pnpm db:seed
```

### 3. 启动开发服务器
```bash
pnpm dev
```

## 访问应用

### 前台（用户端）
- 地址：http://localhost:3000
- 功能：浏览菜品、选择菜品、管理我的选择

### 后台（管理员）
- 地址：http://localhost:3000/admin/login
- 账号：`admin`
- 密码：`admin123`
- 功能：数据统计、菜品管理、分类管理、选择记录查看

## 常用命令

```bash
# 开发
pnpm dev              # 启动开发服务器
pnpm build            # 构建生产版本
pnpm start            # 启动生产服务器

# 数据库
pnpm db:push          # 推送数据库模型
pnpm db:generate      # 生成 Prisma Client
pnpm db:studio        # 打开数据库管理界面
pnpm db:seed          # 填充初始数据

# 代码质量
pnpm lint             # 检查代码
pnpm lint:fix         # 自动修复代码问题
pnpm format           # 格式化代码
pnpm type-check       # TypeScript 类型检查
```

## 项目特点

✅ **完整功能**：前台点餐 + 后台管理
✅ **类型安全**：TypeScript strict mode
✅ **移动优先**：Ant Design Mobile
✅ **性能优化**：React Query 缓存
✅ **开发友好**：热更新 + 完整文档

## 技术栈

- **前端**：Next.js 14 + React 18 + TypeScript 5
- **UI**：Ant Design Mobile + Tailwind CSS
- **状态**：Zustand + TanStack Query
- **后端**：Next.js API Routes + Prisma + SQLite
- **工具**：ESLint + Prettier + Husky

## 需要帮助？

- 📖 详细文档：[README.md](./README.md)
- 🔧 安装指南：[SETUP.md](./SETUP.md)
- ✅ 完成报告：[IMPLEMENTATION_COMPLETE.md](./IMPLEMENTATION_COMPLETE.md)
- 📊 项目状态：[PROJECT_STATUS.md](./PROJECT_STATUS.md)

---

**Happy Coding! 🎉**
