'use client';

/**
 * 菜单页 - 左侧分类导航 + 右侧菜品列表
 */

import { FC, useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { Button, Toast } from 'antd-mobile';
import { SearchOutline, MoreOutline } from 'antd-mobile-icons';
import { useCategories } from '@/hooks/useCategories';
import { useDishes } from '@/hooks/useDishes';
import { useCreateSelection, useMySelections, useDeleteSelection } from '@/hooks/useSelections';
import { useUserStore } from '@/stores/userStore';
import { Loading } from '@/components/ui/Loading';
import { Empty } from '@/components/ui/Empty';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Dish } from '@/types';

const MenuPage: FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryParam = searchParams?.get('category');
  const gatheringId = searchParams?.get('gatheringId'); // 编辑模式：正在修改某个聚餐计划

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedDishes, setSelectedDishes] = useState<Set<string>>(new Set());

  const { userId, userName, setUser } = useUserStore();
  const { data: categories, isLoading: categoriesLoading, error: categoriesError } = useCategories();
  const { data: dishesData, isLoading: dishesLoading, error: dishesError } = useDishes({
    categoryId: activeCategory === 'all' ? undefined : activeCategory,
    status: 'active',
  });
  const { data: selectionsData } = useMySelections(userId || '', !!userId);
  const createSelection = useCreateSelection();
  const deleteSelection = useDeleteSelection();

  const dishes = dishesData?.dishes || [];
  const selections = selectionsData || [];

  // 从服务器同步已选择的菜品
  useEffect(() => {
    if (selections.length > 0) {
      const selectedIds = new Set(selections.map((s) => s.dishId));
      setSelectedDishes(selectedIds);
    }
  }, [selections]);

  // URL参数变化时更新分类
  useEffect(() => {
    if (categoryParam) {
      setActiveCategory(categoryParam);
    }
  }, [categoryParam]);

  // 切换分类
  const handleCategoryChange = (categoryId: string): void => {
    setActiveCategory(categoryId);
  };

  // 切换菜品选择
  const handleToggleDish = async (dish: Dish): Promise<void> => {
    const dishId = dish.id;

    if (selectedDishes.has(dishId)) {
      // 取消选择 - 从服务器删除
      // 找到对应的选择记录
      const selection = selections.find((s) => s.dishId === dishId);
      if (selection) {
        try {
          await deleteSelection.mutateAsync(selection.id);
          setSelectedDishes((prev) => {
            const newSet = new Set(prev);
            newSet.delete(dishId);
            return newSet;
          });
          Toast.show({ icon: 'success', content: '已取消' });
        } catch (error) {
          Toast.show({ icon: 'fail', content: '取消失败' });
        }
      }
    } else {
      // 选择菜品
      // 如果没有用户信息，先让用户输入
      let currentUserId = userId;
      let currentUserName = userName;

      if (!currentUserId || !currentUserName) {
        const name = prompt('请输入您的名字：');
        if (!name) {
          return;
        }

        currentUserId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        currentUserName = name;
        setUser(currentUserId, currentUserName);
      }

      // 创建选择记录
      try {
        await createSelection.mutateAsync({
          userId: currentUserId,
          dishId,
          quantity: 1,
        });
        setSelectedDishes((prev) => new Set(prev).add(dishId));
        Toast.show({ icon: 'success', content: '已添加' });
      } catch (error) {
        Toast.show({ icon: 'fail', content: '添加失败，该菜品可能已选择' });
      }
    }
  };

  // 跳转到详情页
  const handleDishClick = (dishId: string): void => {
    router.push(`/menu/${dishId}`);
  };

  // 跳转到选择清单
  const handleViewSelection = (): void => {
    // 如果是编辑模式，传递 gatheringId
    if (gatheringId) {
      router.push(`/selection?gatheringId=${gatheringId}`);
    } else {
      router.push('/selection');
    }
  };

  // 加载中
  if (categoriesLoading) {
    return <Loading fullScreen text="加载中..." />;
  }

  // 错误处理
  if (categoriesError) {
    return <ErrorMessage description="加载分类失败，请重试" />;
  }

  // 准备分类列表
  const categoryList = [{ id: 'all', name: '全部', icon: null }, ...(categories || [])];

  // 已选数量
  const selectedCount = selectedDishes.size;

  return (
    <div className="flex h-screen flex-col bg-background pb-[130px]">
      {/* 顶部导航栏 */}
      <div className="flex items-center gap-3 border-b border-gray-100 bg-white px-4 py-3">
        <div className="cursor-pointer text-xl" onClick={() => router.push('/')}>
          🏠
        </div>
        <SearchOutline fontSize={20} className="cursor-pointer" />
        <div className="flex-1 text-center text-base font-semibold">聚好吃菜单</div>
        <MoreOutline fontSize={20} className="cursor-pointer" />
      </div>

      {/* 店铺信息 */}
      <div className="border-b border-gray-100 bg-white px-4 py-3">
        <div className="mb-1 text-sm font-semibold">⭐ 温馨家庭厨房</div>
        <div className="flex items-center gap-1 text-xs text-accent">
          <span>💡</span>
          <span>提示：请选择您想在聚会时吃的菜品</span>
        </div>
      </div>

      {/* 主内容区：左侧分类 + 右侧菜品 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧分类导航 */}
        <div className="w-[90px] flex-shrink-0 overflow-y-auto bg-background">
          {categoryList.map((category) => (
            <div
              key={category.id}
              onClick={() => handleCategoryChange(category.id)}
              className={`cursor-pointer py-4 text-center text-sm transition-colors ${
                activeCategory === category.id
                  ? 'relative bg-white font-semibold text-[#8B4513] before:absolute before:left-0 before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-r before:bg-[#8B4513]'
                  : 'bg-background text-gray-600'
              }`}
            >
              {category.name}
            </div>
          ))}
        </div>

        {/* 右侧菜品列表 */}
        <div className="flex-1 overflow-y-auto bg-white">
          {dishesLoading ? (
            <div className="flex h-full items-center justify-center">
              <Loading />
            </div>
          ) : dishesError ? (
            <div className="flex h-full items-center justify-center">
              <ErrorMessage description="加载菜品失败" />
            </div>
          ) : dishes.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <Empty description="暂无菜品" />
            </div>
          ) : (
            <div>
              {/* 分类标题 */}
              {activeCategory !== 'all' && (
                <div className="sticky top-0 bg-gray-50 px-4 py-2 text-sm font-semibold">
                  {categoryList.find((c) => c.id === activeCategory)?.name}
                </div>
              )}

              {/* 菜品列表 */}
              {dishes.map((dish) => {
                const isSelected = selectedDishes.has(dish.id);
                return (
                  <div
                    key={dish.id}
                    className="flex gap-3 border-b border-gray-50 p-3 transition-colors active:bg-gray-50"
                  >
                    {/* 菜品图片 */}
                    <div
                      className="relative h-[90px] w-[90px] flex-shrink-0 cursor-pointer overflow-hidden rounded-lg bg-gray-100"
                      onClick={() => handleDishClick(dish.id)}
                    >
                      <Image src={dish.image} alt={dish.name} fill className="object-cover" />
                    </div>

                    {/* 菜品信息 */}
                    <div
                      className="flex flex-1 flex-col justify-between"
                      onClick={() => handleDishClick(dish.id)}
                    >
                      <div>
                        <h3 className="mb-1 text-sm font-semibold text-foreground">{dish.name}</h3>
                        {dish.description && (
                          <p className="line-clamp-2 text-xs leading-relaxed text-gray-500">
                            {dish.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-xs font-medium text-accent">推荐</div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleDish(dish);
                          }}
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold text-white transition-colors ${
                            isSelected ? 'bg-gray-800' : 'bg-accent'
                          }`}
                        >
                          {isSelected ? '✓' : '+'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 底部购物车浮动栏 */}
      {selectedCount > 0 && (
        <div className="fixed bottom-[60px] left-0 right-0 z-40 bg-gray-800 px-4 py-3 text-white shadow-lg transition-transform">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white text-2xl">
                🛒
                <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-xs font-semibold text-white">
                  {selectedCount}
                </div>
              </div>
              <div>
                <div className="text-sm">
                  已选 <span className="text-lg font-bold">{selectedCount}</span> 道菜
                </div>
              </div>
            </div>
            <button
              onClick={handleViewSelection}
              className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-gray-800 transition-colors active:bg-gray-100"
            >
              查看清单
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuPage;
