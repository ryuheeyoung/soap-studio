'use client';

import Link from 'next/link';

import { INGREDIENT_CATEGORY_LABELS } from '@soap-studio/types';

import { trpc } from '@/lib/trpc/client';
import { useSessionStore } from '@/stores/session';

import type { Recipe } from '@soap-studio/types';

// 제조 방식별 16비트 배지 스타일
const PROCESS_BADGE_STYLE: Record<
  Recipe['processType'],
  { label: string; className: string }
> = {
  mp: { label: 'MP', className: 'bg-[#EC4899] text-[#FFFDF7]' },
  cp: { label: 'CP', className: 'bg-[#7C3AED] text-[#FFFDF7]' },
  hp: { label: 'HP', className: 'bg-[#D97706] text-[#FFFDF7]' },
};

/**
 * @component
 * @description 16비트 공방 홈 대시보드. 공방 요약 배너, 재고 소진 알림, 최근 레시피 마도서 표시
 */
export default function HomePage() {
  const { data: ingredients = [] } = trpc.ingredients.getAll.useQuery();
  const { data: recipes = [] } = trpc.recipes.getAll.useQuery();
  const sessionCount = useSessionStore((state) => state.items.length);

  // 재고 소진 재료
  const outOfStock = ingredients.filter((i) => i.stock === 0);

  // 최근 등록 레시피 5개
  const recentRecipes = [...recipes]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  return (
    <div className="flex flex-1 flex-col gap-3.5 p-3.5">
      {/* 공방 간판 배너 */}
      <section className="px-box-pink flex items-center justify-between gap-2 p-3.5">
        <div className="min-w-0">
          <p className="text-[11px] font-bold text-[#BE185D]">
            ★ ALCHEMY WORKSHOP
          </p>
          <h1 className="mt-0.5 text-base font-bold text-[#3A2518]">
            오늘의 비누 공방
          </h1>
          <p className="mt-0.5 text-[11px] text-[#7A5641]">
            레시피 {recipes.length}종 · 재료 {ingredients.length}종 보유중
          </p>
        </div>

        <Link
          href="/calculator"
          replace
          className="px-btn shrink-0 bg-[#EC4899] px-3 py-2 text-center text-xs font-bold leading-tight text-[#FFFDF7]"
        >
          <div>조합대</div>
          <div className="mt-0.5 text-[10px] font-normal opacity-90">
            ({sessionCount}개 대기)
          </div>
        </Link>
      </section>

      {/* 재고 소진 알림 */}
      <section
        className={`${outOfStock.length > 0 ? 'px-box-danger' : 'px-box-success'} p-3.5`}
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2
            className={`flex items-center gap-1.5 text-xs font-bold ${
              outOfStock.length > 0 ? 'text-[#9F1239]' : 'text-[#1E6B42]'
            }`}
          >
            <span
              className={`inline-block px-1.5 py-0.5 text-[10px] text-[#FFFDF7] ${
                outOfStock.length > 0 ? 'bg-[#E11D48]' : 'bg-[#2E8B57]'
              }`}
            >
              {outOfStock.length > 0 ? '!' : '★'}
            </span>
            <span>재고 소진 알림 ({outOfStock.length})</span>
          </h2>
          <Link
            href="/ingredients"
            replace
            className={`text-[11px] font-bold underline ${
              outOfStock.length > 0 ? 'text-[#9F1239]' : 'text-[#1E6B42]'
            }`}
          >
            창고 보기 ▶
          </Link>
        </div>

        {outOfStock.length === 0 ? (
          <p className="py-3 text-center text-xs text-[#2E8B57]">
            소진된 재료가 없어요! 모든 재고 준비 완료 ★
          </p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {outOfStock.map((ing) => (
              <li
                key={ing.id}
                className="flex min-w-0 items-center justify-between gap-2 border border-[#FDA4AF] bg-[#FFFDF7] px-2.5 py-1.5 text-xs"
              >
                <div className="min-w-0 truncate">
                  <span className="font-bold text-[#3A2518]">{ing.name}</span>
                  <span className="ml-1.5 text-[10px] text-[#7A5641]">
                    {INGREDIENT_CATEGORY_LABELS[ing.category]}
                  </span>
                </div>
                <span className="shrink-0 text-[11px] font-bold text-[#E11D48]">
                  0{ing.unit} [EMPTY]
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 최근 레시피 마도서 */}
      <section className="px-box p-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-xs font-bold text-[#3A2518]">
            <span className="inline-block bg-[#5C3D2E] px-1.5 py-0.5 text-[10px] text-[#FFFDF7]">
              ★
            </span>
            <span>최근 레시피 마도서</span>
          </h2>
          <Link
            href="/recipes"
            replace
            className="text-[11px] font-bold text-[#BE185D] underline"
          >
            전체 보기 ▶
          </Link>
        </div>

        {recentRecipes.length === 0 ? (
          <p className="py-4 text-center text-xs text-[#7A5641]">
            등록된 레시피가 없어요.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {recentRecipes.map((recipe) => {
              const badge = PROCESS_BADGE_STYLE[recipe.processType];
              return (
                <li key={recipe.id}>
                  <Link
                    href="/recipes"
                    replace
                    className="flex min-w-0 items-center justify-between gap-2 border border-[#C9B390] bg-[#FBF3E0] px-2.5 py-2 transition-colors hover:bg-[#FCE7F3]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#3A2518]">
                        {recipe.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#7A5641]">
                        {recipe.batchSize}g · 재료 {recipe.ingredients.length}
                        가지
                      </p>
                    </div>
                    <span
                      className={`shrink-0 border border-[#3A2518] px-1.5 py-0.5 text-[10px] font-bold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
