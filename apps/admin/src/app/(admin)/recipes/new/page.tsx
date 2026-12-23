import { unstable_noStore as noStore } from 'next/cache';
import Link from 'next/link';

import { ChevronLeft } from 'lucide-react';

import { getAllIngredients } from '@soap-studio/db/queries/ingredients';

import RecipeForm from '@/components/recipes/RecipeForm';
import { createRecipeAction } from '@/lib/actions/recipes';

/**
 * @component
 * @description 레시피 추가 페이지
 */
export default async function NewRecipePage() {
  noStore();
  const allIngredients = await getAllIngredients();

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <Link
        href="/recipes"
        className="flex w-fit items-center gap-1 text-xs font-bold text-[#7A5641] transition hover:text-[#BE185D]"
      >
        <ChevronLeft size={16} />
        레시피 목록
      </Link>

      <h1 className="text-lg font-bold text-[#3A2518]">레시피 추가</h1>

      <div className="w-full max-w-2xl">
        <RecipeForm
          action={createRecipeAction}
          allIngredients={allIngredients}
          submitLabel="추가하기"
        />
      </div>
    </div>
  );
}
