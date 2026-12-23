'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import {
  PixelBookIcon,
  PixelCauldronIcon,
  PixelFlaskIcon,
  PixelHomeIcon,
} from '@/components/layout/PixelIcons';
import { useSessionStore } from '@/stores/session';

// 하단 RPG 독 네비게이션 항목 정의
const NAV_ITEMS = [
  { href: '/', label: '공방', icon: PixelHomeIcon },
  { href: '/recipes', label: '마도서', icon: PixelBookIcon },
  { href: '/calculator', label: '조합대', icon: PixelCauldronIcon },
  { href: '/ingredients', label: '창고', icon: PixelFlaskIcon },
] as const;

/**
 * @component
 * @description 16비트 RPG 독 스타일 하단 고정 네비게이션 바. 조합대 대기 레시피 수 배지 표시
 */
export default function BottomNav() {
  const pathname = usePathname();
  const sessionCount = useSessionStore((state) => state.items.length);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t-2 border-[#3A2518] bg-[#5C3D2E] px-1.5 py-1.5">
      <ul className="mx-auto grid w-full max-w-2xl grid-cols-4 gap-1.5">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === '/' ? pathname === '/' : pathname.startsWith(href);
          const showBadge = href === '/calculator' && sessionCount > 0;

          return (
            <li key={href}>
              <Link
                href={href}
                replace
                className={`relative flex flex-col items-center justify-center gap-0.5 border-2 py-1.5 text-[11px] font-bold transition-colors ${
                  isActive
                    ? 'border-[#FFFDF7] bg-[#EC4899] text-[#FFFDF7] shadow-[inset_0_-2px_0_0_#BE185D]'
                    : 'border-[#3A2518] bg-[#4A3222] text-[#EBDDC3] hover:bg-[#6D4C38]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
                {showBadge && (
                  <span className="absolute -right-1 -top-1.5 border border-[#3A2518] bg-[#FACC15] px-1 text-[10px] font-bold leading-tight text-[#3A2518]">
                    {sessionCount}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
