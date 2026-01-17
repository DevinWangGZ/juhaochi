'use client';

/**
 * 错误提示组件
 */

import { FC } from 'react';
import { ErrorBlock } from 'antd-mobile';
import { cn } from '@/lib/utils';

interface ErrorMessageProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorMessage: FC<ErrorMessageProps> = ({
  title = '出错了',
  description = '加载失败，请稍后重试',
  onRetry,
  className,
}) => {
  return (
    <div className={cn('flex items-center justify-center py-12', className)}>
      <ErrorBlock
        status="default"
        title={title}
        description={description}
        fullPage={false}
      />
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 rounded-full bg-primary px-6 py-2 text-white transition-colors hover:bg-primary/90"
        >
          重试
        </button>
      )}
    </div>
  );
};
