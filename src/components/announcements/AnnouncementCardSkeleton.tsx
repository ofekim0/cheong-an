import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';

/**
 * 글자 한 줄 자리. 바깥 상자는 실제 글자와 같은 글자 크기·줄 높이를 받아 `1lh`
 * (그 줄 높이) 만큼 차지하고, 회색 막대는 글자 높이 정도로 가운데에 둔다. 막대 높이를
 * 픽셀로 따로 맞추면 카드의 글자 크기·줄 높이가 바뀔 때 자리표시만 어긋난다.
 */
function SkeletonLine({
  textClassName,
  barClassName,
}: {
  /** 실제 카드에서 그 줄이 쓰는 글자 크기·줄 높이 클래스. */
  textClassName: string;
  /** 막대 폭 등. */
  barClassName: string;
}) {
  return (
    <div className={cn('flex h-[1lh] items-center', textClassName)}>
      <Skeleton className={cn('h-[0.8em]', barClassName)} />
    </div>
  );
}

/**
 * `AnnouncementCard` 1장의 자리표시자 (#111 Step b-1 → b-2).
 *
 * 목록 스켈레톤과 홈 "최근 공고"가 함께 쓴다. 카드가 들어올 때 자리가 밀리지 않도록
 * 실제 카드와 **같은 줄 구성·같은 간격**으로 그린다 — 배지, 제목(모바일 두 줄 / `sm`
 * 이상 한 줄), 위치, 게시일 / 오른쪽 청약신청 라벨과 큰 날짜. 실측(b-2 audit) 기준
 * 360px 카드 177px · 1280px 153px에 맞춘다. 줄 구성이 `AnnouncementCard`와 달라지면
 * 높이가 어긋나므로 카드를 고칠 때 함께 고친다.
 *
 * 카드처럼 `<li>`라서 `<ul>` 안에 둔다.
 */
export function AnnouncementCardSkeleton() {
  return (
    <li className="bg-card shadow-card ring-border/70 flex gap-4 rounded-xl p-5 ring-1">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex gap-1.5">
          <Skeleton className="h-6 w-11 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <div>
          <SkeletonLine
            textClassName="text-[17px] leading-snug"
            barClassName="w-full"
          />
          <SkeletonLine
            textClassName="text-[17px] leading-snug sm:hidden"
            barClassName="w-3/5"
          />
        </div>
        <SkeletonLine textClassName="text-[15px]" barClassName="w-2/5" />
        <SkeletonLine textClassName="text-[13px]" barClassName="w-24" />
      </div>
      <div className="flex shrink-0 flex-col items-end">
        <SkeletonLine textClassName="text-[13px]" barClassName="w-12" />
        <div className="mt-0.5">
          <SkeletonLine
            textClassName="text-[22px] leading-tight"
            barClassName="w-16"
          />
        </div>
      </div>
    </li>
  );
}
