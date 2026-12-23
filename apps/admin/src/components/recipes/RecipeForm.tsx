'use client';

import { useRef, useState, useTransition } from 'react';

import { ChevronDown, ChevronUp, Plus } from 'lucide-react';

import {
  DIFFICULTY_LABELS,
  INGREDIENT_CATEGORY_LABELS,
  PROCESS_TYPE_LABELS,
} from '@soap-studio/types';
import {
  Button,
  Card,
  FormLabel,
  Input,
  Select,
  Textarea,
} from '@soap-studio/ui';

import { PixelTrashIcon } from '@/components/layout/PixelActionIcons';

import type {
  Difficulty,
  Ingredient,
  ProcessType,
  Recipe,
} from '@soap-studio/types';

interface Props {
  action: (formData: FormData) => Promise<void>;
  defaultValues?: Recipe;
  allIngredients: Ingredient[];
  submitLabel?: string;
}

// 재료 행 상태
interface IngredientRow {
  ingredientId: string;
  // 드롭다운 미선택 시 신규 등록할 재료명
  newIngredientName: string;
  groupLabel: string;
  // isRange=false: 고정값 모드, isRange=true: 범위 모드
  isRange: boolean;
  amount: string;
  amountMin: string;
  amountMax: string;
  // 선택/신규 재료의 단위 (g / ml / ea)
  unit: string;
}

// 대체재료 행 상태
interface SubstituteRow {
  originalIngredientId: string;
  substituteIngredientId: string;
  // 신규 등록할 대체 재료명 (substituteIngredientId가 없을 때 사용)
  newSubIngredientName: string;
  newSubIngredientUnit: string;
  memo: string;
}

/**
 * @component
 * @description 레시피 생성/수정 폼. 재료 동적 추가/삭제 및 재료 검색 포함
 * @param {(formData: FormData) => Promise<void>} props.action - 폼 제출 서버 액션
 * @param {Recipe} props.defaultValues - 수정 시 기본값
 * @param {Ingredient[]} props.allIngredients - 재료 검색용 전체 재료 목록
 * @param {string} props.submitLabel - 제출 버튼 레이블
 */
