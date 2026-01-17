'use client';

/**
 * 管理后台布局组件
 */

import { FC, ReactNode } from 'react';
import { NavBar } from 'antd-mobile';
import { useRouter } from 'next/navigation';

interface AdminLayoutProps {
  children: ReactNode;
  title?: string;
  showBack?: boolean;
}

export const AdminLayout: FC<AdminLayoutProps> = ({ children, title = '管理后台', showBack = true }) => {
  const router = useRouter();

  const handleBack = (): void => {
    router.back();
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* 顶部导航栏 */}
      <NavBar onBack={showBack ? handleBack : undefined} className="bg-primary text-white">
        {title}
      </NavBar>

      {/* 主内容区域 */}
      <main className="flex-1 p-4">{children}</main>
    </div>
  );
};
