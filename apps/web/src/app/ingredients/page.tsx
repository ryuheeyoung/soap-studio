'use client';

import IngredientsFilter from '@/components/ingredients/IngredientsFilter';
import { trpc } from '@/lib/trpc/client';

import type { Recipe } from '@soap-studio/types';

/**
 * @function
 * @description 레시피 목록에서 재료 ID별 최소 필요량 맵 계산
 * @param {Recipe[]} recipes - 전체 레시피 목록
 * @returns {Record<string, number>} 재료 ID → 최소 필요량
 */
function buildMinRequiredMap(recipes: Recipe[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const recipe of recipes) {
    for (const ing of recipe.ingredients) {
      const min = ing.amountMin ?? ing.fixedAmount;
      if (min == null) continue;
      const prev = map[ing.ingredientId];
      map[ing.ingredientId] = prev == null ? min : Math.min(prev, min);
    }
  }
  return map;
}

/**
 * @component
 * @description 재료 창고 인벤토리 페이지. 카테고리별 그룹, 상태 필터, RPG 재고 게이지 표시
 */
export default function IngredientsPage() {
  const { data: ingredients = [] } = trpc.ingredients.getAll.useQuery();
  const { data: recipes = [] } = trpc.recipes.getAll.useQuery();

  const minRequiredMap = buildMinRequiredMap(recipes);

  return (
    <div className="flex flex-1 flex-col gap-3.5 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-base font-bold text-[#3A2518]">재료 창고</h1>
        <span className="text-[11px] font-bold text-[#7A5641]">
          HP = 최소필요량 기준
        </span>
      </div>
      <IngredientsFilter
        ingredients={ingredients}
        minRequiredMap={minRequiredMap}
      />
    </div>
  );
}