export default function RecipeForm({
  action,
  defaultValues,
  allIngredients,
  submitLabel = '저장하기',
}: Props) {
  // 재료 행 초기값 세팅
  const [ingredientRows, setIngredientRows] = useState<IngredientRow[]>(() => {
    if (!defaultValues?.ingredients.length) return [];
    return defaultValues.ingredients.map((ing) => {
      const found = allIngredients.find((i) => i.id === ing.ingredientId);
      // 재료 category에서 그룹 레이블 파생 (DB에 저장하지 않음)
      const groupLabel = found
        ? INGREDIENT_CATEGORY_LABELS[found.category]
        : '';
      const isRange = ing.amountMin != null || ing.amountMax != null;
      return {
        ingredientId: ing.ingredientId,
        newIngredientName: '',
        groupLabel,
        isRange,
        amount: ing.fixedAmount != null ? String(ing.fixedAmount) : '',
        amountMin: ing.amountMin != null ? String(ing.amountMin) : '',
        amountMax: ing.amountMax != null ? String(ing.amountMax) : '',
        unit: found?.unit ?? '',
      };
    });
  });

  // 대체재료 행 초기값
  const [substituteRows, setSubstituteRows] = useState<SubstituteRow[]>(() => {
    if (!defaultValues?.substitutes?.length) return [];
    return defaultValues.substitutes.map((sub) => ({
      originalIngredientId: sub.originalIngredientId,
      substituteIngredientId: sub.substituteIngredientId,
      newSubIngredientName: '',
      newSubIngredientUnit: '',
      memo: sub.memo ?? '',
    }));
  });

  // 재료 검색어
  const [ingSearches, setIngSearches] = useState<string[]>(() => {
    if (!defaultValues?.ingredients.length) return [];
    return defaultValues.ingredients.map((ing) => {
      const found = allIngredients.find((i) => i.id === ing.ingredientId);
      return found?.name ?? '';
    });
  });

  // 대체재료 검색어
  const [origSearches, setOrigSearches] = useState<string[]>(
    () =>
      defaultValues?.substitutes?.map((sub) => {
        const found = allIngredients.find(
          (i) => i.id === sub.originalIngredientId,
        );
        return found?.name ?? '';
      }) ?? [],
  );
  const [subSearches, setSubSearches] = useState<string[]>(
    () =>
      defaultValues?.substitutes?.map((sub) => {
        const found = allIngredients.find(
          (i) => i.id === sub.substituteIngredientId,
        );
        return found?.name ?? '';
      }) ?? [],
  );

  // 대체재료 섹션 펼치기 토글
  const [showSubstitutes, setShowSubstitutes] = useState(
    (defaultValues?.substitutes?.length ?? 0) > 0,
  );

  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();

  // ─── 재료 조작 ────────────────────────────────────────────────────────────

  function addIngredientRow() {
    setIngredientRows((prev) => [
      ...prev,
      {
        ingredientId: '',
        newIngredientName: '',
        groupLabel: '',
        isRange: false,
        amount: '',
        amountMin: '',
        amountMax: '',
        unit: '',
      },
    ]);
    setIngSearches((prev) => [...prev, '']);
  }

  function removeIngredientRow(idx: number) {
    setIngredientRows((prev) => prev.filter((_, i) => i !== idx));
    setIngSearches((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateIngredientRow(idx: number, patch: Partial<IngredientRow>) {
    setIngredientRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row)),
    );
  }

  // ─── 대체재료 조작 ────────────────────────────────────────────────────────

  function addSubstituteRow() {
    setSubstituteRows((prev) => [
      ...prev,
      {
        originalIngredientId: '',
        substituteIngredientId: '',
        newSubIngredientName: '',
        newSubIngredientUnit: '',
        memo: '',
      },
    ]);
    setOrigSearches((prev) => [...prev, '']);
    setSubSearches((prev) => [...prev, '']);
  }

  function removeSubstituteRow(idx: number) {
    setSubstituteRows((prev) => prev.filter((_, i) => i !== idx));
    setOrigSearches((prev) => prev.filter((_, i) => i !== idx));
    setSubSearches((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateSubstituteRow(idx: number, patch: Partial<SubstituteRow>) {
    setSubstituteRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row)),
    );
  }

  // ─── 제출 핸들러 ──────────────────────────────────────────────────────────

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    // 기존 재료(ingredientId 있음) + 신규 재료(newIngredientName 있음) 통합 직렬화
    // 서버 액션에서 신규 재료를 먼저 생성 후 ID를 확보함
    const ingredients = ingredientRows
      .filter((row) => row.ingredientId || row.newIngredientName)
      .map((row) => ({
        ingredientId: row.ingredientId || undefined,
        newIngredientName: row.newIngredientName || undefined,
        newIngredientUnit: row.newIngredientName ? row.unit || 'g' : undefined,
        fixedAmount:
          !row.isRange && row.amount ? Number(row.amount) : undefined,
        amountMin:
          row.isRange && row.amountMin ? Number(row.amountMin) : undefined,
        amountMax:
          row.isRange && row.amountMax ? Number(row.amountMax) : undefined,
        isOptional: false,
      }));

    const substitutes = substituteRows
      .filter(
        (row) =>
          row.originalIngredientId &&
          (row.substituteIngredientId || row.newSubIngredientName),
      )
      .map((row) => ({
        originalIngredientId: row.originalIngredientId,
        substituteIngredientId: row.substituteIngredientId || undefined,
        newSubIngredientName: row.newSubIngredientName || undefined,
        newSubIngredientUnit: row.newSubIngredientName
          ? row.newSubIngredientUnit || 'g'
          : undefined,
        memo: row.memo || undefined,
      }));

    formData.set('ingredients', JSON.stringify(ingredients));
    formData.set('substitutes', JSON.stringify(substitutes));

    startTransition(async () => {
      await action(formData);
    });
  }

  // ─── 재료 자동완성 필터 ───────────────────────────────────────────────────

  function filterIngredients(search: string): Ingredient[] {
    if (!search.trim()) return allIngredients.slice(0, 8);
    const lower = search.toLowerCase();
    return allIngredients
      .filter((i) => i.name.toLowerCase().includes(lower))
      .slice(0, 8);
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* ── 기본 정보 ── */}
      <Card className="flex flex-col gap-4 p-4">
        <h2 className="text-xs font-bold text-[#3A2518]">▸ 기본 정보</h2>

        <div className="grid grid-cols-2 gap-3 [&>*]:min-w-0">
          {/* 레시피명 */}
          <div className="col-span-2">
            <FormLabel variant="sm">레시피명 *</FormLabel>
            <Input
              name="name"
              required
              defaultValue={defaultValues?.name}
              className="w-full"
              placeholder="예: 병풀 더블 약산성비누"
            />
          </div>

          {/* 캐치프레이즈 */}
          <div className="col-span-2">
            <FormLabel variant="sm">캐치프레이즈</FormLabel>
            <Input
              name="catchphrase"
              defaultValue={defaultValues?.catchphrase}
              className="w-full"
              placeholder="예: 뾰드득 금지, 수분남기는 세안 ~"
            />
          </div>

          {/* 제조 방식 */}
          <div>
            <FormLabel variant="sm">제조 방식 *</FormLabel>
            <Select
              name="processType"
              required
              defaultValue={defaultValues?.processType ?? 'mp'}
              className="w-full"
            >
              {(
                Object.entries(PROCESS_TYPE_LABELS) as [ProcessType, string][]
              ).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </Select>
          </div>

          {/* 제품 유형 */}
          <div>
            <FormLabel variant="sm">제품 유형 *</FormLabel>
            <Input
              name="productType"
              required
              defaultValue={defaultValues?.productType}
              className="w-full"
              placeholder="예: 비누, 샴푸바, 물비누"
            />
          </div>

          {/* 배치 크기 */}
          <div>
            <FormLabel variant="sm">배치 크기 (g) *</FormLabel>
            <Input
              name="batchSize"
              type="number"
              required
              min={1}
              defaultValue={defaultValues?.batchSize}
              className="w-full"
              placeholder="예: 540"
            />
          </div>

          {/* 난이도 */}
          <div>
            <FormLabel variant="sm">난이도</FormLabel>
            <Select
              name="difficulty"
              defaultValue={defaultValues?.difficulty ?? ''}
              className="w-full"
            >
              <option value="">선택 안 함</option>
              {(
                Object.entries(DIFFICULTY_LABELS) as [Difficulty, string][]
              ).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </Select>
          </div>

          {/* 소요 시간 */}
          <div>
            <FormLabel variant="sm">소요 시간</FormLabel>
            <Input
              name="timeRequired"
              defaultValue={defaultValues?.timeRequired}
              className="w-full"
              placeholder="예: 1시간, 30분"
            />
          </div>

          {/* 보관 방법 */}
          <div>
            <FormLabel variant="sm">보관 방법</FormLabel>
            <Input
              name="storageLocation"
              defaultValue={defaultValues?.storageLocation}
              className="w-full"
              placeholder="예: 상온, 한 달"
            />
          </div>

          {/* 가열 필요 */}
          <div className="col-span-2 flex items-center gap-3">
            <label className="text-xs font-bold text-[#3A2518]">
              가열 필요
            </label>
            <div className="flex gap-3 text-[#3A2518]">
              <label className="flex items-center gap-1.5 text-xs">
                <input
                  type="radio"
                  name="needsHeating"
                  value="true"
                  defaultChecked={defaultValues?.needsHeating === true}
                />
                예
              </label>
              <label className="flex items-center gap-1.5 text-xs">
                <input
                  type="radio"
                  name="needsHeating"
                  value="false"
                  defaultChecked={defaultValues?.needsHeating !== true}
                />
                아니오
              </label>
            </div>
          </div>

          {/* 적합 피부 */}
          <div className="col-span-2">
            <FormLabel variant="sm">적합 피부 (쉼표 구분)</FormLabel>
            <Input
              name="skinType"
              defaultValue={defaultValues?.skinType?.join(', ')}
              className="w-full"
              placeholder="예: 모든 피부, 지성, 트러블"
            />
          </div>

          {/* 준비물 */}
          <div className="col-span-2">
            <FormLabel variant="sm">준비물 (줄바꿈 구분)</FormLabel>
            <Textarea
              name="tools"
              rows={3}
              defaultValue={defaultValues?.tools?.join('\n')}
              className="resize-none"
              placeholder={'저울\n아로마베이스70\n비누칼'}
            />
          </div>

          {/* 메모 */}
          <div className="col-span-2">
            <FormLabel variant="sm">메모</FormLabel>
            <Textarea
              name="memo"
              rows={2}
              defaultValue={defaultValues?.memo}
              className="resize-none"
            />
          </div>
        </div>
      </Card>

      {/* ── 재료 목록 ── */}
      <Card className="flex flex-col gap-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-[#3A2518]">
            ▸ 재료 목록{' '}
            <span className="ml-1 font-normal text-[#7A5641]">
              ({ingredientRows.length}개)
            </span>
          </h2>
          <button
            type="button"
            onClick={addIngredientRow}
            className="px-btn flex items-center gap-1 bg-[#FBF3E0] px-2.5 py-1 text-xs font-bold text-[#3A2518] hover:bg-[#FCE7F3]"
          >
            <Plus size={12} />
            재료 추가
          </button>
        </div>

        {ingredientRows.length === 0 && (
          <p className="py-4 text-center text-xs text-[#7A5641]">
            재료를 추가해주세요.
          </p>
        )}

        {ingredientRows.map((row, idx) => (
          <IngredientRowItem
            key={idx}
            row={row}
            search={ingSearches[idx] ?? ''}
            suggestions={filterIngredients(ingSearches[idx] ?? '')}
            canAddNew={
              (ingSearches[idx]?.trim().length ?? 0) > 0 &&
              !allIngredients.some((i) => i.name === ingSearches[idx]?.trim())
            }
            onSearchChange={(val) => {
              setIngSearches((prev) =>
                prev.map((s, i) => (i === idx ? val : s)),
              );
              // 검색어 수정 시 이전 선택/신규 재료 초기화
              updateIngredientRow(idx, {
                ingredientId: '',
                newIngredientName: '',
                groupLabel: '',
                unit: '',
              });
            }}
            onSelectIngredient={(ing) => {
              updateIngredientRow(idx, {
                ingredientId: ing.id,
                groupLabel: INGREDIENT_CATEGORY_LABELS[ing.category],
                unit: ing.unit,
              });
              setIngSearches((prev) =>
                prev.map((s, i) => (i === idx ? ing.name : s)),
              );
            }}
            onAddNew={(name) => {
              updateIngredientRow(idx, {
                newIngredientName: name,
                ingredientId: '',
                groupLabel: '',
                unit: 'g',
              });
              setIngSearches((prev) =>
                prev.map((s, i) => (i === idx ? name : s)),
              );
            }}
            onChange={(patch) => updateIngredientRow(idx, patch)}
            onRemove={() => removeIngredientRow(idx)}
          />
        ))}
      </Card>

      {/* ── 대체재료 ── */}
      <Card className="flex flex-col gap-3 p-4">
        <button
          type="button"
          onClick={() => setShowSubstitutes((v) => !v)}
          className="flex w-full items-center justify-between"
        >
          <h2 className="text-xs font-bold text-[#3A2518]">
            ▸ 대체재료{' '}
            <span className="ml-1 font-normal text-[#7A5641]">
              ({substituteRows.length}개)
            </span>
          </h2>
          {showSubstitutes ? (
            <ChevronUp size={14} className="text-[#7A5641]" />
          ) : (
            <ChevronDown size={14} className="text-[#7A5641]" />
          )}
        </button>

        {showSubstitutes && (
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={addSubstituteRow}
              className="px-btn flex self-start items-center gap-1 bg-[#FBF3E0] px-2.5 py-1 text-xs font-bold text-[#3A2518] hover:bg-[#FCE7F3]"
            >
              <Plus size={12} />
              대체재료 추가
            </button>

            {substituteRows.map((row, idx) => {
              // 원본 재료 후보: 현재 레시피에 등록된 재료(ID 확정된 것)만
              const origCandidates = ingredientRows
                .filter((r) => r.ingredientId)
                .map((r) => allIngredients.find((i) => i.id === r.ingredientId))
                .filter((i): i is Ingredient => i !== undefined);

              const subSearch = subSearches[idx] ?? '';

              return (
                <SubstituteRowItem
                  key={idx}
                  row={row}
                  origSearch={origSearches[idx] ?? ''}
                  subSearch={subSearch}
                  origSuggestions={origCandidates}
                  subSuggestions={allIngredients}
                  canAddNewSub={
                    subSearch.trim().length > 0 &&
                    !allIngredients.some((i) => i.name === subSearch.trim())
                  }
                  onOrigSearchChange={(val) => {
                    setOrigSearches((prev) =>
                      prev.map((s, i) => (i === idx ? val : s)),
                    );
                    updateSubstituteRow(idx, { originalIngredientId: '' });
                  }}
                  onSubSearchChange={(val) => {
                    setSubSearches((prev) =>
                      prev.map((s, i) => (i === idx ? val : s)),
                    );
                    updateSubstituteRow(idx, {
                      substituteIngredientId: '',
                      newSubIngredientName: '',
                      newSubIngredientUnit: '',
                    });
                  }}
                  onSelectOrig={(ing) => {
                    updateSubstituteRow(idx, { originalIngredientId: ing.id });
                    setOrigSearches((prev) =>
                      prev.map((s, i) => (i === idx ? ing.name : s)),
                    );
                  }}
                  onSelectSub={(ing) => {
                    updateSubstituteRow(idx, {
                      substituteIngredientId: ing.id,
                      newSubIngredientName: '',
                      newSubIngredientUnit: '',
                    });
                    setSubSearches((prev) =>
                      prev.map((s, i) => (i === idx ? ing.name : s)),
                    );
                  }}
                  onAddNewSub={(name) => {
                    updateSubstituteRow(idx, {
                      newSubIngredientName: name,
                      newSubIngredientUnit: 'g',
                      substituteIngredientId: '',
                    });
                    setSubSearches((prev) =>
                      prev.map((s, i) => (i === idx ? name : s)),
                    );
                  }}
                  onChange={(patch) => updateSubstituteRow(idx, patch)}
                  onRemove={() => removeSubstituteRow(idx)}
                />
              );
            })}
          </div>
        )}
      </Card>

      {/* ── 제출 버튼 ── */}
      <Button type="submit" disabled={isPending} className="mt-1 w-full">
        {isPending ? '저장 중...' : submitLabel}
      </Button>
    </form>
  );
}

