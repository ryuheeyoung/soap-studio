'use client';

import { useState } from 'react';
import Link from 'next/link';

import { Check, Copy, Trash2, X } from 'lucide-react';

import { INGREDIENT_CATEGORY_LABELS } from '@soap-studio/types';

import {
  DEFAULT_VISIBLE_MOLD_COUNT,
  MIN_STANDARD_MOLD_WEIGHT,
} from '@/constants/mold';
import { calculateRequirements, filterMoldsForRecipe } from '@/lib/calculate';
import { useSessionStore } from '@/stores/session';

import type {
  Ingredient,
  IngredientCategory,
  Mold,
  Recipe,
} from '@soap-studio/types';

interface Props {
  recipes: Recipe[];
  ingredients: Ingredient[];
  molds: Mold[];
}

/**
 * @component
 * @description 현재 조합대 세션에 담긴 레시피 목록 패널. 배율 조정, 삭제, 재료 소요량 및 추천 몰드를 16비트 카드 내에 표시
 * @param {Recipe[]} props.recipes - 전체 레시피 데이터
 * @param {Ingredient[]} props.ingredients - 전체 재료 데이터 (재고 포함)
 * @param {Mold[]} props.molds - 전체 몰드 목록
 */
export default function SessionPanel({ recipes, ingredients, molds }: Props) {
  const {
    items,
    setScale,
    removeRecipe,
    clearSession,
    setAmountOverride,
    setSubstitute,
  } = useSessionStore();
  // 소요량 복사 완료 상태
  const [copied, setCopied] = useState(false);
  // 레시피별 수동 몰드 선택 (undefined = 기본 moldId 자동 적용, null = 명시적 해제)
  const [moldSelections, setMoldSelections] = useState<
    Record<string, string | null | undefined>
  >({});
  // 레시피별 몰드 전체 펼침 여부
  const [expandedMolds, setExpandedMolds] = useState<Record<string, boolean>>(
    {},
  );
  // 레시피별 소형 몰드(70g 미만) 포함 여부
  const [includeSmallMolds, setIncludeSmallMolds] = useState<
    Record<string, boolean>
  >({});
  // "recipeId:ingredientId" → 범위 재료 편집 중 임시 문자열 (빈값·중간값 허용)
  const [editingAmounts, setEditingAmounts] = useState<Record<string, string>>(
    {},
  );
  // 레시피 ID → Recipe 조회용 맵
  const recipeMap = new Map(recipes.map((r) => [r.id, r]));
  // 재료 ID → Ingredient 조회용 맵
  const ingredientMap = new Map(ingredients.map((i) => [i.id, i]));
  // 몰드 ID → Mold 조회용 맵
  const moldMap = new Map(molds.map((m) => [m.id, m]));

  // 수동 선택 + 레시피 기본 moldId를 잔여 칸 충돌 없이 확정
  const resolvedMoldSelections = (() => {
    const resolved: Record<string, string | null> = {};
    const remaining: Record<string, number> = Object.fromEntries(
      molds.map((m) => [m.id, m.cellCount]),
    );

    const consume = (optionKey: string, batchSize: number) => {
      const selectedMolds = optionKey
        .split('+')
        .map((id) => moldMap.get(id))
        .filter((m): m is Mold => !!m);
      if (selectedMolds.length === 1) {
        const mold = selectedMolds[0];
        const cellsUsed = Math.ceil(batchSize / mold.weightPerCell);
        remaining[mold.id] = Math.max(
          0,
          (remaining[mold.id] ?? mold.cellCount) - cellsUsed,
        );
      } else if (selectedMolds.length >= 2) {
        const [first, second] = selectedMolds;
        remaining[first.id] = Math.max(
          0,
          (remaining[first.id] ?? first.cellCount) - first.cellCount,
        );
        const rem = batchSize - first.cellCount * first.weightPerCell;
        if (rem > 0) {
          const secondCellsUsed = Math.ceil(rem / second.weightPerCell);
          remaining[second.id] = Math.max(
            0,
            (remaining[second.id] ?? second.cellCount) - secondCellsUsed,
          );
        }
      }
    };

    // 1단계: 수동 선택된 몰드 우선 예약
    for (const item of items) {
      const manual = moldSelections[item.recipeId];
      if (manual !== undefined) {
        resolved[item.recipeId] = manual;
        if (manual) {
          consume(manual, Math.round(item.batchSize * item.scale));
        }
      }
    }

    // 2단계: 수동 선택 없는 레시피에 기본 moldId 자동 배정 (잔여 칸 충분 시)
    for (const item of items) {
      if (moldSelections[item.recipeId] !== undefined) continue;
      const defaultMoldId = recipeMap.get(item.recipeId)?.moldId;
      const defaultMold = defaultMoldId ? moldMap.get(defaultMoldId) : null;
      if (!defaultMold) {
        resolved[item.recipeId] = null;
        continue;
      }
      const batchSize = Math.round(item.batchSize * item.scale);
      const cellsNeeded = Math.ceil(batchSize / defaultMold.weightPerCell);
      if (
        cellsNeeded <= defaultMold.cellCount &&
        cellsNeeded <= (remaining[defaultMold.id] ?? 0)
      ) {
        resolved[item.recipeId] = defaultMold.id;
        remaining[defaultMold.id] -= cellsNeeded;
      } else {
        resolved[item.recipeId] = null;
      }
    }

    return resolved;
  })();

  /**
   * @function
   * @description 특정 레시피를 제외한 나머지 선택 기준으로 몰드별 잔여 칸 계산
   * @param {string} excludeRecipeId - 계산에서 제외할 레시피 ID (현재 레시피 자신)
   * @returns {Record<string, number>} 몰드 ID별 잔여 칸 수
   */
  function getAvailableCells(excludeRecipeId: string): Record<string, number> {
    const available: Record<string, number> = Object.fromEntries(
      molds.map((m) => [m.id, m.cellCount]),
    );
    for (const [recipeId, optionKey] of Object.entries(
      resolvedMoldSelections,
    )) {
      if (recipeId === excludeRecipeId || !optionKey) continue;
      const item = items.find((i) => i.recipeId === recipeId);
      if (!item) continue;
      const batchSize = Math.round(item.batchSize * item.scale);
      const moldIds = optionKey.split('+');
      const selectedMolds = moldIds
        .map((id) => moldMap.get(id))
        .filter((m): m is Mold => !!m);
      if (selectedMolds.length === 0) continue;

      if (selectedMolds.length === 1) {
        const mold = selectedMolds[0];
        const cellsUsed = Math.ceil(batchSize / mold.weightPerCell);
        available[mold.id] = Math.max(
          0,
          (available[mold.id] ?? mold.cellCount) - cellsUsed,
        );
      } else {
        const [first, second] = selectedMolds;
        available[first.id] = Math.max(
          0,
          (available[first.id] ?? first.cellCount) - first.cellCount,
        );
        const remainder = batchSize - first.cellCount * first.weightPerCell;
        if (remainder > 0) {
          const secondCellsUsed = Math.ceil(remainder / second.weightPerCell);
          available[second.id] = Math.max(
            0,
            (available[second.id] ?? second.cellCount) - secondCellsUsed,
          );
        }
      }
    }
    return available;
  }

  async function handleCopyRequired() {
    const allResults = calculateRequirements(items, recipes, ingredients);
    const list = allResults.map((r) => ({
      ingredientId: r.ingredientId,
      name: r.name,
      unit: r.unit,
      deduct: r.required,
    }));
    await navigator.clipboard.writeText(JSON.stringify(list, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (items.length === 0) {
    return (
      <div className="px-box flex flex-col items-center gap-3 p-6 text-center">
        <p className="text-xs font-bold text-[#7A5641]">
          조합대가 비어 있어요!
        </p>
        <Link
          href="/recipes"
          replace
          className="px-btn bg-[#EC4899] px-3 py-1.5 text-xs font-bold text-[#FFFDF7]"
        >
          마도서에서 레시피 담기 ▶
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-bold text-[#5C3D2E]">
          선택된 레시피 {items.length}개
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyRequired}
            className="px-btn flex items-center gap-1 bg-[#FFFDF7] px-2 py-1 text-[11px] font-bold text-[#3A2518]"
          >
            {copied ? (
              <Check size={12} className="text-[#2E8B57]" />
            ) : (
              <Copy size={12} />
            )}
            <span>{copied ? '복사됨!' : '소요량 복사'}</span>
          </button>
          <button
            type="button"
            onClick={clearSession}
            className="px-btn flex items-center gap-1 bg-[#FFF1F3] px-2 py-1 text-[11px] font-bold text-[#9F1239]"
          >
            <Trash2 size={12} />
            <span>전체 삭제</span>
          </button>
        </div>
      </div>

      <ul className="flex flex-col gap-3">
        {items.map((item) => {
          const results = calculateRequirements([item], recipes, ingredients);
          const effectiveBatchSize = Math.round(item.batchSize * item.scale);
          const recipe = recipeMap.get(item.recipeId);
          const isExpanded = !!expandedMolds[item.recipeId];
          const showSmall = !!includeSmallMolds[item.recipeId];
          const availableCells = getAvailableCells(item.recipeId);
          const moldOptions = filterMoldsForRecipe(
            effectiveBatchSize,
            molds,
            availableCells,
            {
              includeSmall: showSmall,
              preferredMoldId: recipe?.moldId,
            },
          );
          const hasSmallMoldOptions = molds.some(
            (m) =>
              m.weightPerCell < MIN_STANDARD_MOLD_WEIGHT &&
              Math.ceil(effectiveBatchSize / m.weightPerCell) <= m.cellCount,
          );
          const selectedMoldId = resolvedMoldSelections[item.recipeId] ?? null;

          // 접힘 상태에서는 상위 N개만 노출 (선택된 몰드가 뒤에 있으면 포함)
          const visibleMoldOptions = (() => {
            if (isExpanded) return moldOptions;
            const top = moldOptions.slice(0, DEFAULT_VISIBLE_MOLD_COUNT);
            if (
              selectedMoldId &&
              !top.some(
                (o) => o.molds.map((m) => m.id).join('+') === selectedMoldId,
              )
            ) {
              const selectedOpt = moldOptions.find(
                (o) => o.molds.map((m) => m.id).join('+') === selectedMoldId,
              );
              if (selectedOpt) return [selectedOpt, ...top.slice(0, 2)];
            }
            return top;
          })();
          const hiddenMoldCount =
            moldOptions.length - visibleMoldOptions.length;
          const hasShortage = results.some((r) => !r.isSufficient);

          // originalIngredientId → RecipeIngredient 맵 (범위·대체 컨트롤 렌더링용)
          const recipeIngMap = new Map(
            recipe?.ingredients.map((ing) => [ing.ingredientId, ing]) ?? [],
          );
          // originalIngredientId → RecipeSubstitute 맵
          const substituteMap = new Map(
            recipe?.substitutes.map((s) => [s.originalIngredientId, s]) ?? [],
          );

          function handleScaleDelta(delta: number) {
            const next = Math.max(
              0.5,
              Math.round((item.scale + delta) * 10) / 10,
            );
            setScale(item.recipeId, next);
          }

          function handleRemoveRecipe() {
            removeRecipe(item.recipeId);
          }

          return (
            <li
              key={item.recipeId}
              className={`${hasShortage ? 'px-box-danger' : 'px-box'} p-3.5`}
            >
              {/* 상단: 레시피명 + 배율 스테퍼 + 삭제 */}
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 flex-1 truncate text-xs font-bold text-[#3A2518]">
                  {item.recipeName}
                </span>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleScaleDelta(-0.5)}
                    disabled={item.scale <= 0.5}
                    className="px-btn flex h-6 w-6 items-center justify-center bg-[#FBF3E0] text-xs font-bold text-[#3A2518] disabled:opacity-40"
                    aria-label="배율 감소"
                  >
                    -
                  </button>
                  <span className="border border-[#4A3222] bg-[#FFF5FA] px-2 py-0.5 text-xs font-bold tabular-nums text-[#BE185D]">
                    ×{item.scale}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleScaleDelta(0.5)}
                    className="px-btn flex h-6 w-6 items-center justify-center bg-[#FBF3E0] text-xs font-bold text-[#3A2518]"
                    aria-label="배율 증가"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleRemoveRecipe}
                  className="ml-1 text-[#7A5641] hover:text-[#E11D48]"
                  aria-label="레시피 제거"
                >
                  <X size={14} />
                </button>
              </div>

              {/* 배치 중량 바 */}
              <div className="mt-2 flex items-center justify-between border border-[#D6C2A3] bg-[#FBF3E0] px-2.5 py-1 text-[11px] text-[#7A5641]">
                <span>
                  배치 중량:{' '}
                  <strong className="text-[#3A2518] tabular-nums">
                    {effectiveBatchSize}g
                  </strong>
                </span>
                {hasShortage && (
                  <span className="font-bold text-[#E11D48]">! 재료 부족</span>
                )}
              </div>

              {/* 메모: 전체 너비, 줄바꿈 유지 */}
              {recipe?.memo && (
                <p className="mt-2 whitespace-pre-line text-[11px] leading-snug text-[#7A5641]">
                  {recipe.memo}
                </p>
              )}

              {/* 하단: 재료 소요량 + 추천 몰드 */}
              {results.length > 0 && (
                <div className="mt-2.5 border-t border-dashed border-[#D6C2A3] pt-2.5">
                  <ul className="flex flex-col gap-2">
                    {results.map((r) => {
                      const originalId =
                        r.originalIngredientId ?? r.ingredientId;
                      const recipeIng = recipeIngMap.get(originalId);
                      const substituteDef = substituteMap.get(originalId);
                      const isSubstituteActive = !!r.originalIngredientId;

                      const isRange =
                        recipeIng?.amountMin != null &&
                        recipeIng?.amountMax != null;

                      const substituteName = substituteDef
                        ? ingredientMap.get(
                            substituteDef.substituteIngredientId,
                          )?.name
                        : null;

                      const isOverridden =
                        item.amountOverrides?.[originalId] != null;

                      const amountKey = `${item.recipeId}:${originalId}`;

                      function handleAmountChange(value: string) {
                        setEditingAmounts((prev) => ({
                          ...prev,
                          [amountKey]: value,
                        }));
                      }

                      function handleAmountBlur() {
                        const raw = editingAmounts[amountKey];
                        if (raw === undefined) return;
                        const minScaled = recipeIng!.amountMin! * item.scale;
                        const maxScaled = recipeIng!.amountMax! * item.scale;
                        const val = parseFloat(raw);
                        const finalVal =
                          isNaN(val) || val < minScaled
                            ? minScaled
                            : val > maxScaled
                              ? maxScaled
                              : val;
                        setAmountOverride(
                          item.recipeId,
                          originalId,
                          Math.round((finalVal / item.scale) * 100) / 100,
                        );
                        setEditingAmounts((prev) => {
                          const next = { ...prev };
                          delete next[amountKey];
                          return next;
                        });
                      }

                      function handleAmountReset(e: React.MouseEvent) {
                        e.preventDefault();
                        setAmountOverride(item.recipeId, originalId, null);
                        setEditingAmounts((prev) => {
                          const next = { ...prev };
                          delete next[amountKey];
                          return next;
                        });
                      }

                      function handleSubstituteToggle() {
                        setSubstitute(
                          item.recipeId,
                          originalId,
                          isSubstituteActive
                            ? null
                            : substituteDef!.substituteIngredientId,
                        );
                      }

                      return (
                        <li
                          key={r.ingredientId}
                          className="flex flex-col gap-1"
                        >
                          {/* 재료명 + 소요량/재고 */}
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`truncate text-xs ${
                                r.isSufficient
                                  ? 'text-[#5C3D2E]'
                                  : 'font-bold text-[#E11D48]'
                              }`}
                            >
                              {r.isSufficient ? '• ' : '! '}
                              {r.name}
                              <span className="ml-1 text-[10px] text-[#9A7A5E]">
                                {INGREDIENT_CATEGORY_LABELS[
                                  r.category as IngredientCategory
                                ] ?? r.category}
                              </span>
                            </span>
                            <div className="flex shrink-0 items-center gap-1">
                              {isRange && recipeIng ? (
                                <div className="relative flex items-center">
                                  <input
                                    type="number"
                                    value={
                                      editingAmounts[amountKey] ?? r.required
                                    }
                                    min={recipeIng.amountMin! * item.scale}
                                    max={recipeIng.amountMax! * item.scale}
                                    step={1}
                                    onChange={(e) =>
                                      handleAmountChange(e.target.value)
                                    }
                                    onBlur={handleAmountBlur}
                                    className={`px-input w-16 py-0.5 pl-1.5 pr-4 text-right text-xs tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${
                                      !r.isSufficient
                                        ? 'font-bold text-[#E11D48]'
                                        : isOverridden
                                          ? 'font-bold text-[#3A2518]'
                                          : 'text-[#5C3D2E]'
                                    }`}
                                  />
                                  {isOverridden && (
                                    <button
                                      type="button"
                                      tabIndex={-1}
                                      aria-label="기본값으로 되돌리기"
                                      onMouseDown={handleAmountReset}
                                      className="absolute right-1.5 text-[10px] text-[#7A5641] hover:text-[#3A2518]"
                                    >
                                      ×
                                    </button>
                                  )}
                                </div>
                              ) : (
                                <span
                                  className={`text-xs tabular-nums ${
                                    r.isSufficient
                                      ? 'text-[#7A5641]'
                                      : 'font-bold text-[#E11D48]'
                                  }`}
                                >
                                  {r.required}
                                </span>
                              )}
                              <span className="text-[11px] text-[#B89F82]">
                                /
                              </span>
                              <span
                                className={`text-xs tabular-nums ${
                                  r.isSufficient
                                    ? 'text-[#7A5641]'
                                    : 'font-bold text-[#E11D48]'
                                }`}
                              >
                                {r.inStock}
                                {r.unit}
                              </span>
                            </div>
                          </div>

                          {/* 범위 힌트 텍스트 */}
                          {isRange && recipeIng && (
                            <p className="text-[10px] text-[#9A7A5E]">
                              허용 범위: {recipeIng.amountMin}~
                              {recipeIng.amountMax}
                              {r.unit}
                            </p>
                          )}

                          {/* 대체재료 토글 */}
                          {substituteDef && substituteName && (
                            <button
                              type="button"
                              onClick={handleSubstituteToggle}
                              className={`self-start border border-[#4A3222] px-2 py-0.5 text-[10px] font-bold transition ${
                                isSubstituteActive
                                  ? 'bg-[#5C3D2E] text-[#FFFDF7]'
                                  : 'bg-[#FFFDF7] text-[#5C3D2E] hover:bg-[#FBF3E0]'
                              }`}
                            >
                              {isSubstituteActive
                                ? `↩ 원래: ${ingredientMap.get(originalId)?.name ?? r.name}`
                                : `↔ 대체: ${substituteName}`}
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  {/* 몰드 선택 */}
                  {(moldOptions.length > 0 || hasSmallMoldOptions) && (
                    <div className="mt-2.5 flex items-start gap-2 border-t border-dashed border-[#D6C2A3] pt-2.5">
                      <span className="shrink-0 pt-0.5 text-[11px] font-bold text-[#7A5641]">
                        몰드
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {visibleMoldOptions.map(
                          ({ molds: optionMolds, cellsMap, isAvailable }) => {
                            const optionKey = optionMolds
                              .map((m) => m.id)
                              .join('+');
                            const isSelected = selectedMoldId === optionKey;
                            const isDefaultMold =
                              optionMolds.length === 1 &&
                              optionMolds[0].id === recipe?.moldId;

                            function handleMoldSelect() {
                              setMoldSelections((prev) => ({
                                ...prev,
                                [item.recipeId]: isSelected ? null : optionKey,
                              }));
                            }

                            return (
                              <button
                                key={optionKey}
                                type="button"
                                disabled={!isAvailable && !isSelected}
                                onClick={handleMoldSelect}
                                className={`border px-2 py-0.5 text-[11px] font-bold transition ${
                                  isSelected
                                    ? 'border-[#3A2518] bg-[#EC4899] text-[#FFFDF7]'
                                    : isAvailable
                                      ? 'border-[#4A3222] bg-[#FFFDF7] text-[#5C3D2E] hover:bg-[#FCE7F3]'
                                      : 'cursor-not-allowed border-[#D6C2A3] bg-[#FBF3E0] text-[#B89F82]'
                                }`}
                              >
                                {isDefaultMold && (
                                  <span className="mr-0.5">★</span>
                                )}
                                {optionMolds.map((m) => m.name).join('+')}
                                <span className="ml-1 opacity-75">
                                  (
                                  {optionMolds
                                    .map((m) => `${cellsMap[m.id]}칸`)
                                    .join('+')}
                                  )
                                </span>
                              </button>
                            );
                          },
                        )}

                        {/* 더보기 / 접기 토글 */}
                        {(hiddenMoldCount > 0 ||
                          isExpanded ||
                          (!showSmall && hasSmallMoldOptions)) && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedMolds((prev) => ({
                                ...prev,
                                [item.recipeId]: !isExpanded,
                              }))
                            }
                            className="border border-dashed border-[#8B6B52] bg-[#FBF3E0] px-2 py-0.5 text-[11px] font-bold text-[#7A5641] hover:bg-[#EFE2C6]"
                          >
                            {isExpanded
                              ? '접기'
                              : hiddenMoldCount > 0
                                ? `+${hiddenMoldCount}개 더보기`
                                : '소형 몰드 보기'}
                          </button>
                        )}

                        {/* 펼침 상태에서만 소형 몰드(70g 미만) 포함 토글 노출 */}
                        {isExpanded && hasSmallMoldOptions && (
                          <button
                            type="button"
                            onClick={() =>
                              setIncludeSmallMolds((prev) => ({
                                ...prev,
                                [item.recipeId]: !showSmall,
                              }))
                            }
                            className={`border px-2 py-0.5 text-[11px] font-bold transition ${
                              showSmall
                                ? 'border-[#4A3222] bg-[#5C3D2E] text-[#FFFDF7]'
                                : 'border-dashed border-[#8B6B52] bg-[#FFFDF7] text-[#7A5641]'
                            }`}
                          >
                            {showSmall
                              ? '소형 몰드 숨기기'
                              : '+ 소형 몰드 포함'}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
