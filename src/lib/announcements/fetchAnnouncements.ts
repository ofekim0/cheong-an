import { cacheLife, cacheTag } from 'next/cache';

import { ANNOUNCEMENTS_CACHE_TAG } from '@/constants/announcements';
import { listAllAnnouncementSummaries } from '@/lib/supabase/announcementsRepository';
import { getSupabaseAdminClient } from '@/lib/supabase/client';
import type { AnnouncementSummary } from '@/types/announcement';

/**
 * 전량 요약을 조회한다. 캐시 항목은 하나다(인자가 없다).
 *
 * 공고 목록(`/announcements`)과 홈(`/`, 최근 공고)이 함께 쓴다 (#106 → #111 Step b-2).
 * 두 화면이 같은 캐시 항목을 읽으므로 크롤 직후 태그 무효화도 두 화면에 함께 걸린다.
 * 홈은 여기서 받은 결과를 **서버에서 잘라** 넘긴다 — 전량을 클라이언트 props로
 * 넘기면 홈의 static shell에도 전량이 실린다.
 *
 * `'use cache'`이고 `remote`가 아닌 이유(ADR 015 세부 판단 1): 이 호출은 request-time
 * 값 앞에 있어 프리렌더 때 실행되고 결과가 static shell의 일부로 CDN에서 나간다.
 * ADR 013이 remote를 택한 근거("`searchParams` 뒤에 있어 요청 시점으로 밀린다")가
 * 여기서는 성립하지 않는다.
 *
 * 무효화는 태그로 한다 — 크롤 라우트가 새 공고를 저장한 직후 `ANNOUNCEMENTS_CACHE_TAG`를
 * `{ expire: 0 }`으로 만료시키면 다음 요청에서 shell이 다시 만들어진다. 태그는 상세
 * 페이지(boardId별 항목)와 공유한다. `cacheLife('hours')`는 그 무효화가 실패했을 때의
 * 상한이다.
 *
 * 빌드가 실제로 DB를 읽는다 — CI `pnpm build`에는 test 프로젝트 자격 증명이
 * 주입된다(ADR 015 세부 판단 4). env가 없으면 `getSupabaseAdminClient()`가 어떤
 * 변수가 빠졌는지 짚어 throw하고 빌드가 실패한다. 빈 목록으로 위장하는 폴백은
 * 두지 않는다(ADR 013 배제한 접근).
 */
export async function fetchAllAnnouncements(): Promise<AnnouncementSummary[]> {
  'use cache';
  cacheLife('hours');
  cacheTag(ANNOUNCEMENTS_CACHE_TAG);

  return listAllAnnouncementSummaries(getSupabaseAdminClient());
}
