import type { ButtonHTMLAttributes } from 'react';

/**
 * @component
 * @description 공통 16비트 픽셀 버튼 컴포넌트. variant로 스타일 분기
 * @param {"primary" | "secondary" | "text"} props.variant - 버튼 스타일 종류
 */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'text';
}

const variantClass: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'border-2 border-[#4A3222] bg-[#EC4899] px-4 py-2 text-xs font-bold text-[#FFFDF7] shadow-[inset_-2px_-2px_0_0_rgba(0,0,0,0.16),inset_2px_2px_0_0_rgba(255,255,255,0.4),2px_2px_0_0_#4A3222] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none hover:bg-[#DB2777] disabled:opacity-50',
  secondary:
    'flex items-center justify-center gap-1.5 border-2 border-[#4A3222] bg-[#FFFDF7] px-4 py-2 text-xs font-bold text-[#3A2518] shadow-[inset_-2px_-2px_0_0_#EBDDC3,inset_2px_2px_0_0_#FFFFFF,2px_2px_0_0_#4A3222] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none hover:bg-[#FBF3E0] disabled:opacity-40',
  text: 'flex items-center gap-1 text-xs font-bold text-[#7A5641] hover:text-[#BE185D]',
};

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button className={`${variantClass[variant]} ${className}`} {...props} />
  );
}
