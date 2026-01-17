/**
 * Zod 验证 Schema 集合
 */

import { z } from 'zod';

// ============ 分类验证 ============

export const categorySchema = z.object({
  name: z.string().min(1, '分类名称不能为空').max(50, '分类名称不能超过50个字符'),
  description: z.string().max(200, '描述不能超过200个字符').optional(),
  icon: z.string().optional(),
  order: z.number().int().min(0).default(0),
});

export const categoryUpdateSchema = categorySchema.partial();

// ============ 菜品验证 ============

export const dishSchema = z.object({
  name: z.string().min(1, '菜品名称不能为空').max(100, '菜品名称不能超过100个字符'),
  categoryId: z.string().uuid('无效的分类ID'),
  image: z.string().url('无效的图片地址'),
  description: z.string().max(500, '描述不能超过500个字符').optional(),
  price: z.number().min(0, '价格不能为负数').optional(),
  order: z.number().int().min(0).default(0),
  status: z.enum(['active', 'inactive']).default('active'),
});

export const dishUpdateSchema = dishSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: '至少需要提供一个字段进行更新',
  }
);

export const dishQuerySchema = z.object({
  categoryId: z.string().uuid().optional().catch(undefined),
  status: z.enum(['active', 'inactive']).optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// ============ 选择记录验证 ============

export const selectionSchema = z.object({
  userId: z.string().min(1, '用户标识不能为空').max(100, '用户标识过长'),
  dishId: z.string().uuid('无效的菜品ID'),
  quantity: z.number().int().min(1, '数量至少为1').max(10, '数量不能超过10').default(1),
  note: z.string().max(200, '备注不能超过200个字符').optional(),
});

export const selectionUpdateSchema = z.object({
  quantity: z.number().int().min(1).max(10).optional(),
  note: z.string().max(200).optional(),
});

export const selectionQuerySchema = z.object({
  userId: z.string().optional(),
  dishId: z.string().uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// ============ 管理员验证 ============

export const adminLoginSchema = z.object({
  username: z.string().min(1, '用户名不能为空'),
  password: z.string().min(1, '密码不能为空'),
});

export const adminCreateSchema = z.object({
  username: z
    .string()
    .min(3, '用户名至少3个字符')
    .max(50, '用户名不能超过50个字符')
    .regex(/^[a-zA-Z0-9_]+$/, '用户名只能包含字母、数字和下划线'),
  password: z.string().min(6, '密码至少6个字符').max(100, '密码不能超过100个字符'),
  name: z.string().max(50, '名称不能超过50个字符').optional(),
});

export const adminUpdateSchema = z.object({
  password: z.string().min(6).max(100).optional(),
  name: z.string().max(50).optional(),
});

// ============ 配置验证 ============

export const configSchema = z.object({
  key: z.string().min(1, '配置键不能为空'),
  value: z.string().min(1, '配置值不能为空'),
  type: z.enum(['string', 'number', 'boolean', 'json']).default('string'),
});

// ============ 文件上传验证 ============

export const imageUploadSchema = z.object({
  file: z
    .instanceof(File)
    .refine((file) => file.size <= 5 * 1024 * 1024, '图片大小不能超过5MB')
    .refine(
      (file) => ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type),
      '只支持 JPEG、PNG、WebP 和 GIF 格式'
    ),
});

// ============ 分页验证 ============

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// ============ ID 验证 ============

export const uuidSchema = z.string().uuid('无效的ID格式');
