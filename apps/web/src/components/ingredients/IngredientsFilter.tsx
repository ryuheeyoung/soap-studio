'use client';

import { useState } from 'react';

import { Search } from 'lucide-react';

import {
  INGREDIENT_CATEGORY_LABELS,
  INGREDIENT_CATEGORY_ORDER,
} from '@soap-studio/types';

import type { Ingredient, IngredientCategory } from '@soap-studio/types';

type StockFilter = 'all' | 'empty' | 'low';

interface Props {
  ingredients: Ingredient[];
  // 재료 ID별 최소 필요량 (레시피 기반)
  minRequiredMap: Record<string, number>;
}

/**
 * @function
 * @description 재료 재고 상태 및 RPG 게이지 비율 계산
 */
function getStockMeta(ing: Ingredient, minRequiredMap: Record<string, number>) {
  const minReq = minRequiredMap[ing.id];
  const baseline = minReq && minReq > 0 ? minReq * 1.5 : 100;
  const pct =
    ing.stock <= 0
      ? 0
      : Math.min(100, Math.max(8, Math.round((ing.stock / baseline) * 100)));

  if (ing.stock === 0) {
    return {
      status: 'empty' as const,
      label: 'EMPTY',
      color: '#E11D48',
      pct: 0,
    };
  }
  if (minReq != null && ing.stock < minReq) {
    return {
      status: 'low' as const,
      label: 'LOW',
      color: '#D97706',
      pct,
    };
  }
  return {
    status: 'ok' as const,
    label: 'OK',
    color: '#2E8B57',
    pct,
  };
}

/**
 * @component
 * @description 재료 창고 클라이언트 필터. 이름 검색 + 재고 상태 필터 + 카테고리별 RPG HP바 게이지 표시
 * @param {Ingredient[]} props.ingredients - 전체 재료 목록
 * @param {Record<string, number>} props.minRequiredMap - 재료별 최소 필요량 맵
 */
export default function IngredientsFilter({
  ingredients,
  minRequiredMap,
}: Props) {
  // 이름 검색어
  const [query, setQuery] = useState('');
  // 재고 상태 필터
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');

  if (ingredients.length === 0) {
    return (
      <div className="px-box p-6 text-center text-xs text-[#7A5641]">
        등록된 재료가 없어요.
      </div>
    );
  }

  const emptyCount = ingredients.filter((i) => i.stock === 0).length;
  const lowCount = ingredients.filter((i) => {
    const minReq = minRequiredMap[i.id];
    return i.stock > 0 && minReq != null && i.stock < minReq;
  }).length;

  const trimmed = query.trim().toLowerCase();
  const filtered = ingredients.filter((ing) => {
    if (trimmed && !ing.name.toLowerCase().includes(trimmed)) return false;
    if (stockFilter === 'empty') return ing.stock === 0;
    if (stockFilter === 'low') {
      const minReq = minRequiredMap[ing.id];
      return ing.stock > 0 && minReq != null && ing.stock < minReq;
    }
    return true;
  });

  const renderRow = (ing: Ingredient, showCategory = false) => {
    const meta = getStockMeta(ing, minRequiredMap);
    return (
      <li key={ing.id} className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="min-w-0 truncate">
            <span className="font-bold text-[#3A2518]">{ing.name}</span>
            {showCategory && (
              <span className="ml-1.5 text-[10px] text-[#7A5641]">
                {INGREDIENT_CATEGORY_LABELS[ing.category]}
              </span>
            )}
          </div>
          <span
            className="flex shrink-0 items-center gap-1 font-bold tabular-nums"
            style={{ color: meta.color }}
          >
            <span>
              {ing.stock}
              <span className="ml-0.5 text-[10px] font-normal">{ing.unit}</span>
            </span>
            <span
              className="border border-[#4A3222] px-1 text-[10px] text-[#FFFDF7]"
              style={{ backgroundColor: meta.color }}
            >
              {meta.label}
            </span>
          </span>
        </div>
        <div className="hp-track h-2.5 w-full overflow-hidden">
          <div
            className="h-full transition-all"
            style={{ width: `${meta.pct}%`, backgroundColor: meta.color }}
          />
        </div>
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* 검색 입력 */}
      <div className="relative">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A5641]"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="재료 이름 검색..."
          className="px-input w-full py-2 pl-8 pr-3 text-xs text-[#3A2518] placeholder-[#A18468]"
        />
      </div>

      {/* 상태 필터 칩 */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'all', label: `전체 ${ingredients.length}` },
            { id: 'empty', label: `소진 ${emptyCount}` },
            { id: 'low', label: `부족 ${lowCount}` },
          ] as const
        ).map((tab) => {
          const active = stockFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStockFilter(tab.id)}
              className={`px-btn px-2.5 py-1 text-xs font-bold ${
                active
                  ? 'bg-[#EC4899] text-[#FFFDF7]'
                  : 'bg-[#FFFDF7] text-[#5C3D2E]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 결과 없음 */}
      {filtered.length === 0 && (
        <div className="px-box p-5 text-center text-xs text-[#7A5641]">
          조건에 맞는 재료가 없어요.
        </div>
      )}

      {/* 검색 중이거나 상태 필터 적용 중: 플랫 목록 */}
      {(trimmed || stockFilter !== 'all') && filtered.length > 0 && (
        <section className="px-box p-3.5">
          <ul className="flex flex-col gap-2.5">
            {filtered.map((ing) => renderRow(ing, true))}
          </ul>
        </section>
      )}

      {/* 기본: 카테고리 그룹 */}
      {!trimmed && stockFilter === 'all' && (
        <div className="flex flex-col gap-3.5">
          {INGREDIENT_CATEGORY_ORDER.filter((cat) =>
            filtered.some((i) => i.category === cat),
          ).map((category) => (
            <section key={category} className="px-box p-3.5">
              <h2 className="mb-2.5 border-b border-dashed border-[#D6C2A3] pb-1 text-[11px] font-bold text-[#BE185D]">
                ▸ {INGREDIENT_CATEGORY_LABELS[category as IngredientCategory]}
              </h2>
              <ul className="flex flex-col gap-2.5">
                {filtered
                  .filter((i) => i.category === category)
                  .map((ing) => renderRow(ing, false))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
