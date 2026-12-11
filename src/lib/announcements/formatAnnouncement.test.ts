import { describe, expect, it } from 'vitest';

import {
  ANNOUNCEMENT_TYPE_LABEL,
  applicationDateDisplay,
  formatApplicationDate,
  formatDate,
  isApplicationClosed,
  listCountLabel,
  listEmptyAction,
  listEmptyMessage,
  RECRUITMENT_TYPE_LABEL,
  todayInSeoul,
} from './formatAnnouncement';

describe('라벨 맵', () => {
  it('공고 유형을 한글 라벨로 매핑한다', () => {
    expect(ANNOUNCEMENT_TYPE_LABEL.public).toBe('공공');
    expect(ANNOUNCEMENT_TYPE_LABEL.private).toBe('민간');
  });

  it('모집 구분을 한글 라벨로 매핑한다', () => {
    expect(RECRUITMENT_TYPE_LABEL.initial).toBe('최초모집');
    expect(RECRUITMENT_TYPE_LABEL.additional).toBe('추가모집');
  });
});

describe('formatDate', () => {
  it('YYYY-MM-DD를 표시 형식으로 바꾼다', () => {
    expect(formatDate('2026-08-31')).toBe('2026. 08. 31.');
  });

  it('월·일의 0을 유지한다 (자릿수 정렬 목적)', () => {
    expect(formatDate('2026-01-05')).toBe('2026. 01. 05.');
  });

  it('형식에 맞지 않는 값은 원본을 그대로 돌려준다', () => {
    // 표시 함수가 페이지 렌더를 중단시키지 않아야 한다.
    expect(formatDate('2026-8-31')).toBe('2026-8-31');
    expect(formatDate('')).toBe('');
  });

  it('타임존과 무관하게 입력 문자열의 날짜를 그대로 표기한다', () => {
    // Date로 파싱하면 UTC 자정 해석으로 하루가 밀릴 수 있는 경계값.
    expect(formatDate('2026-01-01')).toBe('2026. 01. 01.');
    expect(formatDate('2026-12-31')).toBe('2026. 12. 31.');
  });
});

describe('formatApplicationDate', () => {
  it('청약신청일을 표시 형식으로 바꾼다', () => {
    expect(formatApplicationDate('2026-08-31')).toBe('2026. 08. 31.');
  });

  it('값이 없으면 미정으로 표기한다', () => {
    // 원본에 마감일 항목 자체가 없으므로 '○○ ~ 미정' 같은 기간 표기를 쓰지 않는다.
    expect(formatApplicationDate(null)).toBe('미정');
  });
});

describe('listEmptyMessage', () => {
  // 세 문구는 사용자가 취할 행동이 다르다: 기다리기 / 필터 풀기 / 앞 페이지로.
  it('전체 0건·필터 없음 → 아직 등록된 공고 없음', () => {
    expect(listEmptyMessage(0, false)).toBe('아직 등록된 공고가 없습니다.');
  });

  it('전체 0건·필터 있음 → 조건에 맞는 공고 없음', () => {
    expect(listEmptyMessage(0, true)).toBe('조건에 맞는 공고가 없습니다.');
  });

  it('전체는 있는데 이 페이지가 비면 → 범위 초과 안내 (필터 유무 무관)', () => {
    expect(listEmptyMessage(68, false)).toBe('이 페이지에는 공고가 없습니다.');
    expect(listEmptyMessage(3, true)).toBe('이 페이지에는 공고가 없습니다.');
  });
});

describe('listCountLabel', () => {
  it('필터가 없으면 전체 건수', () => {
    expect(listCountLabel(69, false)).toBe('전체 69건');
  });

  it('필터가 있으면 조건에 맞는 건수', () => {
    expect(listCountLabel(13, true)).toBe('조건에 맞는 공고 13건');
  });
});

describe('todayInSeoul', () => {
  it('UTC 자정 직전이어도 서울 날짜(다음 날)를 돌려준다', () => {
    // UTC 2026-12-10 15:30 = 서울 2026-12-11 00:30
    expect(todayInSeoul(new Date('2026-12-10T15:30:00Z'))).toBe('2026-12-11');
  });

  it('서울 자정 직전은 같은 날이다', () => {
    // UTC 2026-12-11 14:59 = 서울 2026-12-11 23:59
    expect(todayInSeoul(new Date('2026-12-11T14:59:00Z'))).toBe('2026-12-11');
  });
});

describe('isApplicationClosed', () => {
  const today = '2026-09-07';

  it('신청일이 오늘보다 이전이면 마감이다', () => {
    expect(isApplicationClosed('2026-09-02', today)).toBe(true);
  });

  it('신청일 당일은 마감이 아니다', () => {
    expect(isApplicationClosed('2026-09-07', today)).toBe(false);
  });

  it('신청일이 미래면 마감이 아니다', () => {
    expect(isApplicationClosed('2026-09-12', today)).toBe(false);
  });

  it('신청일이 없으면 마감으로 보지 않는다', () => {
    expect(isApplicationClosed(null, today)).toBe(false);
  });

  it('형식이 어긋난 값은 마감으로 보지 않는다', () => {
    expect(isApplicationClosed('2026.09.01', today)).toBe(false);
  });
});

describe('applicationDateDisplay', () => {
  const today = '2026-09-07';

  it('올해 날짜는 월.일만 크게 쓰고 연도를 붙이지 않는다', () => {
    expect(applicationDateDisplay('2026-09-12', today)).toEqual({
      primary: '09.12',
      year: null,
    });
  });

  it('올해가 아니면 연도를 따로 돌려준다', () => {
    expect(applicationDateDisplay('2027-01-05', today)).toEqual({
      primary: '01.05',
      year: '2027',
    });
  });

  it('날짜가 없으면 미정이다', () => {
    expect(applicationDateDisplay(null, today)).toEqual({
      primary: '미정',
      year: null,
    });
  });

  it('형식이 어긋난 값은 원본을 그대로 드러낸다', () => {
    expect(applicationDateDisplay('2026/09/12', today)).toEqual({
      primary: '2026/09/12',
      year: null,
    });
  });
});

describe('listEmptyAction', () => {
  it('필터 결과가 있는데 페이지가 비었으면 첫 페이지로 보낸다', () => {
    expect(listEmptyAction(5, true)).toBe('firstPage');
    expect(listEmptyAction(5, false)).toBe('firstPage');
  });

  it('필터에 걸리는 공고가 없으면 필터를 풀게 한다', () => {
    expect(listEmptyAction(0, true)).toBe('clearFilters');
  });

  it('공고가 하나도 없으면 알림 받기를 권한다', () => {
    expect(listEmptyAction(0, false)).toBe('subscribe');
  });
});
