/**
 * 管理员登录 API
 * POST /api/admin/login - 管理员登录
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { adminLoginSchema } from '@/lib/validations';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // 1. 解析请求体
    const body = await request.json();

    // 2. 验证数据
    const { username, password } = adminLoginSchema.parse(body);

    // 3. 查找管理员
    const admin = await prisma.admin.findUnique({
      where: { username },
    });

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: '用户名或密码错误',
          },
        },
        { status: 401 }
      );
    }

    // 4. 验证密码
    const isPasswordValid = await bcrypt.compare(password, admin.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: '用户名或密码错误',
          },
        },
        { status: 401 }
      );
    }

    // 5. 返回管理员信息（不包含密码）
    const { password: _, ...adminData } = admin;

    // 6. 在实际应用中，这里应该创建 session 或 JWT token
    // 目前简化处理，直接返回管理员信息
    return NextResponse.json({
      success: true,
      data: {
        admin: adminData,
        message: '登录成功',
      },
    });
  } catch (error) {
    console.error('Error during admin login:', error);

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
          message: '登录失败',
        },
      },
      { status: 500 }
    );
  }
}
