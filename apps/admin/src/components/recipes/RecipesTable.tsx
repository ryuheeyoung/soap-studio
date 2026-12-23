'use client';

import { useState } from 'react';
import Link from 'next/link';

import { Search } from 'lucide-react';

import { Badge, Table, TableWrapper, Td, Th } from '@soap-studio/ui';

import {
  PixelEditIcon,
  PixelTrashIcon,
} from '@/components/layout/PixelActionIcons';
import { deleteRecipeAction } from '@/lib/actions/recipes';

import type { Recipe } from '@soap-studio/types';

// 제조 방식 옵션
const PROCESS_OPTIONS: { value: Recipe['processType']; label: string }[] = [
  { value: 'mp', label: 'MP' },
  { value: 'cp', label: 'CP' },
  { value: 'hp', label: 'HP' },
];

interface Props {
  recipes: Recipe[];
}

/**
 * @component
 * @description 16비트 레시피 목록 테이블. 이름 검색 + 제조 방식 칩 필터 포함
 * @param {Recipe[]} props.recipes - 전체 레시피 목록
 */
export default function RecipesTable({ recipes }: Props) {
  // 이름 검색어
  const [query, setQuery] = useState('');
  // 선택된 제조 방식 (null = 전체)
  const [processType, setProcessType] = useState<Recipe['processType'] | null>(
    null,
  );

  const filtered = recipes.filter((recipe) => {
    const matchName = recipe.name
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    const matchType =
      processType === null || recipe.processType === processType;
    return matchName && matchType;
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
            placeholder="레시피 이름 검색..."
            className="px-input w-full py-2 pl-8 pr-3 text-xs text-[#3A2518] placeholder-[#A18468]"
          />
        </div>

        {/* 제조 방식 칩 */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setProcessType(null)}
            className={`px-btn shrink-0 px-2.5 py-1 text-xs font-bold ${
              processType === null
                ? 'bg-[#EC4899] text-[#FFFDF7]'
                : 'bg-[#FFFDF7] text-[#5C3D2E] hover:bg-[#FBF3E0]'
            }`}
          >
            전체
          </button>
          {PROCESS_OPTIONS.filter((opt) =>
            recipes.some((r) => r.processType === opt.value),
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setProcessType(opt.value)}
              className={`px-btn shrink-0 px-2.5 py-1 text-xs font-bold ${
                processType === opt.value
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
                <Th>레시피명</Th>
                <Th>제조 방식</Th>
                <Th className="hidden md:table-cell">제품 유형</Th>
                <Th align="right" className="hidden md:table-cell">
                  배치 크기
                </Th>
                <Th align="right" className="hidden md:table-cell">
                  재료 수
                </Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((recipe) => (
                <tr
                  key={recipe.id}
                  className="transition-colors hover:bg-[#FFF5FA]"
                >
                  <Td>
                    <div className="font-bold text-[#3A2518]">
                      {recipe.name}
                    </div>
                    {recipe.catchphrase && (
                      <div className="mt-0.5 text-[11px] text-[#7A5641]">
                        {recipe.catchphrase}
                      </div>
                    )}
                  </Td>
                  <Td>
                    <Badge variant={recipe.processType}>
                      {recipe.processType.toUpperCase()}
                    </Badge>
                  </Td>
                  <Td className="hidden text-[#5C3D2E] md:table-cell">
                    {recipe.productType}
                  </Td>
                  <Td
                    align="right"
                    className="hidden font-bold text-[#3A2518] md:table-cell"
                  >
                    {recipe.batchSize.toLocaleString()}g
                  </Td>
                  <Td
                    align="right"
                    className="hidden text-[#5C3D2E] md:table-cell"
                  >
                    {recipe.ingredients.length}개
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/recipes/${recipe.id}`}
                        title="수정"
                        aria-label={`${recipe.name} 수정`}
                        className="px-btn flex h-7 w-7 items-center justify-center bg-[#FBF3E0] text-[#5C3D2E] hover:bg-[#FCE7F3] hover:text-[#BE185D]"
                      >
                        <PixelEditIcon className="h-3.5 w-3.5" />
                      </Link>
                      <form action={deleteRecipeAction.bind(null, recipe.id)}>
                        <button
                          type="submit"
                          title="삭제"
                          aria-label={`${recipe.name} 삭제`}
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
