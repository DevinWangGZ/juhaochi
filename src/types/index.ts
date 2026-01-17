/**
 * 聚好吃 - 类型定义
 */

// ============ 基础类型 ============

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  pagination?: Pagination;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type DishStatus = 'active' | 'inactive';

// ============ 实体类型 ============

export interface Category {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Dish {
  id: string;
  name: string;
  categoryId: string;
  image: string;
  description: string | null;
  price: number | null;
  order: number;
  status: DishStatus;
  createdAt: Date;
  updatedAt: Date;
  category?: Category;
}

export interface Selection {
  id: string;
  userId: string;
  dishId: string;
  quantity: number;
  note: string | null;
  createdAt: Date;
  updatedAt: Date;
  dish?: Dish;
}

export interface Admin {
  id: string;
  username: string;
  name: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Config {
  id: string;
  key: string;
  value: string;
  type: 'string' | 'number' | 'boolean' | 'json';
  createdAt: Date;
  updatedAt: Date;
}

// ============ 表单输入类型 ============

export interface CategoryInput {
  name: string;
  description?: string;
  icon?: string;
  order?: number;
}

export interface DishInput {
  name: string;
  categoryId: string;
  image: string;
  description?: string;
  price?: number;
  order?: number;
  status?: DishStatus;
}

export interface SelectionInput {
  userId: string;
  dishId: string;
  quantity?: number;
  note?: string;
}

export interface AdminInput {
  username: string;
  password: string;
  name?: string;
}

// ============ 查询参数类型 ============

export interface DishQueryParams {
  categoryId?: string;
  status?: DishStatus;
  page?: number;
  limit?: number;
  search?: string;
}

export interface SelectionQueryParams {
  userId?: string;
  dishId?: string;
  page?: number;
  limit?: number;
}

// ============ 统计类型 ============

export interface DishStats {
  totalDishes: number;
  totalCategories: number;
  activeDishes: number;
  inactiveDishes: number;
}

export interface SelectionStats {
  totalSelections: number;
  totalUsers: number;
  mostPopularDishes: Array<{
    dish: Dish;
    count: number;
  }>;
}

// ============ UI 状态类型 ============

export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

export interface ModalState {
  isOpen: boolean;
  data?: unknown;
}
