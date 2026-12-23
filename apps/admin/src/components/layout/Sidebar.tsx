'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { BookOpen, FlaskConical, Layers, LogOut } from 'lucide-react';

import { logoutAction } from '@/app/login/actions';

// 사이드바 네비게이션 메뉴 항목
const NAV_ITEMS = [
  { href: '/ingredients', label: '재료 관리', icon: FlaskConical },
  { href: '/molds', label: '몰드 관리', icon: Layers },
  { href: '/recipes', label: '레시피 관리', icon: BookOpen },
] as const;

/**
 * @component
 * @description 16비트 공방 우드 사이드바 네비게이션. 현재 경로에 따라 핑크 활성 메뉴 표시 및 로그아웃 포함
 */
export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r-2 border-[#3A2518] bg-[#5C3D2E] text-[#FFFDF7] md:flex">
      <div className="flex h-14 items-center gap-1.5 border-b-2 border-[#3A2518] px-4">
        <svg
          className="pixel-svg h-4 w-4 shrink-0"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <rect x="2" y="5" width="12" height="8" fill="#F472B6" />
          <rect x="3" y="4" width="10" height="1" fill="#FBCFE8" />
          <rect x="3" y="6" width="10" height="2" fill="#F9A8D4" />
          <rect x="2" y="12" width="12" height="1" fill="#BE185D" />
          <rect x="11" y="2" width="2" height="2" fill="#E0F2FE" />
        </svg>
        <span className="text-xs font-bold tracking-wide text-[#FFE4F1]">
          SOAP STUDIO
        </span>
        <span className="ml-auto border border-[#3A2518] bg-[#FACC15] px-1.5 py-0.5 text-[10px] font-bold text-[#3A2518]">
          ADMIN
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-1.5 p-3">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2.5 border-2 px-3 py-2 text-xs font-bold transition-colors ${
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
            className="flex w-full items-center gap-2.5 border-2 border-[#3A2518] bg-[#4A3222] px-3 py-2 text-xs font-bold text-[#EBDDC3] transition-colors hover:bg-[#6D4C38] hover:text-[#FFFDF7]"
          >
            <LogOut size={15} strokeWidth={1.8} />
            로그아웃
          </button>
        </form>
      </div>
    </aside>
  );
}
