import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react';

/**
 * @component
 * @description 16비트 테이블 래퍼 — 픽셀 베벨 테두리 포함
 */
export function TableWrapper({
  className = '',
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`overflow-x-auto border-2 border-[#4A3222] bg-[#FFFDF7] shadow-[inset_-2px_-2px_0_0_#EBDDC3,inset_2px_2px_0_0_#FFFFFF,3px_3px_0_0_#4A3222] ${className}`}
      {...props}
    />
  );
}

/**
 * @component
 * @description 기본 table 태그 래퍼
 */
export function Table({
  className = '',
  ...props
}: HTMLAttributes<HTMLTableElement>) {
  return (
    <table
      className={`w-full text-xs text-[#3A2518] ${className}`}
      {...props}
    />
  );
}

/**
 * @component
 * @description 테이블 헤더 셀. align prop으로 정렬 방향 지정
 * @param {"left" | "right"} props.align - 텍스트 정렬
 */
export interface ThProps extends ThHTMLAttributes<HTMLTableCellElement> {
  align?: 'left' | 'right';
}

export function Th({ align = 'left', className = '', ...props }: ThProps) {
  return (
    <th
      className={`border-b-2 border-[#4A3222] bg-[#F3E5C8] px-4 py-3 font-bold text-[#5C3D2E] ${align === 'right' ? 'text-right' : 'text-left'} ${className}`}
      {...props}
    />
  );
}

/**
 * @component
 * @description 테이블 데이터 셀. align prop으로 정렬 방향 지정
 * @param {"left" | "right"} props.align - 텍스트 정렬
 */
export interface TdProps extends TdHTMLAttributes<HTMLTableCellElement> {
  align?: 'left' | 'right';
}

export function Td({ align = 'left', className = '', ...props }: TdProps) {
  return (
    <td
      className={`border-b border-dashed border-[#D6C2A3] px-4 py-3 ${align === 'right' ? 'text-right tabular-nums' : ''} ${className}`}
      {...props}
    />
  );
}
