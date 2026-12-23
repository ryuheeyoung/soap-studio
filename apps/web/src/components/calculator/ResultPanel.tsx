'use client';

import { useState } from 'react';

import { Check, Copy } from 'lucide-react';

import { INGREDIENT_CATEGORY_LABELS } from '@soap-studio/types';

import { calculateRequirements } from '@/lib/calculate';
import { useSessionStore } from '@/stores/session';

import type {
  Ingredient,
  IngredientCategory,
  PurchaseOption,
  Recipe,
} from '@soap-studio/types';

// 부족량을 최소량으로 커버하는 최적 옵션
function findBestOption(
  options: PurchaseOption[],
  shortage: number,
): PurchaseOption | null {
  if (options.length === 0) return null;
  return options.reduce((best, opt) => {
    const bestTotal = Math.ceil(shortage / best.size) * best.size;
    const optTotal = Math.ceil(shortage / opt.size) * opt.size;
    return optTotal < bestTotal ? opt : best;
  });
}

// 재료별 구매 선택 상태
interface Selection {
  optionId: string;
  qty: number;
}

interface Props {
  recipes: Recipe[];
  ingredients: Ingredient[];
}

/**
 * @component
 * @description 총 부족 재료 쇼핑 리스트 패널. 구매옵션·수량 선택(추천값 기본) 및 JSON 복사 기능 포함
 * @param {Recipe[]} props.recipes - 전체 레시피 데이터
 * @param {Ingredient[]} props.ingredients - 전체 재료 데이터 (구매옵션 포함)
 */
