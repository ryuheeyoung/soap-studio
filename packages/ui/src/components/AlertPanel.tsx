import type { HTMLAttributes } from 'react';

/**
 * @component
 * @description 16비트 상태 알림 패널. 성공·오류·경고 세 가지 색상 변형 제공
 * @param {"success" | "error" | "warning"} props.variant - 알림 종류
 */
export interface AlertPanelProps extends HTMLAttributes<HTMLDivElement> {
  variant: 'success' | 'error' | 'warning';
}

const variantClass: Record<AlertPanelProps['variant'], string> = {
  success:
    'border-2 border-[#1E6B42] bg-[#EFFBF3] px-4 py-3 text-[#1E6B42] shadow-[inset_-2px_-2px_0_0_#BCE9CC,inset_2px_2px_0_0_#FFFFFF,3px_3px_0_0_#1E6B42]',
  error:
    'border-2 border-[#9F1239] bg-[#FFF1F3] px-4 py-3 text-[#9F1239] shadow-[inset_-2px_-2px_0_0_#FECDD3,inset_2px_2px_0_0_#FFFFFF,3px_3px_0_0_#9F1239]',
  warning:
    'border-2 border-[#B45309] bg-[#FFFBEB] px-4 py-3 text-[#92400E] shadow-[inset_-2px_-2px_0_0_#FDE68A,inset_2px_2px_0_0_#FFFFFF,3px_3px_0_0_#B45309]',
};

export function AlertPanel({
  variant,
  className = '',
  ...props
}: AlertPanelProps) {
  return <div className={`${variantClass[variant]} ${className}`} {...props} />;
}
