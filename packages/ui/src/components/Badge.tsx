import type { HTMLAttributes } from 'react';

/**
 * @component
 * @description 16비트 인라인 배지 컴포넌트. 카테고리·공정타입 등 상태 표시용
 * @param {"default" | "mp" | "cp" | "hp"} props.variant - 배지 색상 종류
 */
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'mp' | 'cp' | 'hp';
}

const variantClass: Record<NonNullable<BadgeProps['variant']>, string> = {
  default:
    'border border-[#4A3222] bg-[#FBF3E0] px-2 py-0.5 text-[11px] font-bold text-[#5C3D2E]',
  mp: 'border border-[#3A2518] bg-[#EC4899] px-1.5 py-0.5 text-[10px] font-bold text-[#FFFDF7]',
  cp: 'border border-[#3A2518] bg-[#7C3AED] px-1.5 py-0.5 text-[10px] font-bold text-[#FFFDF7]',
  hp: 'border border-[#3A2518] bg-[#D97706] px-1.5 py-0.5 text-[10px] font-bold text-[#FFFDF7]',
};

export function Badge({
  variant = 'default',
  className = '',
  ...props
}: BadgeProps) {
  return (
    <span className={`${variantClass[variant]} ${className}`} {...props} />
  );
}
