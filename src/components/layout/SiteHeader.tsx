import Link from 'next/link';

import { HeaderAccount } from './HeaderAccount';
import { MainNav } from './MainNav';

/**
 * 상단 고정 헤더. 모바일(360px)에서도 메뉴 3개를 접지 않고 한 줄에 둔다
 * (`docs/design/v0-prompt.md` 공통 레이아웃 — 하단 탭바는 보류, ADR 018 개정).
 *
 * 셸은 서버 컴포넌트이고, 경로·세션이 필요한 메뉴와 계정 표시만 클라이언트다.
 */
export function SiteHeader() {
  return (
    <header className="border-border/70 bg-card/90 supports-[backdrop-filter]:bg-card/80 sticky top-0 z-30 border-b backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-2xl items-center gap-3 px-4 sm:gap-6">
        <Link
          href="/"
          className="text-foreground shrink-0 text-xl font-extrabold tracking-tight"
        >
          청안
        </Link>
        <div className="flex flex-1 justify-end sm:justify-start">
          <MainNav />
        </div>
        <HeaderAccount />
      </div>
    </header>
  );
}
