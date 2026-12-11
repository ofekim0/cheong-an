/**
 * 지역구 필터 자리 (#111 Step b-1, 동작은 Sprint 3).
 *
 * Sprint 3에서 25개 자치구 다중 선택 칩(`?district=` 쿼리)과 서울 지도 선택이 이
 * 줄에 들어온다(기능 명세: `docs/design/v0-prompt.md` "지역구 필터"). 그때까지는
 * 필터 바 안에서 자리와 라벨 열만 잡아 둔다.
 *
 * 누를 수 있는 요소를 미리 그리지 않는다 — 눌러도 반응 없는 칩은 고장 난 화면으로
 * 읽힌다. 안내 한 줄만 둔다.
 */
export function DistrictFilter() {
  return (
    <div className="flex min-h-9 items-center gap-3">
      <span className="text-muted-foreground w-10 shrink-0 text-[13px] font-medium">
        지역구
      </span>
      <p className="text-muted-foreground text-[15px]">
        지역구로 고르는 기능은 곧 추가돼요
      </p>
    </div>
  );
}
