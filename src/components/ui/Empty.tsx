'use client';

/**
 * 空状态组件
 */

import { FC } from 'react';
import { Empty as AntEmpty } from 'antd-mobile';
import { cn } from '@/lib/utils';

interface EmptyProps {
  description?: string;
  image?: string;
  className?: string;
}

export const Empty: FC<EmptyProps> = ({ description = '暂无数据', image: _image, className }) => {
  return (
    <div className={cn('flex items-center justify-center py-12', className)}>
      <AntEmpty description={description} imageStyle={{ width: 120 }} />
    </div>
  );
};
