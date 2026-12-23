'use client';

import { useState } from 'react';
import Link from 'next/link';

import { Search } from 'lucide-react';

import {
  INGREDIENT_CATEGORY_LABELS,
  INGREDIENT_CATEGORY_ORDER,
} from '@soap-studio/types';
import { Table, TableWrapper, Td, Th } from '@soap-studio/ui';

import {
  PixelEditIcon,
  PixelTrashIcon,
} from '@/components/layout/PixelActionIcons';
import { deleteIngredientAction } from '@/lib/actions/ingredients';

import type { Ingredient } from '@soap-studio/types';

// 카테고리 칩 옵션 — INGREDIENT_CATEGORY_ORDER 순서대로
const CATEGORY_OPTIONS = INGREDIENT_CATEGORY_ORDER.map((cat) => ({
  value: cat,
  label: INGREDIENT_CATEGORY_LABELS[cat],
}));

interface Props {
  ingredients: Ingredient[];
}

/**
 * @component
 * @description 16비트 재료 목록 테이블. 이름 검색 + 카테고리 칩 필터 포함
 * @param {Ingredient[]} props.ingredients - 전체 재료 목록
 */
export default function IngredientsTable({ ingredients }: Props) {
  // 이름 검색어
  const [query, setQuery] = useState('');
  // 선택된 카테고리 (null = 전체)
  const [category, setCategory] = useState<Ingredient['category'] | null>(null);

  const filtered = ingredients.filter((ing) => {
    const matchName = ing.name
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    const matchCategory = category === null || ing.category === category;
    return matchName && matchCategory;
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
            placeholder="재료 이름 검색..."
            className="px-input w-full py-2 pl-8 pr-3 text-xs text-[#3A2518] placeholder-[#A18468]"
          />
        </div>

        {/* 카테고리 칩 */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setCategory(null)}
            className={`px-btn shrink-0 px-2.5 py-1 text-xs font-bold ${
              category === null
                ? 'bg-[#EC4899] text-[#FFFDF7]'
                : 'bg-[#FFFDF7] text-[#5C3D2E] hover:bg-[#FBF3E0]'
            }`}
          >
            전체
          </button>
          {CATEGORY_OPTIONS.filter((opt) =>
            ingredients.some((i) => i.category === opt.value),
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setCategory(opt.value as Ingredient['category'])}
              className={`px-btn shrink-0 px-2.5 py-1 text-xs font-bold ${
                category === opt.value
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
                <Th>재료명</Th>
                <Th className="hidden md:table-cell">카테고리</Th>
                <Th align="right">재고</Th>
                <Th className="hidden md:table-cell">메모</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((ingredient) => (
                <tr
                  key={ingredient.id}
                  className="transition-colors hover:bg-[#FFF5FA]"
                >
                  <Td className="font-bold text-[#3A2518]">
                    {ingredient.name}
                  </Td>
                  <Td className="hidden text-[#7A5641] md:table-cell">
                    {INGREDIENT_CATEGORY_LABELS[ingredient.category]}
                  </Td>
                  <Td
                    align="right"
                    className={`font-bold ${
                      ingredient.stock === 0
                        ? 'text-[#E11D48]'
                        : 'text-[#3A2518]'
                    }`}
                  >
                    {ingredient.stock.toLocaleString()} {ingredient.unit}
                  </Td>
                  <Td className="hidden max-w-xs truncate text-[#7A5641] md:table-cell">
                    {ingredient.memo ?? '-'}
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/ingredients/${ingredient.id}`}
                        title="수정"
                        aria-label={`${ingredient.name} 수정`}
                        className="px-btn flex h-7 w-7 items-center justify-center bg-[#FBF3E0] text-[#5C3D2E] hover:bg-[#FCE7F3] hover:text-[#BE185D]"
                      >
                        <PixelEditIcon className="h-3.5 w-3.5" />
                      </Link>
                      <form
                        action={deleteIngredientAction.bind(
                          null,
                          ingredient.id,
                        )}
                      >
                        <button
                          type="submit"
                          title="삭제"
                          aria-label={`${ingredient.name} 삭제`}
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
