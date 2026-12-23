import { unstable_noStore as noStore } from 'next/cache';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ChevronLeft } from 'lucide-react';

import { getAllIngredients } from '@soap-studio/db/queries/ingredients';
import { getRecipeById } from '@soap-studio/db/queries/recipes';

import RecipeForm from '@/components/recipes/RecipeForm';
import { updateRecipeAction } from '@/lib/actions/recipes';

interface Props {
  params: Promise<{ id: string }>;
}

/**
 * @component
 * @description 레시피 수정 페이지
 * @param {string} props.params.id - 수정할 레시피 ID
 */
export default async function EditRecipePage({ params }: Props) {
  noStore();
  const { id } = await params;
  const [recipe, allIngredients] = await Promise.all([
    getRecipeById(id),
    getAllIngredients(),
  ]);

  if (!recipe) notFound();
  const updateAction = updateRecipeAction.bind(null, id);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <Link
        href="/recipes"
        className="flex w-fit items-center gap-1 text-xs font-bold text-[#7A5641] transition hover:text-[#BE185D]"
      >
        <ChevronLeft size={16} />
        레시피 목록
      </Link>

      <h1 className="text-lg font-bold text-[#3A2518]">레시피 수정</h1>

      <div className="w-full max-w-2xl">
        <RecipeForm
          action={updateAction}
          defaultValues={recipe}
          allIngredients={allIngredients}
          submitLabel="저장하기"
        />
      </div>
    </div>
  );
}
