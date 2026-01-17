'use client';

/**
 * 首页 - 品牌展示和分类导航
 */

import { FC } from 'react';
import { useRouter } from 'next/navigation';
import { SearchOutline, MoreOutline } from 'antd-mobile-icons';
import { NoticeBar } from 'antd-mobile';
import { useCategories } from '@/hooks/useCategories';
import { Loading } from '@/components/ui/Loading';

const HomePage: FC = () => {
  const router = useRouter();

  // 获取真实分类数据
  const { data: categories, isLoading } = useCategories();

  // 功能卡片数据
  const features = [
    { id: 'orders', name: '聚会日历', icon: '📅', route: '/orders' },
    { id: 'favorites', name: '我的最爱', icon: '❤️', route: '/profile' },
    { id: 'messages', name: '留言板', icon: '💬', route: '/profile' },
  ];

  // 分类图标映射
  const getCategoryIcon = (name: string): string => {
    const iconMap: Record<string, string> = {
      荤菜: '🥩',
      素菜: '🥗',
      甜品: '🍰',
      汤品: '🍲',
      主食: '🍚',
      饮品: '🥤',
    };
    return iconMap[name] || '🍽️';
  };

  const handleCategoryClick = (categoryId: string): void => {
    router.push(`/menu?category=${categoryId}`);
  };

  const handleFeatureClick = (route: string): void => {
    router.push(route);
  };

  if (isLoading) {
    return <Loading fullScreen text="加载中..." />;
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* 顶部导航栏 */}
      <div className="sticky top-0 z-10 flex items-center justify-between bg-background px-4 py-3">
        <div className="text-lg font-semibold text-foreground">聚好吃</div>
        <div className="flex gap-3">
          <SearchOutline fontSize={20} className="text-foreground" />
          <MoreOutline fontSize={20} className="text-foreground" />
        </div>
      </div>

      {/* 品牌展示区 */}
      <div className="bg-background px-4 py-5 text-center">
        <div className="mx-auto mb-4 flex h-[120px] w-[120px] items-center justify-center rounded-full bg-white text-6xl shadow-lg">
          🍽️
        </div>
        <h1 className="mb-2 text-3xl font-bold tracking-wider text-[#8B4513]">聚好吃</h1>
        <p className="mb-1 text-sm text-[#8B7355]">温馨的家庭厨房</p>
        <p className="text-sm text-[#8B7355]">让每次聚会都充满美味</p>
      </div>

      {/* 横幅区域 */}
      <div className="px-4 pb-5">
        <div className="overflow-hidden rounded-2xl bg-white shadow-card">
          <div className="relative flex h-[180px] items-center justify-center bg-gradient-to-br from-[#FFE5DD] to-[#E8DFD6]">
            <div className="text-center">
              <div className="mb-2 text-6xl">👨‍👩‍👧‍👦</div>
              <div className="text-sm text-[#8B7355]">全家福照片位置</div>
            </div>
            {/* 轮播指示器 */}
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-white"></div>
              <div className="h-1.5 w-1.5 rounded-full bg-white/50"></div>
              <div className="h-1.5 w-1.5 rounded-full bg-white/50"></div>
            </div>
          </div>
        </div>
      </div>

      {/* 公告栏 */}
      <div className="mx-4 mb-3">
        <NoticeBar
          content="周末聚会开始啦！快来选择你想吃的菜品吧 ~"
          color="alert"
          icon={<span className="text-lg">📢</span>}
          style={{
            '--background-color': '#FFF9E6',
            '--border-color': '#FFE5B4',
            '--text-color': '#8B4513',
            borderRadius: '8px',
          }}
        />
      </div>

      {/* 分类网格 */}
      <div className="px-4 pb-5">
        <div className="grid grid-cols-3 gap-4">
          {categories && categories.length > 0 ? (
            categories.map((category) => (
              <div
                key={category.id}
                onClick={() => handleCategoryClick(category.id)}
                className="flex flex-col items-center justify-center rounded-xl bg-white py-5 shadow-card transition-transform active:scale-95"
                style={{ cursor: 'pointer' }}
              >
                <div className="mb-2 text-5xl">{getCategoryIcon(category.name)}</div>
                <div className="text-sm font-semibold text-foreground">{category.name}</div>
              </div>
            ))
          ) : (
            <div className="col-span-3 py-10 text-center text-gray-500">暂无分类</div>
          )}
        </div>
      </div>

      {/* 功能卡片区 */}
      <div className="px-4 pb-5">
        <div className="grid grid-cols-3 gap-3">
          {features.map((feature) => (
            <div
              key={feature.id}
              onClick={() => handleFeatureClick(feature.route)}
              className="flex flex-col items-center justify-center rounded-xl bg-white py-5 shadow-card transition-transform active:scale-95"
              style={{ cursor: 'pointer' }}
            >
              <div className="mb-2 text-3xl">{feature.icon}</div>
              <div className="text-xs text-gray-600">{feature.name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
