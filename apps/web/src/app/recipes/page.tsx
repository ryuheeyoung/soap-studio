'use client';

import RecipesFilter from '@/components/recipes/RecipesFilter';
import { trpc } from '@/lib/trpc/client';

/**
 * @component
 * @description 레시피 마도서 페이지. 카드 형태로 표시하고 조합대 담기 및 이름 검색 지원
 */
export default function RecipesPage() {
  const { data: recipes = [] } = trpc.recipes.getAll.useQuery();

  return (
    <div className="flex flex-1 flex-col gap-3.5 p-3.5">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-bold text-[#3A2518]">레시피 마도서</h1>
        <span className="text-[11px] font-bold text-[#7A5641]">
          총 {recipes.length}종
        </span>
      </div>
      <RecipesFilter recipes={recipes} />
    </div>
  );
}
