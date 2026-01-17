'use client';

/**
 * 我的选择页 - 按分类分组显示
 */

import { FC, useMemo, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Dialog, Toast, DatePicker, Selector } from 'antd-mobile';
import { useMySelections, useDeleteSelection } from '@/hooks/useSelections';
import { useCreateGathering, useUpdateGathering } from '@/hooks/useGatherings';
import { useUserStore } from '@/stores/userStore';
import { Loading } from '@/components/ui/Loading';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import Image from 'next/image';

interface SelectionsByCategory {
  [categoryName: string]: Array<{
    id: string;
    quantity: number;
    note?: string;
    dish: {
      id: string;
      name: string;
      image: string;
      description?: string;
      category?: {
        name: string;
        icon?: string;
      };
    };
  }>;
}

const SelectionPage: FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const gatheringId = searchParams?.get('gatheringId'); // 编辑模式：正在修改某个聚餐计划
  const { userId, userName } = useUserStore();

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedMealTime, setSelectedMealTime] = useState<string>('');
  const [datePickerVisible, setDatePickerVisible] = useState(false);

  const { data: selections, isLoading, error } = useMySelections(userId || '', !!userId);
  const deleteSelection = useDeleteSelection();
  const createGathering = useCreateGathering();
  const updateGathering = useUpdateGathering();

  // 编辑模式：获取原有聚餐计划信息
  useEffect(() => {
    const fetchGatheringInfo = async () => {
      if (gatheringId) {
        try {
          const response = await fetch(`/api/gatherings/${gatheringId}`);
          const result = await response.json();
          
          if (result.success && result.data) {
            const gathering = result.data;
            // 预填充日期和时间
            setSelectedDate(new Date(gathering.gatherDate));
            setSelectedMealTime(gathering.mealTime);
          }
        } catch (error) {
          console.error('Failed to fetch gathering info:', error);
        }
      }
    };

    fetchGatheringInfo();
  }, [gatheringId]);

  // 按分类分组
  const selectionsByCategory = useMemo<SelectionsByCategory>(() => {
    if (!selections) return {};

    const grouped: SelectionsByCategory = {};
    selections.forEach((selection) => {
      // 跳过没有 dish 数据的记录
      if (!selection.dish) return;
      
      const categoryName = selection.dish.category?.name || '其他';
      if (!grouped[categoryName]) {
        grouped[categoryName] = [];
      }
      grouped[categoryName].push({
        id: selection.id,
        quantity: selection.quantity,
        note: selection.note ?? undefined,
        dish: {
          id: selection.dish.id,
          name: selection.dish.name,
          image: selection.dish.image,
          description: selection.dish.description ?? undefined,
          category: selection.dish.category
            ? {
                name: selection.dish.category.name,
                icon: selection.dish.category.icon ?? undefined,
              }
            : undefined,
        },
      });
    });

    return grouped;
  }, [selections]);

  // 获取分类图标
  const getCategoryIcon = (categoryName: string): string => {
    const iconMap: Record<string, string> = {
      荤菜: '🥩',
      素菜: '🥗',
      甜品: '🍰',
      汤品: '🍲',
      主食: '🍚',
      饮品: '🥤',
      其他: '🍽️',
    };
    return iconMap[categoryName] || '🍽️';
  };

  // 删除选择
  const handleDelete = (id: string, dishName: string): void => {
    Dialog.confirm({
      title: '确认删除',
      content: `确定要删除「${dishName}」吗？`,
      confirmText: '删除',
      cancelText: '取消',
    }).then((confirmed) => {
      if (confirmed) {
        deleteSelection.mutate(id);
      }
    });
  };

  // 确认选择
  const handleConfirm = async (): Promise<void> => {
    if (!selections || selections.length === 0) {
      Toast.show({ icon: 'fail', content: '请先选择菜品' });
      return;
    }

    // 编辑模式：只更新菜品列表
    if (gatheringId) {
      const confirmed = await Dialog.confirm({
        title: '确认修改',
        content: '确认更新菜单吗？',
        confirmText: '确认',
        cancelText: '取消',
      });

      if (confirmed) {
        try {
          // 提取菜品ID
          const dishIds = selections.map((s) => s.dishId);

          // 更新聚餐计划（只更新菜品列表）
          await updateGathering.mutateAsync({
            id: gatheringId,
            data: { dishIds },
          });

          Toast.show({
            icon: 'success',
            content: '菜单已更新！😊',
            duration: 2000,
          });

          // 跳转到订单页
          setTimeout(() => {
            router.push('/orders');
          }, 1000);
        } catch (error) {
          // 错误已在hook中处理
          console.error('Failed to update gathering:', error);
        }
      }
      return;
    }

    // 新建模式：验证日期和时间
    if (!selectedDate) {
      Toast.show({ icon: 'fail', content: '请选择聚餐日期' });
      return;
    }

    if (!selectedMealTime) {
      Toast.show({ icon: 'fail', content: '请选择用餐时段' });
      return;
    }

    if (!userId || !userName) {
      Toast.show({ icon: 'fail', content: '用户信息丢失，请重新登录' });
      return;
    }

    // 格式化日期
    const formattedDate = selectedDate.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const mealTimeText = selectedMealTime === 'lunch' ? '中午' : '晚上';

    const confirmed = await Dialog.confirm({
      title: '确认选择',
      content: `确认将这些菜品安排在 ${formattedDate} ${mealTimeText} 吗？`,
      confirmText: '确认',
      cancelText: '取消',
    });

    if (confirmed) {
      try {
        // 提取菜品ID
        const dishIds = selections.map((s) => s.dishId);

        // 创建聚餐计划
        await createGathering.mutateAsync({
          userId,
          userName,
          gatherDate: selectedDate.toISOString(),
          mealTime: selectedMealTime as 'lunch' | 'dinner',
          dishIds,
        });

        Toast.show({
          icon: 'success',
          content: `${formattedDate} ${mealTimeText}的菜单已安排好！😊`,
          duration: 2000,
        });

        // 跳转到订单页
        setTimeout(() => {
          router.push('/orders');
        }, 1000);
      } catch (error) {
        // 错误已在hook中处理
        console.error('Failed to create gathering:', error);
      }
    }
  };

  // 如果没有登录
  if (!userId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <div className="text-center">
          <div className="mb-4 text-4xl">😊</div>
          <h3 className="mb-2 text-lg font-semibold">还没有选择菜品</h3>
          <p className="mb-4 text-sm text-gray-500">请先在菜单页选择您喜欢的菜品</p>
          <Button color="primary" onClick={() => router.push('/menu')}>
            去选菜
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <Loading fullScreen />;
  }

  if (error) {
    return <ErrorMessage description="加载选择记录失败" />;
  }

  if (!selections || selections.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <div className="text-center">
          <div className="mb-4 text-4xl">🍽️</div>
          <h3 className="mb-2 text-lg font-semibold">还没有选择菜品</h3>
          <p className="mb-4 text-sm text-gray-500">快去菜单页选择您喜欢的菜品吧</p>
          <Button color="primary" onClick={() => router.push('/menu')}>
            去选菜
          </Button>
        </div>
      </div>
    );
  }

  // 计算总数
  const totalCount = selections.length;

  return (
    <div className="min-h-screen bg-background pb-[180px]">
      {/* 顶部导航栏 */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-background px-4 py-3">
        <div className="w-20">
          <div className="cursor-pointer text-2xl" onClick={() => router.back()}>
            ←
          </div>
        </div>
        <div className="flex-1 text-center text-xl font-semibold">我的选择</div>
        <div className="w-20 text-right">
          <div
            className="cursor-pointer text-base font-semibold text-accent"
            onClick={() => Toast.show({ content: '分享功能开发中' })}
          >
            分享
          </div>
        </div>
      </div>

      {/* 统计信息 */}
      <div className="py-5 text-center">
        <div className="text-2xl font-bold text-foreground">
          已选择 <span className="text-4xl text-accent">{totalCount}</span> 道菜
        </div>
      </div>

      {/* 按分类显示菜品 */}
      <div className="space-y-6 px-4 pb-4">
        {Object.entries(selectionsByCategory).map(([categoryName, items]) => (
          <div key={categoryName} className="overflow-hidden rounded-xl bg-white shadow-card">
            {/* 分类标题 */}
            <div className="flex cursor-pointer items-center justify-between bg-white px-4 py-3">
              <div className="flex items-center gap-2 text-lg font-semibold">
                <span>{getCategoryIcon(categoryName)}</span>
                <span>{categoryName}</span>
              </div>
              <div className="text-sm text-gray-500">({items.length})</div>
            </div>

            {/* 菜品列表 */}
            <div className="border-t border-gray-100">
              {items.map((selection) => (
                <div
                  key={selection.id}
                  className="flex items-center gap-3 border-t border-gray-50 px-4 py-3 first:border-0"
                >
                  {/* 菜品图片 */}
                  <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg">
                    <Image
                      src={selection.dish?.image || ''}
                      alt={selection.dish?.name || ''}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* 菜品信息 */}
                  <div className="flex-1">
                    <div className="mb-1 font-semibold">{selection.dish?.name}</div>
                    {selection.dish?.description && (
                      <div className="text-xs text-gray-500">{selection.dish.description}</div>
                    )}
                  </div>

                  {/* 删除按钮 */}
                  <div
                    onClick={() => handleDelete(selection.id, selection.dish?.name || '')}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-orange-100 text-lg text-accent transition-colors active:bg-accent active:text-white"
                  >
                    ×
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 底部操作区 */}
      <div className="fixed bottom-[60px] left-0 right-0 z-10 border-t border-gray-100 bg-white shadow-[0_-2px_12px_rgba(0,0,0,0.08)]">
        <div className="mx-auto max-w-[600px] p-4">
          {/* 日期选择 */}
          <div className="mb-3">
            <div className="mb-2 text-sm font-medium text-gray-700">选择聚餐日期</div>
            <button
              onClick={() => setDatePickerVisible(true)}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-left transition-colors active:bg-gray-50"
            >
              {selectedDate ? (
                <span className="text-gray-900">
                  {selectedDate.toLocaleDateString('zh-CN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              ) : (
                <span className="text-gray-400">请选择日期</span>
              )}
            </button>
          </div>

          {/* 时段选择 */}
          <div className="mb-3">
            <div className="mb-2 text-sm font-medium text-gray-700">选择用餐时段</div>
            <Selector
              options={[
                { label: '🌞 中午', value: 'lunch' },
                { label: '🌙 晚上', value: 'dinner' },
              ]}
              value={selectedMealTime ? [selectedMealTime] : []}
              onChange={(arr) => setSelectedMealTime(arr[0] || '')}
              style={{
                '--border-radius': '8px',
                '--border': '1px solid #d9d9d9',
                '--checked-border': '1px solid #8B4513',
                '--checked-color': '#8B4513',
                '--checked-text-color': '#8B4513',
              }}
            />
          </div>

          {/* 确认按钮 */}
          <button
            onClick={handleConfirm}
            disabled={createGathering.isPending || updateGathering.isPending}
            className="w-full rounded-xl bg-gray-800 py-3.5 text-center text-base font-semibold text-white shadow-lg transition-transform active:scale-[0.98] disabled:opacity-50"
          >
            {gatheringId
              ? updateGathering.isPending
                ? '更新中...'
                : '确认修改'
              : createGathering.isPending
                ? '创建中...'
                : '确认选择'}
          </button>
        </div>
      </div>

      {/* 日期选择器 */}
      <DatePicker
        visible={datePickerVisible}
        onClose={() => setDatePickerVisible(false)}
        precision="day"
        min={new Date()}
        max={new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)} // 未来90天
        title="选择聚餐日期"
        confirmText="确定"
        cancelText="取消"
        onConfirm={(date) => {
          setSelectedDate(date);
        }}
      />
    </div>
  );
};

export default SelectionPage;
