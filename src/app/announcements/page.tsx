import type { Metadata } from 'next';
import { Suspense } from 'react';

import { AnnouncementList } from '@/components/announcements/AnnouncementList';
import { AnnouncementListSkeleton } from '@/components/announcements/AnnouncementListSkeleton';
import { fetchAllAnnouncements } from '@/lib/announcements/fetchAnnouncements';

/**
 * 공고 목록 페이지 (#83 → #106, ADR 015).
 *
 * 열람은 공개다(비로그인 허용, ADR 009). 구독 액션만 인증을 요구한다.
 *
 * 조회는 service role 클라이언트로 서버에서만 한다 — `announcements` 테이블은
 * GRANT도 RLS도 없어 anon 키 직접 조회가 401이며(#83 선결 확인), 브라우저는
 * 렌더된 결과만 받는다.
 *
 * **데이터 전달 모델(ADR 015)**: 전량 요약을 한 번에 읽어 static shell에 임베드하고,
 * 필터·페이지네이션은 `AnnouncementList`(클라이언트)가 URL을 읽어 브라우저에서
 * 계산한다. 이 페이지는 `searchParams`를 **읽지 않는다** — request-time 값을 읽지
 * 않으므로 조회 결과가 빌드 산출물에 들어가고, 필터·페이지 클릭은 서버 왕복 없이
 * URL만 바꾼다(`ListLink`). 이전 모델(ADR 013: `searchParams`를 Suspense 하위에서
 * 읽고 조합별로 `'use cache: remote'`)은 클릭마다 서버 응답을 기다려야 했다.
 */

export const metadata: Metadata = {
  title: '공고 목록 — 청안',
  description: '청년안심주택 모집공고를 최신순으로 확인하세요.',
};

export default async function AnnouncementsPage() {
  const items = await fetchAllAnnouncements();

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pt-7 pb-16 sm:pt-10">
      <h1 className="text-foreground text-[26px] leading-tight font-bold tracking-tight">
        공고 목록
      </h1>

      <Suspense fallback={<AnnouncementListSkeleton />}>
        <AnnouncementList items={items} />
      </Suspense>
    </main>
  );
}
