import { unstable_noStore as noStore } from 'next/cache';
import Link from 'next/link';

import { Layers, Plus } from 'lucide-react';

import { getAllMolds } from '@soap-studio/db/queries/molds';

import MoldsTable from '@/components/molds/MoldsTable';

/**
 * @component
 * @description 몰드 목록 페이지. 이름 검색 및 형태 필터, 추가/수정/삭제 제공
 */
export default async function MoldsPage() {
  noStore();
  const molds = await getAllMolds();

  return (
    <div className="flex flex-col gap-5 p-4 md:p-6">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold text-[#3A2518]">몰드 관리</h1>
        <Link
          href="/molds/new"
          className="px-btn flex items-center gap-1.5 bg-[#EC4899] px-3 py-2 text-xs font-bold text-[#FFFDF7] hover:bg-[#DB2777]"
        >
          <Plus size={14} />
          몰드 추가
        </Link>
      </div>

      {molds.length === 0 ? (
        <div className="px-box flex flex-col items-center gap-3 py-14 text-center">
          <Layers size={30} className="text-[#9A7A5E]" />
          <p className="text-xs text-[#7A5641]">등록된 몰드가 없어요.</p>
          <Link
            href="/molds/new"
            className="text-xs font-bold text-[#BE185D] underline underline-offset-2"
          >
            첫 번째 몰드 추가하기
          </Link>
        </div>
      ) : (
        <MoldsTable molds={molds} />
      )}
    </div>
  );
}
