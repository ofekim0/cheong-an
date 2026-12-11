import { ChevronLeft, ChevronRight } from 'lucide-react';

import { ListLink } from '@/components/announcements/ListLink';
import { ANNOUNCEMENTS_PATH } from '@/constants/announcements';
import { paginationWindow } from '@/lib/announcements/paginationWindow';
import { cn } from '@/lib/utils/cn';

/** 페이지 버튼 공통 모양. 터치 영역은 높이 44px. */
const PAGE_ITEM =
  'inline-flex h-11 min-w-9 sm:min-w-11 items-center justify-center rounded-full text-[15px] tabular-nums';
const PAGE_LINK = cn(
  PAGE_ITEM,
  'text-foreground font-medium transition-colors duration-150 ease-out hover:bg-secondary active:bg-secondary',
);
/**
 * 번호 칸 안의 보이는 원. 모바일에서는 칸 폭(36px)이 높이(44px)보다 좁아 칸 자체를
 * 칠하면 타원이 되므로, 터치 영역(바깥)과 보이는 원(안쪽)을 나눈다.
 */
const PAGE_DOT =
  'inline-flex size-9 items-center justify-center rounded-full sm:size-11';

/** 더 갈 곳이 없는 이전/다음. 비활성 요소라 대비 기준 밖이지만 형태는 남겨 자리가 흔들리지 않게 한다. */
const PAGE_DISABLED = cn(PAGE_ITEM, 'text-muted-foreground/45');

/**
 * 공고 목록 페이지네이션 (#83, Step c-2 → #106).
 *
 * 이동이 전부 URL 링크라 상태가 없다. 덕분에 각 페이지가 공유·북마크 가능한 주소를
 * 가지고, 뒤로 가기가 그대로 동작한다. 링크는 `ListLink`라 클릭 시 `pushState`로
 * URL만 바뀌고 서버 요청은 없다(ADR 015). 페이지를 옮기면 맨 위로 스크롤한다 —
 * 목록 하단에서 눌렀는데 새 페이지의 하단이 보이면 이동한 것처럼 느껴지지 않는다.
 *
 * 1페이지는 `?page=1`을 붙이지 않는다. 같은 내용이 두 주소(`/announcements`와
 * `?page=1`)로 갈리면 캐시 항목도 둘로 나뉘고 canonical URL도 모호해진다.
 *
 * 번호는 처음·끝과 현재 앞뒤 한 개씩만 남기고 생략 부호로 접는다(`paginationWindow`).
 * 360px 폭에 이전·다음까지 한 줄로 들어가도록, 모바일에서는 이전·다음을 아이콘만
 * 보이고(이름은 화면 낭독기용으로 남긴다) 번호 칸을 36px로 줄인다. 높이는 44px 그대로다.
 */
export function AnnouncementPagination({
  currentPage,
  totalPages,
  baseParams,
}: {
  currentPage: number;
  totalPages: number;
  /** page 외의 현재 쿼리(필터 등). 페이지를 옮겨도 유지된다. */
  baseParams?: Record<string, string>;
}) {
  if (totalPages <= 1) {
    return null;
  }

  const hrefForPage = (page: number) => {
    const params = new URLSearchParams(baseParams);
    if (page > 1) {
      params.set('page', String(page));
    }
    const query = params.toString();
    return query ? `${ANNOUNCEMENTS_PATH}?${query}` : ANNOUNCEMENTS_PATH;
  };

  const items = paginationWindow(currentPage, totalPages);

  return (
    <nav aria-label="페이지 이동" className="mt-8 flex justify-center">
      <ul className="flex items-center gap-0.5 sm:gap-1">
        <li>
          {currentPage > 1 ? (
            <ListLink
              scrollToTop
              href={hrefForPage(currentPage - 1)}
              rel="prev"
              className={cn(PAGE_LINK, 'gap-0.5 px-2 sm:pr-3.5 sm:pl-2.5')}
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
              <span className="sr-only sm:not-sr-only">이전</span>
            </ListLink>
          ) : (
            <span
              aria-hidden="true"
              className={cn(PAGE_DISABLED, 'gap-0.5 px-2 sm:pr-3.5 sm:pl-2.5')}
            >
              <ChevronLeft className="size-4" />
              <span className="sr-only sm:not-sr-only">이전</span>
            </span>
          )}
        </li>

        {items.map((page) => (
          <li key={page}>
            {typeof page !== 'number' ? (
              <span
                aria-hidden="true"
                className="text-muted-foreground inline-flex h-11 w-6 items-center justify-center text-[15px]"
              >
                …
              </span>
            ) : page === currentPage ? (
              <span aria-current="page" className={PAGE_ITEM}>
                <span
                  className={cn(
                    PAGE_DOT,
                    'bg-primary text-primary-foreground font-semibold',
                  )}
                >
                  {page}
                </span>
              </span>
            ) : (
              <ListLink
                scrollToTop
                href={hrefForPage(page)}
                className={cn(PAGE_ITEM, 'group text-foreground font-medium')}
              >
                <span
                  className={cn(
                    PAGE_DOT,
                    'group-hover:bg-secondary group-active:bg-secondary transition-colors duration-150 ease-out',
                  )}
                >
                  {page}
                </span>
              </ListLink>
            )}
          </li>
        ))}

        <li>
          {currentPage < totalPages ? (
            <ListLink
              scrollToTop
              href={hrefForPage(currentPage + 1)}
              rel="next"
              className={cn(PAGE_LINK, 'gap-0.5 px-2 sm:pr-2.5 sm:pl-3.5')}
            >
              <span className="sr-only sm:not-sr-only">다음</span>
              <ChevronRight aria-hidden="true" className="size-4" />
            </ListLink>
          ) : (
            <span
              aria-hidden="true"
              className={cn(PAGE_DISABLED, 'gap-0.5 px-2 sm:pr-2.5 sm:pl-3.5')}
            >
              <span className="sr-only sm:not-sr-only">다음</span>
              <ChevronRight className="size-4" />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
