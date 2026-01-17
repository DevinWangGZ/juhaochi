/**
 * 选择记录相关的 React Query Hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS, API_ENDPOINTS } from '@/constants';
import { Selection, ApiResponse, SelectionInput, SelectionQueryParams } from '@/types';
import { Toast } from 'antd-mobile';

/**
 * 获取选择记录列表
 */
export const useSelections = (params?: SelectionQueryParams) => {
  return useQuery({
    queryKey: QUERY_KEYS.SELECTIONS(params as Record<string, unknown> | undefined),
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (params?.userId) queryParams.append('userId', params.userId);
      if (params?.dishId) queryParams.append('dishId', params.dishId);
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());

      const url = `${API_ENDPOINTS.SELECTIONS}?${queryParams.toString()}`;
      const response = await fetch(url);

      if (!response.ok) throw new Error('Failed to fetch selections');

      const result: ApiResponse<Selection[]> = await response.json();
      if (!result.success) throw new Error(result.error?.message || '获取选择记录失败');

      return {
        selections: result.data || [],
        pagination: result.pagination,
      };
    },
  });
};

/**
 * 获取用户的选择记录
 */
export const useMySelections = (userId: string, enabled = true) => {
  return useQuery({
    queryKey: QUERY_KEYS.MY_SELECTIONS(userId),
    queryFn: async () => {
      const response = await fetch(`${API_ENDPOINTS.SELECTIONS}?userId=${userId}`);
      if (!response.ok) throw new Error('Failed to fetch my selections');

      const result: ApiResponse<Selection[]> = await response.json();
      if (!result.success) throw new Error(result.error?.message || '获取我的选择失败');

      return result.data || [];
    },
    enabled: enabled && !!userId,
  });
};

/**
 * 创建选择记录
 */
export const useCreateSelection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: SelectionInput) => {
      const response = await fetch(API_ENDPOINTS.SELECTIONS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result: ApiResponse<Selection> = await response.json();

      if (!result.success) {
        throw new Error(result.error?.message || '创建选择记录失败');
      }

      return result.data;
    },
    onSuccess: (_data, variables) => {
      Toast.show({ icon: 'success', content: '添加成功' });
      // 刷新相关查询
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MY_SELECTIONS(variables.userId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SELECTIONS() });
    },
    onError: (error: Error) => {
      Toast.show({ icon: 'fail', content: error.message });
    },
  });
};

/**
 * 更新选择记录
 */
export const useUpdateSelection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: { quantity?: number; note?: string };
    }) => {
      const response = await fetch(API_ENDPOINTS.SELECTION_BY_ID(id), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result: ApiResponse<Selection> = await response.json();

      if (!result.success) {
        throw new Error(result.error?.message || '更新选择记录失败');
      }

      return result.data;
    },
    onSuccess: () => {
      Toast.show({ icon: 'success', content: '更新成功' });
      // 刷新所有选择记录查询
      queryClient.invalidateQueries({ queryKey: ['selections'] });
    },
    onError: (error: Error) => {
      Toast.show({ icon: 'fail', content: error.message });
    },
  });
};

/**
 * 删除选择记录
 */
export const useDeleteSelection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(API_ENDPOINTS.SELECTION_BY_ID(id), {
        method: 'DELETE',
      });

      const result: ApiResponse = await response.json();

      if (!result.success) {
        throw new Error(result.error?.message || '删除选择记录失败');
      }

      return result.data;
    },
    onSuccess: () => {
      Toast.show({ icon: 'success', content: '删除成功' });
      // 刷新所有选择记录查询
      queryClient.invalidateQueries({ queryKey: ['selections'] });
    },
    onError: (error: Error) => {
      Toast.show({ icon: 'fail', content: error.message });
    },
  });
};
