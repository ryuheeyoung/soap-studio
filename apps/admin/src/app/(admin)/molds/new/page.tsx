import Link from 'next/link';

import { ChevronLeft } from 'lucide-react';

import MoldForm from '@/components/molds/MoldForm';
import { createMoldAction } from '@/lib/actions/molds';

/**
 * @component
 * @description 몰드 추가 페이지
 */
export default function NewMoldPage() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <Link
        href="/molds"
        className="flex w-fit items-center gap-1 text-xs font-bold text-[#7A5641] transition hover:text-[#BE185D]"
      >
        <ChevronLeft size={16} />
        몰드 목록
      </Link>

      <h1 className="text-lg font-bold text-[#3A2518]">몰드 추가</h1>

      <div className="px-box max-w-md p-5">
        <MoldForm action={createMoldAction} submitLabel="추가하기" />
      </div>
    </div>
  );
}
