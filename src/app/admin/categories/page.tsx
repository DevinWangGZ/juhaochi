'use client';

/**
 * 管理后台 - 分类管理
 */

import { FC, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { NavBar, List, Tag, SwipeAction, Dialog, Toast, Button } from 'antd-mobile';
import { AddOutline } from 'antd-mobile-icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAdminStore } from '@/stores/adminStore';
import { useCategories } from '@/hooks/useCategories';
import { API_ENDPOINTS } from '@/constants';
import { Loading } from '@/components/ui/Loading';
import { Empty } from '@/components/ui/Empty';

const AdminCategoriesPage: FC = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAdminStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/admin/login');
    }
  }, [isAuthenticated, router]);

  const { data: categories, isLoading } = useCategories();

  // 删除分类
  const deleteCategory = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(API_ENDPOINTS.CATEGORY_BY_ID(id), {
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
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error: Error) => {
      Toast.show({ icon: 'fail', content: error.message });
    },
  });

  const handleDelete = async (id: string, name: string, dishCount: number): Promise<void> => {
    if (dishCount > 0) {
      Toast.show({
        icon: 'fail',
        content: `该分类下还有 ${dishCount} 个菜品，无法删除`,
      });
      return;
    }

    const result = await Dialog.confirm({
      title: '确认删除',
      content: `确定要删除「${name}」分类吗？此操作不可恢复。`,
      confirmText: '删除',
      cancelText: '取消',
    });

    if (result) {
      deleteCategory.mutate(id);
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
            onClick={() => router.push('/admin/categories/new')}
          >
            <AddOutline /> 新建
          </Button>
        }
      >
        分类管理
      </NavBar>

      <div className="p-4">
        {isLoading ? (
          <Loading />
        ) : !categories || categories.length === 0 ? (
          <Empty description="暂无分类" />
        ) : (
          <List>
            {categories.map((category) => {
              const dishCount = (category as { _count?: { dishes: number } })._count?.dishes || 0;
              return (
                <SwipeAction
                  key={category.id}
                  rightActions={[
                    {
                      key: 'edit',
                      text: '编辑',
                      color: 'primary',
                      onClick: () => router.push(`/admin/categories/${category.id}/edit`),
                    },
                    {
                      key: 'delete',
                      text: '删除',
                      color: 'danger',
                      onClick: () => handleDelete(category.id, category.name, dishCount),
                    },
                  ]}
                >
                  <List.Item
                    prefix={<span className="text-2xl">{category.icon || '📁'}</span>}
                    description={category.description}
                    extra={
                      <Tag color="primary">
                        {dishCount} 个菜品
                      </Tag>
                    }
                  >
                    {category.name}
                  </List.Item>
                </SwipeAction>
              );
            })}
          </List>
        )}

        <div className="mt-4 text-center text-xs text-gray-400">
          左滑可编辑和删除分类
        </div>
      </div>
    </div>
  );
};

export default AdminCategoriesPage;
