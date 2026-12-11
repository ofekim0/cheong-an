/**
 * 주 메뉴 항목 (#111 Step a).
 *
 * 헤더가 이 상수를 읽는다. 하단 탭바는 보류했고(ADR 018 개정 "보류한 결정"),
 * 붙이게 되면 같은 상수를 읽는 컴포넌트만 추가하면 되도록 한곳에 둔다.
 */

import { ANNOUNCEMENTS_PATH } from './announcements';

export interface NavItem {
  href: string;
  label: string;
}

/** 구독 페이지 경로. 헤더 메뉴와 계정 표시가 함께 가리킨다. */
export const SUBSCRIBE_PATH = '/subscribe';

export const MAIN_NAV_ITEMS: readonly NavItem[] = [
  { href: '/', label: '홈' },
  { href: ANNOUNCEMENTS_PATH, label: '공고 목록' },
  { href: SUBSCRIBE_PATH, label: '알림 구독' },
];

/** 저장소 주소. 푸터가 쓴다. */
export const REPOSITORY_URL = 'https://github.com/ofekim0/cheong-an';

/** 원본 데이터 출처(서울시 청년안심주택 모집공고 목록 — 크롤러가 읽는 곳). 푸터가 쓴다. */
export const DATA_SOURCE_URL =
  'https://soco.seoul.go.kr/youth/bbs/BMSR00015/list.do?menuNo=400008';
