import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { RecentAnnouncements } from '@/components/home/RecentAnnouncements';
import { buttonVariants } from '@/components/ui/button';
import {
  ANNOUNCEMENTS_PATH,
  HOME_RECENT_COUNT,
} from '@/constants/announcements';
import { SUBSCRIBE_PATH } from '@/constants/navigation';
import { fetchAllAnnouncements } from '@/lib/announcements/fetchAnnouncements';
import { paginate } from '@/lib/announcements/filterAnnouncements';
import { cn } from '@/lib/utils/cn';

const ENTRY_CLASS =
  'focus-outline h-12 rounded-full px-6 text-base font-semibold';

/**
 * 홈 (#111 Step b-2).
 *
 * 서비스 한 줄 소개 → 진입점 2개 → 최근 공고 몇 건. 주 행동은 "알림 받기"다 —
 * 청안이 하는 일이 알림이라 파란 채움 버튼은 이것 하나만 두고, "공고 목록 보기"는
 * 테두리 버튼으로 위계를 낮춘다(파랑은 누를 수 있는 요소에만, ADR 018 개정).
 *
 * 공고는 목록과 같은 캐시 항목(`fetchAllAnnouncements`)에서 읽고 **여기서 잘라**
 * 넘긴다 — 클라이언트 컴포넌트에 전량을 넘기면 홈 static shell에도 전량이 실린다.
 * 이 페이지는 request-time 값을 읽지 않으므로 사전 렌더링(○)된다. 마감 판정용 오늘
 * 날짜는 `RecentAnnouncements`가 브라우저에서 구한다.
 *
 * metadata는 루트 레이아웃의 기본값("청안 — 청년안심주택 새 공고 알림")을 쓴다.
 */
export default async function Home() {
  const items = await fetchAllAnnouncements();
  const recent = paginate(items, 1, HOME_RECENT_COUNT);

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pt-10 pb-16 sm:pt-16">
      <section aria-labelledby="home-intro">
        <h1
          id="home-intro"
          className="text-foreground text-[28px] leading-[1.3] font-bold tracking-tight text-balance sm:text-[34px]"
        >
          청년안심주택 새 공고, 놓치지 않게 알려 드려요
        </h1>
        <p className="text-muted-foreground mt-3 text-[17px] leading-relaxed text-pretty">
          서울시 청년안심주택 모집공고를 한 시간마다 확인해요. 새 공고가
          올라오면 웹 푸시나 이메일로 보내 드려요.
        </p>

        <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href={SUBSCRIBE_PATH}
            className={cn(buttonVariants(), ENTRY_CLASS)}
          >
            알림 받기
          </Link>
          <Link
            href={ANNOUNCEMENTS_PATH}
            className={cn(
              buttonVariants({ variant: 'outline' }),
              ENTRY_CLASS,
              'bg-card',
            )}
          >
            공고 목록 보기
          </Link>
        </div>
        {/* "알림 받기"를 누르기 전에 로그인이 필요하다는 것을 알린다(PRODUCT 원칙 4). */}
        <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
          알림은 구글·카카오 로그인 후 받을 수 있어요. 공고는 로그인 없이 볼 수
          있어요.
        </p>
      </section>

      <section aria-labelledby="home-recent" className="mt-14">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2
            id="home-recent"
            className="text-foreground text-xl font-bold tracking-tight"
          >
            최근 공고
          </h2>
          {recent.length > 0 && (
            <Link
              href={ANNOUNCEMENTS_PATH}
              className="text-primary -mr-2 inline-flex min-h-11 items-center gap-0.5 rounded-md px-2 text-[15px] font-semibold hover:underline hover:underline-offset-4"
            >
              전체 보기
              <ChevronRight aria-hidden="true" className="size-4" />
            </Link>
          )}
        </div>

        <RecentAnnouncements items={recent} />
      </section>
    </main>
  );
}
