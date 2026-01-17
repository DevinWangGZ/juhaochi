'use client';

/**
 * 我的页 - 用户信息和功能菜单
 */

import { FC } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Toast } from 'antd-mobile';
import { useUserStore } from '@/stores/userStore';

interface HistoryDish {
  id: string;
  icon: string;
  name: string;
  lastOrderDate: string;
  orderCount: number;
}

interface Message {
  id: string;
  author: string;
  time: string;
  content: string;
}

const ProfilePage: FC = () => {
  const router = useRouter();
  const { userName } = useUserStore();

  // 模拟用户统计数据
  const stats = {
    gatherings: 8,
    dishes: 56,
    favorites: 12,
    messages: 23,
  };

  // 模拟常点菜品
  const frequentDishes: HistoryDish[] = [
    { id: '1', icon: '🥩', name: '红烧肉', lastOrderDate: '2026年1月1日', orderCount: 5 },
    { id: '2', icon: '🍗', name: '宫保鸡丁', lastOrderDate: '2025年12月25日', orderCount: 4 },
    { id: '3', icon: '🐟', name: '清蒸鲈鱼', lastOrderDate: '2025年12月15日', orderCount: 4 },
    { id: '4', icon: '🍮', name: '提拉米苏', lastOrderDate: '2026年1月1日', orderCount: 3 },
  ];

  // 模拟留言
  const messages: Message[] = [
    {
      id: '1',
      author: '我',
      time: '2天前',
      content: '今天的红烧肉做得太好吃了！肥而不腻，入口即化，强烈推荐！👍',
    },
    {
      id: '2',
      author: '我',
      time: '1周前',
      content: '这次聚会的菜品搭配很棒，荤素搭配合理，大家都吃得很开心😊',
    },
  ];

  // 功能菜单项
  const menuItems = [
    { id: 'favorites', icon: '❤️', title: '我的收藏', desc: '查看收藏的菜品', route: '/menu' },
    {
      id: 'achievements',
      icon: '🏆',
      title: '美食成就',
      desc: '查看你的美食成就',
      route: null,
    },
    {
      id: 'admin',
      icon: '🔧',
      title: '管理后台',
      desc: '菜品管理（需登录）',
      route: '/admin/login',
    },
  ];

  const settingsItems = [
    { id: 'about', icon: 'ℹ️', title: '关于我们', route: null },
    { id: 'settings', icon: '⚙️', title: '设置', route: null },
  ];

  const handleMenuClick = (route: string | null): void => {
    if (route) {
      router.push(route);
    } else {
      Toast.show({ content: '功能开发中' });
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* 顶部用户信息区 */}
      <div className="bg-gradient-to-br from-[#8B4513] to-[#A0522D] px-4 pb-10 pt-6 text-white">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-4xl">
            👨‍🍳
          </div>
          <div className="flex-1">
            <div className="mb-1.5 text-xl font-semibold">{userName || '美食家小王'}</div>
            <div className="text-sm opacity-90">参加了 {stats.gatherings} 次聚会 • 品尝了 {stats.dishes} 道菜</div>
          </div>
          <div
            className="cursor-pointer text-2xl"
            onClick={() => Toast.show({ content: '设置功能开发中' })}
          >
            ⚙️
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="-mt-5 mx-4 mb-4 grid grid-cols-4 gap-4 rounded-xl bg-white p-4 shadow-card">
        {[
          { value: stats.gatherings, label: '参与聚会' },
          { value: stats.dishes, label: '品尝菜品' },
          { value: stats.favorites, label: '我的最爱' },
          { value: stats.messages, label: '留言数' },
        ].map((stat, idx) => (
          <div key={idx} className="cursor-pointer text-center transition-transform active:scale-95">
            <div className="mb-1 text-2xl font-bold text-[#8B4513]">{stat.value}</div>
            <div className="text-xs text-gray-500">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* 常点菜品 */}
      <div className="px-4">
        <div className="mb-3 text-base font-semibold text-foreground">🔥 我常点的菜</div>
        <div className="mb-4 space-y-2 rounded-xl bg-white p-3 shadow-card">
          {frequentDishes.map((dish) => (
            <div
              key={dish.id}
              className="flex items-center gap-3 rounded-lg p-2 transition-colors active:bg-gray-50"
            >
              <div className="text-4xl">{dish.icon}</div>
              <div className="flex-1">
                <div className="mb-0.5 text-sm font-semibold">{dish.name}</div>
                <div className="text-xs text-gray-500">上次点：{dish.lastOrderDate}</div>
              </div>
              <div className="text-sm font-semibold text-[#8B4513]">点过 {dish.orderCount} 次</div>
            </div>
          ))}
        </div>

        {/* 留言板 */}
        <div className="mb-3 text-base font-semibold text-foreground">💬 我的留言</div>
        <div className="mb-4 rounded-xl bg-white p-4 shadow-card">
          {messages.map((message) => (
            <div key={message.id} className="mb-3 rounded-lg bg-gray-50 p-3 last:mb-0">
              <div className="mb-2 flex items-center justify-between">
                <div className="text-sm font-semibold">{message.author}</div>
                <div className="text-xs text-gray-500">{message.time}</div>
              </div>
              <div className="text-sm leading-relaxed text-gray-700">{message.content}</div>
            </div>
          ))}

          <button
            onClick={() => Toast.show({ content: '留言功能开发中' })}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#8B4513] py-3 text-sm font-semibold text-white transition-colors active:bg-[#704010]"
          >
            <span>✍️</span>
            <span>写留言</span>
          </button>
        </div>

        {/* 功能菜单 */}
        <div className="mb-4 overflow-hidden rounded-xl bg-white shadow-card">
          {menuItems.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => handleMenuClick(item.route)}
              className={`flex cursor-pointer items-center px-4 py-3.5 transition-colors active:bg-gray-50 ${
                idx !== menuItems.length - 1 ? 'border-b border-gray-100' : ''
              }`}
            >
              <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-lg bg-background text-xl">
                {item.icon}
              </div>
              <div className="flex-1">
                <div className="mb-0.5 text-sm font-medium text-foreground">{item.title}</div>
                <div className="text-xs text-gray-500">{item.desc}</div>
              </div>
              <div className="text-base text-gray-400">›</div>
            </div>
          ))}
        </div>

        <div className="mb-4 overflow-hidden rounded-xl bg-white shadow-card">
          {settingsItems.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => handleMenuClick(item.route)}
              className={`flex cursor-pointer items-center px-4 py-3.5 transition-colors active:bg-gray-50 ${
                idx !== settingsItems.length - 1 ? 'border-b border-gray-100' : ''
              }`}
            >
              <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-lg bg-background text-xl">
                {item.icon}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-foreground">{item.title}</div>
              </div>
              <div className="text-base text-gray-400">›</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
