# SQLite 配置指南

## 为什么选择SQLite

对于"聚好吃"这样的家庭版点餐应用，**SQLite是完美的选择**：

### ✅ 主要优势

1. **零配置，开箱即用**
   - 无需安装数据库服务器
   - 无需配置端口、用户名、密码
   - 数据库就是一个文件（`database.db`）

2. **完全满足需求**
   - 支持数百道菜品
   - 支持数千条选择记录
   - 支持几十个并发用户
   - 读取性能优秀

3. **部署超级简单**
   - 可部署到Vercel、Netlify等免费平台
   - 无需付费数据库服务
   - 备份只需复制文件

4. **功能完整**
   - 支持事务（ACID）
   - 支持外键约束
   - 支持索引
   - 支持触发器
   - 完整的SQL支持

## 快速开始

### 1. 环境变量配置

创建 `.env.local` 文件：

```bash
# SQLite 数据库配置
DATABASE_URL="file:./database.db"

# 其他配置
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-change-this-in-production"
```

### 2. Prisma Schema 配置

`prisma/schema.prisma`：

```prisma
// 使用 SQLite
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// 分类表
model Category {
  id          String   @id @default(uuid())
  name        String   @unique
  displayName String
  icon        String?
  order       Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  dishes      Dish[]

  @@map("categories")
}

// 菜品表
model Dish {
  id          String   @id @default(uuid())
  categoryId  String
  name        String
  image       String
  description String?
  order       Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  category    Category    @relation(fields: [categoryId], references: [id], onDelete: Cascade)
  selections  Selection[]

  @@index([categoryId])
  @@map("dishes")
}

// 用户选择表
model Selection {
  id        String   @id @default(uuid())
  dishId    String
  userId    String
  userName  String?
  createdAt DateTime @default(now())
  
  dish      Dish     @relation(fields: [dishId], references: [id], onDelete: Cascade)

  @@unique([dishId, userId])
  @@index([dishId])
  @@index([userId])
  @@map("selections")
}

// 管理员表
model Admin {
  id        String   @id @default(uuid())
  username  String   @unique
  password  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("admins")
}
```

### 3. 初始化数据库

```bash
# 安装依赖
pnpm install prisma @prisma/client

# 生成 Prisma Client
pnpm prisma generate

# 创建数据库和表
pnpm prisma db push

# 或使用迁移（推荐）
pnpm prisma migrate dev --name init
```

### 4. 种子数据（可选）

创建 `prisma/seed.ts`：

```typescript
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('开始填充数据库...');

  // 创建管理员
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
    },
  });
  console.log('✅ 管理员账号创建成功:', admin.username);

  // 创建分类
  const categories = [
    { name: 'meat', displayName: '荤菜', icon: '🥩', order: 1 },
    { name: 'vegetable', displayName: '素菜', icon: '🥗', order: 2 },
    { name: 'dessert', displayName: '甜品', icon: '🍰', order: 3 },
    { name: 'soup', displayName: '汤品', icon: '🍲', order: 4 },
    { name: 'staple', displayName: '主食', icon: '🍚', order: 5 },
    { name: 'drink', displayName: '饮品', icon: '🥤', order: 6 },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
  }
  console.log('✅ 分类创建成功');

  // 创建示例菜品
  const meatCategory = await prisma.category.findUnique({
    where: { name: 'meat' },
  });

  if (meatCategory) {
    const dishes = [
      {
        name: '红烧肉',
        description: '经典家常菜，肥而不腻，入口即化',
        image: '/images/dishes/hongshaorou.jpg',
        categoryId: meatCategory.id,
        order: 1,
      },
      {
        name: '宫保鸡丁',
        description: '川菜经典，鸡肉鲜嫩，花生香脆',
        image: '/images/dishes/gongbaojiding.jpg',
        categoryId: meatCategory.id,
        order: 2,
      },
      {
        name: '清蒸鲈鱼',
        description: '鱼肉鲜美，营养健康',
        image: '/images/dishes/qingzhengluyu.jpg',
        categoryId: meatCategory.id,
        order: 3,
      },
    ];

    for (const dish of dishes) {
      await prisma.dish.create({ data: dish });
    }
    console.log('✅ 示例菜品创建成功');
  }

  console.log('数据库填充完成！');
}

main()
  .catch((e) => {
    console.error('❌ 错误:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

在 `package.json` 中添加：

```json
{
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  },
  "scripts": {
    "db:seed": "prisma db seed"
  }
}
```

运行种子数据：

```bash
pnpm db:seed
```

### 5. 在代码中使用

创建 `src/lib/prisma.ts`：

```typescript
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
```

在API中使用：

```typescript
// src/app/api/dishes/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const dishes = await prisma.dish.findMany({
      include: {
        category: true,
      },
      orderBy: {
        order: 'asc',
      },
    });

    return NextResponse.json({
      success: true,
      data: dishes,
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { success: false, error: { message: '获取菜品失败' } },
      { status: 500 }
    );
  }
}
```

## 常用命令

```bash
# 查看数据库结构
pnpm prisma studio

# 创建迁移
pnpm prisma migrate dev --name add_new_field

# 重置数据库
pnpm prisma migrate reset

# 生成 Prisma Client
pnpm prisma generate

# 格式化 schema
pnpm prisma format

