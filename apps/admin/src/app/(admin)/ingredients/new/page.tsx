import Link from 'next/link';

import { ChevronLeft } from 'lucide-react';

import IngredientForm from '@/components/ingredients/IngredientForm';
import { createIngredientAction } from '@/lib/actions/ingredients';

/**
 * @component
 * @description 재료 추가 페이지
 */
export default function NewIngredientPage() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex items-center gap-2">
        <Link
          href="/ingredients"
          className="flex items-center gap-1 text-xs font-bold text-[#7A5641] transition hover:text-[#BE185D]"
        >
          <ChevronLeft size={16} />
          재료 목록
        </Link>
      </div>

      <h1 className="text-lg font-bold text-[#3A2518]">재료 추가</h1>

      <div className="px-box max-w-md p-5">
        <IngredientForm
          action={createIngredientAction}
          submitLabel="추가하기"
        />
      </div>
    </div>
  );
}
