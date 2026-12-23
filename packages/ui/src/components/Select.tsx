import type { SelectHTMLAttributes } from 'react';

/**
 * @component
 * @description 공통 16비트 select 드롭다운 컴포넌트
 * @param {"default" | "sm"} props.variant - 크기 변형
 */
export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  variant?: 'default' | 'sm';
}

const variantClass: Record<NonNullable<SelectProps['variant']>, string> = {
  default:
    'min-w-0 border-2 border-[#4A3222] bg-[#FFFDF7] px-3 py-2 text-xs text-[#3A2518] shadow-[inset_2px_2px_0_0_#EBDDC3] outline-none transition focus:border-[#EC4899]',
  sm: 'min-w-0 border-2 border-[#4A3222] bg-[#FFFDF7] px-1.5 py-1.5 text-xs text-[#3A2518] shadow-[inset_2px_2px_0_0_#EBDDC3] outline-none focus:border-[#EC4899]',
};

export function Select({
  variant = 'default',
  className = '',
  ...props
}: SelectProps) {
  return (
    <select className={`${variantClass[variant]} ${className}`} {...props} />
  );
}
