/**
 * 菜品 API - 列表和创建
 * GET  /api/dishes - 获取菜品列表（支持分页、筛选、搜索）
 * POST /api/dishes - 创建菜品（管理员）
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { dishSchema, dishQuerySchema } from '@/lib/validations';
import { z } from 'zod';

// GET - 获取菜品列表
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);

    // 验证查询参数（将 null 转换为 undefined）
    const params = dishQuerySchema.parse({
      categoryId: searchParams.get('categoryId') || undefined,
      status: searchParams.get('status') || undefined,
      search: searchParams.get('search') || undefined,
      page: searchParams.get('page') || undefined,
      limit: searchParams.get('limit') || undefined,
    });

    // 构建查询条件
    const where: {
      categoryId?: string;
      status?: 'active' | 'inactive';
      OR?: Array<{
        name?: { contains: string; mode: 'insensitive' };
        description?: { contains: string; mode: 'insensitive' };
      }>;
    } = {};

    if (params.categoryId) {
      where.categoryId = params.categoryId;
    }

    if (params.status) {
      where.status = params.status;
    }

    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    // 查询数据
    const [dishes, total] = await Promise.all([
      prisma.dish.findMany({
        where,
        include: {
          category: true,
        },
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
        skip: (params.page - 1) * params.limit,
        take: params.limit,
      }),
      prisma.dish.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: dishes,
      pagination: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.ceil(total / params.limit),
      },
    });
  } catch (error) {
    console.error('Error fetching dishes:', error);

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
          message: '获取菜品失败',
        },
      },
      { status: 500 }
    );
  }
}

// POST - 创建菜品（管理员）
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // 1. 解析请求体
    const body = await request.json();

    // 2. 验证数据
    const validatedData = dishSchema.parse(body);

    // 3. 验证分类是否存在
    const category = await prisma.category.findUnique({
      where: { id: validatedData.categoryId },
    });

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: '所选分类不存在',
          },
        },
        { status: 400 }
      );
    }

    // 4. 创建菜品
    const dish = await prisma.dish.create({
      data: validatedData,
      include: {
        category: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: dish,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating dish:', error);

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
          message: '创建菜品失败',
        },
      },
      { status: 500 }
    );
  }
}
