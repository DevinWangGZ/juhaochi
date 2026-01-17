'use client';

/**
 * 管理后台 - 数据看板
 */

import { FC, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Grid, List, Button, NavBar } from 'antd-mobile';
import { useQuery } from '@tanstack/react-query';
import { useAdminStore } from '@/stores/adminStore';
import { API_ENDPOINTS } from '@/constants';
import { Loading } from '@/components/ui/Loading';

const AdminDashboardPage: FC = () => {
  const router = useRouter();
  const { admin, isAuthenticated, clearAdmin } = useAdminStore();

  // 检查登录状态
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/admin/login');
    }
  }, [isAuthenticated, router]);

  // 获取统计数据
  const { data: dishStats, isLoading: dishStatsLoading } = useQuery({
    queryKey: ['stats', 'dishes'],
    queryFn: async () => {
      const response = await fetch(API_ENDPOINTS.STATS_DISHES);
      const result = await response.json();
      return result.data;
    },
    enabled: isAuthenticated,
  });

  const { data: selectionStats, isLoading: selectionStatsLoading } = useQuery({
    queryKey: ['stats', 'selections'],
    queryFn: async () => {
      const response = await fetch(API_ENDPOINTS.STATS_SELECTIONS);
      const result = await response.json();
      return result.data;
    },
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return <Loading fullScreen />;
  }

  const isLoading = dishStatsLoading || selectionStatsLoading;

  return (
    <div className="min-h-screen bg-background">
      {/* 导航栏 */}
      <NavBar
        onBack={() => router.push('/menu')}
        right={
          <Button
            size="small"
            fill="none"
            onClick={() => {
              clearAdmin();
              router.push('/admin/login');
            }}
          >
            退出
          </Button>
        }
      >
        管理后台
      </NavBar>

      <div className="p-4">
        {/* 欢迎信息 */}
        <Card className="mb-4" style={{ borderRadius: '12px' }}>
          <div className="flex items-center gap-3">
            <div className="text-4xl">👨‍💼</div>
            <div>
              <h2 className="text-lg font-semibold">
                欢迎，{admin?.name || admin?.username}
              </h2>
              <p className="text-sm text-gray-500">管理员</p>
            </div>
          </div>
        </Card>

        {/* 统计卡片 */}
        {isLoading ? (
          <Loading />
        ) : (
          <>
            <div className="mb-4">
              <h3 className="mb-3 text-base font-semibold">菜品统计</h3>
              <Grid columns={2} gap={12}>
                <Grid.Item>
                  <Card style={{ borderRadius: '12px', textAlign: 'center' }}>
                    <div className="text-3xl font-bold text-primary">
                      {dishStats?.totalDishes || 0}
                    </div>
                    <div className="mt-1 text-sm text-gray-500">总菜品数</div>
                  </Card>
                </Grid.Item>
                <Grid.Item>
                  <Card style={{ borderRadius: '12px', textAlign: 'center' }}>
                    <div className="text-3xl font-bold text-green-600">
                      {dishStats?.activeDishes || 0}
                    </div>
                    <div className="mt-1 text-sm text-gray-500">上架菜品</div>
                  </Card>
                </Grid.Item>
                <Grid.Item>
                  <Card style={{ borderRadius: '12px', textAlign: 'center' }}>
                    <div className="text-3xl font-bold text-orange-600">
                      {dishStats?.totalCategories || 0}
                    </div>
                    <div className="mt-1 text-sm text-gray-500">分类数</div>
                  </Card>
                </Grid.Item>
                <Grid.Item>
                  <Card style={{ borderRadius: '12px', textAlign: 'center' }}>
                    <div className="text-3xl font-bold text-gray-600">
                      {dishStats?.inactiveDishes || 0}
                    </div>
                    <div className="mt-1 text-sm text-gray-500">下架菜品</div>
                  </Card>
                </Grid.Item>
              </Grid>
            </div>

            <div className="mb-4">
              <h3 className="mb-3 text-base font-semibold">选择统计</h3>
              <Grid columns={2} gap={12}>
                <Grid.Item>
                  <Card style={{ borderRadius: '12px', textAlign: 'center' }}>
                    <div className="text-3xl font-bold text-blue-600">
                      {selectionStats?.totalSelections || 0}
                    </div>
                    <div className="mt-1 text-sm text-gray-500">总选择数</div>
                  </Card>
                </Grid.Item>
                <Grid.Item>
                  <Card style={{ borderRadius: '12px', textAlign: 'center' }}>
                    <div className="text-3xl font-bold text-purple-600">
                      {selectionStats?.totalUsers || 0}
                    </div>
                    <div className="mt-1 text-sm text-gray-500">参与用户</div>
                  </Card>
                </Grid.Item>
              </Grid>
            </div>

            {/* 热门菜品 */}
            {selectionStats?.mostPopularDishes && selectionStats.mostPopularDishes.length > 0 && (
              <div className="mb-4">
                <h3 className="mb-3 text-base font-semibold">热门菜品 Top 5</h3>
                <Card style={{ borderRadius: '12px' }}>
                  <List>
                    {selectionStats.mostPopularDishes.slice(0, 5).map((item: { dish?: { id?: string; name?: string }; count: number }, index: number) => (
                      <List.Item
                        key={item.dish?.id}
                        prefix={
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white">
                            {index + 1}
                          </div>
                        }
                        extra={<span className="text-accent">{item.count} 次</span>}
                      >
                        {item.dish?.name}
                      </List.Item>
                    ))}
                  </List>
                </Card>
              </div>
            )}
          </>
        )}

        {/* 快捷操作 */}
        <div className="mb-4">
          <h3 className="mb-3 text-base font-semibold">快捷操作</h3>
          <Grid columns={2} gap={12}>
            <Grid.Item>
              <Button
                block
                color="primary"
                onClick={() => router.push('/admin/dishes')}
                style={{ height: '56px', borderRadius: '12px' }}
              >
                菜品管理
              </Button>
            </Grid.Item>
            <Grid.Item>
              <Button
                block
                color="primary"
                onClick={() => router.push('/admin/categories')}
                style={{ height: '56px', borderRadius: '12px' }}
              >
                分类管理
              </Button>
            </Grid.Item>
            <Grid.Item>
              <Button
                block
                color="primary"
                onClick={() => router.push('/admin/selections')}
                style={{ height: '56px', borderRadius: '12px' }}
              >
                选择记录
              </Button>
            </Grid.Item>
            <Grid.Item>
              <Button
                block
                color="default"
                onClick={() => router.push('/menu')}
                style={{ height: '56px', borderRadius: '12px' }}
              >
                返回前台
              </Button>
            </Grid.Item>
          </Grid>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
