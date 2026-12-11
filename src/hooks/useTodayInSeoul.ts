'use client';

import { useSyncExternalStore } from 'react';

import { todayInSeoul } from '@/lib/announcements/formatAnnouncement';

/** 날짜가 바뀌는 것을 구독하지 않는다 — 화면을 연 동안 자정을 넘기는 경우는 다루지 않는다. */
function subscribe(): () => void {
  return () => {};
}

function getClientSnapshot(): string {
  return todayInSeoul();
}

function getServerSnapshot(): null {
  return null;
}

/**
 * 서울 기준 오늘('YYYY-MM-DD')을 브라우저에서만 돌려준다 (#111 Step b-2).
 * 서버 렌더(사전 렌더링 포함)와 하이드레이션 중에는 `null`이다.
 *
 * **왜 필요한가**: 사전 렌더링된 페이지(○)에서 서버가 오늘을 구하면, 그 HTML이
 * 다시 만들어질 때까지(태그 무효화 또는 `cacheLife('hours')` 만료) 만든 시점의 날짜가
 * 남는다 — 자정 직후에는 이미 마감된 공고가 마감 아닌 것으로 보인다. 그렇다고
 * 브라우저가 렌더 중에 날짜를 바로 구하면 서버 HTML과 결과가 달라져 하이드레이션
 * 불일치가 난다.
 *
 * `useSyncExternalStore`는 하이드레이션을 서버 스냅샷(`null`)으로 맞춘 뒤 곧바로
 * 클라이언트 스냅샷으로 다시 렌더한다. 호출자는 `null`일 때 자리표시를 그린다.
 * `useEffect` + `useState`로도 같은 결과를 내지만 렌더 한 번이 더 들고, 서버/클라이언트
 * 값이 다르다는 의도가 코드에 드러나지 않는다.
 *
 * 클라이언트 스냅샷은 문자열이라 호출마다 값이 같으면 `Object.is`로 같다고 판정되어
 * 불필요한 재렌더가 없다.
 *
 * 공고 목록(`AnnouncementList`)은 `useSearchParams` 때문에 원래 브라우저에서만
 * 그려지므로 이 훅 없이 `todayInSeoul()`을 직접 부른다.
 */
export function useTodayInSeoul(): string | null {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
