import { describe, expect, it } from 'vitest';

import { paginationWindow } from './paginationWindow';

describe('paginationWindow', () => {
  it('페이지가 적으면 전부 보여 준다', () => {
    expect(paginationWindow(1, 4)).toEqual([1, 2, 3, 4]);
    expect(paginationWindow(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('페이지가 없으면 빈 배열이다', () => {
    expect(paginationWindow(1, 0)).toEqual([]);
  });

  it('가운데에 있으면 앞뒤를 모두 접는다', () => {
    expect(paginationWindow(5, 10)).toEqual([
      1,
      'ellipsis-start',
      4,
      5,
      6,
      'ellipsis-end',
      10,
    ]);
  });

  it('첫 페이지 근처에서는 앞을 접지 않고 항목 수를 유지한다', () => {
    expect(paginationWindow(1, 10)).toEqual([
      1,
      2,
      3,
      4,
      5,
      'ellipsis-end',
      10,
    ]);
    expect(paginationWindow(3, 10)).toEqual([
      1,
      2,
      3,
      4,
      5,
      'ellipsis-end',
      10,
    ]);
  });

  it('끝 페이지 근처에서는 뒤를 접지 않는다', () => {
    expect(paginationWindow(10, 10)).toEqual([
      1,
      'ellipsis-start',
      6,
      7,
      8,
      9,
      10,
    ]);
    expect(paginationWindow(8, 10)).toEqual([
      1,
      'ellipsis-start',
      6,
      7,
      8,
      9,
      10,
    ]);
  });

  it('생략 부호가 숫자 하나만 가리지 않는다', () => {
    // 4페이지: 1 … 3 4 5 … 10 이 아니라 1 2 3 4 5 … 10
    expect(paginationWindow(4, 10)).toEqual([
      1,
      2,
      3,
      4,
      5,
      'ellipsis-end',
      10,
    ]);
    expect(paginationWindow(7, 10)).toEqual([
      1,
      'ellipsis-start',
      6,
      7,
      8,
      9,
      10,
    ]);
  });

  it('범위를 넘은 현재 페이지는 끝으로 붙여 계산한다', () => {
    expect(paginationWindow(99, 10)).toEqual([
      1,
      'ellipsis-start',
      6,
      7,
      8,
      9,
      10,
    ]);
  });
});
