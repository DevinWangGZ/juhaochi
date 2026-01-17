/**
 * 聚餐计划 API - 列表和创建
 * GET  /api/gatherings - 获取聚餐计划列表
 * POST /api/gatherings - 创建聚餐计划
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// 查询参数 schema
const gatheringQuerySchema = z.object({
  userId: z.string().optional(),
  status: z.enum(['upcoming', 'completed', 'cancelled']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// 创建聚餐计划 schema
const createGatheringSchema = z.object({
  userId: z.string().min(1, '用户ID不能为空'),
  userName: z.string().min(1, '用户名不能为空'),
  gatherDate: z.string().datetime('无效的日期时间格式'),
  mealTime: z.enum(['lunch', 'dinner'], {
    errorMap: () => ({ message: '用餐时段必须是 lunch 或 dinner' }),
  }),
  dishIds: z.array(z.string().uuid('无效的菜品ID')).min(1, '至少需要选择一个菜品'),
});

// GET - 获取聚餐计划列表
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);

    // 验证查询参数
    const params = gatheringQuerySchema.parse({
      userId: searchParams.get('userId') || undefined,
      status: searchParams.get('status') || undefined,
      page: searchParams.get('page') || undefined,
      limit: searchParams.get('limit') || undefined,
    });

    // 构建查询条件
    const where: {
      userId?: string;
      status?: string;
    } = {};

    if (params.userId) {
      where.userId = params.userId;
    }

    if (params.status) {
      where.status = params.status;
    }

    // 查询数据
    const [gatherings, total] = await Promise.all([
      prisma.gathering.findMany({
        where,
        include: {
          dishes: {
            include: {
              dish: {
                select: {
                  id: true,
                  name: true,
                  image: true,
                  categoryId: true,
                },
              },
            },
          },
        },
        orderBy: { gatherDate: 'desc' },
        skip: (params.page - 1) * params.limit,
        take: params.limit,
      }),
      prisma.gathering.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: gatherings,
      pagination: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.ceil(total / params.limit),
      },
    });
  } catch (error) {
    console.error('Error fetching gatherings:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_PARAMS',
            message: '参数验证失败',
            details: error.errors,
          },
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'UNKNOWN_ERROR',
          message: '获取聚餐计划失败',
        },
      },
      { status: 500 }
    );
  }
}

// POST - 创建聚餐计划
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // 1. 解析请求体
    const body = await request.json();

    // 2. 验证数据
    const validatedData = createGatheringSchema.parse(body);

    // 3. 验证所有菜品是否存在
    const dishes = await prisma.dish.findMany({
      where: {
        id: { in: validatedData.dishIds },
      },
    });

    if (dishes.length !== validatedData.dishIds.length) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_DISHES',
            message: '部分菜品不存在',
          },
        },
        { status: 400 }
      );
    }

    // 4. 创建聚餐计划（使用事务）
    const gathering = await prisma.$transaction(async (tx) => {
      // 创建聚餐计划
      const newGathering = await tx.gathering.create({
        data: {
          userId: validatedData.userId,
          userName: validatedData.userName,
          gatherDate: new Date(validatedData.gatherDate),
          mealTime: validatedData.mealTime,
          totalDishes: dishes.length,
        },
      });

      // 创建聚餐菜品关联
      await tx.gatheringDish.createMany({
        data: dishes.map((dish) => ({
          gatheringId: newGathering.id,
          dishId: dish.id,
          dishName: dish.name,
          dishImage: dish.image,
          quantity: 1,
        })),
      });

      // 清空用户的临时选择记录
      await tx.selection.deleteMany({
        where: { userId: validatedData.userId },
      });

      return newGathering;
    });

    // 5. 返回完整的聚餐计划
    const fullGathering = await prisma.gathering.findUnique({
      where: { id: gathering.id },
      include: {
        dishes: {
          include: {
            dish: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: fullGathering,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating gathering:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_PARAMS',
            message: '参数验证失败',
            details: error.errors,
          },
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'UNKNOWN_ERROR',
          message: '创建聚餐计划失败',
        },
      },
      { status: 500 }
    );
  }
}
