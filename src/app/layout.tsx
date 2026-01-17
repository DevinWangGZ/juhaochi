import type { Metadata } from 'next';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: '聚好吃 - 家庭聚会点餐系统',
  description: '让朋友在聚会前提前选择自己想吃的菜品',
  keywords: ['点餐', '聚会', '家庭', '美食'],
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
  themeColor: '#F5EFE7',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: '聚好吃',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): JSX.Element {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
