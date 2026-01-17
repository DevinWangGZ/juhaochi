/**
 * 选择记录 API - 单个选择记录操作
 * GET    /api/selections/[id] - 获取单个选择记录
 * PUT    /api/selections/[id] - 更新选择记录
 * DELETE /api/selections/[id] - 删除选择记录
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { selectionUpdateSchema, uuidSchema } from '@/lib/validations';
import { z } from 'zod';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET - 获取单个选择记录
export async function GET(
  _request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    // 验证 ID 格式
    const selectionId = uuidSchema.parse(params.id);

    const selection = await prisma.selection.findUnique({
      where: { id: selectionId },
      include: {
        dish: {
          include: {
            category: true,
          },
        },
      },
    });

    if (!selection) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: '选择记录不存在',
          },
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: selection,
    });
  } catch (error) {
    console.error('Error fetching selection:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_PARAMS',
            message: '无效的选择记录ID',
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

// PUT - 更新选择记录（数量、备注）
export async function PUT(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    // 1. 验证 ID 格式
    const selectionId = uuidSchema.parse(params.id);

    // 2. 解析请求体
    const body = await request.json();

    // 3. 验证数据
    const validatedData = selectionUpdateSchema.parse(body);

    // 4. 检查选择记录是否存在
    const existingSelection = await prisma.selection.findUnique({
      where: { id: selectionId },
    });

    if (!existingSelection) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: '选择记录不存在',
          },
        },
        { status: 404 }
      );
    }

    // 5. 更新选择记录
    const selection = await prisma.selection.update({
      where: { id: selectionId },
      data: validatedData,
      include: {
        dish: {
          include: {
            category: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: selection,
    });
  } catch (error) {
    console.error('Error updating selection:', error);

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
          message: '更新选择记录失败',
        },
      },
      { status: 500 }
    );
  }
}

// DELETE - 删除选择记录
export async function DELETE(
  _request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    // 1. 验证 ID 格式
    const selectionId = uuidSchema.parse(params.id);

    // 2. 检查选择记录是否存在
    const selection = await prisma.selection.findUnique({
      where: { id: selectionId },
    });

    if (!selection) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: '选择记录不存在',
          },
        },
        { status: 404 }
      );
    }

    // 3. 删除选择记录
    await prisma.selection.delete({
      where: { id: selectionId },
    });

    return NextResponse.json({
      success: true,
      data: { message: '选择记录删除成功' },
    });
  } catch (error) {
    console.error('Error deleting selection:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_PARAMS',
            message: '无效的选择记录ID',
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
          message: '删除选择记录失败',
        },
      },
      { status: 500 }
    );
  }
}
