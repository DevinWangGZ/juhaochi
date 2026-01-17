'use client';

/**
 * 订单页 - 聚餐历史记录
 */

import { FC, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Tabs, Button, Toast } from 'antd-mobile';
import { useGatherings } from '@/hooks/useGatherings';
import { useUserStore } from '@/stores/userStore';
import { Loading } from '@/components/ui/Loading';
import { Empty } from '@/components/ui/Empty';

const OrdersPage: FC = () => {
  const router = useRouter();
  const { userId } = useUserStore();
  const [activeTab, setActiveTab] = useState<string>('all');

  // 获取真实的聚餐计划数据
  const { data: gatherings, isLoading, error } = useGatherings(userId || undefined);

  // 过滤聚餐计划
  const filteredGatherings = (gatherings || []).filter((gathering) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'upcoming') return gathering.status === 'upcoming';
    if (activeTab === 'completed') return gathering.status === 'completed';
    return true;
  });

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* 顶部导航栏 */}
      <div className="sticky top-0 z-10 bg-white px-4 py-3 shadow-sm">
        <h1 className="text-lg font-semibold text-foreground">订单</h1>
      </div>

      {/* 标签切换 */}
      <div className="sticky top-[57px] z-10 bg-white">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          style={{
            '--active-line-color': '#8B4513',
            '--title-font-size': '15px',
          }}
        >
          <Tabs.Tab title="全部" key="all" />
          <Tabs.Tab title="即将到来" key="upcoming" />
          <Tabs.Tab title="已完成" key="completed" />
        </Tabs>
      </div>

      {/* 订单列表 */}
      <div className="p-4">
        {isLoading ? (
          <div className="flex min-h-[calc(100vh-200px)] items-center justify-center">
            <Loading />
          </div>
        ) : error ? (
          <div className="flex min-h-[calc(100vh-200px)] items-center justify-center">
            <Empty description="加载失败，请刷新重试" />
          </div>
        ) : filteredGatherings.length === 0 ? (
          <div className="flex min-h-[calc(100vh-200px)] items-center justify-center">
            <Empty description={activeTab === 'all' ? '暂无聚餐记录' : '暂无相关记录'} />
          </div>
        ) : (
          <div className="space-y-4">
            {filteredGatherings.map((gathering) => {
              const gatherDate = new Date(gathering.gatherDate);
              const formattedDate = gatherDate.toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                weekday: 'short',
              });
              const mealTimeText = gathering.mealTime === 'lunch' ? '中午' : '晚上';

              return (
                <div
                  key={gathering.id}
                  className="overflow-hidden rounded-xl bg-white shadow-card transition-transform active:scale-[0.98]"
                >
                  {/* 订单头部 */}
                  <div className="border-b border-gray-100 bg-gradient-to-r from-[#8B4513]/5 to-transparent px-4 py-3">
                    <div className="mb-1 flex items-center justify-between">
                      <div className="text-base font-semibold">
                        {gathering.status === 'upcoming' ? '🎉 即将举行' : '✅ 已完成'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formattedDate} {mealTimeText}
                      </div>
                    </div>
                    <div className="flex gap-4 text-sm text-gray-600">
                      <span>👤 {gathering.userName}</span>
                      <span>🍽️ {gathering.totalDishes} 道菜</span>
                    </div>
                  </div>

                  {/* 菜品预览 */}
                  <div className="px-4 py-3">
                    <div className="mb-3 text-sm font-medium text-gray-700">菜品预览</div>
                    <div className="flex flex-wrap gap-2">
                      {(gathering.dishes || []).slice(0, 5).map((dish) => (
                        <div
                          key={dish.id}
                          className="flex items-center gap-1 rounded-lg bg-gray-50 px-3 py-2 text-xs"
                        >
                          <span>{dish.dishName}</span>
                        </div>
                      ))}
                      {(gathering.dishes?.length || 0) > 5 && (
                        <div className="flex items-center rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-500">
                          +{(gathering.dishes?.length || 0) - 5} 更多
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex gap-2 border-t border-gray-100 px-4 py-3">
                    {gathering.status === 'upcoming' ? (
                      <>
                        <Button
                          size="small"
                          fill="outline"
                          onClick={() => {
                            Toast.show({ content: '查看详情功能开发中' });
                          }}
                          style={{ flex: 1 }}
                        >
                          查看详情
                        </Button>
                        <Button
                          size="small"
                          color="primary"
                          onClick={() => {
                            // 传递 gatheringId 到菜单页，表示进入编辑模式
                            router.push(`/menu?gatheringId=${gathering.id}`);
                          }}
                          style={{ flex: 1 }}
                        >
                          修改菜单
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          size="small"
                          fill="outline"
                          onClick={() => {
                            Toast.show({ content: '查看详情功能开发中' });
                          }}
                          style={{ flex: 1 }}
                        >
                          查看详情
                        </Button>
                        <Button
                          size="small"
                          fill="outline"
                          onClick={() => {
                            Toast.show({ content: '查看留言功能开发中' });
                          }}
                          style={{ flex: 1 }}
                        >
                          查看留言
                        </Button>
                        <Button
                          size="small"
                          color="primary"
                          onClick={() => {
                            Toast.show({ content: '再来一次功能开发中' });
                          }}
                          style={{ flex: 1 }}
                        >
                          再来一次
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
