'use client';

import { useActionState, useState } from 'react';

import { Plus } from 'lucide-react';

import {
  INGREDIENT_CATEGORY_OPTIONS,
  INGREDIENT_UNIT_OPTIONS,
} from '@soap-studio/types';
import { Button, FormLabel, Input, Select, Textarea } from '@soap-studio/ui';

import { PixelTrashIcon } from '@/components/layout/PixelActionIcons';

import type { Ingredient } from '@soap-studio/types';

// 폼 내 구매옵션 행 타입 (key는 클라이언트 임시 식별자)
interface OptionRow {
  key: string;
  size: string;
}

interface Props {
  action: (formData: FormData) => Promise<void>;
  defaultValues?: Partial<Ingredient>;
  submitLabel: string;
}

/**
 * @component
 * @description 재료 추가/수정 공용 폼. 기본 정보 및 구매옵션 동적 목록 포함
 * @param {Function} props.action - 폼 제출 시 실행할 Server Action
 * @param {Partial<Ingredient>} props.defaultValues - 수정 시 기존 값
 * @param {string} props.submitLabel - 제출 버튼 텍스트
 */
export default function IngredientForm({
  action,
  defaultValues,
  submitLabel,
}: Props) {
  // 현재 선택된 단위 (구매옵션 표시에 사용)
  const [unit, setUnit] = useState<string>(defaultValues?.unit ?? 'g');

  // 구매옵션 행 상태 (기존 값으로 초기화)
  const [options, setOptions] = useState<OptionRow[]>(
    () =>
      defaultValues?.purchaseOptions?.map((o) => ({
        key: o.id,
        size: String(o.size),
      })) ?? [],
  );

  const [_state, formAction, isPending] = useActionState(
    async (_prev: unknown, formData: FormData) => {
      // size만으로 label 자동 생성 ("30ml", "500g" 등)
      const currentUnit = formData.get('unit') as string;
      formData.set(
        'purchaseOptions',
        JSON.stringify(
          options.map((o) => ({
            label: `${o.size}${currentUnit}`,
            size: o.size,
          })),
        ),
      );
      await action(formData);
    },
    null,
  );

  function addOption() {
    setOptions((prev) => [...prev, { key: crypto.randomUUID(), size: '' }]);
  }

  function removeOption(key: string) {
    setOptions((prev) => prev.filter((o) => o.key !== key));
  }

  function updateSize(key: string, value: string) {
    setOptions((prev) =>
      prev.map((o) => (o.key === key ? { ...o, size: value } : o)),
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {/* 재료명 */}
      <div className="flex flex-col gap-1.5">
        <FormLabel htmlFor="name">
          재료명 <span className="text-red-500">*</span>
        </FormLabel>
        <Input
          id="name"
          name="name"
          type="text"
          required
          defaultValue={defaultValues?.name}
          placeholder="예: 판테놀"
        />
      </div>

      {/* 카테고리 */}
      <div className="flex flex-col gap-1.5">
        <FormLabel htmlFor="category">
          카테고리 <span className="text-red-500">*</span>
        </FormLabel>
        <Select
          id="category"
          name="category"
          required
          defaultValue={defaultValues?.category ?? ''}
        >
          <option value="" disabled>
            카테고리 선택
          </option>
          {INGREDIENT_CATEGORY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Select>
      </div>

      {/* 단위 + 현재 재고 */}
      <div className="flex gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <FormLabel htmlFor="unit">
            단위 <span className="text-red-500">*</span>
          </FormLabel>
          <Select
            id="unit"
            name="unit"
            required
            defaultValue={defaultValues?.unit ?? 'g'}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full"
          >
            {INGREDIENT_UNIT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <FormLabel htmlFor="stock">현재 재고</FormLabel>
          <Input
            id="stock"
            name="stock"
            type="number"
            min="0"
            step="0.1"
            defaultValue={defaultValues?.stock ?? 0}
            className="w-full"
          />
        </div>
      </div>

      {/* 구매 옵션 */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#3A2518]">구매 옵션</span>
          <Button type="button" variant="text" onClick={addOption}>
            <Plus size={13} />
            옵션 추가
          </Button>
        </div>

        {options.length === 0 ? (
          <p className="border-2 border-dashed border-[#D6C2A3] bg-[#FBF3E0] px-3 py-3 text-center text-xs text-[#7A5641]">
            구매 옵션 없음
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {options.map((opt) => (
              <li key={opt.key} className="flex items-center gap-2">
                <Input
                  type="number"
                  value={opt.size}
                  onChange={(e) => updateSize(opt.key, e.target.value)}
                  placeholder="0"
                  min="0"
                  step="any"
                  className="w-28"
                />
                <span className="text-xs font-bold text-[#7A5641]">{unit}</span>
                <button
                  type="button"
                  onClick={() => removeOption(opt.key)}
                  title="삭제"
                  aria-label="구매 옵션 삭제"
                  className="px-btn ml-auto flex h-7 w-7 items-center justify-center border-[#9F1239] bg-[#FFF1F3] text-[#E11D48] hover:bg-[#FFE4E6]"
                >
                  <PixelTrashIcon className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="text-[11px] text-[#7A5641]">
          구매 가능한 용량 단위를 추가하세요. 예: 30, 50, 100 ({unit})
        </p>
      </div>

      {/* 메모 */}
      <div className="flex flex-col gap-1.5">
        <FormLabel htmlFor="memo">메모</FormLabel>
        <Textarea
          id="memo"
          name="memo"
          rows={2}
          defaultValue={defaultValues?.memo}
          placeholder="보관 방법, 구매처 등 자유롭게 입력"
        />
      </div>

      <Button type="submit" disabled={isPending} className="mt-1 w-full">
        {isPending ? '저장 중...' : submitLabel}
      </Button>
    </form>
  );
}
