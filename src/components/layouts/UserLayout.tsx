'use client';

/**
 * 用户端布局组件
 * 包含底部导航栏
 */

import { FC, ReactNode } from 'react';
import { TabBar } from 'antd-mobile';
import { usePathname, useRouter } from 'next/navigation';
import { HomeOutlined, UnorderedListOutlined, UserOutlined } from '@ant-design/icons';

interface UserLayoutProps {
  children: ReactNode;
}

export const UserLayout: FC<UserLayoutProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();

  const tabs = [
    {
      key: '/',
      title: '首页',
      icon: <HomeOutlined />,
    },
    {
      key: '/menu',
      title: '菜单',
      icon: <UnorderedListOutlined />,
    },
    {
      key: '/orders',
      title: '订单',
      icon: <UnorderedListOutlined />,
    },
    {
      key: '/profile',
      title: '我的',
      icon: <UserOutlined />,
    },
  ];

  const handleTabChange = (key: string): void => {
    router.push(key);
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* 主内容区域 */}
      <main className="flex-1 pb-safe">{children}</main>

      {/* 底部导航栏 */}
      <div className="safe-bottom fixed bottom-0 left-0 right-0 z-50 bg-white shadow-[0_-2px_8px_rgba(0,0,0,0.08)]">
        <TabBar activeKey={pathname} onChange={handleTabChange}>
          {tabs.map((item) => (
            <TabBar.Item key={item.key} icon={item.icon} title={item.title} />
          ))}
        </TabBar>
      </div>
    </div>
  );
};
