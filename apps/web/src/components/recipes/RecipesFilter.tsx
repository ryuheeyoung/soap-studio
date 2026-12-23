'use client';

import { useState } from 'react';

import { Search } from 'lucide-react';

import { DIFFICULTY_LABELS } from '@soap-studio/types';

import AddToSessionButton from '@/components/recipes/AddToSessionButton';

import type { Recipe } from '@soap-studio/types';

// 제조 방식 배지 레이블 및 16비트 색상
const PROCESS_STYLE: Record<
  Recipe['processType'],
  { label: string; className: string }
> = {
  mp: { label: 'MP', className: 'bg-[#EC4899] text-[#FFFDF7]' },
  cp: { label: 'CP', className: 'bg-[#7C3AED] text-[#FFFDF7]' },
  hp: { label: 'HP', className: 'bg-[#D97706] text-[#FFFDF7]' },
};

interface Props {
  recipes: Recipe[];
}

/**
 * @component
 * @description 레시피 목록 클라이언트 필터. 이름 검색 → 16비트 마도서 카드 목록으로 표시
 * @param {Recipe[]} props.recipes - 전체 레시피 목록
 */
export default function RecipesFilter({ recipes }: Props) {
  // 이름 검색어
  const [query, setQuery] = useState('');

  const trimmed = query.trim().toLowerCase();
  const filtered = trimmed
    ? recipes.filter((r) => r.name.toLowerCase().includes(trimmed))
    : recipes;

  if (recipes.length === 0) {
    return (
      <div className="px-box p-6 text-center text-xs text-[#7A5641]">
        등록된 레시피가 없어요.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3.5">
      {/* 검색 입력 */}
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

      {/* 결과 없음 */}
      {filtered.length === 0 && (
        <div className="px-box p-5 text-center text-xs text-[#7A5641]">
          &apos;{query}&apos; 검색 결과가 없어요.
        </div>
      )}

      {/* 카드 목록 */}
      {filtered.length > 0 && (
        <ul className="flex flex-col gap-3">
          {filtered.map((recipe) => {
            const process = PROCESS_STYLE[recipe.processType];
            return (
              <li key={recipe.id} className="px-box p-3.5">
                <div className="mb-1 flex items-center gap-1.5">
                  <span
                    className={`border border-[#3A2518] px-1.5 py-0.5 text-[10px] font-bold ${process.className}`}
                  >
                    {process.label}
                  </span>
                  <span className="text-[11px] font-bold text-[#7A5641]">
                    {recipe.productType}
                  </span>
                  {recipe.difficulty && (
                    <span className="ml-auto text-[11px] font-bold text-[#D97706]">
                      ★ {DIFFICULTY_LABELS[recipe.difficulty]}
                    </span>
                  )}
                </div>

                <p className="text-sm font-bold text-[#3A2518]">
                  {recipe.name}
                </p>

                {recipe.catchphrase && (
                  <p className="mt-0.5 line-clamp-1 text-xs text-[#7A5641]">
                    {recipe.catchphrase}
                  </p>
                )}

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-[#D6C2A3] pt-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5C3D2E]">
                    <span>{recipe.batchSize}g</span>
                    <span>·</span>
                    <span>재료 {recipe.ingredients.length}가지</span>
                  </div>
                  <AddToSessionButton
                    recipeId={recipe.id}
                    recipeName={recipe.name}
                    batchSize={recipe.batchSize}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