export default function ResultPanel({ recipes, ingredients }: Props) {
  const { items } = useSessionStore();
  // ingredientId → { optionId, qty }
  const [selections, setSelections] = useState<Record<string, Selection>>({});
  const [copied, setCopied] = useState(false);

  if (items.length === 0) return null;

  const results = calculateRequirements(items, recipes, ingredients);
  const insufficient = results.filter((r) => !r.isSufficient);
  const ingredientMap = new Map(ingredients.map((i) => [i.id, i]));

  if (insufficient.length === 0) {
    return (
      <section className="px-box-success p-3.5">
        <p className="text-xs font-bold text-[#1E6B42]">★ 모든 재료 충분!</p>
        <p className="mt-0.5 text-[11px] text-[#2E8B57]">
          선택한 레시피를 모두 바로 조합할 수 있어요.
        </p>
      </section>
    );
  }

  // 수동 선택이 없으면 추천값(최적 옵션 + 자동 수량) 반환
  function getSelection(
    ingredientId: string,
    options: PurchaseOption[],
    shortage: number,
  ): Selection | null {
    const manual = selections[ingredientId];
    if (manual) return manual;
    const best = findBestOption(options, shortage);
    if (!best) return null;
    return { optionId: best.id, qty: Math.ceil(shortage / best.size) };
  }

  // 옵션 변경 → 수량 재계산
  function handleOptionChange(
    ingredientId: string,
    opt: PurchaseOption,
    shortage: number,
  ) {
    setSelections((prev) => ({
      ...prev,
      [ingredientId]: {
        optionId: opt.id,
        qty: Math.ceil(shortage / opt.size),
      },
    }));
  }

  // 수량만 수정 (옵션 유지)
  function handleQtyChange(
    ingredientId: string,
    optionId: string,
    qty: number,
  ) {
    setSelections((prev) => ({
      ...prev,
      [ingredientId]: { optionId, qty: Math.max(1, qty) },
    }));
  }

  async function handleCopy() {
    const list = insufficient.map((r) => {
      const ing = ingredientMap.get(r.ingredientId);
      const options = ing?.purchaseOptions ?? [];
      const sel = getSelection(r.ingredientId, options, r.shortage);
      const opt = sel ? options.find((o) => o.id === sel.optionId) : null;
      const add = opt && sel ? sel.qty * opt.size : r.shortage;
      return {
        ingredientId: r.ingredientId,
        name: r.name,
        unit: r.unit,
        shortage: r.shortage,
        add,
        ...(opt && sel ? { optionLabel: opt.label, qty: sel.qty } : {}),
      };
    });

    await navigator.clipboard.writeText(JSON.stringify(list, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="px-box-danger flex flex-col gap-3 p-3.5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 text-xs font-bold text-[#9F1239]">
          <span className="inline-block bg-[#E11D48] px-1.5 py-0.5 text-[10px] text-[#FFFDF7]">
            !
          </span>
          <span>부족 재료 쇼핑 리스트 ({insufficient.length}가지)</span>
        </h2>
      </div>

      <ul className="flex flex-col gap-2">
        {insufficient.map((r) => {
          const ing = ingredientMap.get(r.ingredientId);
          const options = ing?.purchaseOptions ?? [];
          const sel = getSelection(r.ingredientId, options, r.shortage);
          const selectedOpt = sel
            ? options.find((o) => o.id === sel.optionId)
            : null;
          const totalAdd =
            selectedOpt && sel ? sel.qty * selectedOpt.size : null;

          return (
            <li
              key={r.ingredientId}
              className="border border-[#FDA4AF] bg-[#FFFDF7] p-2.5"
            >
              {/* 재료명 + 부족량 */}
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="min-w-0 truncate">
                  <span className="text-xs font-bold text-[#3A2518]">
                    {r.name}
                  </span>
                  <span className="ml-1.5 text-[10px] text-[#7A5641]">
                    {INGREDIENT_CATEGORY_LABELS[
                      r.category as IngredientCategory
                    ] ?? r.category}
                  </span>
                </div>
                <span className="shrink-0 bg-[#E11D48] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[#FFFDF7]">
                  -{r.shortage}
                  {r.unit}
                </span>
              </div>

              {options.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {/* 옵션 선택 */}
                  <div className="flex flex-wrap gap-1.5">
                    {options.map((opt) => {
                      const isSelected = sel?.optionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            handleOptionChange(r.ingredientId, opt, r.shortage)
                          }
                          className={`border border-[#4A3222] px-2 py-0.5 text-[11px] font-bold transition-colors ${
                            isSelected
                              ? 'bg-[#4A3222] text-[#FFFDF7]'
                              : 'bg-[#FBF3E0] text-[#4A3222] hover:bg-[#EFE2C6]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* 수량 조절 + 합계 */}
                  {sel && selectedOpt && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-[#7A5641]">수량</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleQtyChange(
                            r.ingredientId,
                            sel.optionId,
                            sel.qty - 1,
                          )
                        }
                        disabled={sel.qty <= 1}
                        className="px-btn flex h-6 w-6 items-center justify-center bg-[#FBF3E0] text-xs font-bold text-[#3A2518] disabled:opacity-40"
                        aria-label="수량 감소"
                      >
                        -
                      </button>
                      <span className="border border-[#4A3222] bg-[#FFFDF7] px-2 py-0.5 text-xs font-bold tabular-nums text-[#3A2518]">
                        {sel.qty}개
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleQtyChange(
                            r.ingredientId,
                            sel.optionId,
                            sel.qty + 1,
                          )
                        }
                        className="px-btn flex h-6 w-6 items-center justify-center bg-[#FBF3E0] text-xs font-bold text-[#3A2518]"
                        aria-label="수량 증가"
                      >
                        +
                      </button>
                      <span className="ml-auto text-xs font-bold tabular-nums text-[#1E6B42]">
                        +{totalAdd}
                        {r.unit}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-[11px] text-[#7A5641]">
                  구매 옵션 미등록 — 부족량({r.shortage}
                  {r.unit}) 그대로 반영됩니다
                </p>
              )}
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={handleCopy}
        className="px-btn flex w-full items-center justify-center gap-1.5 bg-[#EC4899] py-2 text-xs font-bold text-[#FFFDF7]"
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        <span>{copied ? '복사됐어요!' : '구매목록 복사 (JSON)'}</span>
      </button>
    </section>
  );
}
