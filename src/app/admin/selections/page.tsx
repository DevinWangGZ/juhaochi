'use client';

/**
 * 管理后台 - 选择记录管理
 */

import { FC, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { NavBar, List, Tag, Card } from 'antd-mobile';
import { useAdminStore } from '@/stores/adminStore';
import { useSelections } from '@/hooks/useSelections';
import { Loading } from '@/components/ui/Loading';
import { Empty } from '@/components/ui/Empty';
import { formatDate } from '@/lib/utils';

const AdminSelectionsPage: FC = () => {
  const router = useRouter();
  const { isAuthenticated } = useAdminStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/admin/login');
    }
  }, [isAuthenticated, router]);

  const { data: selectionsData, isLoading } = useSelections({ limit: 100 });
  const selections = selectionsData?.selections || [];

  // 按用户分组
  const userGroups = selections.reduce(
    (acc, selection) => {
      if (!acc[selection.userId]) {
        acc[selection.userId] = [];
      }
      acc[selection.userId].push(selection);
      return acc;
    },
    {} as Record<string, typeof selections>
  );

  if (!isAuthenticated) {
    return <Loading fullScreen />;
  }

  return (
    <div className="min-h-screen bg-background">
      <NavBar onBack={() => router.back()}>选择记录</NavBar>

      <div className="p-4">
        {isLoading ? (
          <Loading />
        ) : selections.length === 0 ? (
          <Empty description="暂无选择记录" />
        ) : (
          <div className="space-y-4">
            {Object.entries(userGroups).map(([userId, userSelections]) => (
              <Card key={userId} style={{ borderRadius: '12px' }}>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-base font-semibold">{userId}</h3>
                  <Tag color="primary">{userSelections.length} 道菜</Tag>
                </div>

                <List>
                  {userSelections.map((selection) => (
                    <List.Item
                      key={selection.id}
                      prefix={
                        <div className="h-12 w-12 overflow-hidden rounded-lg">
                          <img
                            src={selection.dish?.image}
                            alt={selection.dish?.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      }
                      description={
                        <div className="text-xs text-gray-500">
                          {formatDate(new Date(selection.createdAt), 'full')}
                          {selection.note && <div className="mt-1">备注: {selection.note}</div>}
                        </div>
                      }
                      extra={<span className="font-semibold">x{selection.quantity}</span>}
                    >
                      {selection.dish?.name}
                    </List.Item>
                  ))}
                </List>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSelectionsPage;
