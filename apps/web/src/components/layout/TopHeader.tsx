import Link from 'next/link';

import { PixelSoapIcon } from '@/components/layout/PixelIcons';

/**
 * @component
 * @description 상단 고정 공방 헤더. 16비트 Soap Studio 간판 표시
 */
export default function TopHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#3A2518] bg-[#5C3D2E] text-[#FFFDF7]">
      <div className="mx-auto flex w-full max-w-2xl items-center justify-center px-3.5 py-2.5">
        <Link href="/" replace className="flex items-center gap-1.5">
          <PixelSoapIcon className="h-4 w-4" />
          <span className="text-xs font-bold tracking-wide text-[#FFE4F1]">
            SOAP STUDIO
          </span>
        </Link>
      </div>
    </header>
  );
}
