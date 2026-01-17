'use client';

/**
 * 管理后台 - 菜品管理
 */

import { FC, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { NavBar, List, Button, Tag, SwipeAction, Dialog, Toast } from 'antd-mobile';
import { AddOutline } from 'antd-mobile-icons';
import { useAdminStore } from '@/stores/adminStore';
import { useDishes } from '@/hooks/useDishes';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/constants';
import { Loading } from '@/components/ui/Loading';
import { Empty } from '@/components/ui/Empty';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { formatPrice } from '@/lib/utils';

const AdminDishesPage: FC = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAdminStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/admin/login');
    }
  }, [isAuthenticated, router]);

  const { data: dishesData, isLoading, error } = useDishes({ limit: 100 });
  const dishes = dishesData?.dishes || [];

  // 删除菜品
  const deleteDish = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(API_ENDPOINTS.DISH_BY_ID(id), {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error?.message || '删除失败');
      }
      return result;
    },
    onSuccess: () => {
      Toast.show({ icon: 'success', content: '删除成功' });
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
    },
    onError: (error: Error) => {
      Toast.show({ icon: 'fail', content: error.message });
    },
  });

  // 切换菜品状态
  const toggleStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'active' | 'inactive' }) => {
      const response = await fetch(API_ENDPOINTS.DISH_BY_ID(id), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error?.message || '更新失败');
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
    },
  });

  const handleDelete = async (id: string, name: string): Promise<void> => {
    const result = await Dialog.confirm({
      title: '确认删除',
      content: `确定要删除「${name}」吗？此操作不可恢复。`,
      confirmText: '删除',
      cancelText: '取消',
    });

    if (result) {
      deleteDish.mutate(id);
    }
  };

  if (!isAuthenticated) {
    return <Loading fullScreen />;
  }

  return (
    <div className="min-h-screen bg-background">
      <NavBar
        onBack={() => router.back()}
        right={
          <Button
            size="small"
            color="primary"
            fill="solid"
            onClick={() => router.push('/admin/dishes/new')}
          >
            <AddOutline /> 新建
          </Button>
        }
      >
        菜品管理
      </NavBar>

      <div className="p-4">
        {isLoading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage description="加载菜品失败" />
        ) : dishes.length === 0 ? (
          <Empty description="暂无菜品" />
        ) : (
          <List>
            {dishes.map((dish) => (
              <SwipeAction
                key={dish.id}
                rightActions={[
                  {
                    key: 'edit',
                    text: '编辑',
                    color: 'primary',
                    onClick: () => router.push(`/admin/dishes/${dish.id}/edit`),
                  },
                  {
                    key: 'status',
                    text: dish.status === 'active' ? '下架' : '上架',
                    color: dish.status === 'active' ? 'warning' : 'primary',
                    onClick: () => {
                      toggleStatus.mutate({
                        id: dish.id,
                        status: dish.status === 'active' ? 'inactive' : 'active',
                      });
                    },
                  },
                  {
                    key: 'delete',
                    text: '删除',
                    color: 'danger',
                    onClick: () => handleDelete(dish.id, dish.name),
                  },
                ]}
              >
                <List.Item
                  prefix={
                    <div className="h-16 w-16 overflow-hidden rounded-lg">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  }
                  description={
                    <div className="flex items-center gap-2">
                      <Tag color={dish.status === 'active' ? 'success' : 'default'} size="small">
                        {dish.status === 'active' ? '上架' : '下架'}
                      </Tag>
                      <span className="text-xs text-gray-500">{dish.category?.name}</span>
                    </div>
                  }
                  extra={
                    <div className="text-right">
                      <div className="font-bold text-accent">{formatPrice(dish.price)}</div>
                    </div>
                  }
                >
                  {dish.name}
                </List.Item>
              </SwipeAction>
            ))}
          </List>
        )}

        <div className="mt-4 text-center text-xs text-gray-400">
          左滑可编辑、上架/下架和删除菜品
        </div>
      </div>
    </div>
  );
};

export default AdminDishesPage;