// ─── 재료 행 서브컴포넌트 ──────────────────────────────────────────────────────

interface IngredientRowItemProps {
  row: IngredientRow;
  search: string;
  suggestions: Ingredient[];
  canAddNew: boolean;
  onSearchChange: (val: string) => void;
  onSelectIngredient: (ing: Ingredient) => void;
  onAddNew: (name: string) => void;
  onChange: (patch: Partial<IngredientRow>) => void;
  onRemove: () => void;
}

// 고정/범위 모드 토글 버튼 스타일
const modeTabClass = (active: boolean) =>
  `px-2 py-0.5 text-[11px] font-bold transition ${
    active
      ? 'bg-[#5C3D2E] text-[#FFFDF7]'
      : 'bg-[#FFFDF7] text-[#7A5641] hover:bg-[#EFE2C6]'
  }`;

/**
 * @component
 * @description 레시피 재료 한 행. 재료 검색 + 용량 입력 포함
 */
function IngredientRowItem({
  row,
  search,
  suggestions,
  canAddNew,
  onSearchChange,
  onSelectIngredient,
  onAddNew,
  onChange,
  onRemove,
}: IngredientRowItemProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const isNew = !!row.newIngredientName;

  return (
    <div className="flex flex-col gap-2 border-2 border-[#D6C2A3] bg-[#FBF3E0] p-3">
      {/* 1행: 재료 검색(또는 신규 확정 표시) + 삭제 */}
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          {isNew ? (
            // 신규 재료 확정 상태 — 이름 고정 표시
            <div className="flex items-center gap-2 border-2 border-[#D97706] bg-[#FFFBEB] px-2.5 py-1.5">
              <span className="shrink-0 border border-[#3A2518] bg-[#D97706] px-1.5 py-0.5 text-[10px] font-bold text-[#FFFDF7]">
                신규
              </span>
              <span className="min-w-0 flex-1 truncate text-xs font-bold text-[#3A2518]">
                {row.newIngredientName}
              </span>
              <button
                type="button"
                onMouseDown={() => {
                  onChange({ newIngredientName: '', unit: '' });
                  onSearchChange('');
                }}
                className="shrink-0 text-[#7A5641] hover:text-[#3A2518]"
              >
                ×
              </button>
            </div>
          ) : (
            // 일반 검색 상태
            <>
              <Input
                variant="sm"
                type="text"
                value={search}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
                placeholder="재료 검색..."
                className="w-full"
              />
              {showDropdown && (suggestions.length > 0 || canAddNew) && (
                <ul className="absolute z-50 mt-1 w-full border-2 border-[#4A3222] bg-[#FFFDF7] shadow-lg">
                  {suggestions.map((ing) => (
                    <li
                      key={ing.id}
                      onMouseDown={() => onSelectIngredient(ing)}
                      className="cursor-pointer px-3 py-2 text-xs text-[#3A2518] hover:bg-[#FCE7F3]"
                    >
                      <span className="font-bold">{ing.name}</span>
                      <span className="ml-1.5 text-[#7A5641]">
                        ({ing.unit})
                      </span>
                    </li>
                  ))}
                  {canAddNew && (
                    <li
                      onMouseDown={() => onAddNew(search.trim())}
                      className="cursor-pointer border-t border-dashed border-[#D6C2A3] px-3 py-2 text-xs font-bold text-[#D97706] hover:bg-[#FFFBEB]"
                    >
                      + 새로 추가: <span>{search.trim()}</span>
                    </li>
                  )}
                </ul>
              )}
            </>
          )}
        </div>
        <button
          type="button"
          onClick={onRemove}
          title="삭제"
          aria-label="재료 행 삭제"
          className="px-btn flex h-7 w-7 shrink-0 items-center justify-center border-[#9F1239] bg-[#FFF1F3] text-[#E11D48] hover:bg-[#FFE4E6]"
        >
          <PixelTrashIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 2행: 그룹 태그 · 고정/범위 토글 · 용량 입력 */}
      <div className="flex flex-wrap items-center gap-2">
        {row.groupLabel && (
          <span className="shrink-0 border border-[#4A3222] bg-[#FFFDF7] px-2 py-0.5 text-[11px] font-bold text-[#5C3D2E]">
            {row.groupLabel}
          </span>
        )}

        {/* 고정 / 범위 토글 */}
        <div className="flex shrink-0 border-2 border-[#4A3222]">
          <button
            type="button"
            className={modeTabClass(!row.isRange)}
            onClick={() => onChange({ isRange: false })}
          >
            고정
          </button>
          <button
            type="button"
            className={modeTabClass(row.isRange)}
            onClick={() => onChange({ isRange: true })}
          >
            범위
          </button>
        </div>

        {/* 용량 입력 — 고정 또는 범위 */}
        {row.isRange ? (
          <div className="flex shrink-0 items-center gap-1">
            <Input
              variant="sm"
              type="number"
              value={row.amountMin}
              onChange={(e) => onChange({ amountMin: e.target.value })}
              className="w-16"
              placeholder="최소"
              step="0.01"
            />
            <span className="text-xs font-bold text-[#7A5641]">~</span>
            <Input
              variant="sm"
              type="number"
              value={row.amountMax}
              onChange={(e) => onChange({ amountMax: e.target.value })}
              className="w-16"
              placeholder="최대"
              step="0.01"
            />
            {isNew ? (
              <Select
                variant="sm"
                value={row.unit || 'g'}
                onChange={(e) => onChange({ unit: e.target.value })}
              >
                <option value="g">g</option>
                <option value="ml">ml</option>
                <option value="ea">ea</option>
              </Select>
            ) : (
              row.unit && (
                <span className="text-xs font-bold text-[#7A5641]">
                  {row.unit}
                </span>
              )
            )}
          </div>
        ) : (
          <div className="flex shrink-0 items-center gap-1">
            <Input
              variant="sm"
              type="number"
              value={row.amount}
              onChange={(e) => onChange({ amount: e.target.value })}
              className="w-20"
              placeholder="용량"
              step="0.01"
            />
            {isNew ? (
              <Select
                variant="sm"
                value={row.unit || 'g'}
                onChange={(e) => onChange({ unit: e.target.value })}
              >
                <option value="g">g</option>
                <option value="ml">ml</option>
                <option value="ea">ea</option>
              </Select>
            ) : (
              row.unit && (
                <span className="text-xs font-bold text-[#7A5641]">
                  {row.unit}
                </span>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── 대체재료 행 서브컴포넌트 ─────────────────────────────────────────────────

interface SubstituteRowItemProps {
  row: SubstituteRow;
  origSearch: string;
  subSearch: string;
  // 원본 재료 후보: 현재 레시피에 등록된 재료만
  origSuggestions: Ingredient[];
  // 대체 재료 후보: 전체 재료
  subSuggestions: Ingredient[];
  canAddNewSub: boolean;
  onOrigSearchChange: (val: string) => void;
  onSubSearchChange: (val: string) => void;
  onSelectOrig: (ing: Ingredient) => void;
  onSelectSub: (ing: Ingredient) => void;
  onAddNewSub: (name: string) => void;
  onChange: (patch: Partial<SubstituteRow>) => void;
  onRemove: () => void;
}

/**
 * @component
 * @description 레시피 대체재료 한 행. 원본 재료(레시피 내 재료만) → 대체 재료(신규 추가 가능) 검색 포함
 */
function SubstituteRowItem({
  row,
  origSearch,
  subSearch,
  origSuggestions,
  subSuggestions,
  canAddNewSub,
  onOrigSearchChange,
  onSubSearchChange,
  onSelectOrig,
  onSelectSub,
  onAddNewSub,
  onChange,
  onRemove,
}: SubstituteRowItemProps) {
  const [showOrig, setShowOrig] = useState(false);
  const [showSub, setShowSub] = useState(false);
  const isNewSub = !!row.newSubIngredientName;

  const filterOrig = (search: string) => {
    if (!search.trim()) return origSuggestions.slice(0, 6);
    const lower = search.toLowerCase();
    return origSuggestions
      .filter((i) => i.name.toLowerCase().includes(lower))
      .slice(0, 6);
  };

  const filterSub = (search: string) => {
    if (!search.trim()) return subSuggestions.slice(0, 6);
    const lower = search.toLowerCase();
    return subSuggestions
      .filter((i) => i.name.toLowerCase().includes(lower))
      .slice(0, 6);
  };

  return (
    <div className="flex flex-col gap-2 border-2 border-[#D6C2A3] bg-[#FBF3E0] p-3">
      {/* 원본 재료 + 대체 재료: 모바일 세로 / md 이상 가로 */}
      <div className="flex flex-col gap-2 md:flex-row md:items-start">
        {/* 원본 재료: 현재 레시피 재료 목록에서만 선택 */}
        <div className="relative min-w-0 flex-1">
          <label className="mb-1 block text-[11px] font-bold text-[#5C3D2E]">
            원본 재료 (레시피 내)
          </label>
          <Input
            variant="sm"
            type="text"
            value={origSearch}
            onChange={(e) => {
              onOrigSearchChange(e.target.value);
              setShowOrig(true);
            }}
            onFocus={() => setShowOrig(true)}
            onBlur={() => setTimeout(() => setShowOrig(false), 150)}
            placeholder="레시피 재료 검색..."
            className="w-full"
          />
          {showOrig && filterOrig(origSearch).length > 0 && (
            <ul className="absolute z-10 mt-1 w-full border-2 border-[#4A3222] bg-[#FFFDF7] shadow-lg">
              {filterOrig(origSearch).map((ing) => (
                <li
                  key={ing.id}
                  onMouseDown={() => onSelectOrig(ing)}
                  className="cursor-pointer px-3 py-2 text-xs text-[#3A2518] hover:bg-[#FCE7F3]"
                >
                  {ing.name}
                </li>
              ))}
            </ul>
          )}
        </div>

        <span className="hidden shrink-0 font-bold text-[#7A5641] md:mt-6 md:block">
          →
        </span>

        {/* 대체 재료: 전체 재료 + 신규 추가 가능 */}
        <div className="relative min-w-0 flex-1">
          <label className="mb-1 block text-[11px] font-bold text-[#5C3D2E]">
            → 대체 재료
          </label>
          {isNewSub ? (
            <div className="flex items-center gap-2 border-2 border-[#D97706] bg-[#FFFBEB] px-2.5 py-1.5">
              <span className="shrink-0 border border-[#3A2518] bg-[#D97706] px-1.5 py-0.5 text-[10px] font-bold text-[#FFFDF7]">
                신규
              </span>
              <span className="min-w-0 flex-1 truncate text-xs font-bold text-[#3A2518]">
                {row.newSubIngredientName}
              </span>
              <Select
                variant="sm"
                value={row.newSubIngredientUnit || 'g'}
                onChange={(e) =>
                  onChange({ newSubIngredientUnit: e.target.value })
                }
                className="w-auto"
              >
                <option value="g">g</option>
                <option value="ml">ml</option>
                <option value="ea">ea</option>
              </Select>
              <button
                type="button"
                onMouseDown={() => {
                  onChange({
                    newSubIngredientName: '',
                    newSubIngredientUnit: '',
                  });
                  onSubSearchChange('');
                }}
                className="shrink-0 text-[#7A5641] hover:text-[#3A2518]"
              >
                ×
              </button>
            </div>
          ) : (
            <>
              <Input
                variant="sm"
                type="text"
                value={subSearch}
                onChange={(e) => {
                  onSubSearchChange(e.target.value);
                  setShowSub(true);
                }}
                onFocus={() => setShowSub(true)}
                onBlur={() => setTimeout(() => setShowSub(false), 150)}
                placeholder="검색..."
                className="w-full"
              />
              {showSub && (filterSub(subSearch).length > 0 || canAddNewSub) && (
                <ul className="absolute z-10 mt-1 w-full border-2 border-[#4A3222] bg-[#FFFDF7] shadow-lg">
                  {filterSub(subSearch).map((ing) => (
                    <li
                      key={ing.id}
                      onMouseDown={() => onSelectSub(ing)}
                      className="cursor-pointer px-3 py-2 text-xs text-[#3A2518] hover:bg-[#FCE7F3]"
                    >
                      {ing.name}
                    </li>
                  ))}
                  {canAddNewSub && (
                    <li
                      onMouseDown={() => onAddNewSub(subSearch.trim())}
                      className="cursor-pointer border-t border-dashed border-[#D6C2A3] px-3 py-2 text-xs font-bold text-[#D97706] hover:bg-[#FFFBEB]"
                    >
                      + 새로 추가: <span>{subSearch.trim()}</span>
                    </li>
                  )}
                </ul>
              )}
            </>
          )}
        </div>
      </div>

      {/* 메모 + 삭제 버튼 */}
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <label className="mb-1 block text-[11px] font-bold text-[#5C3D2E]">
            메모
          </label>
          <Input
            variant="sm"
            type="text"
            value={row.memo}
            onChange={(e) => onChange({ memo: e.target.value })}
            placeholder="대체 이유"
            className="w-full"
          />
        </div>
        <button
          type="button"
          onClick={onRemove}
          title="삭제"
          aria-label="대체재료 행 삭제"
          className="px-btn flex h-7 w-7 shrink-0 items-center justify-center border-[#9F1239] bg-[#FFF1F3] text-[#E11D48] hover:bg-[#FFE4E6]"
        >
          <PixelTrashIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
