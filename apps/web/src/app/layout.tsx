import localFont from 'next/font/local';

import BottomNav from '@/components/layout/BottomNav';
import TopHeader from '@/components/layout/TopHeader';
import { TRPCProvider } from '@/lib/trpc/provider';

import type { Metadata, Viewport } from 'next';

import './globals.css';

const galmuri11 = localFont({
  src: [
    {
      path: './fonts/Galmuri11.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: './fonts/Galmuri11-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-galmuri',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Soap Studio — 16비트 비누 연금술 공방',
  description: '수제비누 레시피 & 재료 관리 · 배합 계산기',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Soap Studio',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#5C3D2E',
};

/**
 * @component
 * @description 사용자 앱 루트 레이아웃. 16비트 픽셀 폰트, 상단 공방 헤더, 하단 RPG 네비게이션 포함
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${galmuri11.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <TRPCProvider>
          <TopHeader />
          <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col pb-24">
            {children}
          </main>
          <BottomNav />
        </TRPCProvider>
      </body>
    </html>
  );
}
