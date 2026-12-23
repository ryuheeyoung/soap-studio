import localFont from 'next/font/local';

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
  title: 'Soap Studio Admin — 공방 관리실',
  description: 'Soap Studio 16비트 공방 관리자',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'SS Admin',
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
 * @description 관리자 앱 루트 레이아웃. 16비트 갈무리11 픽셀 폰트 및 양피지 테마 적용
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${galmuri11.variable} h-full`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
