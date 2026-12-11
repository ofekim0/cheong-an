---
version: 1
slug: 'src-app-announcements-boardid-page-tsx'
primary_target: 'src/app/announcements/[boardId]/page.tsx'
related_targets:
  [
    'src/app/announcements/page.tsx',
    'src/app/page.tsx',
    'src/app/subscribe/page.tsx',
  ]
---

# 공고 열람 화면 (상세·목록·홈·구독) — #111 리디자인

## 범위와 모드

- 기본 대상: 공고 상세(`/announcements/[boardId]`). 관련 대상: 목록(`/announcements`), 홈(`/`), 알림 구독(`/subscribe`). 네 화면이 하나의 시각 세계를 공유하므로 계약은 한 벌이다.
- 모드: Operate(도구). 빌드 경로: code-led(이미지 생성 없음).
- 완성도 기준 서비스: 토스, 당근.

## 사용자·과업·제약

- 사용자는 주로 폰 브라우저에서 알림 링크로 상세에 바로 들어온다. 과업은 자기 조건(지역구·공고 유형·모집 유형·신청일)과 맞는지 판단하고 원본 공고·첨부로 넘어가는 것이다.
- 기능 명세(화면·상태·데이터 규칙·접근성)는 `docs/design/v0-prompt.md`의 "유지" 섹션이 출처다. 디자인 지시는 폐기됐다(문서 머리의 표 참고).
- 고정 제약: 밝은 바탕 + 파란 톤(사용자 지정), Pretendard Variable 단일 서체(ADR 018 개정), shadcn/ui 컴포넌트 골격(ADR 016), 라이트 전용, 메뉴는 상단 고정 헤더 3개.

## 미해결 결정

- 하단 탭바: 보류. 재검토 신호는 PWA 설치 지원이 생기거나 메뉴가 4개 이상으로 늘 때(ADR 018 개정 "보류한 결정"). 나중에 하단 바를 붙이기 쉽도록 메뉴 항목은 상수 한 곳에서 정의하고 헤더가 그 상수를 읽게 한다.

## Direction contract

THESIS: 화면에서 가장 밝은 파랑은 언제나 누를 수 있는 것이다. 청년 주거 앱의 카테고리 표준을 토스·당근 수준의 완성도로 다듬는다. 거부하는 것: shadcn 기본값에 색만 바꾼 템플릿, 영문 장식 라벨, 공공기관 게시판의 표·회색 위계.

OWN-WORLD: 옅은 하늘빛 바탕 위 흰 카드, 큰 둥근 모서리, 넉넉한 안쪽 여백, 한 카드에 한 생각. Pretendard 한 서체로 위계를 크기·굵기만으로 세운다. 채도 높은 파랑은 버튼·선택 칩·링크·포커스 같은 행동 요소 전용이고, 배지·장식·정보 강조에는 쓰지 않는다. 쉬운 말투, 재촉 없음.

STORY: 알림을 열면 이 공고가 내 조건에 맞는지 즉시 보이고, 원본 공고·첨부로 한 번에 넘어간다. 목록에서는 신청일 가까운 공고와 마감 여부를 훑어 고른다.

FIRST VIEWPORT: 상세(360px) — 상단 고정 헤더(청안 · 홈/공고 목록/알림 구독), 뒤로가기, 배지 2개, 제목, 그 아래 한 카드에 지역구·공고 유형·모집 유형·청약신청일(가장 큰 글자). 화면 하단 엄지 자리에 "원본 공고 보기" 파란 고정 버튼이 주 행동이다. 목록 — 제목과 결과 요약, 체크 표시가 붙는 필터 칩, 카드마다 오른쪽에 크게 놓인 청약신청일.

FORM: 2라운드 방향 카드 중 외부 후보 "부드러운 생활 앱"(catalog `digital-design-canon-warm-consumer-app-surface`, 판정 competitive)을 사용자가 선택했다. 하단 바는 채택하지 않았다. seed:d659aafad6c70421

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
