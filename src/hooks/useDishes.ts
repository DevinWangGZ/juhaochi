/**
 * 菜品相关的 React Query Hooks
 */

import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS, API_ENDPOINTS } from '@/constants';
import { Dish, ApiResponse, DishQueryParams } from '@/types';

/**
 * 获取菜品列表
 */
export const useDishes = (params?: DishQueryParams) => {
  return useQuery({
    queryKey: QUERY_KEYS.DISHES(params as Record<string, unknown> | undefined),
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (params?.categoryId) queryParams.append('categoryId', params.categoryId);
      if (params?.status) queryParams.append('status', params.status);
      if (params?.search) queryParams.append('search', params.search);
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());

      const url = `${API_ENDPOINTS.DISHES}?${queryParams.toString()}`;
      const response = await fetch(url);

      if (!response.ok) throw new Error('Failed to fetch dishes');

      const result: ApiResponse<Dish[]> = await response.json();
      if (!result.success) throw new Error(result.error?.message || '获取菜品失败');

      return {
        dishes: result.data || [],
        pagination: result.pagination,
      };
    },
  });
};

/**
 * 获取单个菜品
 */
export const useDish = (id: string, enabled = true) => {
  return useQuery({
    queryKey: QUERY_KEYS.DISH(id),
    queryFn: async () => {
      const response = await fetch(API_ENDPOINTS.DISH_BY_ID(id));
      if (!response.ok) throw new Error('Failed to fetch dish');

      const result: ApiResponse<Dish> = await response.json();
      if (!result.success) throw new Error(result.error?.message || '获取菜品失败');

      return result.data;
    },
    enabled: enabled && !!id,
  });
};
