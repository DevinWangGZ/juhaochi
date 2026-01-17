/**
 * 用户端路由组布局
 * 使用 UserLayout 提供底部导航
 */

import { UserLayout } from '@/components/layouts/UserLayout';
import { ReactNode } from 'react';

export default function UserRootLayout({ children }: { children: ReactNode }): JSX.Element {
  return <UserLayout>{children}</UserLayout>;
}
