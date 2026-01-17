/**
 * 聚餐计划 API - 单个资源操作
 * GET    /api/gatherings/:id - 获取单个聚餐计划
 * PUT    /api/gatherings/:id - 更新聚餐计划
 * DELETE /api/gatherings/:id - 删除聚餐计划
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// 更新聚餐计划 schema
const updateGatheringSchema = z.object({
  gatherDate: z.string().datetime('无效的日期时间格式').optional(),
  mealTime: z.enum(['lunch', 'dinner']).optional(),
  status: z.enum(['upcoming', 'completed', 'cancelled']).optional(),
  dishIds: z.array(z.string().uuid('无效的菜品ID')).optional(),
});

// GET - 获取单个聚餐计划
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const gathering = await prisma.gathering.findUnique({
      where: { id: params.id },
      include: {
        dishes: {
          include: {
            dish: true,
          },
        },
      },
    });

    if (!gathering) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: '聚餐计划不存在',
          },
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: gathering,
    });
  } catch (error) {
    console.error('Error fetching gathering:', error);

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

// PUT - 更新聚餐计划
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    // 1. 检查聚餐计划是否存在
    const existingGathering = await prisma.gathering.findUnique({
      where: { id: params.id },
    });

    if (!existingGathering) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: '聚餐计划不存在',
          },
        },
        { status: 404 }
      );
    }

    // 2. 解析请求体
    const body = await request.json();

    // 3. 验证数据
    const validatedData = updateGatheringSchema.parse(body);

    // 4. 如果更新菜品列表，验证所有菜品是否存在
    let dishes: Array<{ id: string; name: string; image: string }> = [];
    if (validatedData.dishIds) {
      dishes = await prisma.dish.findMany({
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
    }

    // 5. 更新聚餐计划（使用事务）
    const gathering = await prisma.$transaction(async (tx) => {
      // 更新聚餐计划基本信息
      const updateData: {
        gatherDate?: Date;
        mealTime?: string;
        status?: string;
        totalDishes?: number;
      } = {};

      if (validatedData.gatherDate) {
        updateData.gatherDate = new Date(validatedData.gatherDate);
      }
      if (validatedData.mealTime) {
        updateData.mealTime = validatedData.mealTime;
      }
      if (validatedData.status) {
        updateData.status = validatedData.status;
      }
      if (validatedData.dishIds) {
        updateData.totalDishes = dishes.length;
      }

      const updatedGathering = await tx.gathering.update({
        where: { id: params.id },
        data: updateData,
      });

      // 如果更新菜品列表，先删除旧的，再创建新的，并清空用户的临时选择记录
      if (validatedData.dishIds) {
        await tx.gatheringDish.deleteMany({
          where: { gatheringId: params.id },
        });

        await tx.gatheringDish.createMany({
          data: dishes.map((dish) => ({
            gatheringId: params.id,
            dishId: dish.id,
            dishName: dish.name,
            dishImage: dish.image,
            quantity: 1,
          })),
        });

        // 清空用户的临时选择记录（修改完成后不再需要）
        await tx.selection.deleteMany({
          where: { userId: existingGathering.userId },
        });
      }

      return updatedGathering;
    });

    // 6. 返回完整的聚餐计划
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

    return NextResponse.json({
      success: true,
      data: fullGathering,
    });
  } catch (error) {
    console.error('Error updating gathering:', error);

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
          message: '更新聚餐计划失败',
        },
      },
      { status: 500 }
    );
  }
}

// DELETE - 删除聚餐计划
export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    // 删除聚餐计划（会级联删除关联的菜品）
    await prisma.gathering.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      success: true,
      data: null,
    });
  } catch (error) {
    console.error('Error deleting gathering:', error);

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'UNKNOWN_ERROR',
          message: '删除聚餐计划失败',
        },
      },
      { status: 500 }
    );
  }
}
