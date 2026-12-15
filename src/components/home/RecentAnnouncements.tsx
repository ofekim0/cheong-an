'use client';

import { AnnouncementCard } from '@/components/announcements/AnnouncementCard';
import { AnnouncementCardSkeleton } from '@/components/announcements/AnnouncementCardSkeleton';
import { useTodayInSeoul } from '@/hooks/useTodayInSeoul';
import type { AnnouncementSummary } from '@/types/announcement';

/**
 * 홈 "최근 공고" 카드 목록 (#111 Step b-2).
 *
 * 서버(`app/page.tsx`)가 전량에서 앞의 몇 건만 잘라 넘긴다. 카드는 목록 화면의
 * `AnnouncementCard`를 그대로 쓴다.
 *
 * 카드의 마감 판정에는 오늘 날짜가 필요한데, 홈은 사전 렌더링되므로 날짜를 브라우저에서
 * 구한다(`useTodayInSeoul`). 날짜를 모르는 동안(사전 렌더링·하이드레이션)은 같은 자리에
 * 카드 모양 자리표시를 그려 카드가 들어올 때 자리가 밀리지 않게 한다.
 *
 * 섹션 제목과 "전체 보기" 링크는 서버 컴포넌트인 페이지에 있다 — 클라이언트 경계를
 * 카드 목록까지만 둔다.
 */
export function RecentAnnouncements({
  items,
}: {
  items: readonly AnnouncementSummary[];
}) {
  const today = useTodayInSeoul();

  // 0건 여부는 날짜와 무관하므로 사전 렌더링 때부터 그대로 그린다.
  if (items.length === 0) {
    return (
      <p className="bg-card shadow-card ring-border/70 text-muted-foreground rounded-xl px-5 py-8 text-center text-[15px] ring-1">
        아직 올라온 공고가 없어요. 새 공고가 올라오면 알림으로 알려 드릴게요.
      </p>
    );
  }

  if (today === null) {
    return (
      <ul
        aria-busy="true"
        aria-label="최근 공고를 불러오는 중"
        className="flex flex-col gap-3"
      >
        {items.map((announcement) => (
          <AnnouncementCardSkeleton key={announcement.boardId} />
        ))}
      </ul>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((announcement) => (
        <AnnouncementCard
          key={announcement.boardId}
          announcement={announcement}
          today={today}
          headingLevel="h3"
        />
      ))}
    </ul>
  );
}
