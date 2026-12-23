import MobileHeader from '@/components/layout/MobileHeader';
import Sidebar from '@/components/layout/Sidebar';

/**
 * @component
 * @description 인증된 관리자 페이지 공통 레이아웃. 데스크톱: 우드 사이드바 + 양피지 콘텐츠 / 모바일: 상단 헤더 + 드로어
 */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="parchment-bg flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <MobileHeader />
        <div className="parchment-bg min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
