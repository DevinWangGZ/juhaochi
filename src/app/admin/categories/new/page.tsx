'use client';

/**
 * 管理后台 - 创建分类
 */

import { FC, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { NavBar, Form, Input, Button, Toast, TextArea } from 'antd-mobile';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAdminStore } from '@/stores/adminStore';
import { API_ENDPOINTS } from '@/constants';
import { Loading } from '@/components/ui/Loading';

interface CategoryFormData {
  name: string;
  description?: string;
  icon?: string;
  order?: number;
}

const NewCategoryPage: FC = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAdminStore();

  const [form] = Form.useForm();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/admin/login');
    }
  }, [isAuthenticated, router]);

  // 创建分类
  const createCategory = useMutation({
    mutationFn: async (data: CategoryFormData) => {
      const response = await fetch(API_ENDPOINTS.CATEGORIES, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error?.message || '创建失败');
      }
      return result;
    },
    onSuccess: () => {
      Toast.show({ icon: 'success', content: '创建成功' });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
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

    createCategory.mutate(data);
  };

  if (!isAuthenticated) {
    return <Loading fullScreen />;
  }

  return (
    <div className="min-h-screen bg-background">
      <NavBar onBack={() => router.back()}>创建分类</NavBar>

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
                  loading={createCategory.isPending}
                  style={{ borderRadius: '12px', height: '48px' }}
                >
                  创建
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
              help="选填，数字越小越靠前，默认为0"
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
          <p>• 分类名称：简洁明了，建议2-4个字</p>
          <p>• 分类图标：可使用 Emoji，如 🥩 🥬 🍰 🍜 🍲</p>
          <p>• 排序顺序：控制分类在列表中的显示顺序</p>
          <p>• 常见分类：热菜、凉菜、主食、汤羹、甜品、饮品</p>
        </div>
      </div>
    </div>
  );
};

export default NewCategoryPage;
