import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { buildAnnouncementPath } from '@/constants/announcements';
import {
  ANNOUNCEMENT_TYPE_LABEL,
  RECRUITMENT_TYPE_LABEL,
  applicationDateDisplay,
  formatApplicationDate,
  formatDate,
  isApplicationClosed,
} from '@/lib/announcements/formatAnnouncement';
import { cn } from '@/lib/utils/cn';
import type { AnnouncementSummary } from '@/types/announcement';

/**
 * 공고 목록의 항목 1건 (#83 → #111 Step b-1).
 *
 * 표시 전용이라 상태도 이벤트 핸들러도 없다. 카드 전체가 내부 상세
 * (`/announcements/[boardId]`)로 가는 링크다 — 알림이 보내는 링크와 같은 곳을
 * 가리킨다(#96). 내부 이동이라 `next/link`를 쓰고 새 탭으로 열지 않는다.
 *
 * **위계**: 사용자가 목록에서 훑는 것은 "언제 신청하나"라서 청약신청일을 오른쪽
 * 열에 카드에서 가장 큰 글자로 둔다. 원본이 노출하는 날짜는 게시일과 청약신청일
 * 둘뿐이라 기간(○○ ~ ○○)으로 쓰지 않는다(ADR 014).
 *
 * **마감**: 투명도로 흐리게 하지 않는다 — 보조 글자 대비가 AA 아래로 떨어진다.
 * 제목·날짜를 보조 글자색으로 낮추고 "마감"을 글자로 붙인다.
 *
 * 배지는 파랑을 쓰지 않는다. 파랑은 누를 수 있는 요소 전용이다(ADR 018 개정).
 */
export function AnnouncementCard({
  announcement,
  today,
  headingLevel: Heading = 'h2',
}: {
  announcement: AnnouncementSummary;
  /** 서울 기준 오늘('YYYY-MM-DD'). 마감 판정과 연도 생략 기준. */
  today: string;
  /**
   * 제목 요소. 목록은 페이지 제목(h1) 바로 아래라 h2, 홈은 "최근 공고"(h2) 섹션
   * 아래라 h3를 넘긴다 — 제목으로 이동하는 화면 낭독기 사용자에게 위계가 맞게.
   */
  headingLevel?: 'h2' | 'h3';
}) {
  const {
    boardId,
    title,
    announcementType,
    recruitmentType,
    complexName,
    district,
    postDate,
    applicationDate,
  } = announcement;

  // 자치구·단지명은 각각 nullable이라 있는 것만 모아 구분자로 잇는다.
  const location = [district, complexName].filter(Boolean).join(' · ');
  const closed = isApplicationClosed(applicationDate, today);
  const dateDisplay = applicationDateDisplay(applicationDate, today);
  const undecided = applicationDate === null;

  return (
    <li>
      <Link
        href={buildAnnouncementPath(boardId)}
        className={cn(
          'bg-card shadow-card ring-border/70 flex gap-4 rounded-xl p-5 ring-1',
          'transition-[box-shadow,background-color] duration-200 ease-out',
          'hover:ring-border active:bg-secondary/40 hover:shadow-md',
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary" className="h-6 px-2.5 text-[13px]">
              {ANNOUNCEMENT_TYPE_LABEL[announcementType]}
            </Badge>
            <Badge
              variant="outline"
              className="text-muted-foreground h-6 px-2.5 text-[13px]"
            >
              {RECRUITMENT_TYPE_LABEL[recruitmentType]}
            </Badge>
          </div>

          <Heading
            className={cn(
              'line-clamp-2 text-[17px] leading-snug font-semibold',
              closed ? 'text-muted-foreground' : 'text-foreground',
            )}
          >
            {title}
          </Heading>

          {location && (
            <p className="text-muted-foreground truncate text-[15px]">
              {location}
            </p>
          )}

          <p className="text-muted-foreground text-[13px] tabular-nums">
            게시 {formatDate(postDate)}
          </p>
        </div>

        {/*
          청약신청일. 큰 글자는 짧은 표기(MM.DD)라 화면 낭독기에는 전체 날짜를
          따로 읽힌다.
        */}
        <dl className="flex shrink-0 flex-col items-end text-right">
          <dt className="text-muted-foreground text-[13px]">청약신청</dt>
          <dd
            className={cn(
              'mt-0.5 flex flex-col items-end',
              closed || undecided ? 'text-muted-foreground' : 'text-foreground',
            )}
          >
            <span aria-hidden="true" className="contents">
              {dateDisplay.year && (
                <span className="text-[13px] font-medium tabular-nums">
                  {dateDisplay.year}
                </span>
              )}
              <span className="text-[22px] leading-tight font-bold tracking-tight tabular-nums">
                {dateDisplay.primary}
              </span>
            </span>
            <span className="sr-only">
              {formatApplicationDate(applicationDate)}
            </span>
          </dd>
          {closed && (
            <dd className="text-muted-foreground mt-1 text-[13px] font-semibold">
              마감
            </dd>
          )}
        </dl>
      </Link>
    </li>
  );
}
