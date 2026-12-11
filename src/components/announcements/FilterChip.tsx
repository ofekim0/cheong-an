import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

import { ListLink } from '@/components/announcements/ListLink';
import { cn } from '@/lib/utils/cn';

/**
 * 목록 필터 칩 1개 (#111 Step b-1).
 *
 * 선택된 칩은 링크가 아니라 `aria-current="true"`인 `<span>`이다 — 이미 그 상태라
 * 누를 일이 없다. 선택 표시는 파란 채움에 **체크 아이콘**을 더해 색이 아닌 형태로도
 * 구분한다(PRODUCT.md 접근성). 아이콘은 `aria-hidden`이라 접근성 이름은 라벨 그대로다.
 *
 * 보이는 칩 높이는 36px이고, 위아래로 늘린 투명 영역까지 합쳐 터치 영역은 44px이다.
 * 지역구 다중 선택(Sprint 3)도 같은 칩 언어를 쓴다.
 */
const CHIP_BASE = cn(
  'relative inline-flex h-9 items-center gap-1 rounded-full px-3.5 text-[15px] whitespace-nowrap',
  'after:absolute after:inset-x-0 after:-inset-y-1',
);

export function FilterChip({
  href,
  selected,
  children,
}: {
  href: string;
  selected: boolean;
  children: ReactNode;
}) {
  if (selected) {
    return (
      <span
        aria-current="true"
        className={cn(
          CHIP_BASE,
          'bg-primary text-primary-foreground pl-2.5 font-semibold',
        )}
      >
        <Check aria-hidden="true" className="size-4" strokeWidth={2.75} />
        {children}
      </span>
    );
  }

  return (
    <ListLink
      href={href}
      className={cn(
        CHIP_BASE,
        'bg-card text-foreground border-border border font-medium',
        'hover:bg-secondary active:bg-secondary transition-colors duration-150 ease-out',
      )}
    >
      {children}
    </ListLink>
  );
}
