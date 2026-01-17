/**
 * 选择记录 API - 列表和创建
 * GET  /api/selections - 获取选择记录列表（支持用户筛选、分页）
 * POST /api/selections - 创建选择记录
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { selectionSchema, selectionQuerySchema } from '@/lib/validations';
import { z } from 'zod';

// GET - 获取选择记录列表
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);

    // 验证查询参数（将 null 转换为 undefined）
    const params = selectionQuerySchema.parse({
      userId: searchParams.get('userId') || undefined,
      dishId: searchParams.get('dishId') || undefined,
      page: searchParams.get('page') || undefined,
      limit: searchParams.get('limit') || undefined,
    });

    // 构建查询条件
    const where: {
      userId?: string;
      dishId?: string;
    } = {};

    if (params.userId) {
      where.userId = params.userId;
    }

    if (params.dishId) {
      where.dishId = params.dishId;
    }

    // 查询数据
    const [selections, total] = await Promise.all([
      prisma.selection.findMany({
        where,
        include: {
          dish: {
            include: {
              category: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (params.page - 1) * params.limit,
        take: params.limit,
      }),
      prisma.selection.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: selections,
      pagination: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.ceil(total / params.limit),
      },
    });
  } catch (error) {
    console.error('Error fetching selections:', error);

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
          message: '获取选择记录失败',
        },
      },
      { status: 500 }
    );
  }
}

// POST - 创建选择记录
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // 1. 解析请求体
    const body = await request.json();

    // 2. 验证数据
    const validatedData = selectionSchema.parse(body);

    // 3. 验证菜品是否存在且可用
    const dish = await prisma.dish.findUnique({
      where: { id: validatedData.dishId },
    });

    if (!dish) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: '所选菜品不存在',
          },
        },
        { status: 400 }
      );
    }

    if (dish.status !== 'active') {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'DISH_NOT_AVAILABLE',
            message: '该菜品暂时不可选择',
          },
        },
        { status: 400 }
      );
    }

    // 4. 检查用户是否已选择该菜品
    const existingSelection = await prisma.selection.findFirst({
      where: {
        userId: validatedData.userId,
        dishId: validatedData.dishId,
      },
    });

    if (existingSelection) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'DUPLICATE_ENTRY',
            message: '您已选择过该菜品',
          },
        },
        { status: 400 }
      );
    }

    // 5. 检查用户选择数量限制（可选）
    const userSelectionsCount = await prisma.selection.count({
      where: { userId: validatedData.userId },
    });

    const MAX_SELECTIONS = 10; // 可以从配置中读取

    if (userSelectionsCount >= MAX_SELECTIONS) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'MAX_SELECTIONS_EXCEEDED',
            message: `最多只能选择 ${MAX_SELECTIONS} 个菜品`,
          },
        },
        { status: 400 }
      );
    }

    // 6. 创建选择记录
    const selection = await prisma.selection.create({
      data: validatedData,
      include: {
        dish: {
          include: {
            category: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: selection,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating selection:', error);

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
          message: '创建选择记录失败',
        },
      },
      { status: 500 }
    );
  }
}