# 验证 schema
pnpm prisma validate
```

## 数据库文件位置

默认情况下，SQLite数据库文件位于：

```
项目根目录/database.db
```

**重要**：将数据库文件添加到 `.gitignore`：

```gitignore
# 数据库文件
database.db
database.db-journal
```

## 备份和恢复

### 备份

```bash
# 简单备份（复制文件）
cp database.db database.backup.db

# 带日期的备份
cp database.db "database.backup.$(date +%Y%m%d_%H%M%S).db"
```

### 恢复

```bash
# 恢复备份
cp database.backup.db database.db
```

### 自动备份脚本

创建 `scripts/backup.sh`：

```bash
#!/bin/bash
BACKUP_DIR="./backups"
DB_FILE="./database.db"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR
cp $DB_FILE "$BACKUP_DIR/database_$DATE.db"
echo "✅ 备份完成: $BACKUP_DIR/database_$DATE.db"

# 只保留最近7天的备份
find $BACKUP_DIR -name "database_*.db" -mtime +7 -delete
echo "✅ 清理旧备份完成"
```

## 部署指南

### Vercel 部署

⚠️ **重要提示**：Vercel的Serverless环境是**只读**的，无法直接使用文件系统的SQLite。

**解决方案**：

1. **使用 Turso（推荐）**：
   - Turso是专为边缘计算设计的SQLite
   - 完全兼容SQLite语法
   - 提供免费套餐
   - 支持Prisma

   ```bash
   # 注册Turso
   curl -sSfL https://get.tur.so/install.sh | bash
   
   # 创建数据库
   turso db create juhaochi
   
   # 获取连接URL
   turso db show juhaochi --url
   ```

   更新 `.env`：
   ```bash
   DATABASE_URL="libsql://juhaochi-your-name.turso.io"
   DATABASE_AUTH_TOKEN="your-token"
   ```

2. **使用 Vercel Postgres**：
   - 如果需要扩展，可以使用Vercel的PostgreSQL服务
   - 只需修改 `schema.prisma` 中的 provider

3. **使用其他托管服务**：
   - Railway（支持持久化存储）
   - Fly.io（支持持久化存储）
   - 自己的VPS服务器

### 本地开发 / VPS部署

如果部署到支持持久化存储的环境（自己的服务器、VPS等），SQLite可以直接使用：

```bash
# 构建项目
pnpm build

# 运行迁移
pnpm prisma migrate deploy

# 启动服务
pnpm start
```

## 性能优化

### 1. 启用WAL模式（提升并发性能）

```typescript
// src/lib/prisma.ts
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient({
  log: ['error'],
});

// 启用WAL模式
prisma.$executeRawUnsafe('PRAGMA journal_mode = WAL;');
prisma.$executeRawUnsafe('PRAGMA synchronous = NORMAL;');
```

### 2. 添加索引

在 `schema.prisma` 中为常用查询字段添加索引：

```prisma
model Dish {
  // ...
  
  @@index([categoryId])
  @@index([name])
  @@index([order])
}
```

### 3. 使用连接池

```typescript
// src/lib/prisma.ts
export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});
```

## 数据库大小估算

假设您的应用有：
- 100道菜品
- 每道菜平均10KB数据
- 1000条选择记录
- 每条记录约1KB

**预估数据库大小**：
- 菜品数据：100 × 10KB = 1MB
- 选择记录：1000 × 1KB = 1MB
- 其他数据：< 1MB
- **总计**：约 3-5MB

SQLite单个数据库最大支持**280TB**，完全足够！

## 监控和维护

### 查看数据库大小

```bash
ls -lh database.db
```

### 优化数据库（清理碎片）

```bash
sqlite3 database.db "VACUUM;"
```

### 分析查询性能

```typescript
// 在Prisma中启用查询日志
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});
```

## 迁移到PostgreSQL（如需要）

如果未来需要迁移到PostgreSQL：

1. 导出数据：
   ```bash
   sqlite3 database.db .dump > backup.sql
   ```

2. 修改 `schema.prisma`：
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

3. 运行迁移：
   ```bash
   pnpm prisma migrate dev
   ```

4. 导入数据（需要转换SQL语法）

## 常见问题

### Q: SQLite是否支持多用户同时访问？
**A**: 支持。SQLite支持多个读操作同时进行，写操作会自动加锁。对于"聚好吃"的并发量（几十个用户），完全没问题。

### Q: 数据会丢失吗？
**A**: 不会。SQLite是ACID兼容的，数据持久化到文件中。建议定期备份。

### Q: 性能够用吗？
**A**: 完全够用。SQLite的读取速度非常快，对于小型应用甚至比PostgreSQL更快。

### Q: 可以部署到Vercel吗？
**A**: Vercel不支持持久化文件系统，建议使用Turso（SQLite云服务）或切换到Vercel Postgres。

### Q: 何时需要切换到PostgreSQL？
**A**: 
- 日活用户 > 1000
- 需要高并发写入（每秒 > 100次写入）
- 需要复杂的全文搜索
- 需要多数据库实例同步

## 总结

对于"聚好吃"这样的家庭版点餐应用，**SQLite是最佳选择**：

✅ **简单** - 零配置，开箱即用  
✅ **够用** - 完全满足小型应用需求  
✅ **免费** - 无需付费数据库服务  
✅ **可靠** - ACID兼容，数据安全  
✅ **快速** - 读取性能优秀  

如果未来需要扩展，可以轻松迁移到PostgreSQL。

---

**祝开发顺利！** 🚀
