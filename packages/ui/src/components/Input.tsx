import type { InputHTMLAttributes } from 'react';

/**
 * @component
 * @description 공통 16비트 텍스트 입력 컴포넌트
 * @param {"default" | "sm"} props.variant - 크기 변형
 */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  variant?: 'default' | 'sm';
}

const variantClass: Record<NonNullable<InputProps['variant']>, string> = {
  default:
    'min-w-0 border-2 border-[#4A3222] bg-[#FFFDF7] px-3 py-2 text-xs text-[#3A2518] placeholder-[#A18468] shadow-[inset_2px_2px_0_0_#EBDDC3] outline-none transition focus:border-[#EC4899] focus:shadow-[inset_2px_2px_0_0_#FCE7F3]',
  sm: 'min-w-0 border-2 border-[#4A3222] bg-[#FFFDF7] px-2.5 py-1.5 text-xs text-[#3A2518] placeholder-[#A18468] shadow-[inset_2px_2px_0_0_#EBDDC3] outline-none focus:border-[#EC4899]',
};

export function Input({
  variant = 'default',
  className = '',
  ...props
}: InputProps) {
  return (
    <input className={`${variantClass[variant]} ${className}`} {...props} />
  );
}
