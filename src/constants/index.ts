/**
 * 聚好吃 - 常量定义
 */

// ============ API 相关 ============

export const API_BASE_URL = '/api';

export const API_ENDPOINTS = {
  // 分类
  CATEGORIES: '/api/categories',
  CATEGORY_BY_ID: (id: string) => `/api/categories/${id}`,

  // 菜品
  DISHES: '/api/dishes',
  DISH_BY_ID: (id: string) => `/api/dishes/${id}`,

  // 选择记录
  SELECTIONS: '/api/selections',
  SELECTION_BY_ID: (id: string) => `/api/selections/${id}`,
  MY_SELECTIONS: (userId: string) => `/api/selections?userId=${userId}`,

  // 管理员
  ADMIN_LOGIN: '/api/admin/login',
  ADMIN_LOGOUT: '/api/admin/logout',
  ADMIN_PROFILE: '/api/admin/profile',

  // 统计
  STATS_DISHES: '/api/stats/dishes',
  STATS_SELECTIONS: '/api/stats/selections',
} as const;

// ============ 默认值 ============

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
export const MIN_PAGE_SIZE = 1;

export const DEFAULT_QUANTITY = 1;
export const MAX_QUANTITY = 10;

export const MAX_SELECTIONS_PER_USER = 10;

// ============ 文件上传 ============

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_IMAGE_SIZE_MB = 5;

// ============ 菜品状态 ============

export const DISH_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
} as const;

export const DISH_STATUS_LABELS: Record<string, string> = {
  active: '上架',
  inactive: '下架',
};

export const DISH_STATUS_COLORS: Record<string, string> = {
  active: 'success',
  inactive: 'default',
};

// ============ 错误代码 ============

export const ERROR_CODES = {
  // 通用错误
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
  INVALID_PARAMS: 'INVALID_PARAMS',
  NOT_FOUND: 'NOT_FOUND',

  // 认证错误
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  SESSION_EXPIRED: 'SESSION_EXPIRED',

  // 业务错误
  DUPLICATE_ENTRY: 'DUPLICATE_ENTRY',
  MAX_SELECTIONS_EXCEEDED: 'MAX_SELECTIONS_EXCEEDED',
  DISH_NOT_AVAILABLE: 'DISH_NOT_AVAILABLE',
} as const;

export const ERROR_MESSAGES: Record<string, string> = {
  UNKNOWN_ERROR: '未知错误，请稍后重试',
  INVALID_PARAMS: '参数验证失败',
  NOT_FOUND: '资源不存在',
  UNAUTHORIZED: '未授权，请先登录',
  INVALID_CREDENTIALS: '用户名或密码错误',
  SESSION_EXPIRED: '会话已过期，请重新登录',
  DUPLICATE_ENTRY: '该记录已存在',
  MAX_SELECTIONS_EXCEEDED: '已达到最大选择数量',
  DISH_NOT_AVAILABLE: '该菜品暂时不可选择',
};

// ============ 路由 ============

export const ROUTES = {
  // 用户端
  HOME: '/',
  MENU: '/menu',
  DISH_DETAIL: (id: string) => `/menu/${id}`,
  SELECTION: '/selection',
  PROFILE: '/profile',

  // 管理后台
  ADMIN_LOGIN: '/admin/login',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_DISHES: '/admin/dishes',
  ADMIN_CATEGORIES: '/admin/categories',
  ADMIN_SELECTIONS: '/admin/selections',
} as const;

// ============ 本地存储键 ============

export const STORAGE_KEYS = {
  USER_ID: 'juhaochi_user_id',
  USER_NAME: 'juhaochi_user_name',
  THEME: 'juhaochi_theme',
  RECENT_SELECTIONS: 'juhaochi_recent_selections',
} as const;

// ============ 查询键（React Query） ============

export const QUERY_KEYS = {
  CATEGORIES: ['categories'] as const,
  CATEGORY: (id: string) => ['categories', id] as const,

  DISHES: (params?: Record<string, unknown>) => ['dishes', params] as const,
  DISH: (id: string) => ['dishes', id] as const,

  SELECTIONS: (params?: Record<string, unknown>) => ['selections', params] as const,
  SELECTION: (id: string) => ['selections', id] as const,
  MY_SELECTIONS: (userId: string) => ['selections', 'user', userId] as const,

  STATS_DISHES: ['stats', 'dishes'] as const,
  STATS_SELECTIONS: ['stats', 'selections'] as const,
} as const;

// ============ 主题配置 ============

export const THEME_COLORS = {
  background: '#F5EFE7',
  foreground: '#2D2D2D',
  primary: '#2D2D2D',
  accent: '#FF6B35',
  card: '#FFFFFF',
  muted: '#E5E5E5',
} as const;

// ============ 动画配置 ============

export const ANIMATION_DURATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
} as const;

// ============ Toast 配置 ============

export const TOAST_DURATION = {
  SHORT: 2000,
  NORMAL: 3000,
  LONG: 5000,
} as const;
