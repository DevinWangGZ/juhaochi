'use client';

/**
 * 菜品卡片组件
 */

import { FC } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Card, Button, Tag } from 'antd-mobile';
import { Dish } from '@/types';
import { formatPrice, truncateText } from '@/lib/utils';
import { useSelectionStore } from '@/stores/selectionStore';
import { CheckCircleOutline } from 'antd-mobile-icons';

interface DishCardProps {
  dish: Dish;
}

export const DishCard: FC<DishCardProps> = ({ dish }) => {
  const router = useRouter();
  const isSelected = useSelectionStore((state) => state.isSelected(dish.id));

  const handleClick = (): void => {
    router.push(`/menu/${dish.id}`);
  };

  return (
    <Card
      className="relative overflow-hidden transition-transform active:scale-95"
      onClick={handleClick}
      style={{
        borderRadius: '12px',
        padding: 0,
      }}
    >
      {/* 已选择标记 */}
      {isSelected && (
        <div className="absolute right-2 top-2 z-10">
          <Tag color="success" fill="solid">
            <CheckCircleOutline fontSize={12} /> 已选
          </Tag>
        </div>
      )}

      {/* 菜品图片 */}
      <div className="relative aspect-square w-full overflow-hidden">
        <Image
          src={dish.image}
          alt={dish.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 50vw, 33vw"
        />
      </div>

      {/* 菜品信息 */}
      <div className="p-3">
        <h3 className="mb-1 text-base font-semibold text-foreground">{dish.name}</h3>

        {dish.description && (
          <p className="mb-2 text-xs text-gray-500">{truncateText(dish.description, 30)}</p>
        )}

        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-accent">{formatPrice(dish.price)}</span>
          <Button
            size="small"
            color="primary"
            fill="solid"
            style={{ borderRadius: '20px' }}
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/menu/${dish.id}`);
            }}
          >
            查看
          </Button>
        </div>
      </div>
    </Card>
  );
};
