/**
 * 分类相关的 React Query Hooks
 */

import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS, API_ENDPOINTS } from '@/constants';
import { Category, ApiResponse } from '@/types';

/**
 * 获取所有分类
 */
export const useCategories = () => {
  return useQuery({
    queryKey: QUERY_KEYS.CATEGORIES,
    queryFn: async () => {
      const response = await fetch(API_ENDPOINTS.CATEGORIES);
      if (!response.ok) throw new Error('Failed to fetch categories');

      const result: ApiResponse<Category[]> = await response.json();
      if (!result.success) throw new Error(result.error?.message || '获取分类失败');

      return result.data || [];
    },
  });
};

/**
 * 获取单个分类
 */
export const useCategory = (id: string, enabled = true) => {
  return useQuery({
    queryKey: QUERY_KEYS.CATEGORY(id),
    queryFn: async () => {
      const response = await fetch(API_ENDPOINTS.CATEGORY_BY_ID(id));
      if (!response.ok) throw new Error('Failed to fetch category');

      const result: ApiResponse<Category> = await response.json();
      if (!result.success) throw new Error(result.error?.message || '获取分类失败');

      return result.data;
    },
    enabled: enabled && !!id,
  });
};
