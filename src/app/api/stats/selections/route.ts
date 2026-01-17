/**
 * 选择记录统计 API
 * GET /api/stats/selections - 获取选择记录统计数据
 */

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(): Promise<NextResponse> {
  try {
    // 并行查询多个统计数据
    const [totalSelections, uniqueUsers, mostPopularDishesData] = await Promise.all([
      // 选择记录总数
      prisma.selection.count(),

      // 参与用户数（去重）
      prisma.selection.findMany({
        select: { userId: true },
        distinct: ['userId'],
      }),

      // 最受欢迎的菜品（按选择次数排序，取前10）
      prisma.selection.groupBy({
        by: ['dishId'],
        _count: {
          dishId: true,
        },
        orderBy: {
          _count: {
            dishId: 'desc',
          },
        },
        take: 10,
      }),
    ]);

    // 获取最受欢迎菜品的详细信息
    const dishIds = mostPopularDishesData.map((item) => item.dishId);
    const dishes = await prisma.dish.findMany({
      where: {
        id: { in: dishIds },
      },
      include: {
        category: true,
      },
    });

    // 组合数据
    const mostPopularDishes = mostPopularDishesData.map((item) => {
      const dish = dishes.find((d) => d.id === item.dishId);
      return {
        dish,
        count: item._count.dishId,
      };
    });

    // 按分类统计选择数量
    const selectionsByCategory = await prisma.selection.findMany({
      include: {
        dish: {
          select: {
            categoryId: true,
            category: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    const categoryStats = selectionsByCategory.reduce(
      (acc, selection) => {
        const categoryId = selection.dish.categoryId;
        const categoryName = selection.dish.category.name;
        if (!acc[categoryId]) {
          acc[categoryId] = {
            categoryId,
            categoryName,
            count: 0,
          };
        }
        acc[categoryId].count += selection.quantity;
        return acc;
      },
      {} as Record<
        string,
        {
          categoryId: string;
          categoryName: string;
          count: number;
        }
      >
    );

    return NextResponse.json({
      success: true,
      data: {
        totalSelections,
        totalUsers: uniqueUsers.length,
        mostPopularDishes,
        selectionsByCategory: Object.values(categoryStats).sort((a, b) => b.count - a.count),
      },
    });
  } catch (error) {
    console.error('Error fetching selection stats:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'UNKNOWN_ERROR',
          message: '获取选择统计失败',
        },
      },
      { status: 500 }
    );
  }
}
