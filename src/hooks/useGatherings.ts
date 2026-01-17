/**
 * 聚餐计划相关 Hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Toast } from 'antd-mobile';

// 聚餐计划类型
export interface Gathering {
  id: string;
  userId: string;
  userName: string;
  gatherDate: string;
  mealTime: 'lunch' | 'dinner';
  status: 'upcoming' | 'completed' | 'cancelled';
  totalDishes: number;
  createdAt: string;
  updatedAt: string;
  dishes?: Array<{
    id: string;
    dishId: string;
    dishName: string;
    dishImage: string;
    quantity: number;
    dish?: {
      id: string;
      name: string;
      image: string;
      categoryId: string;
    };
  }>;
}

interface CreateGatheringData {
  userId: string;
  userName: string;
  gatherDate: string;
  mealTime: 'lunch' | 'dinner';
  dishIds: string[];
}

interface UpdateGatheringData {
  gatherDate?: string;
  mealTime?: 'lunch' | 'dinner';
  status?: 'upcoming' | 'completed' | 'cancelled';
  dishIds?: string[];
}

// 获取聚餐计划列表
export const useGatherings = (
  userId?: string,
  status?: 'upcoming' | 'completed' | 'cancelled'
) => {
  return useQuery({
    queryKey: ['gatherings', userId, status],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (userId) params.append('userId', userId);
      if (status) params.append('status', status);

      const response = await fetch(`/api/gatherings?${params}`);
      if (!response.ok) throw new Error('Failed to fetch gatherings');

      const result = await response.json();
      if (!result.success) throw new Error(result.error.message);

      return result.data as Gathering[];
    },
    staleTime: 1 * 60 * 1000, // 1分钟
  });
};

// 创建聚餐计划
export const useCreateGathering = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateGatheringData) => {
      const response = await fetch('/api/gatherings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || '创建聚餐计划失败');
      }

      const result = await response.json();
      if (!result.success) throw new Error(result.error.message);

      return result.data as Gathering;
    },
    onSuccess: () => {
      // 刷新聚餐计划列表
      queryClient.invalidateQueries({ queryKey: ['gatherings'] });
      // 刷新选择记录（因为会被清空）
      queryClient.invalidateQueries({ queryKey: ['selections'] });
      Toast.show({
        icon: 'success',
        content: '聚餐计划创建成功',
      });
    },
    onError: (error: Error) => {
      Toast.show({
        icon: 'fail',
        content: error.message || '创建失败',
      });
    },
  });
};

// 更新聚餐计划
export const useUpdateGathering = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateGatheringData }) => {
      const response = await fetch(`/api/gatherings/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || '更新聚餐计划失败');
      }

      const result = await response.json();
      if (!result.success) throw new Error(result.error.message);

      return result.data as Gathering;
    },
    onSuccess: () => {
      // 刷新聚餐计划列表
      queryClient.invalidateQueries({ queryKey: ['gatherings'] });
      // 刷新选择记录（因为会被清空）
      queryClient.invalidateQueries({ queryKey: ['selections'] });
      Toast.show({
        icon: 'success',
        content: '菜单已更新',
      });
    },
    onError: (error: Error) => {
      Toast.show({
        icon: 'fail',
        content: error.message || '更新失败',
      });
    },
  });
};
