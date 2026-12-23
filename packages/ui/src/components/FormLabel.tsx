import type { LabelHTMLAttributes } from 'react';

/**
 * @component
 * @description 폼 필드 레이블 컴포넌트
 * @param {"default" | "sm"} props.variant - sm은 작은 인라인 레이블용
 */
export interface FormLabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  variant?: 'default' | 'sm';
}

const variantClass: Record<NonNullable<FormLabelProps['variant']>, string> = {
  default: 'text-xs font-bold text-[#3A2518]',
  sm: 'mb-1 block text-[11px] font-bold text-[#7A5641]',
};

export function FormLabel({
  variant = 'default',
  className = '',
  ...props
}: FormLabelProps) {
  return (
    <label className={`${variantClass[variant]} ${className}`} {...props} />
  );
}
