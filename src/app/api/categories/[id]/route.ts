/**
 * 分类 API - 单个分类操作
 * GET    /api/categories/:id - 获取单个分类
 * PUT    /api/categories/:id - 更新分类
 * DELETE /api/categories/:id - 删除分类
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { categoryUpdateSchema, uuidSchema } from '@/lib/validations';
import { z } from 'zod';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET - 获取单个分类
export async function GET(
  _request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    // 验证 ID 格式
    const categoryId = uuidSchema.parse(params.id);

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        _count: {
          select: { dishes: true },
        },
      },
    });

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: '分类不存在',
          },
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error('Error fetching category:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_ID',
            message: '无效的分类ID',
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
          message: '获取分类失败',
        },
      },
      { status: 500 }
    );
  }
}

// PUT - 更新分类
export async function PUT(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    // 验证 ID 格式
    const categoryId = uuidSchema.parse(params.id);

    // 检查分类是否存在
    const existingCategory = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!existingCategory) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: '分类不存在',
          },
        },
        { status: 404 }
      );
    }

    // 解析请求体
    const body = await request.json();

    // 验证数据
    const validatedData = categoryUpdateSchema.parse(body);

    // 如果更新名称，检查是否重复
    if (validatedData.name && validatedData.name !== existingCategory.name) {
      const duplicateCategory = await prisma.category.findUnique({
        where: { name: validatedData.name },
      });

      if (duplicateCategory) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: 'DUPLICATE_NAME',
              message: '分类名称已存在',
            },
          },
          { status: 400 }
        );
      }
    }

    // 更新分类
    const category = await prisma.category.update({
      where: { id: categoryId },
      data: validatedData,
      include: {
        _count: {
          select: { dishes: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error('Error updating category:', error);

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
          message: '更新分类失败',
        },
      },
      { status: 500 }
    );
  }
}

// DELETE - 删除分类
export async function DELETE(
  _request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    // 验证 ID 格式
    const categoryId = uuidSchema.parse(params.id);

    // 检查分类是否存在
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        _count: {
          select: { dishes: true },
        },
      },
    });

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: '分类不存在',
          },
        },
        { status: 404 }
      );
    }

    // 检查是否有关联的菜品
    if (category._count.dishes > 0) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'HAS_DISHES',
            message: `该分类下还有 ${category._count.dishes} 个菜品，无法删除`,
          },
        },
        { status: 400 }
      );
    }

    // 删除分类
    await prisma.category.delete({
      where: { id: categoryId },
    });

    return NextResponse.json({
      success: true,
      data: null,
    });
  } catch (error) {
    console.error('Error deleting category:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_ID',
            message: '无效的分类ID',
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
          message: '删除分类失败',
        },
      },
      { status: 500 }
    );
  }
}
