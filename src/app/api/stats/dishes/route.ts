/**
 * 菜品统计 API
 * GET /api/stats/dishes - 获取菜品统计数据
 */

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(): Promise<NextResponse> {
  try {
    // 并行查询多个统计数据
    const [totalDishes, totalCategories, activeDishes, inactiveDishes, dishesWithCategories] =
      await Promise.all([
        // 菜品总数
        prisma.dish.count(),

        // 分类总数
        prisma.category.count(),

        // 上架菜品数
        prisma.dish.count({
          where: { status: 'active' },
        }),

        // 下架菜品数
        prisma.dish.count({
          where: { status: 'inactive' },
        }),

        // 各分类的菜品数量
        prisma.category.findMany({
          select: {
            id: true,
            name: true,
            _count: {
              select: { dishes: true },
            },
          },
          orderBy: { order: 'asc' },
        }),
      ]);

    return NextResponse.json({
      success: true,
      data: {
        totalDishes,
        totalCategories,
        activeDishes,
        inactiveDishes,
        dishesByCategory: dishesWithCategories.map((cat) => ({
          categoryId: cat.id,
          categoryName: cat.name,
          count: cat._count.dishes,
        })),
      },
    });
  } catch (error) {
    console.error('Error fetching dish stats:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'UNKNOWN_ERROR',
          message: '获取菜品统计失败',
        },
      },
      { status: 500 }
    );
  }
}
