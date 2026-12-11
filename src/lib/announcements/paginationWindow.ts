/**
 * 페이지네이션에 보여 줄 항목을 고른다 (#111 Step b-1).
 *
 * #83 때는 데이터가 4페이지 규모라 번호를 전부 그렸다. 2026-12 기준 187건·10페이지가
 * 되자 360px 폭에서 줄이 넘쳤다. 처음·끝 페이지와 현재 페이지 앞뒤 `siblings`개만
 * 남기고 나머지는 생략 부호로 접는다.
 *
 * 생략 부호가 숫자 하나만 가리게 되면(예: 1 … 3) 그 숫자를 그냥 보여 준다 —
 * 같은 폭을 쓰면서 정보를 숨길 이유가 없다. 그래서 전체 항목 수는
 * `siblings * 2 + 5`를 넘지 않는다(현재·앞뒤 + 처음·끝 + 생략 2).
 */

export type PaginationItem = number | 'ellipsis-start' | 'ellipsis-end';

export function paginationWindow(
  currentPage: number,
  totalPages: number,
  siblings = 1,
): PaginationItem[] {
  if (totalPages <= 0) return [];

  const maxItems = siblings * 2 + 5;
  if (totalPages <= maxItems) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const current = Math.min(Math.max(currentPage, 1), totalPages);
  // 양 끝에 붙어 있을 때도 항목 수가 일정하도록 창을 안쪽으로 민다.
  const start = Math.max(
    2,
    Math.min(current - siblings, totalPages - siblings * 2 - 2),
  );
  const end = Math.min(
    totalPages - 1,
    Math.max(current + siblings, siblings * 2 + 3),
  );

  // 생략 부호가 숫자 하나(2 또는 끝-1)만 가리게 되면 그 숫자를 펼친다.
  const first = start === 3 ? 2 : start;
  const last = end === totalPages - 2 ? totalPages - 1 : end;

  const items: PaginationItem[] = [1];
  if (first > 2) items.push('ellipsis-start');
  for (let page = first; page <= last; page += 1) items.push(page);
  if (last < totalPages - 1) items.push('ellipsis-end');
  items.push(totalPages);
  return items;
}
