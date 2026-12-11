/**
 * 공고 요약을 화면 표시용 문자열로 바꾸는 순수 함수 모음 (#83, Step b).
 *
 * 컴포넌트가 아니라 별도 모듈로 두는 이유: 이 프로젝트는 컴포넌트 테스트 도구를
 * 두지 않고 UI 스타일링을 테스트 대상에서 제외한다(CLAUDE.md 테스트 원칙).
 * 그러나 날짜 표기에는 nullable 필드가 만드는 실제 분기가 있으므로, 분기를 순수
 * 함수로 분리해 유닛으로 덮고 컴포넌트는 배치만 담당하게 한다.
 *
 * 날짜는 Date로 파싱하지 않고 문자열로 다룬다 — DB의 post_date·application_*_date는
 * DATE(일 단위)라 시각 정보가 없는데, `new Date('2026-08-31')`은 UTC 자정으로
 * 해석돼 렌더 환경의 타임존에 따라 하루가 밀릴 수 있다. 표시에 필요한 건 자릿수
 * 정리뿐이므로 파싱 자체를 하지 않는 편이 안전하다.
 */

import type { AnnouncementType, RecruitmentType } from '@/types/announcement';

/** 공고 유형 표시 라벨. */
export const ANNOUNCEMENT_TYPE_LABEL: Record<AnnouncementType, string> = {
  public: '공공',
  private: '민간',
};

/** 모집 구분 표시 라벨. */
export const RECRUITMENT_TYPE_LABEL: Record<RecruitmentType, string> = {
  initial: '최초모집',
  additional: '추가모집',
};

/** 날짜가 비어 있는 자리에 쓰는 표기. */
const UNKNOWN_DATE = '미정';

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * 'YYYY-MM-DD' → 'YYYY. MM. DD.'
 *
 * 형식에 맞지 않는 값은 throw하지 않고 원본을 그대로 돌려준다 — 표시 함수가
 * 페이지 렌더를 중단시켜서는 안 되고, 이상값은 화면에 그대로 드러나는 편이
 * 조용히 감춰지는 것보다 낫다.
 */
export function formatDate(date: string): string {
  const matched = ISO_DATE_PATTERN.exec(date);
  if (!matched) return date;

  const [, year, month, day] = matched;
  return `${year}. ${month}. ${day}.`;
}

/**
 * 청약신청일을 표기한다.
 *
 * 기간(시작 ~ 마감)이 아니라 단일 날짜인 이유: 원본 view.do의 메타 영역이 노출하는
 * 날짜는 '공고게시일'과 '청약신청일' 둘뿐이고, 모집 마감일·발표일 항목은 존재하지
 * 않는다(2026-09-01 boardId 6644로 확인, ADR 014).
 *
 * 없으면 '미정' — 없는 마감일을 기다리게 만드는 '○○ ~ 미정' 표기를 쓰지 않는다.
 */
export function formatApplicationDate(date: string | null): string {
  return date === null ? UNKNOWN_DATE : formatDate(date);
}

/**
 * 목록이 빈 이유를 구분해 알린다 (#83 c-3 → #106에서 이 모듈로 이동).
 *
 * "공고가 하나도 없다"와 "필터에 걸리는 게 없다"와 "이 페이지 번호가 범위를
 * 넘었다"는 사용자가 취할 행동이 다르다 — 각각 기다리기, 필터 풀기, 앞 페이지로
 * 돌아가기다. 한 문구로 뭉치면 필터가 걸린 걸 잊은 방문자가 서비스가 비었다고
 * 오해한다.
 *
 * `total`은 필터 적용 후 전체 건수다(현재 페이지 항목 수가 아니다). total > 0인데
 * 이 함수가 호출됐다면 현재 페이지에 항목이 없다는 뜻 = 범위 초과다.
 */
