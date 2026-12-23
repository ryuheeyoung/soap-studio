import { unstable_noStore as noStore } from 'next/cache';
import Link from 'next/link';

import { BookOpen, Plus } from 'lucide-react';

import { getAllRecipes } from '@soap-studio/db/queries/recipes';

import RecipesTable from '@/components/recipes/RecipesTable';

/**
 * @component
 * @description 레시피 목록 페이지. 이름 검색 및 제조 방식 필터, 추가/수정/삭제 제공
 */
export default async function RecipesPage() {
  noStore();
  const recipes = await getAllRecipes();

  return (
    <div className="flex flex-col gap-5 p-4 md:p-6">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold text-[#3A2518]">레시피 관리</h1>
        <Link
          href="/recipes/new"
          className="px-btn flex items-center gap-1.5 bg-[#EC4899] px-3 py-2 text-xs font-bold text-[#FFFDF7] hover:bg-[#DB2777]"
        >
          <Plus size={14} />
          레시피 추가
        </Link>
      </div>

      {recipes.length === 0 ? (
        <div className="px-box flex flex-col items-center gap-3 py-14 text-center">
          <BookOpen size={30} className="text-[#9A7A5E]" />
          <p className="text-xs text-[#7A5641]">등록된 레시피가 없어요.</p>
          <Link
            href="/recipes/new"
            className="text-xs font-bold text-[#BE185D] underline underline-offset-2"
          >
            첫 번째 레시피 추가하기
          </Link>
        </div>
      ) : (
        <RecipesTable recipes={recipes} />
      )}
    </div>
  );
}
