import type { Metadata, Viewport } from 'next';

import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';

import './globals.css';

export const metadata: Metadata = {
  title: '청안 — 청년안심주택 새 공고 알림',
  description: '청년안심주택 모집공고를 모니터링하고 새 공고를 알려드립니다.',
};

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#ffffff',
};

/**
 * 서체는 Pretendard 동적 서브셋을 `globals.css`에서 불러온다(ADR 018 개정).
 * 글자 범위별로 쪼갠 파일 중 화면에 쓰인 것만 받으므로 `next/font`로 단일 파일을
 * preload하지 않는다.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full">
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <div className="flex flex-1 flex-col">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
