import { DistrictFilter } from '@/components/announcements/DistrictFilter';
import { FilterChip } from '@/components/announcements/FilterChip';
import { ANNOUNCEMENTS_PATH } from '@/constants/announcements';
import type { AnnouncementFilters } from '@/lib/announcements/filterAnnouncements';
import {
  ANNOUNCEMENT_TYPE_LABEL,
  RECRUITMENT_TYPE_LABEL,
} from '@/lib/announcements/formatAnnouncement';
import {
  filtersToSearchParams,
  RECRUITMENT_PARAM,
  TYPE_PARAM,
} from '@/lib/announcements/parseListParams';

/**
 * 공고 목록 필터 (#83, Step c-3 → #106).
 *
 * 선택이 전부 URL 링크다. 상태를 따로 두지 않아 필터가 걸린 화면이 공유·북마크
 * 가능한 주소를 가진다. 링크는 `ListLink`라 클릭 시 `pushState`로 URL만 바뀌고
 * 서버 요청은 없다(ADR 015) — 어느 칩이 선택됐는지는 부모(`AnnouncementList`)가
 * URL에서 읽어 `filters`로 넘긴다.
 *
 * **필터를 바꾸면 page를 버린다.** 4페이지를 보던 중 필터를 걸면 결과가 1페이지
 * 뿐일 수 있는데, page를 유지하면 "이 페이지에는 공고가 없습니다"가 뜬다.
 * 필터 변경은 목록의 정체가 바뀌는 일이므로 첫 페이지로 돌아가는 게 맞다.
 *
 * 칩 모양은 `FilterChip`, 지역구 줄은 `DistrictFilter`(Sprint 3 전까지 자리만)가
 * 맡는다(#111 Step b-1).
 */

/** 한 차원의 선택지. `value: undefined`가 "전체"(그 차원에 제약 없음)다. */
interface FilterOption {
  value: string | undefined;
  label: string;
}

const TYPE_OPTIONS: FilterOption[] = [
  { value: undefined, label: '전체' },
  { value: 'public', label: ANNOUNCEMENT_TYPE_LABEL.public },
  { value: 'private', label: ANNOUNCEMENT_TYPE_LABEL.private },
];

const RECRUITMENT_OPTIONS: FilterOption[] = [
  { value: undefined, label: '전체' },
  { value: 'initial', label: RECRUITMENT_TYPE_LABEL.initial },
  { value: 'additional', label: RECRUITMENT_TYPE_LABEL.additional },
];

export function AnnouncementFilterBar({
  filters,
}: {
  filters: AnnouncementFilters;
}) {
  const current = filtersToSearchParams(filters);

  /**
   * 한 차원만 바꾼 주소를 만든다. 다른 차원은 유지하고 `page`는 넣지 않는다.
   */
  const hrefFor = (param: string, value: string | undefined) => {
    const params = new URLSearchParams(current);
    if (value === undefined) {
      params.delete(param);
    } else {
      params.set(param, value);
    }

    const query = params.toString();
    return query ? `${ANNOUNCEMENTS_PATH}?${query}` : ANNOUNCEMENTS_PATH;
  };

  return (
    <div className="mt-5 flex flex-col gap-3">
      <FilterGroup
        label="유형"
        param={TYPE_PARAM}
        options={TYPE_OPTIONS}
        selected={current[TYPE_PARAM]}
        hrefFor={hrefFor}
      />
      <FilterGroup
        label="모집"
        param={RECRUITMENT_PARAM}
        options={RECRUITMENT_OPTIONS}
        selected={current[RECRUITMENT_PARAM]}
        hrefFor={hrefFor}
      />
      <DistrictFilter />
    </div>
  );
}

function FilterGroup({
  label,
  param,
  options,
  selected,
  hrefFor,
}: {
  label: string;
  param: string;
  options: FilterOption[];
  /** 현재 선택된 값. 없으면 "전체"가 선택된 상태다. */
  selected: string | undefined;
  hrefFor: (param: string, value: string | undefined) => string;
}) {
  return (
    <nav aria-label={`${label} 필터`} className="flex items-center gap-3">
      <span className="text-muted-foreground w-10 shrink-0 text-[13px] font-medium">
        {label}
      </span>
      <ul className="flex flex-wrap items-center gap-2">
        {options.map((option) => (
          <li key={option.value ?? 'all'}>
            <FilterChip
              href={hrefFor(param, option.value)}
              selected={option.value === selected}
            >
              {option.label}
            </FilterChip>
          </li>
        ))}
      </ul>
    </nav>
  );
}
