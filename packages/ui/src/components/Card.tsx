import type { HTMLAttributes } from 'react';

/**
 * @component
 * @description 16비트 베벨 카드/패널 래퍼 컴포넌트
 * @param {"default" | "row"} props.variant - row는 재료 행 등 컴팩트 카드용
 * @param {string} props.borderColor - 조건부 border 색상 override
 */
export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'row';
  borderColor?: string;
}

export function Card({
  variant = 'default',
  borderColor,
  className = '',
  ...props
}: CardProps) {
  const base =
    variant === 'row'
      ? 'flex flex-col gap-2 border border-[#D6C2A3] bg-[#FBF3E0] p-3'
      : 'border-2 bg-[#FFFDF7] shadow-[inset_-2px_-2px_0_0_#EBDDC3,inset_2px_2px_0_0_#FFFFFF,3px_3px_0_0_#4A3222]';

  const border = borderColor ?? 'border-[#4A3222]';

  return (
    <div
      className={`${base} ${variant === 'default' ? border : ''} ${className}`}
      {...props}
    />
  );
}
