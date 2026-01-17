'use client';

/**
 * 管理员登录页
 */

import { FC, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, Toast } from 'antd-mobile';
import { useAdminStore } from '@/stores/adminStore';
import { API_ENDPOINTS } from '@/constants';
import { ApiResponse, Admin } from '@/types';

const AdminLoginPage: FC = () => {
  const router = useRouter();
  const setAdmin = useAdminStore((state) => state.setAdmin);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: { username: string; password: string }): Promise<void> => {
    setLoading(true);

    try {
      const response = await fetch(API_ENDPOINTS.ADMIN_LOGIN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const result: ApiResponse<{ admin: Admin; message: string }> = await response.json();

      if (!result.success || !result.data) {
        Toast.show({
          icon: 'fail',
          content: result.error?.message || '登录失败',
        });
        return;
      }

      // 保存管理员信息
      setAdmin(result.data.admin);

      Toast.show({
        icon: 'success',
        content: '登录成功',
      });

      // 跳转到后台首页
      router.push('/admin/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      Toast.show({
        icon: 'fail',
        content: '登录失败，请重试',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        {/* Logo 和标题 */}
        <div className="mb-8 text-center">
          <div className="mb-4 text-5xl">🍜</div>
          <h1 className="mb-2 text-2xl font-bold text-foreground">聚好吃</h1>
          <p className="text-sm text-gray-500">管理员登录</p>
        </div>

        {/* 登录表单 */}
        <div className="rounded-2xl bg-white p-6 shadow-card">
          <Form
            onFinish={handleSubmit}
            footer={
              <Button
                block
                type="submit"
                color="primary"
                size="large"
                loading={loading}
                style={{
                  borderRadius: '12px',
                  height: '48px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                }}
              >
                登录
              </Button>
            }
          >
            <Form.Item
              name="username"
              label="用户名"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input placeholder="请输入用户名" clearable />
            </Form.Item>

            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input type="password" placeholder="请输入密码" clearable />
            </Form.Item>
          </Form>

          {/* 提示信息 */}
          <div className="mt-4 rounded-lg bg-gray-50 p-3 text-xs text-gray-500">
            <p className="mb-1">💡 默认管理员账号：</p>
            <p>用户名：admin</p>
            <p>密码：admin123</p>
          </div>
        </div>

        {/* 返回首页 */}
        <div className="mt-4 text-center">
          <Button
            fill="none"
            color="primary"
            onClick={() => router.push('/menu')}
            style={{ fontSize: '14px' }}
          >
            返回首页
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
