import { Skeleton } from '@/components/ui/skeleton';

/**
 * 목록 자리표시자 (#106 → #111 Step b-1).
 *
 * `useSearchParams`를 쓰는 `AnnouncementList`는 프리렌더 시 클라이언트 렌더로
 * 빠지므로 static shell에는 이것이 실리고, 하이드레이션 직후 URL대로 그려진다.
 * 실제 화면(요약 줄 → 필터 칩 → 카드)과 같은 뼈대를 그려, 목록이 들어올 때
 * 자리가 밀리지 않게 한다.
 */
export function AnnouncementListSkeleton() {
  return (
    <div aria-busy="true" aria-label="공고 목록을 불러오는 중">
      <Skeleton className="mt-2 h-5 w-24" />

      <div className="mt-5 flex flex-col gap-3">
        {[3, 3, 0].map((chips, row) => (
          <div key={row} className="flex h-9 items-center gap-3">
            <Skeleton className="h-4 w-10" />
            {chips > 0 ? (
              Array.from({ length: chips }, (_, index) => (
                <Skeleton key={index} className="h-9 w-16 rounded-full" />
              ))
            ) : (
              <Skeleton className="h-4 w-48" />
            )}
          </div>
        ))}
      </div>

      <ul className="mt-6 flex flex-col gap-3">
        {Array.from({ length: 5 }, (_, index) => (
          <li
            key={index}
            className="bg-card shadow-card ring-border/70 flex gap-4 rounded-xl p-5 ring-1"
          >
            <div className="flex flex-1 flex-col gap-2.5">
              <div className="flex gap-1.5">
                <Skeleton className="h-6 w-11 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-4 w-2/5" />
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-7 w-16" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
