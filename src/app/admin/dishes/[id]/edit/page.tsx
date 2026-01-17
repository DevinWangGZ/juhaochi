'use client';

/**
 * 管理后台 - 编辑菜品
 */

import { FC, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { NavBar, Form, Input, Button, Toast, Selector, TextArea } from 'antd-mobile';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAdminStore } from '@/stores/adminStore';
import { useCategories } from '@/hooks/useCategories';
import { API_ENDPOINTS } from '@/constants';
import { Loading } from '@/components/ui/Loading';
import { ErrorMessage } from '@/components/ui/ErrorMessage';

interface DishFormData {
  name: string;
  categoryId: string;
  image: string;
  description?: string;
  price?: number;
  order?: number;
  status?: 'active' | 'inactive';
}

const EditDishPage: FC = () => {
  const router = useRouter();
  const params = useParams();
  const dishId = params?.id as string;
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAdminStore();
  const { data: categories, isLoading: categoriesLoading } = useCategories();

  const [form] = Form.useForm();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/admin/login');
    }
  }, [isAuthenticated, router]);

  // 获取菜品详情
  const { data: dish, isLoading: dishLoading, error } = useQuery({
    queryKey: ['dish', dishId],
    queryFn: async () => {
      const response = await fetch(API_ENDPOINTS.DISH_BY_ID(dishId));
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error?.message || '获取菜品失败');
      }
      return result.data;
    },
    enabled: !!dishId && isAuthenticated,
  });

  // 预填充表单
  useEffect(() => {
    if (dish) {
      form.setFieldsValue({
        name: dish.name,
        categoryId: dish.categoryId,
        image: dish.image,
        description: dish.description || '',
        price: dish.price || '',
        order: dish.order || 0,
        status: dish.status || 'active',
      });
    }
  }, [dish, form]);

  // 更新菜品
  const updateDish = useMutation({
    mutationFn: async (data: DishFormData) => {
      const response = await fetch(API_ENDPOINTS.DISH_BY_ID(dishId), {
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
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
      queryClient.invalidateQueries({ queryKey: ['dish', dishId] });
      // 延迟跳转，让用户看到成功提示
      setTimeout(() => {
        router.push('/admin/dishes');
      }, 1000);
    },
    onError: (error: Error) => {
      Toast.show({ icon: 'fail', content: error.message });
    },
  });

  const handleSubmit = async (values: any): Promise<void> => {
    // 转换数据类型（Selector 返回数组，需要提取第一个值）
    const data: DishFormData = {
      name: values.name,
      categoryId: Array.isArray(values.categoryId) ? values.categoryId[0] : values.categoryId,
      image: values.image,
      description: values.description || undefined,
      price: values.price ? Number(values.price) : undefined,
      order: values.order ? Number(values.order) : 0,
      status: Array.isArray(values.status) ? values.status[0] : values.status || 'active',
    };

    updateDish.mutate(data);
  };

  if (!isAuthenticated) {
    return <Loading fullScreen />;
  }

  if (dishLoading || categoriesLoading) {
    return <Loading fullScreen />;
  }

  if (error || !dish) {
    return <ErrorMessage description="加载菜品失败" />;
  }

  return (
    <div className="min-h-screen bg-background">
      <NavBar onBack={() => router.back()}>编辑菜品</NavBar>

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
                  loading={updateDish.isPending}
                  style={{ borderRadius: '12px', height: '48px' }}
                >
                  保存
                </Button>
              </div>
            }
          >
            {/* 菜品名称 */}
            <Form.Item
              name="name"
              label="菜品名称"
              rules={[
                { required: true, message: '请输入菜品名称' },
                { max: 50, message: '名称不能超过50个字符' },
              ]}
            >
              <Input placeholder="例如：宫保鸡丁" clearable />
            </Form.Item>

            {/* 所属分类 */}
            <Form.Item
              name="categoryId"
              label="所属分类"
              rules={[{ required: true, message: '请选择分类' }]}
            >
              <Selector
                options={
                  categories?.map((cat) => ({
                    label: `${cat.icon || '📁'} ${cat.name}`,
                    value: cat.id,
                  })) || []
                }
                style={{
                  '--border-radius': '8px',
                  '--border': '1px solid #e5e7eb',
                  '--checked-border': '1px solid #1f2937',
                  '--checked-color': '#1f2937',
                }}
              />
            </Form.Item>

            {/* 菜品状态 */}
            <Form.Item
              name="status"
              label="菜品状态"
              rules={[{ required: true, message: '请选择状态' }]}
            >
              <Selector
                options={[
                  { label: '✅ 上架', value: 'active' },
                  { label: '❌ 下架', value: 'inactive' },
                ]}
                style={{
                  '--border-radius': '8px',
                  '--border': '1px solid #e5e7eb',
                  '--checked-border': '1px solid #1f2937',
                  '--checked-color': '#1f2937',
                }}
              />
            </Form.Item>

            {/* 菜品图片 */}
            <Form.Item
              name="image"
              label="菜品图片"
              rules={[
                { required: true, message: '请输入图片地址' },
                { type: 'url', message: '请输入有效的图片地址' },
              ]}
              help="请输入图片URL地址"
            >
              <Input placeholder="https://example.com/dish.jpg" clearable />
            </Form.Item>

            {/* 图片预览 */}
            <Form.Item noStyle shouldUpdate>
              {(form) => {
                const imageUrl = form.getFieldValue('image');
                if (imageUrl && imageUrl.startsWith('http')) {
                  return (
                    <div className="mb-4">
                      <div className="text-sm text-gray-600 mb-2">图片预览：</div>
                      <div className="relative h-48 w-full overflow-hidden rounded-lg bg-gray-100">
                        <img
                          src={imageUrl}
                          alt="预览"
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            </Form.Item>

            {/* 菜品描述 */}
            <Form.Item
              name="description"
              label="菜品描述"
              help="选填，最多500字符"
            >
              <TextArea
                placeholder="介绍一下这道菜的特色、口味等..."
                maxLength={500}
                rows={3}
                showCount
              />
            </Form.Item>

            {/* 参考价格 */}
            <Form.Item
              name="price"
              label="参考价格"
              help="选填，单位：元"
            >
              <Input
                type="number"
                placeholder="例如：38"
                clearable
                min={0}
                step={0.01}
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
          <p>• 下架的菜品不会在前台显示，但不会删除数据</p>
        </div>
      </div>
    </div>
  );
};

export default EditDishPage;
