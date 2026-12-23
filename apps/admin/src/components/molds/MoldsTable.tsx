'use client';

import { useState } from 'react';
import Link from 'next/link';

import { Search } from 'lucide-react';

import { Table, TableWrapper, Td, Th } from '@soap-studio/ui';

import {
  PixelEditIcon,
  PixelTrashIcon,
} from '@/components/layout/PixelActionIcons';
import { deleteMoldAction } from '@/lib/actions/molds';

import type { Mold } from '@soap-studio/types';

// 형태 레이블
const SHAPE_LABELS: Record<Mold['shape'], string> = {
  rectangle: '직사각형',
  circle: '원형',
  other: '기타',
};

const SHAPE_OPTIONS = (
  Object.entries(SHAPE_LABELS) as [Mold['shape'], string][]
).map(([value, label]) => ({ value, label }));

interface Props {
  molds: Mold[];
}

/**
 * @component
 * @description 16비트 몰드 목록 테이블. 이름 검색 + 형태 칩 필터 포함
 * @param {Mold[]} props.molds - 전체 몰드 목록
 */
export default function MoldsTable({ molds }: Props) {
  // 이름 검색어
  const [query, setQuery] = useState('');
  // 선택된 형태 (null = 전체)
  const [shape, setShape] = useState<Mold['shape'] | null>(null);

  const filtered = molds.filter((mold) => {
    const matchName = mold.name
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    const matchShape = shape === null || mold.shape === shape;
    return matchName && matchShape;
  });

  return (
    <div className="flex flex-col gap-3.5">
      {/* 검색 + 필터 */}
      <div className="flex flex-col gap-2.5">
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A5641]"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="몰드 이름 검색..."
            className="px-input w-full py-2 pl-8 pr-3 text-xs text-[#3A2518] placeholder-[#A18468]"
          />
        </div>

        {/* 형태 칩 */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setShape(null)}
            className={`px-btn shrink-0 px-2.5 py-1 text-xs font-bold ${
              shape === null
                ? 'bg-[#EC4899] text-[#FFFDF7]'
                : 'bg-[#FFFDF7] text-[#5C3D2E] hover:bg-[#FBF3E0]'
            }`}
          >
            전체
          </button>
          {SHAPE_OPTIONS.filter((opt) =>
            molds.some((m) => m.shape === opt.value),
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setShape(opt.value)}
              className={`px-btn shrink-0 px-2.5 py-1 text-xs font-bold ${
                shape === opt.value
                  ? 'bg-[#EC4899] text-[#FFFDF7]'
                  : 'bg-[#FFFDF7] text-[#5C3D2E] hover:bg-[#FBF3E0]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 테이블 */}
      {filtered.length === 0 ? (
        <div className="px-box py-6 text-center text-xs text-[#7A5641]">
          검색 결과가 없어요.
        </div>
      ) : (
        <TableWrapper>
          <Table>
            <thead>
              <tr>
                <Th>몰드명</Th>
                <Th className="hidden md:table-cell">형태</Th>
                <Th align="right" className="hidden md:table-cell">
                  칸당 용량
                </Th>
                <Th align="right" className="hidden md:table-cell">
                  칸 수
                </Th>
                <Th align="right">총 용량</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((mold) => (
                <tr
                  key={mold.id}
                  className="transition-colors hover:bg-[#FFF5FA]"
                >
                  <Td className="font-bold text-[#3A2518]">{mold.name}</Td>
                  <Td className="hidden text-[#7A5641] md:table-cell">
                    {SHAPE_LABELS[mold.shape]}
                  </Td>
                  <Td
                    align="right"
                    className="hidden text-[#5C3D2E] md:table-cell"
                  >
                    {mold.weightPerCell}g
                  </Td>
                  <Td
                    align="right"
                    className="hidden text-[#5C3D2E] md:table-cell"
                  >
                    {mold.cellCount}칸
                  </Td>
                  <Td align="right" className="font-bold text-[#3A2518]">
                    {mold.totalCapacity.toLocaleString()}g
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/molds/${mold.id}`}
                        title="수정"
                        aria-label={`${mold.name} 수정`}
                        className="px-btn flex h-7 w-7 items-center justify-center bg-[#FBF3E0] text-[#5C3D2E] hover:bg-[#FCE7F3] hover:text-[#BE185D]"
                      >
                        <PixelEditIcon className="h-3.5 w-3.5" />
                      </Link>
                      <form action={deleteMoldAction.bind(null, mold.id)}>
                        <button
                          type="submit"
                          title="삭제"
                          aria-label={`${mold.name} 삭제`}
                          className="px-btn flex h-7 w-7 items-center justify-center border-[#9F1239] bg-[#FFF1F3] text-[#E11D48] hover:bg-[#FFE4E6]"
                        >
                          <PixelTrashIcon className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableWrapper>
      )}
    </div>
  );
}
