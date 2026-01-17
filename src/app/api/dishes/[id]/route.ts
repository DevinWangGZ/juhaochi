/**
 * 菜品 API - 单个菜品操作
 * GET    /api/dishes/[id] - 获取单个菜品
 * PUT    /api/dishes/[id] - 更新菜品（管理员）
 * DELETE /api/dishes/[id] - 删除菜品（管理员）
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { dishUpdateSchema, uuidSchema } from '@/lib/validations';
import { z } from 'zod';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET - 获取单个菜品
export async function GET(
  _request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    // 验证 ID 格式
    const dishId = uuidSchema.parse(params.id);

    const dish = await prisma.dish.findUnique({
      where: { id: dishId },
      include: {
        category: true,
        _count: {
          select: { selections: true },
        },
      },
    });

    if (!dish) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: '菜品不存在',
          },
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: dish,
    });
  } catch (error) {
    console.error('Error fetching dish:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_PARAMS',
            message: '无效的菜品ID',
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

// PUT - 更新菜品（管理员）
export async function PUT(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    // 1. 验证 ID 格式
    const dishId = uuidSchema.parse(params.id);

    // 2. 解析请求体
    const body = await request.json();

    // 3. 验证数据
    const validatedData = dishUpdateSchema.parse(body);

    // 4. 检查菜品是否存在
    const existingDish = await prisma.dish.findUnique({
      where: { id: dishId },
    });

    if (!existingDish) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: '菜品不存在',
          },
        },
        { status: 404 }
      );
    }

    // 5. 如果更新分类，验证分类是否存在
    if (validatedData.categoryId) {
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
    }

    // 6. 更新菜品
    const dish = await prisma.dish.update({
      where: { id: dishId },
      data: validatedData,
      include: {
        category: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: dish,
    });
  } catch (error) {
    console.error('Error updating dish:', error);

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
          message: '更新菜品失败',
        },
      },
      { status: 500 }
    );
  }
}

// DELETE - 删除菜品（管理员）
export async function DELETE(
  _request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    // 1. 验证 ID 格式
    const dishId = uuidSchema.parse(params.id);

    // 2. 检查菜品是否存在
    const dish = await prisma.dish.findUnique({
      where: { id: dishId },
      include: {
        _count: {
          select: { selections: true },
        },
      },
    });

    if (!dish) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: '菜品不存在',
          },
        },
        { status: 404 }
      );
    }

    // 3. 删除菜品（会级联删除相关的选择记录）
    await prisma.dish.delete({
      where: { id: dishId },
    });

    return NextResponse.json({
      success: true,
      data: {
        message: '菜品删除成功',
        deletedSelections: dish._count.selections,
      },
    });
  } catch (error) {
    console.error('Error deleting dish:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_PARAMS',
            message: '无效的菜品ID',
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
          message: '删除菜品失败',
        },
      },
      { status: 500 }
    );
  }
}
