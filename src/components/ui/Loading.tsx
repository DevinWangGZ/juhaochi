'use client';

/**
 * 加载中组件
 */

import { FC } from 'react';
import { SpinLoading } from 'antd-mobile';
import { cn } from '@/lib/utils';

interface LoadingProps {
  text?: string;
  fullScreen?: boolean;
  className?: string;
}

export const Loading: FC<LoadingProps> = ({ text = '加载中...', fullScreen = false, className }) => {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-3">
          <SpinLoading style={{ '--size': '48px' }} />
          {text && <p className="text-sm text-muted-foreground">{text}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 py-12', className)}>
      <SpinLoading style={{ '--size': '36px' }} />
      {text && <p className="text-sm text-muted-foreground">{text}</p>}
    </div>
  );
};
