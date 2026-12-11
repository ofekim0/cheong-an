'use client';

import { Button } from '@/components/ui/button';

/**
 * 공고 화면의 오류 경계 (#111 Step b-1).
 *
 * 목록 데이터는 static shell에 실려 오므로(ADR 015) 조회 실패는 빌드·재생성 시점에
 * 드러나고 사용자는 마지막 정상본을 받는다. 이 경계가 받는 것은 브라우저 렌더 중
 * 예외다. 하위 경로(`/announcements/[boardId]`)도 이 경계 안에 있다 — 문구가 두
 * 화면 모두에 맞도록 "공고"로 쓴다.
 *
 * "다시 시도"는 `unstable_retry`다 — `reset`과 달리 내용을 다시 받아 그린다
 * (Next 16 권장).
 */
export default function AnnouncementsError({
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 pt-7 pb-16 sm:pt-10">
      <div
        role="alert"
        className="bg-card shadow-card ring-border/70 flex flex-col items-center gap-4 rounded-xl px-6 py-12 text-center ring-1"
      >
        <div className="flex flex-col gap-1">
          <p className="text-foreground text-[17px] font-semibold">
            공고를 불러오지 못했습니다.
          </p>
          <p className="text-muted-foreground text-[15px]">
            잠시 후 다시 시도해 주세요.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => unstable_retry()}
          className="h-11 rounded-full px-5 text-[15px] font-semibold"
        >
          다시 시도
        </Button>
      </div>
    </main>
  );
}
