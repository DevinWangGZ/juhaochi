import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('🌱 开始数据库初始化...');

  // 1. 创建默认管理员
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
      name: '系统管理员',
    },
  });
  console.log('✅ 管理员账号已创建:', admin.username);

  // 2. 创建默认分类
  const categories = [
    { name: '凉菜', description: '爽口开胃的凉菜', icon: '🥗', order: 1 },
    { name: '热菜', description: '美味的热菜', icon: '🍲', order: 2 },
    { name: '汤类', description: '营养美味的汤品', icon: '🍜', order: 3 },
    { name: '主食', description: '米饭、面条等主食', icon: '🍚', order: 4 },
    { name: '饮品', description: '饮料和酒水', icon: '🥤', order: 5 },
    { name: '甜品', description: '餐后甜点', icon: '🍰', order: 6 },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: category,
    });
  }
  console.log('✅ 默认分类已创建:', categories.length, '个');

  // 3. 创建示例菜品
  const categoryMap = await prisma.category.findMany();
  const categoryIdMap = Object.fromEntries(categoryMap.map((c) => [c.name, c.id]));

  const sampleDishes = [
    // 凉菜
    {
      name: '凉拌黄瓜',
      categoryId: categoryIdMap['凉菜'],
      image: 'https://placehold.co/400x300/e3f2fd/1976d2?text=凉拌黄瓜',
      description: '清脆爽口，夏日必备',
      price: 18,
      order: 1,
    },
    {
      name: '口水鸡',
      categoryId: categoryIdMap['凉菜'],
      image: 'https://placehold.co/400x300/fff3e0/f57c00?text=口水鸡',
      description: '麻辣鲜香，回味无穷',
      price: 38,
      order: 2,
    },
    // 热菜
    {
      name: '宫保鸡丁',
      categoryId: categoryIdMap['热菜'],
      image: 'https://placehold.co/400x300/fce4ec/c2185b?text=宫保鸡丁',
      description: '经典川菜，酸甜微辣',
      price: 48,
      order: 1,
    },
    {
      name: '红烧肉',
      categoryId: categoryIdMap['热菜'],
      image: 'https://placehold.co/400x300/efebe9/5d4037?text=红烧肉',
      description: '肥而不腻，入口即化',
      price: 58,
      order: 2,
    },
    // 汤类
    {
      name: '西红柿蛋汤',
      categoryId: categoryIdMap['汤类'],
      image: 'https://placehold.co/400x300/ffebee/d32f2f?text=西红柿蛋汤',
      description: '营养美味，酸甜可口',
      price: 28,
      order: 1,
    },
    // 主食
    {
      name: '米饭',
      categoryId: categoryIdMap['主食'],
      image: 'https://placehold.co/400x300/f3e5f5/7b1fa2?text=米饭',
      description: '香软可口',
      price: 5,
      order: 1,
    },
  ];

  for (const dish of sampleDishes) {
    await prisma.dish.create({
      data: dish,
    });
  }
  console.log('✅ 示例菜品已创建:', sampleDishes.length, '个');

  // 4. 创建系统配置
  const configs = [
    { key: 'site_name', value: '聚好吃', type: 'string' },
    { key: 'site_description', value: '家庭聚会点餐系统', type: 'string' },
    { key: 'max_selections_per_user', value: '10', type: 'number' },
    { key: 'allow_guest_selection', value: 'true', type: 'boolean' },
  ];

  for (const config of configs) {
    await prisma.config.upsert({
      where: { key: config.key },
      update: {},
      create: config,
    });
  }
  console.log('✅ 系统配置已创建:', configs.length, '个');

  console.log('🎉 数据库初始化完成！');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ 数据库初始化失败:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