export function listEmptyMessage(total: number, hasFilters: boolean): string {
  if (total > 0) {
    return '이 페이지에는 공고가 없습니다.';
  }
  return hasFilters
    ? '조건에 맞는 공고가 없습니다.'
    : '아직 등록된 공고가 없습니다.';
}

/** 건수 문구의 머리말. 필터가 걸려 있으면 "전체"라고 말하지 않는다. */
export function listCountLabel(total: number, hasFilters: boolean): string {
  return `${hasFilters ? '조건에 맞는 공고' : '전체'} ${total}건`;
}

/**
 * 서울 기준 오늘 날짜를 'YYYY-MM-DD'로 돌려준다 (#111 Step b-1).
 *
 * 마감 판정의 기준일이다. 브라우저 타임존을 그대로 쓰면 해외에서 연 사용자나
 * UTC로 도는 환경에서 자정 전후로 하루가 밀린다 — 공고 날짜는 서울 기준이므로
 * 오늘도 서울 기준으로 맞춘다. 'en-CA' 로캘은 날짜를 ISO 순서(YYYY-MM-DD)로
 * 출력해 문자열 비교에 그대로 쓸 수 있다.
 */
export function todayInSeoul(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/**
 * 청약신청일이 지났는가 (#111 Step b-1).
 *
 * 공고에는 상태 필드가 없어 날짜 비교만으로 판정한다. 두 값 모두 'YYYY-MM-DD'라
 * 문자열 비교가 곧 날짜 비교다. 신청일 당일은 아직 마감이 아니다. 날짜가 없거나
 * 형식이 어긋나면 마감으로 보지 않는다 — 열려 있는 공고를 닫힌 것처럼 흐리게
 * 보여 주는 쪽이 반대 실수보다 비싸다.
 */
export function isApplicationClosed(
  applicationDate: string | null,
  today: string,
): boolean {
  if (applicationDate === null || !ISO_DATE_PATTERN.test(applicationDate)) {
    return false;
  }
  return applicationDate < today;
}

/** 카드 오른쪽 열에 크게 놓는 청약신청일 표기. */
export interface ApplicationDateDisplay {
  /** 크게 쓰는 부분. 'MM.DD' 또는 '미정'. */
  primary: string;
  /** 올해가 아닐 때만 덧붙이는 연도. 올해면 null. */
  year: string | null;
}

/**
 * 청약신청일을 카드용 짧은 표기로 나눈다 (#111 Step b-1).
 *
 * 목록에서 사용자가 훑는 것은 "며칠인가"다. 올해 공고가 대부분이라 연도를 매번
 * 크게 쓰면 정작 월·일이 묻힌다 — 연도는 올해가 아닐 때만 작게 붙인다. 형식이
 * 어긋난 값은 `formatDate`와 같은 이유로 원본을 그대로 드러낸다.
 */
export function applicationDateDisplay(
  applicationDate: string | null,
  today: string,
): ApplicationDateDisplay {
  if (applicationDate === null) {
    return { primary: UNKNOWN_DATE, year: null };
  }

  const matched = ISO_DATE_PATTERN.exec(applicationDate);
  if (!matched) {
    return { primary: applicationDate, year: null };
  }

  const [, year, month, day] = matched;
  return {
    primary: `${month}.${day}`,
    year: year === today.slice(0, 4) ? null : year,
  };
}

/** 빈 목록에서 권하는 다음 행동. */
export type ListEmptyAction = 'firstPage' | 'clearFilters' | 'subscribe';

/**
 * 빈 목록에서 권할 행동을 고른다 (#111 Step b-1).
 *
 * `listEmptyMessage`가 가르는 세 경우와 짝이다 — 범위를 넘은 페이지면 첫 페이지로,
 * 필터에 걸린 게 없으면 필터 풀기, 공고 자체가 없으면 새 공고 알림 받기.
 */
export function listEmptyAction(
  total: number,
  hasFilters: boolean,
): ListEmptyAction {
  if (total > 0) return 'firstPage';
  return hasFilters ? 'clearFilters' : 'subscribe';
}
