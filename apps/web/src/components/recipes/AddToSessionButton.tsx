'use client';

import { Check, Plus } from 'lucide-react';

import { useSessionStore } from '@/stores/session';

interface Props {
  recipeId: string;
  recipeName: string;
  batchSize: number;
}

/**
 * @component
 * @description 레시피를 조합대(계산기) 세션에 추가/제거하는 16비트 토글 버튼
 * @param {string} props.recipeId - 레시피 ID
 * @param {string} props.recipeName - 레시피 이름
 * @param {number} props.batchSize - 기본 배치 크기 (g)
 */
export default function AddToSessionButton({
  recipeId,
  recipeName,
  batchSize,
}: Props) {
  const { hasRecipe, addRecipe, removeRecipe } = useSessionStore();
  const added = hasRecipe(recipeId);

  function toggle() {
    if (added) {
      removeRecipe(recipeId);
    } else {
      addRecipe({ recipeId, recipeName, batchSize });
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={`px-btn flex shrink-0 items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#FFFDF7] ${
        added ? 'bg-[#2E8B57]' : 'bg-[#EC4899]'
      }`}
    >
      {added ? <Check size={13} /> : <Plus size={13} />}
      <span>{added ? '조합대 담김' : '조합대 담기'}</span>
    </button>
  );
}
