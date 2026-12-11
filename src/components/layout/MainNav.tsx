'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';

import { MAIN_NAV_ITEMS } from '@/constants/navigation';
import { cn } from '@/lib/utils/cn';

/** 경로가 메뉴 항목에 속하는지. 홈은 정확히 일치할 때만, 나머지는 하위 경로까지 포함한다. */
export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * 메뉴 링크 목록. `pathname`이 없으면(경로를 아직 모르는 static shell) 현재 위치
 * 표시 없이 그린다 — 링크 자체는 JS 없이도 동작한다.
 *
 * 현재 위치는 색만이 아니라 굵기와 밑줄(형태)로도 표시한다(PRODUCT.md 접근성).
 * 굵기가 바뀌어도 메뉴가 밀리지 않도록 굵은 글자 폭을 보이지 않는 사본으로 미리 잡는다.
 */
function MainNavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="주 메뉴">
      <ul className="flex items-center gap-4 sm:gap-6">
        {MAIN_NAV_ITEMS.map(({ href, label }) => {
          const active = pathname !== null && isNavItemActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative block py-2 text-[15px] whitespace-nowrap transition-colors',
                  'after:absolute after:inset-x-0 after:bottom-0.5 after:h-0.5 after:rounded-full',
                  active
                    ? 'text-foreground after:bg-primary font-bold'
                    : 'text-muted-foreground hover:text-foreground font-medium',
                )}
              >
                <span className="grid">
                  <span
                    aria-hidden="true"
                    className="invisible col-start-1 row-start-1 font-bold"
                  >
                    {label}
                  </span>
                  <span className="col-start-1 row-start-1">{label}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function CurrentMainNav() {
  return <MainNavLinks pathname={usePathname()} />;
}

/**
 * 주 메뉴. 현재 경로를 알아야 해서 클라이언트 컴포넌트다.
 *
 * 동적 경로(`/announcements/[boardId]`)는 빌드 때 경로를 모르므로 `usePathname`을
 * Suspense 안에 둔다(Cache Components, ADR 013). static shell에는 표시 없는 메뉴가
 * 들어가고, 브라우저에서 경로가 정해지면 현재 위치 표시가 붙는다.
 */
export function MainNav() {
  return (
    <Suspense fallback={<MainNavLinks pathname={null} />}>
      <CurrentMainNav />
    </Suspense>
  );
}
