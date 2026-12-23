'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { BookOpen, FlaskConical, Layers, LogOut, Menu, X } from 'lucide-react';

import { logoutAction } from '@/app/login/actions';

// 사이드바와 동일한 네비게이션 항목
const NAV_ITEMS = [
  { href: '/ingredients', label: '재료 관리', icon: FlaskConical },
  { href: '/molds', label: '몰드 관리', icon: Layers },
  { href: '/recipes', label: '레시피 관리', icon: BookOpen },
] as const;

/**
 * @component
 * @description 16비트 모바일 전용 상단 우드 헤더 및 슬라이드 드로어 메뉴 (md 이상 숨김)
 */
export default function MobileHeader() {
  // 드로어 열림 상태
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      {/* 모바일 상단 헤더 바 */}
      <header className="flex h-14 shrink-0 items-center border-b-2 border-[#3A2518] bg-[#5C3D2E] px-3.5 text-[#FFFDF7] md:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="border-2 border-[#3A2518] bg-[#4A3222] p-1.5 text-[#EBDDC3] hover:bg-[#6D4C38]"
          aria-label="메뉴 열기"
        >
          <Menu size={18} />
        </button>
        <span className="ml-3 text-xs font-bold tracking-wide text-[#FFE4F1]">
          SOAP STUDIO
        </span>
        <span className="ml-2 border border-[#3A2518] bg-[#FACC15] px-1.5 py-0.5 text-[10px] font-bold text-[#3A2518]">
          ADMIN
        </span>
      </header>

      {/* 드로어 뒷배경 오버레이 */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* 슬라이드 드로어 */}
      <div
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r-2 border-[#3A2518] bg-[#5C3D2E] text-[#FFFDF7] transition-transform duration-200 md:hidden ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b-2 border-[#3A2518] px-4">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold tracking-wide text-[#FFE4F1]">
              SOAP STUDIO
            </span>
            <span className="border border-[#3A2518] bg-[#FACC15] px-1.5 py-0.5 text-[10px] font-bold text-[#3A2518]">
              ADMIN
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="border-2 border-[#3A2518] bg-[#4A3222] p-1 text-[#EBDDC3] hover:bg-[#6D4C38]"
            aria-label="메뉴 닫기"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5 p-3">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-2.5 border-2 px-3 py-2.5 text-xs font-bold transition-colors ${
                  isActive
                    ? 'border-[#FFFDF7] bg-[#EC4899] text-[#FFFDF7] shadow-[inset_0_-2px_0_0_#BE185D]'
                    : 'border-[#3A2518] bg-[#4A3222] text-[#EBDDC3] hover:bg-[#6D4C38]'
                }`}
              >
                <Icon size={15} strokeWidth={isActive ? 2.2 : 1.8} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t-2 border-[#3A2518] p-3">
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-2.5 border-2 border-[#3A2518] bg-[#4A3222] px-3 py-2.5 text-xs font-bold text-[#EBDDC3] transition-colors hover:bg-[#6D4C38] hover:text-[#FFFDF7]"
            >
              <LogOut size={15} strokeWidth={1.8} />
              로그아웃
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
