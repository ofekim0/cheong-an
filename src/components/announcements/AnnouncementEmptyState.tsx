import Link from 'next/link';

import { ListLink } from '@/components/announcements/ListLink';
import { buttonVariants } from '@/components/ui/button';
import { ANNOUNCEMENTS_PATH } from '@/constants/announcements';
import { SUBSCRIBE_PATH } from '@/constants/navigation';
import {
  listEmptyAction,
  listEmptyMessage,
} from '@/lib/announcements/formatAnnouncement';
import { cn } from '@/lib/utils/cn';

const ACTION_CLASS = cn(
  buttonVariants(),
  'focus-outline h-11 rounded-full px-5 text-[15px] font-semibold',
);

/**
 * 목록이 비었을 때 (#111 Step b-1).
 *
 * 빈 이유마다 사용자가 할 일이 다르므로(`listEmptyMessage`) 다음 행동도 하나씩
 * 권한다. 목록 안 이동(첫 페이지·필터 풀기)은 `ListLink`라 서버 요청이 없고,
 * 알림 받기는 다른 화면이라 일반 링크다.
 */
export function AnnouncementEmptyState({
  total,
  hasFilters,
  baseParams,
}: {
  total: number;
  hasFilters: boolean;
  /** page 외의 현재 쿼리. 첫 페이지로 갈 때 필터를 유지한다. */
  baseParams: Record<string, string>;
}) {
  const action = listEmptyAction(total, hasFilters);
  const query = new URLSearchParams(baseParams).toString();

  return (
    <div className="bg-card shadow-card ring-border/70 flex flex-col items-center gap-4 rounded-xl px-6 py-12 text-center ring-1">
      <div className="flex flex-col gap-1">
        <p className="text-foreground text-[17px] font-semibold">
          {listEmptyMessage(total, hasFilters)}
        </p>
        {action === 'subscribe' && (
          <p className="text-muted-foreground text-[15px]">
            새 공고가 올라오면 알림으로 알려 드려요.
          </p>
        )}
      </div>

      {action === 'firstPage' && (
        <ListLink
          scrollToTop
          href={query ? `${ANNOUNCEMENTS_PATH}?${query}` : ANNOUNCEMENTS_PATH}
          className={ACTION_CLASS}
        >
          첫 페이지로
        </ListLink>
      )}
      {action === 'clearFilters' && (
        <ListLink href={ANNOUNCEMENTS_PATH} className={ACTION_CLASS}>
          필터 모두 풀기
        </ListLink>
      )}
      {action === 'subscribe' && (
        <Link href={SUBSCRIBE_PATH} className={ACTION_CLASS}>
          알림 받기
        </Link>
      )}
    </div>
  );
}
