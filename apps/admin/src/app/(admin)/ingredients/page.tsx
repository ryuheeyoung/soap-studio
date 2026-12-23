import { unstable_noStore as noStore } from 'next/cache';
import Link from 'next/link';

import { Package, PackageMinus, PackagePlus, Plus } from 'lucide-react';

import { getAllIngredients } from '@soap-studio/db/queries/ingredients';

import IngredientsTable from '@/components/ingredients/IngredientsTable';

/**
 * @component
 * @description 재료 목록 페이지. 이름 검색 및 카테고리 필터, 추가/수정/삭제 제공
 */
export default async function IngredientsPage() {
  noStore();
  const ingredients = await getAllIngredients();

  return (
    <div className="flex flex-col gap-5 p-4 md:p-6">
      {/* 헤더 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-lg font-bold text-[#3A2518]">재료 관리</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/ingredients/stock-deduct"
            className="px-btn flex items-center gap-1.5 bg-[#FFFDF7] px-3 py-2 text-xs font-bold text-[#3A2518] hover:bg-[#FBF3E0]"
          >
            <PackageMinus size={14} />
            재고 차감
          </Link>
          <Link
            href="/ingredients/stock-adjust"
            className="px-btn flex items-center gap-1.5 bg-[#FFFDF7] px-3 py-2 text-xs font-bold text-[#3A2518] hover:bg-[#FBF3E0]"
          >
            <PackagePlus size={14} />
            재고 추가
          </Link>
          <Link
            href="/ingredients/new"
            className="px-btn flex items-center gap-1.5 bg-[#EC4899] px-3 py-2 text-xs font-bold text-[#FFFDF7] hover:bg-[#DB2777]"
          >
            <Plus size={14} />
            재료 추가
          </Link>
        </div>
      </div>

      {ingredients.length === 0 ? (
        <div className="px-box flex flex-col items-center gap-3 py-14 text-center">
          <Package size={30} className="text-[#9A7A5E]" />
          <p className="text-xs text-[#7A5641]">등록된 재료가 없어요.</p>
          <Link
            href="/ingredients/new"
            className="text-xs font-bold text-[#BE185D] underline underline-offset-2"
          >
            첫 번째 재료 추가하기
          </Link>
        </div>
      ) : (
        <IngredientsTable ingredients={ingredients} />
      )}
    </div>
  );
}
