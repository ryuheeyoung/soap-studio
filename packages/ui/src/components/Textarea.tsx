import type { TextareaHTMLAttributes } from 'react';

/**
 * @component
 * @description 공통 16비트 textarea 컴포넌트
 * @param {"default" | "mono"} props.variant - mono는 JSON 등 코드성 입력용
 */
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: 'default' | 'mono';
}

const variantClass: Record<NonNullable<TextareaProps['variant']>, string> = {
  default:
    'w-full resize-none border-2 border-[#4A3222] bg-[#FFFDF7] px-3 py-2 text-xs text-[#3A2518] placeholder-[#A18468] shadow-[inset_2px_2px_0_0_#EBDDC3] outline-none transition focus:border-[#EC4899]',
  mono: 'w-full resize-none border-2 border-[#4A3222] bg-[#FFFDF7] px-4 py-3 font-mono text-xs text-[#3A2518] placeholder-[#A18468] shadow-[inset_2px_2px_0_0_#EBDDC3] outline-none transition focus:border-[#EC4899]',
};

export function Textarea({
  variant = 'default',
  className = '',
  ...props
}: TextareaProps) {
  return (
    <textarea className={`${variantClass[variant]} ${className}`} {...props} />
  );
}
