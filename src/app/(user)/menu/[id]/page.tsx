'use client';

/**
 * 菜品详情页 - 包含评价系统
 */

import { FC, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button, Toast, Tabs } from 'antd-mobile';
import { useDish } from '@/hooks/useDishes';
import { useCreateSelection } from '@/hooks/useSelections';
import { useUserStore } from '@/stores/userStore';
import { Loading } from '@/components/ui/Loading';
import { ErrorMessage } from '@/components/ui/ErrorMessage';

const DishDetailPage: FC = () => {
  const params = useParams();
  const router = useRouter();
  const dishId = params.id as string;

  const [activeTab, setActiveTab] = useState<string>('reviews');
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [isAdded, setIsAdded] = useState<boolean>(false);

  const { userId, userName, setUser } = useUserStore();
  const { data: dish, isLoading, error } = useDish(dishId);
  const createSelection = useCreateSelection();

  // 模拟评价数据
  const reviews = [
    {
      id: '1',
      userName: '张先生',
      avatar: '👨',
      rating: 5,
      time: '2周前 • 周六家庭聚会',
      content: '真的太好吃了！肉质软烂，肥而不腻，酱汁浓郁，配米饭简直绝了。家里人都说这是我点过最成功的一道菜，下次聚会还要点！👍',
      images: ['📷', '📷'],
      likes: 23,
      liked: false,
    },
    {
      id: '2',
      userName: '李女士',
      avatar: '👩',
      rating: 5,
      time: '1个月前 • 新年家宴',
      content: '经典的家常味道，做得很地道。肉块大小适中，每一块都入味透彻。老人小孩都爱吃，是必点菜品！',
      images: [],
      likes: 15,
      liked: true,
    },
    {
      id: '3',
      userName: '王先生',
      avatar: '🧑',
      rating: 4,
      time: '2个月前 • 朋友聚餐',
      content: '味道不错，就是感觉稍微有点甜。不过整体还是很满意的，朋友们都说好吃。',
      images: [],
      likes: 8,
      liked: false,
    },
  ];

  // 处理收藏
  const handleToggleFavorite = (): void => {
    setIsFavorite(!isFavorite);
    Toast.show({ content: isFavorite ? '已取消收藏' : '已收藏' });
  };

  // 处理添加到购物车
  const handleAddToCart = async (): Promise<void> => {
    if (isAdded) {
      Toast.show({ content: '已在购物车中' });
      return;
    }

    // 如果没有用户信息，先让用户输入
    let currentUserId = userId;
    let currentUserName = userName;

    if (!currentUserId || !currentUserName) {
      const name = prompt('请输入您的名字：');
      if (!name) return;

      currentUserId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      currentUserName = name;
      setUser(currentUserId, currentUserName);
    }

    try {
      await createSelection.mutateAsync({
        userId: currentUserId,
        dishId,
        quantity: 1,
      });
      setIsAdded(true);
      Toast.show({ icon: 'success', content: '已添加到购物车' });
    } catch (error) {
      Toast.show({ icon: 'fail', content: '添加失败' });
    }
  };

  if (isLoading) {
    return <Loading fullScreen />;
  }

  if (error || !dish) {
    return <ErrorMessage description="加载菜品失败" />;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 顶部导航栏 */}
      <div className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between bg-white/95 px-4 py-3 backdrop-blur">
        <div
          onClick={() => router.back()}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-lg"
        >
          ←
        </div>
        <div className="text-base font-semibold">商品详情</div>
        <div className="flex gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-lg">
            ⋯
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-lg">
            ○
          </div>
        </div>
      </div>

      {/* 菜品大图 */}
      <div className="relative mt-[57px] h-[400px] w-full bg-gray-200">
        <Image src={dish.image} alt={dish.name} fill className="object-cover" priority />
      </div>

      {/* 主要内容 */}
      <div className="-mt-5 rounded-t-[20px] bg-white">
        {/* 菜品基本信息 */}
        <div className="border-b-8 border-gray-50 px-4 py-5">
          <h1 className="mb-2 text-2xl font-bold text-foreground">{dish.name}</h1>

          <div className="mb-3 flex items-center gap-2">
            <div className="flex items-center gap-1 text-sm">
              <span className="text-orange-400">⭐⭐⭐⭐⭐</span>
              <span className="text-gray-500">(128)</span>
            </div>
            <div className="text-sm text-gray-500">月点 230 次</div>
          </div>

          {dish.description && (
            <p className="mb-4 text-sm leading-relaxed text-gray-600">{dish.description}</p>
          )}

          <div className="flex gap-2">
            <span className="inline-flex items-center gap-1 rounded-xl bg-orange-50 px-3 py-1 text-xs text-orange-600">
              🔥 人气推荐
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl bg-orange-50 px-3 py-1 text-xs text-orange-600">
              ⭐ 家常经典
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl bg-orange-50 px-3 py-1 text-xs text-orange-600">
              👍 好评如潮
            </span>
          </div>
        </div>

        {/* 标签切换 */}
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          style={{
            '--active-line-color': '#8B4513',
            '--title-font-size': '15px',
          }}
        >
          <Tabs.Tab title="商品评价" key="reviews" />
          <Tabs.Tab title="商品详情" key="details" />
        </Tabs>

        {/* 评价列表 */}
        {activeTab === 'reviews' && (
          <div className="px-4 py-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-base font-semibold">全部评价</div>
              <div className="text-sm text-gray-500">共 128 条</div>
            </div>

            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="border-b border-gray-50 pb-4 last:border-0">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-100 to-gray-100 text-xl">
                        {review.avatar}
                      </div>
                      <div>
                        <div className="text-sm font-semibold">{review.userName}</div>
                        <div className="text-xs text-gray-500">{review.time}</div>
                      </div>
                    </div>
                    <div className="text-sm text-orange-400">{'⭐'.repeat(review.rating)}</div>
                  </div>

                  <p className="mb-2 text-sm leading-relaxed text-gray-700">{review.content}</p>

                  {review.images.length > 0 && (
                    <div className="mb-3 flex gap-2">
                      {review.images.map((img, idx) => (
                        <div
                          key={idx}
                          className="flex h-20 w-20 items-center justify-center rounded-lg bg-gray-100 text-3xl"
                        >
                          {img}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-4 text-sm text-gray-500">
                    <div
                      className={`cursor-pointer ${review.liked ? 'text-accent' : ''}`}
                      onClick={() => Toast.show({ content: '点赞功能开发中' })}
                    >
                      👍 有用 ({review.likes})
                    </div>
                    <div
                      className="cursor-pointer"
                      onClick={() => Toast.show({ content: '回复功能开发中' })}
                    >
                      💬 回复
                    </div>
                  </div>
                </div>
              ))}

              <div
                className="cursor-pointer py-4 text-center text-sm text-gray-500"
                onClick={() => Toast.show({ content: '加载更多评价...' })}
              >
                查看更多评价 ›
              </div>
            </div>
          </div>
        )}

        {/* 商品详情 */}
        {activeTab === 'details' && (
          <div className="px-4 py-5">
            <div className="space-y-4">
              <div>
                <h3 className="mb-3 text-base font-semibold">菜品介绍</h3>
                <p className="text-sm leading-relaxed text-gray-600">
                  {dish.description ||
                    '精选优质食材，采用传统工艺精心烹制而成。色香味俱全，是一道经典的家常美味。'}
                </p>
              </div>

              <div>
                <h3 className="mb-3 text-base font-semibold">主要食材</h3>
                <div className="text-sm leading-relaxed text-gray-600">
                  • 优质食材 500g
                  <br />
                  • 生姜 适量
                  <br />
                  • 大葱 适量
                  <br />• 各种调料
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-base font-semibold">烹饪工艺</h3>
                <div className="text-sm leading-relaxed text-gray-600">
                  1. 食材处理，清洗备用
                  <br />
                  2. 炒制调味
                  <br />
                  3. 加入配料翻炒
                  <br />
                  4. 小火慢炖入味
                  <br />
                  5. 收汁出锅
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 底部操作栏 */}
      <div className="fixed bottom-0 left-0 right-0 z-50 flex items-center gap-3 border-t border-gray-100 bg-white px-4 py-3">
        <button
          onClick={handleToggleFavorite}
          className={`flex h-12 w-12 items-center justify-center rounded-full border text-2xl transition-colors ${
            isFavorite
              ? 'border-accent bg-accent/10 text-accent'
              : 'border-gray-300 text-gray-400 hover:border-accent hover:text-accent'
          }`}
        >
          {isFavorite ? '♥' : '♡'}
        </button>

        <button
          onClick={handleAddToCart}
          disabled={createSelection.isPending}
          className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-full text-base font-semibold text-white transition-all active:scale-98 ${
            isAdded
              ? 'bg-gradient-to-r from-green-500 to-green-600'
              : 'bg-gradient-to-r from-orange-400 to-accent'
          }`}
        >
          {createSelection.isPending ? '添加中...' : isAdded ? '✓ 已添加' : '加入购物车'}
        </button>
      </div>
    </div>
  );
};

export default DishDetailPage;
