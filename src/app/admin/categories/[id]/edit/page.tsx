'use client';

/**
 * 管理后台 - 编辑分类
 */

import { FC, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { NavBar, Form, Input, Button, Toast, TextArea } from 'antd-mobile';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAdminStore } from '@/stores/adminStore';
import { API_ENDPOINTS } from '@/constants';
import { Loading } from '@/components/ui/Loading';
import { ErrorMessage } from '@/components/ui/ErrorMessage';

interface CategoryFormData {
  name: string;
  description?: string;
  icon?: string;
  order?: number;
}

const EditCategoryPage: FC = () => {
  const router = useRouter();
  const params = useParams();
  const categoryId = params?.id as string;
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAdminStore();

  const [form] = Form.useForm();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/admin/login');
    }
  }, [isAuthenticated, router]);

  // 获取分类详情
  const { data: category, isLoading, error } = useQuery({
    queryKey: ['category', categoryId],
    queryFn: async () => {
      const response = await fetch(API_ENDPOINTS.CATEGORY_BY_ID(categoryId));
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error?.message || '获取分类失败');
      }
      return result.data;
    },
    enabled: !!categoryId && isAuthenticated,
  });

  // 预填充表单
  useEffect(() => {
    if (category) {
      form.setFieldsValue({
        name: category.name,
        description: category.description || '',
        icon: category.icon || '',
        order: category.order || 0,
      });
    }
  }, [category, form]);

  // 更新分类
  const updateCategory = useMutation({
    mutationFn: async (data: CategoryFormData) => {
      const response = await fetch(API_ENDPOINTS.CATEGORY_BY_ID(categoryId), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error?.message || '更新失败');
      }
      return result;
    },
    onSuccess: () => {
      Toast.show({ icon: 'success', content: '更新成功' });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['category', categoryId] });
      setTimeout(() => {
        router.push('/admin/categories');
      }, 1000);
    },
    onError: (error: Error) => {
      Toast.show({ icon: 'fail', content: error.message });
    },
  });

  const handleSubmit = async (values: any): Promise<void> => {
    const data: CategoryFormData = {
      name: values.name,
      description: values.description || undefined,
      icon: values.icon || undefined,
      order: values.order ? Number(values.order) : 0,
    };

    updateCategory.mutate(data);
  };

  if (!isAuthenticated) {
    return <Loading fullScreen />;
  }

  if (isLoading) {
    return <Loading fullScreen />;
  }

  if (error || !category) {
    return <ErrorMessage description="加载分类失败" />;
  }

  return (
    <div className="min-h-screen bg-background">
      <NavBar onBack={() => router.back()}>编辑分类</NavBar>

      <div className="p-4">
        <div className="rounded-2xl bg-white p-4">
          <Form
            form={form}
            onFinish={handleSubmit}
            footer={
              <div className="flex gap-3">
                <Button
                  block
                  onClick={() => router.back()}
                  style={{ borderRadius: '12px', height: '48px' }}
                >
                  取消
                </Button>
                <Button
                  block
                  type="submit"
                  color="primary"
                  loading={updateCategory.isPending}
                  style={{ borderRadius: '12px', height: '48px' }}
                >
                  保存
                </Button>
              </div>
            }
          >
            {/* 分类名称 */}
            <Form.Item
              name="name"
              label="分类名称"
              rules={[
                { required: true, message: '请输入分类名称' },
                { max: 50, message: '名称不能超过50个字符' },
              ]}
            >
              <Input placeholder="例如：热菜、凉菜、主食" clearable />
            </Form.Item>

            {/* 分类图标 */}
            <Form.Item
              name="icon"
              label="分类图标"
              help="选填，可以使用 Emoji 表情"
            >
              <Input placeholder="例如：🥩 🥬 🍰" clearable maxLength={10} />
            </Form.Item>

            {/* 图标预览 */}
            <Form.Item noStyle shouldUpdate>
              {(form) => {
                const icon = form.getFieldValue('icon');
                if (icon) {
                  return (
                    <div className="mb-4">
                      <div className="text-sm text-gray-600 mb-2">图标预览：</div>
                      <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100 text-4xl">
                        {icon}
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            </Form.Item>

            {/* 分类描述 */}
            <Form.Item
              name="description"
              label="分类描述"
              help="选填，最多200字符"
            >
              <TextArea
                placeholder="介绍一下这个分类..."
                maxLength={200}
                rows={3}
                showCount
              />
            </Form.Item>

            {/* 排序顺序 */}
            <Form.Item
              name="order"
              label="排序顺序"
              help="选填，数字越小越靠前"
            >
              <Input
                type="number"
                placeholder="0"
                clearable
                min={0}
                step={1}
              />
            </Form.Item>
          </Form>
        </div>

        {/* 提示信息 */}
        <div className="mt-4 rounded-lg bg-blue-50 p-3 text-xs text-gray-600">
          <p className="mb-1">💡 <strong>温馨提示：</strong></p>
          <p>• 修改后会立即生效，请仔细检查</p>
          <p>• 如果分类下有菜品，删除分类前需要先删除或移动菜品</p>
        </div>

        {/* 菜品统计 */}
        {category._count && (
          <div className="mt-4 rounded-lg bg-gray-50 p-3 text-xs text-gray-600">
            <p>📊 该分类下有 <strong className="text-accent">{category._count.dishes}</strong> 个菜品</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EditCategoryPage;
