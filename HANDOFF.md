# HANDOFF: 청안 프로젝트 — Claude Code 인계 문서

> 이 문서는 Claude.ai에서 진행한 기획/의사결정 세션의 결과물입니다.
> **2~10장은 Step 1 인계 시점의 스냅샷**이며, 이후 진척은 아래 "0. 최신 상태"에 갱신합니다.

---

## 0. 최신 상태 (2026-12-16 기준)

### ✅ 완료 — UI 디자인 품질 검증 도구 Impeccable 도입 (#114, ADR 018, PR #115 머지 2026-11-27 · `PRODUCT.md` PR #117 머지 2026-12-04, #114 닫음)

**UI 결과물을 검증하는 도구로 [Impeccable](https://github.com/pbakaus/impeccable)(v4.11.1)을 프로젝트 범위에 설치했다.** #111은 v0가 디자인을 **생성**하고 ADR 016의 shadcn/ui가 컴포넌트 기반을 맡는데, 결과물을 **검증**할 수단이 없었다. Impeccable은 그 결과를 재는 역할만 한다. 디자인을 새로 만드는 명령(`bolder`·`overdrive`·`live`)은 v0와 겹쳐서 쓰지 않는다. 근거와 선택지(수동 검토 / axe·Lighthouse / 전면 도입 / 단계적 도입 채택)는 **ADR 018**이 단일 출처다. **→ 2026-12-11 개정: #111 생성도 Impeccable이 맡는다**(v0 경로 폐기, ADR 018 "개정" 절 · 아래 #111 섹션).

- **설치 산출물은 커밋하지 않는다.** `.claude/skills/impeccable/`·`.claude/agents/impeccable-*.md`(68개 파일)는 `.gitignore` 처리했다. 새 환경에서는 `npx impeccable install --providers=claude --scope=project`로 재설치하고 훅 질문에 `n`을 입력한다. 커밋하는 것은 프로젝트 설정 `.impeccable/config.json`뿐이다(크롤러 픽스처 `src/lib/crawler/__fixtures__/**` 검출 제외).
- **디자인 훅·CI 게이트는 보류했다.** CI(`detect --sarif`)는 #111 Step d 머지 후 건다. 훅은 수동 `detect`를 잊는 일이 생기면 켠다(ADR 018 승격 조건).
- **시범 실행에서 결함 1건을 찾았다**: `globals.css`의 `body { font-family: Arial }`이 `next/font`로 로드한 Geist를 덮어써서, Geist는 다운로드만 되고 쓰이지 않는다. **따로 고치지 않고 #111 Step a로 넘겼다**(아래 #111 섹션). 렌더 스캔에서는 페이지네이션 비활성 버튼 대비 1.5:1이 1건 나왔는데, WCAG 1.4.3의 비활성 컴포넌트 예외라 위반이 아니다.
- **함정(Windows)**: 렌더 스캔용 dev 서버를 Git Bash(`/c/...` 경로)에서 띄우면 Turbopack이 모든 경로를 404로 응답한다. **PowerShell(`C:\...`)에서 띄운다.**

**적용 순서**(근거는 ADR 018 결과 절, #111 연결 지점은 아래 #111 섹션):

1. ~~설치(훅 거절)~~ → ~~`.gitignore`·픽스처 제외~~ → ~~ADR 018~~ (PR #115, 2026-11-27 완료)
2. ~~`/impeccable init` → `PRODUCT.md`~~ (PR #117, 2026-12-04 완료 — #114 닫음)

3. ~~#111 Step a: Pretendard 주입 + `body` Arial 정리 → `detect src/`의 `overused-font` 소거~~ (PR #119, 2026-12-11 완료 — 검출 0건)
4. **`DESIGN.md`는 #111 빌드 마무리에서 작성한다**(ADR 018 개정): Step d까지 머지된 뒤 `new-work` 마무리 — 검수 에이전트(`impeccable-finish-reviewer`) 판정 → documenter가 빌드 결과에서 `DESIGN.md`·`.impeccable/design.json` 작성. 원안의 "Step a 머지 후 `/impeccable document`"는 대체됐다.
5. **#111 Step b~d**: 각 Step 뒤 해당 화면 렌더 스캔(`detect http://localhost:3000/...`, PowerShell에서 띄운 dev 서버)과 `critique`·`audit`. 기준은 방향 계약 + `v0-prompt.md` "유지" 섹션의 접근성 요구(대비 AA, 선택 상태를 형태로도 구분). WCAG 예외 판단은 `npx impeccable ignores add-value` 또는 인라인 주석에 사유.
6. **Step d 머지 후 CI 게이트**: `ci.yml`에 `detect --sarif` → `upload-sarif`(code scanning). 이 시점에 ADR 018을 "수락됨"으로.
7. **(조건부) 디자인 훅**: 수동 `detect`를 잊는 일이 생기면 `/impeccable hooks on`.

쓰지 않는 것: `live`·`generate`(Apply가 채팅 세션이 없으면 권한 우회 모드로 CLI를 실행 — ADR 018 주의 사항). 생성 명령(`new-work` 흐름, `polish`·`harden` 등)은 ADR 018 개정으로 허용됐다.

### 🔄 관찰 중 — 크롤 스케줄러 이전 (#102, ADR 017, PR #113 머지 2026-11-23)

**크롤 정기 실행을 GitHub Actions `schedule`에서 cron-job.org(매시 17분)로 옮겼다.** GHA `schedule`이 best-effort라 매시 설정이 실제로는 하루 3~8회만 발화했다(2026-11 실측: 최근 15회 간격 3시간 59분 ~ 8시간 58분, 전 회차 `success` — 실패가 아니라 미발화). 새 공고 알림이 최대 9시간 늦게 나가고 있었고 아무 신호도 없었다. 근거·선택지(Vercel Cron은 Hobby에서 여전히 하루 1회, Supabase `pg_cron`+`pg_net`은 차선책)는 **ADR 017**이 단일 출처.

- **바뀐 것은 "누가 호출하는가" 하나** — `/api/cron/crawl`·`CRON_SECRET` Bearer 인증·응답 계약은 그대로. `crawl.yml`은 `schedule`을 지우고 `workflow_dispatch`(수동 비상 트리거)만 남겼다.
- **정기 트리거는 하나만 둔다.** 라우트에 서버 측 잠금이 없어 두 호출이 겹치면 같은 공고가 중복 발송된다. cron-job.org 호출은 GHA `concurrency` 그룹 밖이므로 **수동 실행은 매시 17분 부근을 피한다.**
- **`CRON_SECRET`은 이제 세 곳**(Vercel·GitHub Secrets·cron-job.org 요청 헤더). 회전 시 함께 갱신. cron-job.org 설정값은 README "크롤링 스케줄러".
- **머지 전 검증**: 2026-11-23 16:17 KST 회차 200 OK, 같은 시각 GHA 실행 없음으로 출처 교차 확인.
- **남은 일 — 관찰 후 마무리**: 며칠간 cron-job.org 이력으로 **하루 약 24회·간격 약 1시간**을 확인한 뒤 #102를 실측 근거와 함께 닫고 ADR 017 → "수락됨", ADR 004 → "대체됨". 미충족이면 ADR 017 선택지 D(`pg_cron`)로.
- **관찰 항목**: cron-job.org 요청 타임아웃(30초로 알려짐)과 신규 공고가 많은 회차의 소요 시간(평소 10~25초). 끊겼을 때 Vercel 함수가 끝까지 실행되는지는 미확인(ADR 017 결과 절).

**같은 PR에서 드러난 환경 문제 2건**(코드 원인 아님):

1. **테스트 Supabase(`cheong-an-test`) 자동 일시정지 재발** — 9월 이후 PR이 없어 멈춰 CI 빌드·Vercel Preview가 `fetch failed`(`ENOTFOUND`)로 실패. Resume 직후 몇 분은 DNS는 풀려도 **Cloudflare 521**이 난다 — 실제 조회(`/rest/v1/announcements` + service role)가 200이 된 뒤 재실행해야 한다. 오래 쉰 뒤 PR을 올릴 때는 먼저 Resume.
2. **E2E 러너 `ubuntu-24.04` 고정** — `ubuntu-latest`가 26.04로 바뀌면서 Playwright 1.58이 `does not support chromium on ubuntu26.04-x64`로 설치를 거부했다. **임시 조치**이고, Playwright를 26.04 지원 버전으로 올리면 되돌린다(`e2e.yml` 주석). `ci.yml`·`crawl.yml`은 Playwright를 쓰지 않아 `ubuntu-latest` 유지.

### 🔄 진행 중 — UI 디자인 일괄 적용 (#111, Impeccable 경로, Step a·b-1·b-2 완료 PR #119·#121·#123 머지 2026-12-11·12-16)

**2026-12-11 결정 게이트 결론: v0 이식 대신 Impeccable 리디자인으로 간다.** v0 1회 생성 결과와 Impeccable 방향 라운드(카드만)를 나란히 비교했다. 시각 세계는 거의 같았고(밝은 바탕·파란 주색) 완성도와 이식 비용에서 갈렸다 — v0 결과는 템플릿 기준에 걸리고 접근성 위반 2건(단일 선택 칩을 색만으로 구분, 마감 카드 투명도로 대비 약 3.0:1), 한 줄 압축 코드라 손 이식이 필요했다. 비교표·근거는 **ADR 018 "개정" 절**이 단일 출처.

- **방향**: 2라운드(밝은 바탕 + 파란 톤 고정) 카드 "부드러운 생활 앱" — **파랑은 누를 수 있는 요소에만**, 카테고리 표준을 **토스·당근** 수준으로 다듬는다. 세부(첫 화면 구성 등)는 방향 계약 `.impeccable/surfaces/src-app-announcements-boardid-page-tsx.md`(상세 기본, 목록·홈·구독 관련 대상)가 단일 출처.
- **기능 명세는 `docs/design/v0-prompt.md`의 "유지" 섹션**(화면·상태·데이터 규칙·접근성). 디자인 지시는 폐기(문서 머리의 처리 표).
- **고정 제약**: Pretendard 단일 서체(동적 서브셋), shadcn/ui 골격(ADR 016 개정 — 유지 조건 3가지), 라이트 전용, 메뉴는 상단 헤더 3개. **하단 탭바는 보류** — 재검토 신호는 PWA 설치 지원·메뉴 4개 이상(ADR 018 개정 "보류한 결정").

**Step a 완료·머지**(PR #119, 2026-12-11): shadcn 초기화(Radix, `utils` → 기존 `cn`, 미사용 의존성은 첫 컴포넌트 때 추가), `globals.css` 역할 토큰(행동 전용 파랑 `#1d56e0`, 대비 계산값 주석), Pretendard 동적 서브셋, 메뉴 상수(`src/constants/navigation.ts`) + `SiteHeader`·`MainNav`·`HeaderAccount`·`SiteFooter`. 유닛 330 → **335**, E2E 12/12, `detect` 0건, 빌드 기호 불변(`/`·`/announcements` ○, 상세·구독 ◐). 학습 문서 `docs/learning/step111-static-shell-personalization.md`.

- **헤더 계정 표시는 브라우저에서 그린다(표시 전용)**: 서버에서 세션을 읽으면 모든 페이지에 요청마다 조회가 붙고 static shell이 깨진다. 권한 판정은 기존대로 서버(`getClaims`). Supabase 클라이언트는 `import()` 지연 로드 — 정적 import 때 홈 첫 로드 JS gzip +72KB → +10KB(184 → 194KB).
- **함정**: Cache Components에서 `usePathname`도 동적 라우트(`/announcements/[boardId]`)에서는 Suspense가 필요하다(빌드 실패). fallback은 "표시 없는 메뉴"로 둬 셸에서 링크가 사라지지 않게 했다.
- **함정**: 캡처용으로 E2E 포트(3100)에 `next start`를 띄워 둔 채 E2E를 돌리면 Playwright가 그 서버를 재사용해(`reuseExistingServer`) 테스트 DB가 아닌 `.env.local`로 돈다 — 시드 미노출 등으로 실패. 수동 서버는 다른 포트로.
- **확인 완료**(2026-12-11): 로그인 상태 헤더의 계정 표시를 프로덕션에서 확인했다(Step a 머지 시점에는 E2E 로그인 테스트 통과만 있었다).
- PR #119는 squash가 아니라 머지 커밋으로 들어가 컨벤션 밖 메시지 `3077a63`이 히스토리에 남았다(기록만).

**Step b-1 완료·머지**(PR #121, 2026-12-11): 공고 목록 화면. Impeccable v4.13.8로 업데이트 후 진행(`doctor`는 `buildPath` 미기록 1건 — 앱 화면은 code-led라 영향 없음). 방향 계약의 FIRST VIEWPORT가 목록 구성을 정해 레이아웃 라운드는 건너뛰었다. 유닛 335 → **356**, E2E 12/12, `detect` 0건, 빌드 기호 불변(`/announcements` ○).

- **카드**: 청약신청일을 오른쪽 열에 가장 큰 글자로(22px `MM.DD`, 올해가 아니면 연도, sr-only로 전체 날짜). **마감은 투명도 대신 보조 글자색 + "마감" 글자**(AA 유지). 배지는 파랑 없이 유형=옅은 채움·모집=테두리.
- **칩**: `FilterChip` — 선택 칩은 파란 채움 + 체크 아이콘, 보이는 36px / 터치 44px. `DistrictFilter`는 라벨 + 안내 한 줄만(동작하지 않는 칩을 미리 그리지 않음, 동작은 Sprint 3).
- **페이지네이션 생략 표시**(`paginationWindow`): 실데이터 187건·10페이지라 번호 전부를 그리면 360px에서 넘쳤다. 처음·끝·현재 앞뒤만 남기고 `…`, 모바일은 이전·다음 아이콘만. 터치 영역과 보이는 원을 분리.
- **상태**: 이유별 빈 상태 행동(첫 페이지로·필터 풀기·알림 받기), 카드 모양 스켈레톤, `announcements/error.tsx`(`unstable_retry` — 상세 경로도 이 경계 안).
- **순수 함수**: `todayInSeoul`·`isApplicationClosed`·`applicationDateDisplay`·`listEmptyAction`. `today`는 `AnnouncementList`(브라우저 전용 트리)에서 구해 하이드레이션 불일치 없음.
- **함정**: `shadcn add`가 `components.json`의 `utils` 별칭을 무시하고 외부 `cn` 패키지를 import·설치하고, `radix-ui`·`class-variance-authority`는 빠뜨렸다. import 한 줄만 레포 `cn`으로 보정(본문 무수정 — ADR 016 유지 조건 1 비해당 판단, PR 본문에 기록). **다음 `shadcn add`에서도 같은 보정이 반복되면 조건 1 관점에서 재검토.**
- **함정**: `impeccable shot`이 로컬 `next start`(3200)에 접속 타임아웃 — 레포 Playwright 스크립트로 캡처를 대체했다(캡처는 gitignore된 `.impeccable/review/b1/`).
- PR #121도 squash가 아니라 머지 커밋(`4416e0e`)으로 들어갔다(기록만).

**Step b-2 완료·머지**(PR #123, 2026-12-16): 홈 화면. 소개 + 진입점 2개(**알림 받기**만 파란 채움, 공고 목록 보기는 테두리) + 로그인 필요 안내 한 줄 + 최근 공고 3건(`AnnouncementCard` 재사용, 제목 `headingLevel="h3"`). 유닛 356(변화 없음), E2E 12 → **15**, `detect --changed` 0건, 빌드 기호 불변(`/` ○). 학습 문서 `step111-static-shell-personalization.md` §8·§9 추가.

- **데이터**: `fetchAllAnnouncements`를 `lib/announcements/fetchAnnouncements.ts`로 옮겨 홈·목록이 **같은 캐시 항목**을 읽는다. 홈은 서버에서 `paginate(items, 1, HOME_RECENT_COUNT)`로 3건만 잘라 넘긴다(HTML 약 21KB).
- **오늘 날짜는 브라우저에서**(`useTodayInSeoul`, `useSyncExternalStore`): 서버 `null` → 카드 모양 자리표시, 브라우저 → 카드. 프리렌더에 날짜가 굳지 않고 하이드레이션 불일치도 없다.
- **자리표시 높이**: `AnnouncementCardSkeleton`으로 분리하고 줄마다 `1lh`로 실제 카드 높이에 맞췄다(360px 120 → 177px, 1280px 153px, JS 끔/켬 실측 일치). 목록에도 적용.
- **포커스 외곽선**: shadcn 버튼의 50% 링(바탕 대비 약 2.2:1)을 `globals.css`의 `focus-outline` 유틸리티로 전역 3px 외곽선으로 바꿨다. `button.tsx` 무수정(ADR 016), 링 변수 한 줄만 `!important`(같은 명시도 + 정렬 순서). 목록 빈 상태 버튼에도 적용. **새 `buttonVariants` 링크·버튼에는 `focus-outline`을 붙인다.**
- **함정**: 홈이 공고를 읽게 되자 E2E 시드 테스트 3건 실패 — Playwright `webServer.url`(`/`)의 **준비 확인 요청**이 setup 시드보다 먼저 홈을 렌더해 "0건"이 캐시에 남았다. 시드를 setup 프로젝트로 옮기고(지우지 않음, upsert 멱등) 준비 확인 주소를 `/favicon.ico`로 바꿨다. spec의 직렬 실행·`deleteAnnouncement`는 제거.
- **함정**: `impeccable detect <URL>`이 로컬 `next start`(3200)에 접속 타임아웃(`localhost`·`127.0.0.1` 모두, b-1의 `shot`과 같은 증상). Playwright MCP 브라우저에 `detect.js`를 주입하는 방식(`live-server`)은 동작했다 — 렌더 검사는 그쪽으로.
- **critique 26/40 · audit 16/20**(에이전트 3개 독립 실행). 반영: 포커스 외곽선, 자리표시 높이, 소개 문구·로그인 안내, 0건 문구. 에이전트 여러 개가 Playwright 브라우저 하나를 공유하면 서로 창 크기를 바꾸니, 화면 폭 관련 판단은 재측정 여부를 확인한다.
- PR #123도 머지 커밋(`2af5a89`)으로 들어갔다(기록만).

**후속(b-2 critique·audit에서 보류)** — 다른 화면과 공유하거나 범위 밖이라 이번에 고치지 않았다:

- **JS가 없으면 사이트 전체가 내용을 못 보여 준다**: 홈 최근 공고·목록(ADR 015 클라이언트 렌더)·상세(PPR) 모두 자리표시만 남는다. 홈만 고치면 안내를 따라간 목록도 비어 효과가 없다 → 루트 레이아웃 `<noscript>` 안내(원본 사이트 링크) 검토.
- **카드 공용**(목록·홈): 남은 날짜 표시(D-n — 청약신청일이 시작일인지 하루짜리인지 ADR 014 확인 먼저), 제목 앞 "[민간임대]"가 배지와 중복, 글자 200% 확대 시 제목·위치 잘림(날짜 열 `shrink-0`).
- **헤더**(Step a): `/subscribe`로 가는 링크 이름이 세 가지(알림 받기·알림 구독·로그인) → Step d 때 이름 통일 검토. 글자 200%에서 헤더 가로 넘침.
- **전역 P3**: `Skeleton`이 `prefers-reduced-motion` 무시, 글자 크기 px 고정(타입 스케일 토큰 없음), 본문 바로가기 없음, 루트 `error.tsx` 없음.

**다음**: **c(상세: 조건 4개 카드 + 하단 "원본 공고 보기" 고정 버튼)** → d(구독) → 빌드 마무리(검수 에이전트 + `DESIGN.md`) → CI 게이트. Sprint 3 지역구·유형 필터는 Step b·d에서 **마크업 자리만** 두고 동작은 Sprint 3(2026-11-23 확정 순서 유지).

- **#112**(2026-09-07 등록): 홈 카드용 단지 사진·지하철역을 "주택찾기" 페이지에서 수집. 데이터 없이 동작하도록 만들므로 **#111을 막지 않는다.**

### ✅ 완료 — 목록 데이터 전달 모델 전환 (#106, ADR 015, 2026-09-04 이슈 닫음)

**Step a**(PR #107) **· b**(PR #108) **· c**(PR #109) 전부 머지. 유닛 310 → 348 → 353 → **330**(Step c에서 구 서버 목록 조회 테스트 23건 삭제). 결과: 필터·페이지 클릭 서버 요청 **0건**(전 0.33~1.0s 왕복), `/announcements` 빌드 기호 `◐` → `○`, 목록 캐시 항목 조합 수 → 1건, Vercel Preview가 프로덕션 DB 대신 테스트 프로젝트를 봄. 프로덕션 첫 바이트 0.13~0.15s(CDN HIT). 배포 직후 첫 요청 1회는 shell 재생성으로 ~1s.

**배경**: 필터(공공/민간·최초/추가)·페이지 클릭이 체감상 느렸다. 원인은 세 겹 — ① 필터 바가 Suspense 안 서버 컴포넌트라 선택 칩 상태조차 서버 응답으로 옴(transition이 기존 화면 유지 → 클릭이 씹힌 것처럼 보임), ② 목록이 `searchParams` 뒤에 있어 클릭마다 서버 왕복 필수(prefetch는 shell만 받아 무력), ③ 왕복이 히트여도 0.33~0.37s·콜드 1.0s(ADR 013 측정). **데이터는 크롤 주기로만 바뀌고 전체 77건(요약 20KB 안팎)** — 필터 조건마다 서버가 잘라 줄 이유가 없다. ADR 013 선택지 표에 "전량을 내려보내고 브라우저가 고른다" 축이 없었다(기각이 아니라 미검토).

**결정(ADR 015)**: 전량 요약을 `'use cache'` + 태그로 **static shell에 임베드**하고, 필터·페이지네이션은 `useSearchParams` 기반 클라이언트가 로컬 계산. 링크는 `href` 유지 + `history.pushState`(shallow routing)로 서버 요청 0. ADR 013의 "쿼리 조합별 `remote` 캐시" 모델과 세부 판단 1을 대체하고 플래그·태그 무효화·`{ expire: 0 }`은 유지. **성장 트리거**(첫 로드 압축 후 50KB / 클릭 반응 100ms) 중 하나가 깨지면 청크 분할 + TanStack Query로 한 층 얹는다 — 지금은 하지 않음(설계할 정보 없음, 첫 브라우저 fetch 시점이 TanStack Query 도입 시점).

**선행 #101 완료·머지**(PR #105, 2026-09-04 이슈 닫음): 목록 → 상세 E2E. 테스트 DB `announcements`가 0건이라 스펙이 시드를 넣고 정리한다(`e2e/helpers/announcements.ts`, 결정적 고정값 — dev 서버 재사용 시 `'use cache'` 잔존 캐시와 무관하게 같은 화면). 비로그인으로 실행(ADR 009 열람 공개 방어). 함정: 클라이언트 내비게이션 직후 목록 카드 `<dd>`가 DOM에 남아 날짜 문자열이 둘 → 상세 단언을 `article` 범위로 좁혔다.

**Step a 완료·머지**(PR #107): `filterAnnouncements.ts`(순수 함수 — `hasActiveFilters`/`filterAnnouncements`/`countPages`/`paginate`/`selectListPage`, `AnnouncementFilters` 타입의 새 소유자), `parseListParams`에 `URLSearchParams` 어댑터(`toParamRecord`·`parseListQuery`, 파싱 규칙 재사용), `listAllAnnouncementSummaries`(range·count 없음). 정렬은 조회 쪽만 담당하고 브라우저는 재정렬 안 함. 유닛 310 → 348.

**Step b 완료·머지**(PR #108): `page.tsx`가 `searchParams`를 받지 않음(171줄 중 158줄 삭제), `AnnouncementList`(클라이언트, 분기 없음 — 전부 `lib` 호출), `ListLink`(수정키 없는 좌클릭만 `pushState`, `prefetch={false}`, 페이지네이션만 scrollToTop), 빈 목록 문구·건수 문구를 `formatAnnouncement`로 이동. **검증**: 빌드 기호 `◐` → **`○` Static**(Revalidate 1h·Expire 1d), 필터·페이지 클릭 5회 네트워크 요청 **각 0건**(Playwright 스크립트), 뒤로가기·직접 진입·Ctrl+클릭 정상. 유닛 348 → 353. **CI 빌드가 처음으로 DB를 읽게 되어 `ci.yml` Build에 `TEST_*` secrets 주입.** **Vercel Preview가 여기서 깨졌다** — Preview 환경에 서버용 두 변수가 없었고 `NEXT_PUBLIC_*`은 프로덕션 값으로 Preview에도 들어가 있었다(= Preview가 그동안 프로덕션 DB를 봄). 네 변수를 Preview 전용으로 `cheong-an-test` 값으로 추가해 해결(ADR 015 결과 절). 규칙: **프로덕션 아닌 모든 자동 실행(CI·E2E·Preview)은 테스트 프로젝트**. 함정: `NEXT_PUBLIC_` 변수를 Secret으로 저장하면 이후 편집 불가 → 삭제 후 Config로 재생성.

**Step c 완료·머지**(PR #109): 구 서버 조회 경로(`listAnnouncements`·`countAnnouncements`·`applyFilters`·`PGRST103`) 삭제, `AnnouncementFilters` re-export 제거, 태그 주석 근거 정정(constants·크롤 라우트 — "쿼리 조합마다"에서 "목록 1건 + 상세 boardId별"로), 필터 클릭 E2E(document·fetch·xhr 요청 0건 단언, 시드 공유로 `serial` 모드 — `sendChannels.spec.ts`와 같은 이유), 학습 문서 **`step106-client-side-filtering.md`**(보편 패턴: 지연 3겹 진단 / request-time 값을 읽지 않는 조건 / 순수 함수 분리 / `href` + `pushState` / 요청 0건 검증 / 빌드의 DB 의존과 Preview env 함정 / 크기 상한), `step83-cache-components.md` 포인터, ADR 015 결과 보강(프로덕션 실측 + Vercel Preview env 사건). **다음 단계(청크 분할 + TanStack Query)는 ADR 015 성장 트리거(첫 로드 압축 후 50KB / 클릭 100ms)가 깨질 때** — TanStack Query 첫 소비자는 "브라우저의 첫 직접 fetch"(열어둔 탭 백그라운드 리프레시 또는 청크 지연 로드)이고, 그 시점에 ADR로 기록한다.

**공공 공고 1건 확인(2026-09-04)**: "public 공고가 사라졌다"는 의문에 세 지점(프로덕션 DB·배포 페이지·원본 soco 목록 12페이지)을 대조 — 전부 6624 1건으로 일치. 원본도 최근 120건 중 공공 1건(SH 공공임대는 연 1~2회 일괄 공고). 부트스트랩 시작(6562, 06-11) 이전의 1차 공고는 수집 범위 밖(ADR 005). 결함 아님.

### ✅ 완료 — 공고 상세 페이지 + 링크 내부 일원화 (#96·#98, 2026-09-04 이슈 닫음)

**#96**(상세 페이지 + URL 일원화, PR #97) **· #98**(원본 공고 링크, PR #99) 머지. 유닛 294 → **310**.

**`/announcements/[boardId]`가 생겼다.** `getAnnouncementByBoardId`(없으면 null — 공개 경로는 임의로 바뀔 수 있어 500이 되면 안 된다)로 조회하고, 목록과 달리 컬럼을 고르지 않는다(1건이고 `raw_content`가 렌더 대상 본문 그 자체). **`AnnouncementRow` 타입이 이 시점에 처음 소비자를 얻었다.** 렌더링 모델은 목록과 같은 PPR — `params`를 Suspense 하위에서 읽어 빌드 출력 `◐`를 확인했고, `generateStaticParams`는 쓰지 않는다(공고가 계속 추가돼 프리렌더 집합이 곧 낡는다). 캐시 태그는 목록과 공유한다(boardId별 태그를 배제한 근거는 page.tsx 주석).

**알림·목록 링크를 내부 상세로 일원화했다.** 9-c 주석이 "상세 페이지가 생기면 알림 URL 빌더와 **함께 한 번에** 교체한다"고 판단을 남겨뒀기에 Step 분할 없이 한 PR로 갔다. 빌더는 `lib/announcements/announcementUrl`로 신설 — `lib/push`가 아닌 이유는 이메일도 쓰기 때문이고, 기존에 `buildEmailPayload`가 `lib/push/`에서 가져와 **채널 간 방향이 어긋나 있었다**. 절대 URL 출처는 **`NEXT_PUBLIC_SITE_URL`**(미설정 시 throw — 폴백은 설정 누락을 위장한다는 ADR 013 판단을 따름). `ChannelAdapter` 계약(ADR 011 축2)은 무변경 — env를 빌더가 직접 읽어 origin을 어댑터로 관통시킬 필요가 없었다.

**#98은 #96이 지불한 대가를 보완한다.** 상세 본문은 `parseDetailPage`가 `.text()`로 뽑은 **평문**이라 원본의 표·이미지·서식이 없다. 첨부 PDF가 있으면 우회되지만 `attachment_url`이 null인 공고는 원본에 닿을 경로가 **아예 없어진다** — 그래서 "원본 공고 보기" 링크를 첨부 유무와 무관하게 항상 노출한다. `buildSourceUrl`은 `getSiteUrl()`을 타지 않는다(원본 URL은 배포 도메인과 무관하며, 여기서 env를 읽으면 설정 누락이 페이지 렌더까지 깨뜨린다).

**⚠️ `NEXT_PUBLIC_SITE_URL` 동작은 아직 미검증이다.** Vercel 등록·재배포는 완료(Type은 `Config` — `NEXT_PUBLIC_` 접두사 값은 Secret으로 저장 불가). 다만 알림 코드는 **신규 공고가 있을 때만** 실행되므로(`newCount: 0`이면 어댑터가 대상 조회 없이 no-op) 배포 후 아직 한 번도 타지 않았다. **다음에 새 공고가 온 회차의 크롤 응답 본문**으로 확인한다 — 정상이면 `notifications.web_push.sent`, 미설정이면 `notifications.web_push.error`. 크롤은 어느 쪽이든 200이라 응답을 봐야 갈린다.

**프로덕션 스모크(2026-09-04, curl)**: 목록 200 + 내부 상세 링크(soco로 나가지 않음), 상세 200 + 원본 링크 + 첨부 링크 + 본문 `whitespace-pre-wrap` 확인. **여기서 결함 하나를 발견해 #100으로 분리했다** — 없는 boardId(`/announcements/999999`)가 **화면은 not-found인데 HTTP 상태는 200**이다(soft 404). PPR이 static shell과 함께 상태 코드를 먼저 내보내므로 Suspense 안쪽의 `notFound()`가 이를 바꿀 수 없다. 사람 방문자에게는 영향이 없고 검색엔진·링크 체커만 오인한다. 고치려면 `params`를 Suspense 밖으로 꺼내야 하는데 그 순간 static shell을 잃으므로(`◐` → `ƒ`) 현행 유지 + 기록 정정으로 두고 재검토 시점을 #100에 남겼다.

### ✅ 완료 — 공고 날짜 필드 정정 (#86, 2026-09-03 이슈 닫음)

**Step a**(매핑 정정, PR #93) **· Step b**(리네임 + 부재 필드 제거, PR #94) 머지. 유닛 294 → **295**.

**`parseListJson`의 매핑이 원본과 어긋나 있었다** — `optn1`(공고게시일)을 `applicationStartDate`로, `optn4`(청약신청일)를 `applicationEndDate`로 넣었다. Step a에서 `optn4` → 청약신청일로 옮기고 마감일은 null로 고정했다. `optn1`은 `regDate` 파생 `postDate`와 같은 값이라 매핑에 쓰지 않는다(픽스처 첫 행에서 교차 확인 — `optn1 = postDate = 2026-05-14`).

**Step b는 스키마까지 갔다(ADR 014)** — `applicationStartDate` → `applicationDate`(DB `application_date`) 리네임 + `applicationEndDate`·`resultDate` **제거**(마이그레이션 00004: RENAME + DROP 2건). 제거 근거는 "값이 들어올 경로가 구조적으로 없다"다 — `parseDetailPage`가 하드코딩 null을 반환하고 저장 경로는 detail 출력만 쓴다(ADR 003 옵션 B). 유지 쪽을 배제한 이유는 **되살리는 비용(`ADD COLUMN` 1건) < 남겨두는 비용(모든 신규 소비자가 지불하는 해명 비용)**이고, 실제로 `formatAnnouncement`·`AnnouncementCard`에서 이미 두 번 지불했다(이 Step에서 두 주석 블록 삭제). `subscriptionDate`는 **의도적으로 배제** — 이 코드베이스에서 `subscription`은 웹 푸시 구독을 뜻해 어휘가 충돌한다(ADR 014 축 1). 18파일 +79/−96(순감 48줄)이 이 작업의 성과다 — 없는 필드를 걷어내니 그것을 방어하던 코드·주석이 함께 사라졌다. UI 표기는 이미 단일 날짜라 **동작 변경 없음**.

**✅ 마이그레이션 00004 적용·검증 완료**(2026-09-03): 프로덕션 + 테스트(`cheong-an-test`) 양쪽 적용. 적용 후 `information_schema.columns`로 `application_date` 존재·구 컬럼 3개(`application_start_date`·`application_end_date`·`result_date`) 부재를 확인했고, 목록 페이지 정상 표기(읽기 경로)와 Crawl 수동 dispatch 200·카나리 위반 0·알림 0건(`latestBoardId` 6645)을 확인했다. 스큐 구간은 닫혔다.

**쓰기 경로를 스키마 조회로 확정한 이유**(같은 검증이 다시 필요할 때 되짚을 것): dispatch 회차가 `newCount: 0`이라 `upsertAnnouncements`는 빈 배열에서 즉시 반환해 Supabase를 호출하지 않았다 — UPSERT 자체는 안 타봤다. 실제 쓰기를 유발하려면 `last_board_id`를 낮춰 재크롤해야 하는데, **`dispatchNotifications`는 재감지 공고를 신규와 구분하지 않으므로 구독자에게 실제 발송이 나간다**(`route.ts`의 `details: newDetails`). 그래서 스키마 조회로 대체했다: `detailToRow`가 만드는 컬럼명 13개는 유닛 테스트가 `toEqual`로 고정하고 tsc가 검사하므로 코드 측은 이미 확정이고, 남은 불확실성은 "실제 DB 컬럼명이 그것과 같은가" 하나였다. 부작용 0으로 같은 결론에 도달한다.

**상세 페이지 착수 조건이 확정됐다**: 렌더할 날짜는 `postDate`(공고게시일)와 `applicationDate`(청약신청일) **둘뿐**이다. 마감일·발표일은 타입에서 사라졌으므로 더 이상 판단 대상이 아니다.

### ✅ 완료 — 공고 목록 페이지 (#83, 2026-09-02 이슈 닫음)

**MVP 경로가 연결됐다: 새 공고 → 크롤링 감지 → 구독자 알림 → 웹에서 확인.** Step a(조회 리포지토리, PR #84)·b(목록 페이지 셸, PR #87)·c-1(리포지토리 필터, PR #89)·c-2(렌더링 모델 + 페이지네이션, PR #90)·c-3(필터 UI, PR #91) 전부 머지. 유닛 243 → **294**.

**Sprint 2 잔여는 UI 디자인 일괄 작업 1건이다.** 마일스톤(MVP 경로)은 달성했지만 Sprint 종료는 아니므로 **회고는 잔여 완료 후**에 쓴다. ADR 015(목록 데이터 전달 모델 전환, #106)는 2026-09-04 완료됐다 — Sprint 2 편입 여부는 회고 작성 시 정리한다(계획에 없던 성능 작업이 Sprint 중간에 들어온 경위 포함).

**다음 작업 순서**: ~~① `'use cache: remote'` 캐시 적중 확인~~(2026-09-02 완료) → ~~① #86~~(2026-09-03 완료) → ~~① 상세 페이지~~(2026-09-04 완료 — 위 #96·#98 섹션) → ~~① #106 Step c 머지~~(2026-09-04 완료 — 위 #106 섹션) → **① UI 디자인 #111**(2026-12-11 Impeccable 경로 확정·Step a·b-1·b-2 완료 — 다음 Step c, 위 "🔄 진행 중") → ② 회고. 병행: **#102 관찰 후 마무리**(위 "🔄 관찰 중"), ~~#114 `PRODUCT.md` 작성~~(2026-12-04 완료).

**열려 있는 이슈**(2026-12-16 기준). ~~#101~~은 PR #105로 닫혔다.

| 이슈 | 내용                                               | 성격                                                                      |
| ---- | -------------------------------------------------- | ------------------------------------------------------------------------- |
| #111 | UI 디자인 일괄 적용 (Impeccable 경로)              | Sprint 2 마지막 항목. Step a·b-1·b-2 완료(PR #119·#121·#123), 다음 Step c |
| #112 | 주택찾기 페이지 크롤로 단지 사진·지하철역 수집     | #111 홈 카드 데이터. #111을 막지 않음(자리표시로 먼저 배포)               |
| #102 | 크롤 스케줄이 설정(매시)과 달리 하루 3~8회만 실행  | **PR #113 머지(cron-job.org 이전)** — 관찰 후 닫음                        |
| #100 | 없는 공고 상세가 404 대신 200 (soft 404)           | PPR 구조의 대가. 고치면 static shell을 잃는다                             |
| #103 | `NEXT_PUBLIC_SITE_URL` → `SITE_URL` (서버 전용 값) | 명명 정합성. 우선순위 낮음                                                |

**Step c-3 완료·머지**(PR #91, 2026-09-02) **— 필터 UI**. 공고 유형·모집 구분을 URL 쿼리(`?type=`·`?recruitment=`)로 걸고, `AnnouncementFilterBar`(서버 컴포넌트 + 링크, JS 0)로 노출한다. 파싱은 `src/lib/announcements/parseListParams.ts`로 분리해 테스트를 붙였다(`parsePageParam`도 c-2의 페이지 파일에서 여기로 이동) — 공개 쿼리스트링은 누구나 바꿀 수 있어 "잘못된 입력을 어떻게 다루는가"가 곧 방어선이고, 원칙은 **모르는 값은 무시**(제약 없음으로 취급, 400·500 아님)다. enum이라 화이트리스트로 닫아 검증하고 배열로 온 값은 첫 값만 쓴다. **필터 변경 시 `page`를 버리고, 페이지 이동 시 필터는 유지한다**(`baseParams`) — 전자를 유지하면 4페이지에서 필터를 걸었을 때 빈 화면이 뜬다. 빈 목록 문구는 셋으로 갈랐다(조건 불일치 / 페이지 범위 초과 / 진짜 0건 — 사용자가 취할 행동이 각각 다르다). 유닛 261 → 294. 학습 문서·ADR 없음 — c-2 패턴의 적용이고 ADR 013이 이미 "c-3은 인자 추가로 끝난다"까지 적어뒀다. 프로덕션 스모크로 집계 정합 확인(공공 1 + 민간 68 = 69, 최초 13 + 추가 56 = 69).

**Step c-1 완료·머지**(PR #89, 2026-09-02): `listAnnouncements`에 `filters?: { announcementType?, recruitmentType? }` 추가. 두 차원을 고른 이유는 둘 다 NOT NULL + 닫힌 enum이라 필터 옵션을 코드 상수로 고정할 수 있고 "미기재" 정책이 필요 없기 때문이다. `district`는 nullable이고 `extractDistrict`가 사이트 원문(`view_data`의 마지막 option 텍스트)을 정규화 없이 담아 제외했다. **필터 적용을 `applyFilters` 한 곳으로 모은 것이 핵심** — 목록 조회와 범위 초과 시 fallback count가 같은 조건을 받아야 하고, 한쪽에만 걸리면 에러 없이 `total`만 어긋나 총 페이지 수가 틀린다. 함정: `applyFilters`에 구조적 제약(`T extends { eq(...): T }`)을 걸면 Supabase 빌더의 재귀 제네릭을 물고 들어가 **TS2589**가 난다 — 제약 없는 `T`로 받고 좁히기를 함수 내부에 가뒀다. 유닛 254 → 261.

**Step c-2 완료·머지**(PR #90, 2026-09-02) **— 렌더링 모델을 Cache Components로 전환**. `searchParams`는 request-time API라 읽는 순간 라우트 전체가 동적이 되어 **Step b의 ISR과 양립하지 않는다**(조회가 `fetch`가 아니라 Data Cache 폴백도 없음). `cacheComponents: true`로 켜고, 페이지는 async가 아니게 두어 `searchParams` promise를 Suspense 하위로 내려보내며, 조회는 `'use cache: remote'` + `cacheLife('hours')` + `cacheTag(ANNOUNCEMENTS_CACHE_TAG)`로 감쌌다. cron은 `revalidatePath` → **`revalidateTag(tag, { expire: 0 })`**. 근거·선택지·배제한 접근은 **ADR 013**이 단일 출처, 보편 패턴은 `docs/learning/step83-cache-components.md`(선행 `step83-isr.md`는 §2·§5가 무효가 되어 상단에 포인터만 붙이고 내용은 박제). 페이지네이션 UI는 `AnnouncementPagination`(서버 컴포넌트, 1페이지는 `?page=1`을 붙이지 않음). 브라우저 검증: 69건 → 4페이지, `?page=999` → 빈 페이지 안내, `?page=abc` → 1페이지.

**c-2에서 코드 읽기로 세운 추정 2건이 빌드로 뒤집혔다**(같은 실수 반복 방지): ① `force-dynamic`이 붙은 API 라우트 3개는 "opt-out이라 영향 없음"이 아니라 **`cacheComponents`와 비호환이라 제거 대상**이었다(cron은 `request.headers` 접근으로 동적 실행이 보장되므로 제거해도 안전). ② **Step b의 자격 증명 가드는 근거가 소멸해 제거했다** — PPR에서 목록 조회는 `searchParams` 뒤에 있어 빌드 시점 프리렌더가 아예 호출하지 않는다(env 없는 빌드에서 경고 로그 미출력으로 확인). 근거 없는 가드를 남기면 자격 증명이 빠진 배포가 에러 대신 "공고 없음"으로 위장된다. **미검증이던 remote 캐시 적중은 2026-09-02 프로덕션에서 확인됐다** — 웜 0.33~0.37s vs 콜드 최대 1.0s, 콜드 키의 두 번째 요청이 웜 수준으로 하락. 웜/콜드 교차 요청으로 람다 웜업을, 1페이지 고정으로 fallback count를 각각 상쇄했다. 측정 절차와 한계(헤더 노출이 없어 타이밍 추론)는 ADR 013 "캐시 적중 검증".

**c-2에서 CI가 한 번 빨개졌다 — 로컬에서 재현되지 않는 종류였다.** `PageProps<'/announcements'>` 전역 헬퍼는 `next dev`·`next build`·`next typegen`이 `.next/types`에 **생성**하는 타입인데, CI는 typecheck를 build보다 먼저 돌린다(lint → format → typecheck → test → build). 로컬은 이미 빌드해서 `.next/types`가 남아 있어 통과했다. `searchParams` 타입을 파일 안에 직접 정의해 생성 타입 의존을 제거했고(PR #90의 `2bc6dfa`), **검증도 CI 조건으로 한다: `rm -rf .next && npx tsc --noEmit`.** 생성 타입(`PageProps`·`LayoutProps`·`RouteContext`)을 새로 쓸 때 같은 함정을 밟으므로 주의.

**Step b 완료·머지**(PR #87, 2026-09-01): `/announcements`가 비로그인으로 최신순 20건을 렌더한다. `formatAnnouncement`(표시용 순수 함수 — 라벨 맵·날짜, 날짜는 `Date` 파싱 없이 문자열로 다룸: DB가 DATE라 UTC 자정 해석으로 렌더 환경 타임존에 따라 하루가 밀린다) + `AnnouncementCard`(표시 전용 서버 컴포넌트, 링크는 알림과 동일한 soco `view.do` — 상세 라우트 생기면 URL 빌더만 교체) + 페이지 라우트 + 홈 링크. 유닛 243 → 254. 학습 문서 **작성 완료**(`docs/learning/step83-isr.md`). **※ 카드 링크는 #96(2026-09-04)에서 내부 상세로 교체됨** — 지금 이 컴포넌트는 `next/link` + `buildAnnouncementPath`를 쓴다.

**⚠️ 아래 두 문단은 c-2가 대체했다 — 되살리지 말 것** (경위는 ADR 013 "배제한 접근"):

- ~~**ISR은 시간 기반 + 온디맨드 병행**(페이지 `revalidate = 3600` 상한 + cron의 `revalidatePath(ANNOUNCEMENTS_PATH)`)~~ → **세그먼트 설정은 `cacheComponents`와 비호환이라 제거**했고, 무효화는 태그 기반(`revalidateTag`)으로 옮겼다. 다만 **호출 시점 규칙은 그대로 유효**하다: `upsert`·`lastBoardId` 갱신 완료 후 발송 전(저장 전이면 낡은 상태를 캐시에 굳히고, 발송 뒤면 발송 지연만큼 웹 반영이 밀린다), **신규 0건이면 미호출**(평시 크롤 대부분이 이 경로). 태그 문자열도 경로와 같은 이유로 `src/constants/announcements.ts`에서 공유한다 — 어긋나면 조용히 실패한다.
- ~~**ISR 페이지는 빌드 중에 DB를 부르므로 자격 증명 가드가 필요하다**~~ → PPR에서는 조회가 `searchParams` 뒤에 있어 **빌드가 호출하지 않는다.** 가드는 제거했다. ~~다만 배제 사유는 유효하다: **CI에 테스트 Supabase 시크릿을 주입하지 말 것**~~ → **#106 Step b(ADR 015)에서 뒤집혔다** — 목록이 빌드 시점에 전량을 임베드하면서 CI Build에 `TEST_*` secrets를 주입했다. 여기서 우려한 대가(테스트 DB pause → 빌드 단계 적색)는 실제로 2026-11-23 PR #113에서 발생했다(위 "🔄 관찰 중" 참조 — Resume 후 재실행).

**브라우저 검증에서 데이터 표기 오류를 발견해 함께 고쳤다.** 초안의 `모집 {시작} ~ {마감}`이 전 카드에서 `~ 미정`으로 나왔고, 추적 결과 DB 68건 전부 `application_end_date`·`result_date`가 null이었다. 원인은 파서 버그가 아니라 **소스에 그 데이터가 없기 때문** — view.do(boardId 6644) 메타 영역의 날짜 항목은 '공고게시일'·'청약신청일' 둘뿐이고 마감일·발표일이 존재하지 않는다. 카드를 **`청약신청 {날짜}` 단일 날짜 표기**로 바꿨다(`applicationEndDate`는 `parseDetailPage`가 항상 null을 반환해 값이 들어올 경로가 없어 렌더하지 않는다). 파생 결함은 **#86으로 분리** — `parseListJson`이 `optn1`(공고게시일)을 `applicationStartDate`로, `optn4`(청약신청일)를 `applicationEndDate`로 매핑한다. 저장 경로가 `parseDetailPage` 출력만 쓰므로(ADR 003 옵션 B) 이 시점에는 잠복 상태였고, 필드명 정정·없는 필드 제거는 스키마 변경이라 별도 판단이 필요했다. **※ 이후 #86에서 3안 전부 해소** — 매핑 정정 + `applicationDate` 리네임 + 부재 필드 제거(2026-09-03, ADR 014 · 위 "✅ 완료 — 공고 날짜 필드 정정"). 이 문단의 `applicationStartDate`·`applicationEndDate`는 더 이상 존재하지 않는 필드명이다.

**조회 경로는 서버 전용(service role)으로 확정** — 착수 전 확인 결과 `announcements`(마이그레이션 00001)는 GRANT도 RLS도 없어 **anon 키 직접 조회가 401(`42501`)로 막혀 있다**(Supabase 신규 테이블 자동 GRANT 폐기 2026-05-30~, 00002가 갖춘 "GRANT로 열고 RLS로 잠근다" 패턴에서 `announcements`만 누락). 다만 목록 페이지는 조회가 서버에서만 일어나고(c-2 전환 후에도 동일 — `'use cache: remote'` 함수가 서버에서 실행) `announcementsRepository`는 이미 `getSupabaseAdminClient()`(RLS 우회)를 쓰므로 **마이그레이션 없이 진행 가능**하다. 공개 읽기 개방(`GRANT SELECT TO anon` + RLS + 전체 허용 SELECT 정책)은 **클라이언트 사이드 필터가 실제로 필요해지는 Sprint 3**으로 미뤘다 — 근거·배제 사유는 #83 본문. ADR은 쓰지 않았다(마이그레이션 추가는 가역적이라 회귀 위험이 없고, 실제로 여는 Sprint 3 시점에 쓰는 게 근거가 명확).

**Step a 리포지토리 계약 2가지**(Step b가 이어받았고 Step c도 그대로 쓴다): ① `listAnnouncements(client, { page, pageSize }) → { items, total }`, ② **범위를 벗어난 page는 throw가 아니라 빈 페이지 + 실제 total**이므로 404·리다이렉트 판단은 호출자 몫이다(PostgREST가 offset 초과에 빈 배열이 아닌 `PGRST103`/HTTP 416을 반환하는 것을 리포지토리가 흡수). 정렬은 `post_date DESC, board_id DESC` — `post_date`가 DATE(일 단위)라 실 데이터 68건 중 최소 10개 날짜가 중복이고, 동률을 남기면 페이지 경계 row가 누락·중복된다.

**이슈 정리**(2026-08-31): 완료됐는데 열려 있던 #6(Vercel 연동)·#39(웹 푸시)·#42(크롤 동결)·#50(소셜 로그인)을 근거 코멘트와 함께 닫았다. #50은 카카오 실 브라우저 로그인 스모크만 미검증이며(코드 경로는 provider 무관 동일) 이슈 코멘트에 남겼다. #83(2026-09-02)·#86(2026-09-03)·#96·#98(2026-09-04)도 닫았다. **2026-09-04 기준 열린 이슈는 #100·#101·#102·#103** — 전부 #96·#98 머지 후 스모크·점검에서 나온 후속이며 진행을 막지 않는다(위 "0. 최신 상태"의 표 참조). 남은 Sprint 2 항목(UI 디자인)은 착수 시점에 Issue를 만든다.

### ✅ 완료 — 크롤 파서 row 격리 (#72, 2026-08-31 이슈 닫음)

#68·#42로 두 번 밟은 크롤 동결의 **구조 원인**을 제거했다(PR #81). `parseListJson`이 항목 하나의 매핑 실패에서 목록 전체를 throw로 중단하던 것을 **row 단위 격리**로 전환 — 출력 계약을 `AnnouncementListItem[]` → `{ items, isolated }`로 바꾸고, row 매핑을 try/catch로 감싸 항목 단위 실패는 전부 격리한다(사유·boardId 동반, 명시 shape 가드로 `boardId`·`nttSj`·`regDate` 이상도 읽을 수 있는 사유로 표면화). 이로써 상세 크롤 경로에만 있던 row 격리(ADR 007)와 목록 경로가 대칭이 됐다.

**격리 vs 중단 경계는 ADR 012**가 단일 출처 — ADR 006(카나리로 구조 변경 감지)과의 긴장을 세 줄 규칙으로 해소했다: ① JSON 자체 invalid → 기존대로 throw(500), ② 항목 단위 실패 → 해당 row만 격리 + 응답·로그 표면화, ③ **전 항목 격리(유효 0건) → 기존 `LIST_EMPTY` 불변식이 500으로 차단**. ③ 덕분에 불변식 코드는 무변경으로 경계가 성립한다. `latestBoardId`는 격리 row의 boardId도 포함해 전진(최신 항목이 격리되면 매 회차 재관측되는 영구 노이즈 차단)하되, 유효 0건이면 전진시키지 않아 카나리가 잡게 둔다.

**배제한 접근 2건도 ADR 012에 기록**(회귀 방지): 격리율 임계값 경보는 ADR 006이 드리프트 추적을 보류한 것과 같은 이유(운영 이력 없는 임계값은 검증 불가능한 추측)로 배제. **격리 row를 view.do로 살리는 접근**도 배제 — 저장 데이터는 전부 `parseDetailPage` 출력이라 기술적으로 가능하지만(ADR 003 옵션 B), 상세 파서의 분류도 제목 휴리스틱이므로 사이트가 진짜 새 카테고리를 도입하면 그것을 추측해 저장하게 된다. 알림 매칭·필터가 그 분류에 의존하므로 오분류 저장이 알림 1건 유실보다 비싸다. #69·#71의 제목 폴백은 유지(복원 가능한 미기재는 데이터로 살리고, 복원 불가능한 이상만 격리).

소비자 정합: `announcementService`(결과에 `isolatedListRows`, 전 페이지 누적 / 후보·페이지네이션 경계는 유효 items 기준), `canary`(불변식을 유효 items에 적용), cron route(응답 `isolatedListRows` + `console.warn`). 유닛 213 → **225**. 학습 문서는 작성하지 않았다 — 새 기술 도입이 아니라 가용성 vs 데이터 정합성 트레이드오프 판단이고 ADR 012가 온전히 담는다.

### ✅ 완료 — Sprint 2 이메일 알림 채널 (#65, 2026-08-28 이슈 닫음)

**웹 푸시 파이프라인(#39, 9-a~d)·소셜 로그인(#50)은 완료·머지**됨(경과는 아래 기록). Sprint 2 두 번째 작업 **이메일 알림 채널(#65)**을 완결 — 역량 기반 opt-in(이메일 주소 있는 계정만 이메일 채널 노출, provider 하드코딩 없음) + 채널 플러그형 발송으로 설계하며 궁극 목표 알림톡(Phase 4)의 사전 리팩터링을 겸했다. 근거: **ADR 011**. Step a / b-1 / b-2 / c로 분할, 전부 머지(PR #66·#75·#77·#79). 잔여는 실발송 수동 스모크뿐 — Resend 도메인 미검증 제약(계정 이메일로만 발송 가능, `learning/step65-resend` §4)으로 **도메인 검증 시점으로 연기**. env(`RESEND_API_KEY`·`EMAIL_FROM`)는 주입돼 있고, 조건 미비 상태에서도 이메일 채널만 `notifications.email.error`로 실패하고 크롤·웹푸시는 정상.

**Step a 완료·머지**(PR #66, 2026-08-03): 웹 푸시 전용 L1(`push_preferences`)을 계정 단위 멀티채널 `notification_preferences`로 일반화 — `enabled`→`web_push_enabled`, `email_enabled` 추가(마이그레이션 00003, RENAME으로 정책·트리거·GRANT 승계). `notificationPreferencesRepository`(채널별 `setChannelPreference`/`getChannelPreference` — 해당 채널 컬럼만 UPSERT해 상대 채널 미클로버) + 이메일 opt-in 경로(`POST/DELETE /api/notifications/email`, POST는 이메일 없는 계정 400 게이팅) + `EmailSubscribeButton` + `/subscribe`에 `user.email` 있을 때만 이메일 토글 노출(역량 게이팅). 웹 푸시 코드(`getEnabledChannels`·subscribe route·e2e 스펙)는 새 컬럼명으로 이관(동작 동일). **프로덕션·테스트 Supabase에 00003 적용 완료**. 유닛 176 + e2e 8/8. 발송 연결은 Step b, 학습 문서(Resend)는 발송 완결되는 Step c 시점.

**Step b는 b-1/b-2로 분할**(규모 기준 — 순수 리팩터와 신규 채널을 분리). **Step b-1 완료·머지**(PR #75, 2026-08-27): `notificationService`를 채널 어댑터 순회로 일반화(ADR 011 축2) — `ChannelAdapter` 계약(`{sent, failed, expired}` 집계, 웹푸시/이메일의 만료 정리 비대칭은 `expired`로 흡수) 신설, 9-c 발송 로직을 `webPushAdapter`(`createWebPushAdapter`)로 이동(동작 무변경), 서비스를 `src/lib/notifications/`로 이동 + `dispatchNotifications(adapters)` 격리 순회(채널 throw는 해당 채널만 `{error}`, 격리를 cron try/catch에서 서비스로 승격). cron 응답 `push` → `notifications: {web_push}` 일반화(GHA는 status만 봐 운영 무영향). 유닛 189. Step b 관련 의사결정: 이메일 주소 조회는 `auth.admin.getUserById` 계정별(opt-in 수만큼만 호출), Resend는 공식 SDK 사용. 참고: e2e CI 실패 시 테스트 Supabase(cheong-an-test) pause 여부 먼저 확인(`ENOTFOUND` → 대시보드 Resume — 이번에도 재발).

**Step b-2 완료·머지**(PR #77, 2026-08-28): 이메일 발송 어댑터 — `buildEmailPayload`(1건=제목 subject+`view.do` 링크, N건=개별 나열[이메일은 본문 공간이 있어 웹푸시처럼 안 뭉침], 크롤 1회당 1통, 제목 HTML 이스케이프) + `emailClient`(Resend SDK 얇은 어댑터 — `RESEND_API_KEY`·`EMAIL_FROM` 미설정 throw, 실패를 `{ok, statusCode, message}`로 정규화) + `emailRecipientsRepository`(`email_enabled` 계정 → `auth.admin.getUserById`로 주소 확보, 주소는 미저장·발송 시점 조회[ADR 011 축3], 주소 없는 계정·개별 조회 실패는 스킵) + `emailAdapter`(ChannelAdapter 둘째 구현, 수신자별 격리, `expired`는 항상 0, 실패 로그에 주소 대신 userId) + cron `adapters: [webPushAdapter, emailAdapter]` → 응답 `notifications.email`. env 미설정이면 이메일 채널만 `error`로 표면화되고 크롤·웹푸시 정상(env 주입 전 머지 안전). `resend 6.24.0` 추가. 유닛 213. **이로써 Step b 완결.**

**Step c 완료·머지 — #65 마무리**(PR #79, 2026-08-28): `getEmailRecipients` 실 DB e2e — 2단 조회(`email_enabled` 필터[실 PostgREST] + `auth.admin.getUserById` 주소 확보[실 Auth admin API])는 유닛이 mock으로만 덮어 실 관통을 e2e로 검증(9-d-c `getEnabledChannels` e2e와 같은 논리, ADR 010). 전용 계정 2개 + serial 모드, `setEmailPreferenceRow` 헬퍼 추가. GHA e2e job은 전체 스펙을 돌려 자동 편입(workflow·secrets 무변경 — Resend 미사용). 실 Resend 발송·주소 없는 계정 스킵은 자동화 경계 밖(각각 수동 스모크·유닛). e2e 10/10. 학습 문서 **작성 완료**(`docs/learning/step65-resend.md` — 에러-as-value 어댑터 정규화, 도메인 검증 모델과 미검증 제약, SDK 생성자 모킹 함정).

**아래는 완료된 웹 푸시(#39)·로그인(#50) 경과 기록:**

Sprint 2 1번 작업(웹 푸시 파이프라인, #39)을 Step(9-a~d)으로 쪼개 진행. **9-a 완료·머지**(PR #47): VAPID 유틸 + Service Worker 등록 + 구독 훅 + 임시 검증 UI까지 클라이언트 구독 경로 완성, 실제 Chrome에서 구독→endpoint 생성 end-to-end 검증.

**방향 전환(2026-06-25)**: 9-b 설계 중 서비스를 **로그인 사용자 기준**으로 운영하기로 결정 — 구독·발송·필터를 처음부터 `user_id`로 묶는다. 익명으로 먼저 만들면 나중에 user 연결 마이그레이션 + 고아 구독 정리로 두 번 일하므로, 순서를 바꿔 **소셜 로그인을 9-b 앞에 신규 편입**한다(근거: **ADR 009**). 이에 따라 ADR 008은 익명 → user 연결 모델로 **재작성**했고(`user_id` FK + RLS, endpoint UNIQUE·`410 Gone`은 유지), PROJECT_PLAN Sprint 2에 로그인을 편입했다(#50). 소셜 로그인은 50-a(SSR 기반)·50-b(로그인 UI + 게이팅)로 분할했고 **둘 다 머지 완료**(50-a PR #52, 50-b PR #53). #50은 코드 기준 완결이며 실제 OAuth 로그인 E2E만 외부 설정(대시보드·콘솔·env) 후 남는다. 학습 문서: `@supabase/ssr` SSR 패턴은 **작성 완료**(`docs/learning/step50-supabase-ssr-auth.md`), 웹 푸시(`step9-web-push.md`)는 발송까지 완결되는 9-c 시점에 작성 예정.

**9-b 완료·머지**(PR #55, 2026-07-13): 구독 상태를 **계정의 속성**으로 재설계 — 구독 의사(L1 `push_preferences`, 계정당 1 row + `enabled`)와 배달 채널(L2 `push_subscriptions`, `UNIQUE(user_id, endpoint)`)을 분리해 같은 기기의 계정 간 독립 + 같은 계정의 기기 간 공유를 동시에 충족. `POST /api/push/subscribe`(L2 UPSERT + L1 ON)·`DELETE`(L1 OFF만) + 구독 토글 UI + 마운트 재동기화(공유 브라우저에서 타 계정 채널 오판 갭 차단)까지 연결. 이 과정에서 ADR 008을 **2차 재작성** — 직전의 "endpoint 단독 UNIQUE + 409 소유권" 모델은 폐기(위 문단의 "endpoint UNIQUE 유지" 서술은 이 시점부로 무효). 학습 문서: Supabase RLS 정리 **작성 완료**(`docs/learning/step9b-supabase-rls.md`).

**9-c 완료·머지**(PR #58, 2026-07-20): 크롤 신규 감지 → 웹 푸시 발송 연결. `pushChannelsRepository`(L1 `enabled` 계정의 L2 채널 조회 + 만료 endpoint 삭제) + `buildNotificationPayload`(1건은 공고 제목 + soco `view.do` URL, N건은 집계 알림 — 내부 상세 페이지가 생기면 이 모듈의 URL 빌더만 교체) + `webPushClient`(`web-push` 어댑터, 실패를 statusCode 포함 결과 값으로 정규화) + `notificationService`(채널별 격리 발송 + `410`/`404` endpoint 정리 + `{sent, expired, failed}` 집계). `/api/cron/crawl`은 저장·`lastBoardId` 갱신 **완료 후** 발송하고, 발송 실패는 500이 아닌 응답 `push.error`로만 표면화(500이면 호출자 재시도 → 같은 공고 중복 발송이므로 유실을 수용 — ADR 008). 학습 문서: 웹 푸시 정리 **작성 완료**(`docs/learning/step9-web-push.md`). **※ URL 빌더는 #96(2026-09-04)에서 교체됨** — `buildAnnouncementUrl`이 `lib/announcements/announcementUrl`로 옮겨가 내부 상세 절대 URL을 만든다(`NEXT_PUBLIC_SITE_URL` 기반). 이 문단의 "soco `view.do` URL"은 더 이상 현재 동작이 아니다.

**외부 선결 완료 + 실환경 수동 검증 성공**(2026-07-20): 외부 선결 3종(OAuth 콘솔·provider 설정 / 00002 마이그레이션 적용 / VAPID env 로컬·Vercel 주입) 모두 완료. 카카오 이메일(account_email)은 **비즈 앱 전용 권한**이라 동의항목에서 제외하고 Supabase Kakao provider의 **"Allow users without an email"** 로 대응 — 파이프라인은 email이 아닌 `user_id` 기준이라 영향 없음(이메일 알림 도입 시 카카오 사용자는 수신 주소 부재 유의). 검증: 로컬에서 구글 로그인 → 구독 토글 ON(L1·L2 row 생성 확인) → `last_board_id` 하향 후 크롤 트리거 → `push: {sent: 1}` + Chrome 알림 수신까지 **MVP 핵심 경로 관통 확인**. 이 과정에서 두 이슈를 밟고 해소: ① Supabase Redirect URLs를 경로 고정형에서 **globstar(`/**`)로 교체**(쿼리 파라미터 붙는 redirectTo가 매칭 실패 → Site URL 루트로 낙하하던 문제), ② **Supabase의 새 테이블 자동 GRANT 폐기**(2026-05-30~)로 `permission denied for table` — GRANT 명시로 해소, 마이그레이션 파일 백필 + RLS 학습 문서 §2 보강(이 커밋).

**9-d 완료·머지 — #39 웹 푸시 파이프라인 마무리**(2026-07-31, PR #61·#62·#63): E2E 자동화 범위를 **"소유 표면"으로 한정**하는 전략을 ADR 010으로 확정하고 9-d-a/b/c로 분할. 9-d-a(PR #61)는 실 OAuth를 우회하는 Playwright **세션 주입 하네스**(admin 유저 생성 + `signInWithPassword` → `@supabase/ssr` 쿠키 캡처 → storageState) + **전용 테스트 Supabase 프로젝트**(마이그레이션 00001·00002 적용, OAuth provider 불필요) + 구독 **게이팅 스펙**. 9-d-b(PR #62)는 **합성 구독**(PushManager 스텁)으로 구독 생성만 결정론화하고 클릭→POST→RLS→**실 DB 쓰기**를 검증 + 구독/해제(L1 enabled 토글, L2 보존) + **RLS 남의 row 거부**. 9-d-c(PR #63)는 `getEnabledChannels`의 2쿼리 조인을 **실 DB e2e**로 검증(Vitest+MSW 발송 통합은 기존 162 유닛과 중복이라 폐기 — ADR 010 개정) + **GHA e2e job 편입**(repo secrets 4종 + `.nvmrc` 24로 CI Node 20 WebSocket 오류 해소). 실 OAuth·실 `pushManager.subscribe` FCM 구독·실 FCM 배달/팝업은 자동화 경계 밖(수동 스모크 유지, ADR 010). **이로써 #39 웹 푸시 파이프라인(9-a~d) 완료.**

### ✅ 해소됨 — 크롤 동결 2차: optn5 미기재 (Issue #68, 2026-08-04)

2026-08-03 08:31 UTC부터 매시간 500으로 동결됐던 크롤을 PR #69로 해소(프로덕션 200 + 6624 저장 + `push: {sent: 1}` dispatch 검증). 원인: 신규 공고 6624(공공임대)가 `optn5`(모집유형) 미기재로 게시 → `toRecruitmentType` throw가 목록 전체 파싱을 중단. 수정: null/빈 값이면 `parseDetailPage`와 동일한 제목 휴리스틱('추가모집' → additional, 아니면 initial)으로 폴백, 미지의 코드는 기존대로 throw 유지(카나리 감지 경계 보존). 후속 방어: 쌍둥이 케이스인 `optn2`(공공/민간) 미기재도 동일한 제목 폴백('공공임대' → public, 아니면 private)으로 예방 완료(#71, PR #73 머지). 잔여 구조 이슈(한 항목의 매핑 실패가 목록 전체를 죽임 — ADR 007 row 격리와 상충)는 **#72로 분리**했고 **2026-08-31 완결**(PR #81, ADR 012 — 위 "✅ 완료 — 크롤 파서 row 격리" 섹션).

### ✅ 해소됨 — 크롤 파이프라인 동결 (Issue #42, 2026-06-18)

매시간 HTTP 500으로 동결됐던 크롤 파이프라인을 PR #45로 해소(프로덕션 500→200, DB 저장 검증). 근본 원인(boardId가 여러 게시판이 공유하는 전역 시퀀스 → gap-fill이 타 게시판 불량 row를 끌어와 배치 upsert 전체 실패)과 수정(gap-fill 폐기 → 목록 기반 크롤 전환)은 **ADR 007** 및 `docs/troubleshooting/2026-06-09-cron-bootstrap-catch-up.md`에 상세.

### 완료된 Step

| Step            | 내용                                                                                                                                                                                                                                                                                                                                                                                                             | 근거·산출물                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Step 2          | Next.js 초기화, Prettier/husky/lint-staged, Vitest/Playwright                                                                                                                                                                                                                                                                                                                                                    | `learning/step2-essentials`                                                                         |
| Step 3          | Vercel 연동 + GitHub Actions CI (lint·tsc·test)                                                                                                                                                                                                                                                                                                                                                                  | `learning/step3-ci-setup`                                                                           |
| Step 4          | 크롤 파서 + DB 스키마 + 타입                                                                                                                                                                                                                                                                                                                                                                                     | `learning/step4-{cheerio,vitest-basics,db-basics}` (※ `parseMainPage`·`checkBoardId`는 Step 6 폐기) |
| Step 5-a~d      | fetch+retry / rateLimit / `announcementService` 합성 / MSW 통합테스트                                                                                                                                                                                                                                                                                                                                            | `learning/step5-{fetch-html,retry,rate-limit,msw-testing}`                                          |
| Step 6          | 데이터 소스 재설계: JSON 목록(주) + view.do 하이브리드 (epic #19)                                                                                                                                                                                                                                                                                                                                                | ADR 002/003; PR #20~23·#25                                                                          |
| Step 6 정리     | `checkBoardId` 모듈 실제 삭제 + 이슈 본문 정리                                                                                                                                                                                                                                                                                                                                                                   | PR #27                                                                                              |
| Step 7          | Supabase 저장 통합: admin 클라 + `announcements` UPSERT + `crawl_state` 리포                                                                                                                                                                                                                                                                                                                                     | `learning/step7-*`; PR #29·#30                                                                      |
| Step 8          | 크롤 스케줄러: `/api/cron/crawl` + `crawl.yml` (1h cron + dispatch), `CRON_SECRET` 인증. **※ 정기 실행은 #102(PR #113)에서 cron-job.org로 이전** — `crawl.yml`은 dispatch 전용                                                                                                                                                                                                                                   | ADR 004(→ 017); `learning/step8-gha-cron-vercel-trigger`; PR #35                                    |
| Step 8 픽스     | 부트스트랩 catch-up 루프 픽스 — 시드 0이면 latestBoardId만 저장 (#36)                                                                                                                                                                                                                                                                                                                                            | ADR 005; `troubleshooting/2026-06-09-cron-bootstrap-catch-up`                                       |
| 크롤 동결 픽스  | 동결 해소 (#42): gap-fill 폐기 → 목록 기반 크롤, 페이지네이션 보전, row별 격리. 프로덕션 500→200 검증                                                                                                                                                                                                                                                                                                            | ADR 007; PR #43·#45                                                                                 |
| Step 9-a        | 웹 푸시 구독 클라 경로 (#39): VAPID 유틸 + SW 등록 + `usePushSubscription` 훅 + 임시 `/subscribe` UI. Chrome E2E 검증                                                                                                                                                                                                                                                                                            | PR #47 (서버 저장 9-b·발송 9-c)                                                                     |
| Step 50-a       | 소셜 로그인 SSR 기반 (#50): `@supabase/ssr` browser/server 클라 + 세션 미들웨어 + OAuth 콜백 라우트. typecheck/lint/96 tests (정적·단위)                                                                                                                                                                                                                                                                         | ADR 009; PR #52 (로그인 UI·게이팅 50-b)                                                             |
| Step 50-b       | 소셜 로그인 UI + 구독 게이팅 (#50): 구글·카카오 로그인/로그아웃 + `/subscribe` 게이팅 + `signInWithProvider`·`getSessionUser`. 103 tests (정적·단위, E2E는 외부 OAuth 설정 후)                                                                                                                                                                                                                                   | ADR 009; PR #53; `learning/step50-supabase-ssr-auth`                                                |
| Step 9-b        | 웹 푸시 구독 저장 (#39): L1/L2 분리 스키마(`push_preferences`/`push_subscriptions`, `UNIQUE(user_id, endpoint)`, RLS) + `POST/DELETE /api/push/subscribe` + 구독 토글 UI·마운트 재동기화. 132 tests                                                                                                                                                                                                              | ADR 008(2차 재작성); PR #55; `learning/step9b-supabase-rls`                                         |
| Step 9-c        | 웹 푸시 발송 (#39): 크롤 신규 감지 → L1 `enabled` 계정의 L2 채널 발송(`web-push`) + `410`/`404` 만료 채널 정리 + 크롤 응답에 `push` 집계(발송 실패에도 200 유지). 162 tests                                                                                                                                                                                                                                      | ADR 008; PR #58; `learning/step9-web-push`                                                          |
| Step 9-d-a      | 웹 푸시 E2E 인증 하네스 (#39): Playwright 세션 주입(admin 유저 + `signInWithPassword` → `@supabase/ssr` 쿠키 → storageState, 실 OAuth 우회) + 전용 테스트 Supabase 프로젝트 + `.env.test` 주입 + 구독 게이팅 스펙. e2e 4/4                                                                                                                                                                                       | ADR 010; PR #61                                                                                     |
| Step 9-d-b      | 구독/해제 E2E + RLS 소유권 거부 (#39): 합성 구독(PushManager 스텁)→클릭→POST→RLS→실 DB 쓰기 검증, 해제 시 L1 enabled=false·L2 보존, userA 세션이 userB row 조회 시 빈 결과. e2e 6/6                                                                                                                                                                                                                              | ADR 008/010; PR #62                                                                                 |
| Step 9-d-c      | 발송 채널 조회 실 DB E2E + CI 편입 (#39): `getEnabledChannels` 2쿼리 조인 실 DB 검증(enabled 계정 채널 포함/disabled 제외) + GHA e2e job(secrets 4종·Node 24) + 학습 문서. e2e 8/8. **#39 마무리**                                                                                                                                                                                                               | ADR 010(개정); PR #63                                                                               |
| 이메일 Step a   | 이메일 채널 스키마 일반화 + opt-in (#65): `push_preferences`→`notification_preferences`(`web_push_enabled`/`email_enabled`, 00003 리네임) + 채널별 리포 + `POST/DELETE /api/notifications/email`(이메일 없는 계정 400 게이팅) + `EmailSubscribeButton`·`/subscribe` 노출 게이팅. 웹 푸시 코드·e2e 새 컬럼 이관. 프로덕션·테스트 DB 적용 완료. 유닛 176 + e2e 8/8                                                 | ADR 011; PR #66 (발송 b·E2E/학습 c)                                                                 |
| 크롤 동결 2차   | optn5 미기재 공고(6624)로 목록 파서 전면 실패 → 제목 폴백으로 해소 (#68). 프로덕션 200·6624 저장·발송 검증. 쌍둥이 optn2 폴백 예방(#71) 완료, row 격리는 #72로 분리                                                                                                                                                                                                                                              | PR #69·#73                                                                                          |
| 이메일 Step b-1 | 채널 어댑터 리팩터 (#65): `ChannelAdapter` 계약 + 9-c 발송 로직을 `webPushAdapter`로 이동(동작 무변경) + `notificationService`를 `lib/notifications/`로 이동·어댑터 격리 순회로 일반화 + cron 응답 `push`→`notifications.web_push`. 유닛 189                                                                                                                                                                     | ADR 011 축2; PR #75 (이메일 어댑터 b-2)                                                             |
| 이메일 Step b-2 | 이메일 발송 어댑터 (#65): `buildEmailPayload`(N건 개별 나열·HTML 이스케이프) + `emailClient`(Resend SDK, 실패 정규화) + `emailRecipientsRepository`(`email_enabled` → `getUserById` 주소 확보, 미저장) + `emailAdapter`(수신자별 격리) + cron 배선 → 응답 `notifications.email`. `resend 6.24.0`. 유닛 213. **Step b 완결**                                                                                      | ADR 011; PR #77 (E2E·학습 문서 c)                                                                   |
| 이메일 Step c   | 수신자 조회 실 DB e2e + 학습 문서 (#65): `getEmailRecipients` 2단 조회(실 PostgREST + 실 Auth admin API) e2e 2종 + `setEmailPreferenceRow` 헬퍼 + GHA 자동 편입(무변경). 실발송은 자동화 경계 밖. e2e 10/10. **#65 완결·이슈 닫음**                                                                                                                                                                              | ADR 010/011; PR #79; `learning/step65-resend`                                                       |
| 파서 row 격리   | 목록 파서 row 단위 격리 (#72): `parseListJson` 출력 계약 `{ items, isolated }`로 변경 + 항목 단위 실패 전부 격리(shape 가드 포함) + 소비자 3곳 정합(`announcementService.isolatedListRows`·canary·cron 응답). 전 항목 격리는 기존 `LIST_EMPTY`가 500으로 차단(불변식 무변경). 유닛 225                                                                                                                           | ADR 012; PR #81                                                                                     |
| 목록 Step a     | 공고 목록 조회 리포지토리 (#83): `AnnouncementSummary`(`raw_content`·`address`·`attachment*` 제외) + `rowToSummary` 순수 매퍼 + `listAnnouncements` (`post_date DESC, board_id DESC` 전순서, `count: 'exact'`로 total 반환, 범위 초과 page는 `PGRST103`을 빈 페이지로 흡수 + head count로 total 확보, 잘못된 page/pageSize는 `RangeError`). 유닛 243                                                             | PR #84 (페이지 셸 b·필터 c)                                                                         |
| 목록 Step b     | 목록 페이지 셸 + ISR (#83): `/announcements` 첫 페이지 20건(service role 전용 조회) + `formatAnnouncement` 순수 함수 + `AnnouncementCard` + 홈 링크. 청약 날짜는 단일 날짜 표기(마감일이 소스에 없음 — 파생 결함 #86). 유닛 254. **※ 이 Step의 ISR 장치(`revalidate = 3600`·`revalidatePath`·자격 증명 가드)는 c-2가 전부 폐기** — 되살리기 전 ADR 013 필독                                                      | PR #87; `learning/step83-isr` (박제 — 후속은 `learning/step83-cache-components`)                    |
| 목록 Step c-1   | 조회 필터 지원 (#83): `listAnnouncements`에 `filters`(`announcementType`·`recruitmentType`) + **`applyFilters` 단일 지점**(목록 조회와 범위 초과 fallback count가 같은 조건을 받아야 함 — 한쪽만 걸리면 에러 없이 `total`만 어긋나 총 페이지 수가 틀린다). `district`는 nullable·비정규화로 제외(Sprint 3 재검토). 구조적 제약 제네릭은 Supabase 빌더 재귀 타입에서 TS2589 → 좁히기를 함수 내부에 가둠. 유닛 261 | PR #89                                                                                              |
| 목록 Step c-2   | 페이지네이션 + **렌더링 모델 전환** (#83): `searchParams`가 request-time API라 ISR과 양립 불가 → `cacheComponents`(PPR)로 전환. static shell + `'use cache: remote'` + `cacheTag`, cron은 `revalidateTag(tag, { expire: 0 })`(경로 무효화는 쿼리 조합을 지목 못 함). `dynamic`·`revalidate` 세그먼트 설정은 비호환이라 전면 제거(API 3곳), `/subscribe`도 Suspense 분리. 1페이지는 `?page=1` 미부착. 유닛 261    | **ADR 013**; PR #90; `learning/step83-cache-components`                                             |
| 목록 Step c-3   | 필터 UI (#83): `AnnouncementFilterBar`(서버 컴포넌트 + 링크, JS 0) + `parseListParams`(화이트리스트 검증 — **모르는 값은 무시**, `parsePageParam` 이관, round-trip 테스트) + 필터 변경 시 `page` 리셋·페이지 이동 시 필터 유지 + 빈 목록 문구 3분기. 유닛 294. **#83 완결·이슈 닫음**                                                                                                                            | PR #91                                                                                              |
| 날짜 필드 a     | 목록 파서 매핑 정정 (#86): `applicationStartDate` ← `optn4`(청약신청일), 마감일은 null 고정. `optn1`(공고게시일)은 `regDate` 파생 `postDate`와 같은 값이라 미사용. `BbsListJsonItem`의 optn1~5에 의미 주석(같은 오매핑 재발 방지). 유닛 295                                                                                                                                                                      | PR #93                                                                                              |
| 날짜 필드 b     | 필드명 리네임 + 부재 필드 제거 (#86): `applicationStartDate`→`applicationDate`(DB `application_date`) + `applicationEndDate`·`resultDate` **제거**(마이그레이션 00004 RENAME+DROP). 해명 주석 2블록 삭제, UI 동작 무변경. 18파일 +79/−96. **※ 되살리기 전 ADR 014 필독** — `subscriptionDate`(웹 푸시 구독과 어휘 충돌)·필드 유지·expand-contract 3건을 배제한 근거가 거기 있다                                  | **ADR 014**; PR #94                                                                                 |
| 상세 페이지     | 공고 상세 + 링크 일원화 (#96): `/announcements/[boardId]`(PPR — `params`를 Suspense 하위에서 읽어 `◐` 확인, `generateStaticParams` 미사용, 캐시 태그는 목록과 공유) + `getAnnouncementByBoardId`(없으면 null, 컬럼 미선별) + `rowToAnnouncement` + `lib/announcements/announcementUrl`(절대 URL, `NEXT_PUBLIC_SITE_URL` 미설정 시 throw) + 카드·알림 링크 내부 전환. `ChannelAdapter` 계약 무변경. 유닛 303      | PR #97; `learning/step83-cache-components` §8 (동적 세그먼트)                                       |
| 원본 링크       | 상세에 원본 공고 링크 (#98): `buildSourceUrl`(`getSiteUrl()`을 타지 않음 — env 누락이 페이지 렌더를 깨면 안 된다) + 첨부 유무 무관 항상 노출. #96이 평문화로 잃은 표·이미지 접근 경로를 복구. 유닛 310                                                                                                                                                                                                           | PR #99                                                                                              |
| 스케줄러 이전   | 크롤 정기 실행을 GHA `schedule`(하루 3~8회만 발화) → cron-job.org 매시 17분으로 이전 (#102). 서버 코드 무변경(주석만), `crawl.yml`은 `workflow_dispatch` 전용, 정기 트리거 단일화(중복 발송 방지). 동승: E2E 러너 `ubuntu-24.04` 고정(Playwright 1.58의 26.04 미지원, 임시). **관찰 후 #102 닫음**                                                                                                               | **ADR 017**; PR #113                                                                                |
| 운영·회고       | Sprint 1 운영 검증 (GHA dispatch 2회 success, `last_board_id` 6561 갱신) + Sprint 1 회고                                                                                                                                                                                                                                                                                                                         | `retrospectives/sprint-1`                                                                           |

> ADR 전체: `docs/adr/` — 001 기술스택, 002/003 데이터소스·매핑, 004 스케줄러, 005 부트스트랩, 006 크롤 출력 검증, 007 크롤 범위, 008 구독 저장 모델(구독 의사/배달 채널 분리), 009 소셜 로그인, 010 E2E 테스트 전략(소유 표면 자동화 + 실 OAuth·FCM 경계), 011 멀티채널 알림 모델(역량 기반 opt-in + 채널 플러그형 발송), 012 목록 파서 row 격리(격리 vs 중단 경계 — 국지적 오입력은 격리, 전면 붕괴는 `LIST_EMPTY`로 중단), 013 목록 페이지 렌더링 모델(Cache Components 전환 + 태그 기반 무효화 — 폐기한 접근 5건 포함), 014 공고 날짜 필드 정정(리네임·부재 필드 제거·마이그레이션 순서 3축 — "소스에 없는 것은 타입이 표현하지 않는다"), 015 목록 데이터 전달 모델(static shell 임베드 + 클라이언트 필터링, 성장 트리거), 016 shadcn/ui 도입(#111 — `feat/111-ui-design-a` 브랜치, 미머지), 017 크롤 스케줄러 외부 cron 이전(004 대체 예정 — 트리거 단일화·관찰 기준).

### Sprint 1 완료 — 다음 Sprint 2 시작 준비

크롤링 파이프라인 본체 + Supabase 저장 + 스케줄러 + 부트스트랩 픽스 + 운영 검증 + 회고까지 Sprint 1 종료. 다음은 PROJECT_PLAN의 **Sprint 2 — 알림 시스템 + 기본 UI**(Week 4-5).

### 다음 할 일 — Sprint 2 (PROJECT_PLAN 4-1 참조)

**웹 푸시 파이프라인 (#39) 완료** — 9-a~d 전부 머지. 9-d(E2E 자동화)는 9-d-a(#61 세션 주입 하네스 + 게이팅) / 9-d-b(#62 구독·해제 + RLS 거부) / 9-d-c(#63 발송 채널 실 DB e2e + GHA e2e 편입)로 3분할 완료. 소유 표면만 자동화하고 실 OAuth·실 FCM 배달은 수동 스모크로 남긴 경계는 ADR 010. 프로덕션은 VAPID env 주입 완료로 실운영 발송 중(정기 크롤 트리거는 2026-11-23부터 cron-job.org — ADR 017).

다음은 **Sprint 2 나머지**(아래):

운영 참고: VAPID 키 쌍은 로테이션하면 기존 구독이 전부 무효가 되므로 한 번 만들면 유지한다(`learning/step9-web-push` §2).

**9-a 머지 코드**: `usePushSubscription` 훅·`urlBase64ToUint8Array`·`sw.js`는 인증과 분리돼 무변경 재사용. `/subscribe` 게이팅은 **50-b에서 완료**(비로그인 시 로그인 유도, 로그인 시 구독 UI 노출).

이후 Sprint 2 나머지:

- ~~이메일 알림 (#65, ADR 011)~~: **완결·이슈 닫음**(2026-08-28, a→b-1→b-2→c 전부 머지 — 위 "✅ 완료" 섹션). 실발송 수동 스모크만 도메인 검증 시점으로 연기(크롤 트리거 → `notifications.email` 확인, 절차는 `learning/step65-resend` §4의 제약 참고)
- ~~크롤 파서 row 격리 (#72, ADR 012)~~: **완결·이슈 닫음**(2026-08-31, PR #81 — 위 "✅ 완료" 섹션)
- ~~공고 목록 페이지 (#83)~~: **완결·이슈 닫음**(2026-09-02, Step a→b→c-1→c-2→c-3 전부 머지 — 위 "✅ 완료" 섹션). 이월 항목이던 `'use cache: remote'` 캐시 적중도 프로덕션에서 확인 완료(ADR 013 "캐시 적중 검증")
- ~~파서 날짜 매핑 정정 (#86, ADR 014)~~: **완결·이슈 닫음**(2026-09-03, Step a→b 머지 — 위 "✅ 완료" 섹션). 3안 전부 진행(매핑 정정 + `applicationDate` 리네임 + 부재 필드 제거). **마이그레이션 00004 적용·검증 완료**(프로덕션 + 테스트 양쪽, 컬럼 구성 조회 + 크롤 dispatch 200)
- ~~공고 상세 페이지 (동적 라우트 `[boardId]`)~~: **완결·이슈 닫음**(2026-09-04, #96·#98 — 위 "✅ 완료" 섹션). 알림 URL 빌더(`buildNotificationPayload`·`buildEmailPayload`)도 같은 PR에서 soco `view.do` → 내부 상세로 **교체 완료**(9-c 주석이 지정한 교체 지점). **미검증 1건**: `NEXT_PUBLIC_SITE_URL`은 신규 공고가 있는 회차에만 실행되므로 다음 새 공고 때 크롤 응답으로 확인해야 한다
- 위 화면 확정 후 UI 디자인 일괄 작업 (v0/Lovable 등)

마일스톤 = MVP 완성: 새 공고 → 크롤링 감지 → 구독자 알림 → 웹에서 확인. **2026-09-02 #83 완결로 이 경로는 연결됐다.** 남은 항목(UI 디자인)은 MVP 경로 위의 개선이며, 이를 끝낸 뒤 Sprint 2 회고를 쓴다(ADR 015 편입 여부는 별도 판단 — "0. 최신 상태" 참조).

#### 미해결 부수 의문 (운영에 영향 없음, 추후 확인)

- Next.js dev/turbopack이 109분짜리 핸들러를 약 3분(180초) 시점에 정상 200으로 logged한 메커니즘 — request body timeout, keepalive, 또는 다른 내부 타이머일 가능성. 부트스트랩 픽스로 더는 재현 안 됨

### 용어 매핑

HANDOFF의 "Step"은 `docs/PROJECT_PLAN.md`의 Phase 구조와 대응한다:

- Step 2–3 = Phase 0 (프로젝트 셋업)
- Step 4–5 = Phase 1 Sprint 1 (크롤링 파이프라인)

### 행동 지침

작업 중 자동 실행하지 말고 **권유만** 해야 하는 항목들은 `CLAUDE.md`의 "Claude 행동 지침" 섹션 참조 (커밋 전 브랜치 확인, ADR / Issue 생성 / 학습 문서 / 스프린트 회고 작성 권유 등).

---

## 1. 프로젝트 개요

- **프로젝트명**: 청안 (cheong-an)
- **한 줄 설명**: 청년안심주택 새 공고 알림 서비스 — 모집공고 모니터링 + 웹 푸시 알림
- **GitHub**: `ofekim0/cheong-an` (Public, MIT License)
- **목적**: 자기계발용 포트폴리오 (1순위) + 본인 실사용 서비스

---

## 2. 사용자 프로필

- 1년차 프론트엔드 개발자 (얼마니/Finelab, B2B 부동산 플랫폼)
- 현재 스택: React, TypeScript, Next.js (Pages Router), React Query, Zustand, Emotion
- 통계학 전공 (3년 이상 미사용)
- 서울 거주, 청년안심주택 실제 수요자

---

## 3. 완료된 작업 (Step 1 완료)

### 의사결정 완료 항목

| 항목            | 결정                             | 근거                                        |
| --------------- | -------------------------------- | ------------------------------------------- |
| 주제            | 청년안심주택 새 공고 알림 서비스 | 본인 실수요자, 기존에 전용 알림 서비스 없음 |
| 프로젝트명      | 청안 (cheong-an)                 | 청년안심주택 + 알림 줄임말                  |
| 알림 채널 (MVP) | 웹 푸시 + 이메일(보조)           | 카카오톡은 사업자등록 필요 → Phase 4로 연기 |
| 프로세스 방법론 | 스크럼 기반 경량 프로세스        | 1인 프로젝트에 맞게 경량화                  |
| 디자인 패턴     | 사전 확정 안 함                  | 필요 시 ADR로 기록                          |
| 패키지 매니저   | pnpm                             | 디스크 효율, 엄격한 의존성 관리, 설치 속도  |

### 크롤링 가능성 조사 (완료)

**데이터 소스**: https://soco.seoul.go.kr/youth/main/main.do

| 페이지                             | 렌더링 방식               | 크롤링 가능               |
| ---------------------------------- | ------------------------- | ------------------------- |
| 메인 페이지 (main.do)              | SSR — 최신 5건 HTML 포함  | ✅ HTTP GET               |
| 모집공고 리스트 (list.do)          | CSR — JS 동적 로딩        | ⚠️ AJAX 엔드포인트 미확인 |
| 개별 공고 상세 (view.do?boardId=N) | SSR — 전체 내용 HTML 포함 | ✅ boardId로 접근         |

**채택 전략**: 메인 페이지 모니터링 + boardId 연속성 보완

- 메인 페이지에서 최신 5건의 boardId 추출
- 마지막 확인 boardId와 비교하여 새 공고 감지
- boardId 범위 내 빈 번호는 상세 페이지 직접 fetch로 누락 방지

### 기존 서비스 조사 (완료 — 차별화 확인됨)

- 마이홈 앱: 청년안심주택이 별도 카테고리 없음, 지역 필터 시/도 단위까지만
- SH 청약알리미: 장기전세/국민임대/장기안심만 대상
- 청약홈: APT 분양 위주
- 결론: **청년안심주택 전용 알림 서비스는 현재 존재하지 않음**

### 레포 세팅 (완료)

GitHub 레포에 아래 파일들이 커밋되어 있음:

```
cheong-an/
├── README.md
├── .github/
│   ├── pull_request_template.md
│   └── ISSUE_TEMPLATE/
│       ├── feature.md
│       └── bug.md
└── docs/
    ├── PROJECT_PLAN.md          ← 전체 기획안 (WBS, 타임라인 포함)
    ├── PROCESS.md               ← 프로세스 + 방법론 + 컨벤션
    ├── CODING_CONVENTION.md     ← 코딩 컨벤션
    └── adr/
        └── ADR_TEMPLATE.md      ← ADR 작성 양식
```

---

## 4. 확정된 기술 스택

### 프론트엔드

| 기술                 | 선택 근거                                                                          |
| -------------------- | ---------------------------------------------------------------------------------- |
| Next.js (App Router) | 회사에서 Pages Router 사용 → App Router 전환. RSC, 병렬 라우트 학습. SSG/ISR 활용. |
| TypeScript           | 크롤링 데이터 타입 안전성                                                          |
| Tailwind CSS         | Emotion → Tailwind 전환. 번들 사이즈 최적화 (런타임 → 빌드타임)                    |
| Zustand              | persist middleware, selector 최적화 심화                                           |
| TanStack Query       | 공고 데이터 캐싱, 백그라운드 리프레시                                              |

### 백엔드 / 인프라

| 기술                         | 선택 근거                               |
| ---------------------------- | --------------------------------------- |
| Next.js Route Handlers       | 별도 백엔드 없이 크롤링/알림 API 구현   |
| Supabase                     | DB — 공고 데이터, 사용자 알림 설정 저장 |
| Vercel                       | 배포 + CI/CD                            |
| Vercel Cron / GitHub Actions | 주기적 크롤링 스케줄링                  |

### 테스트

| 도구       | 용도        |
| ---------- | ----------- |
| Vitest     | 단위 테스트 |
| Playwright | E2E 테스트  |
| MSW        | API 모킹    |

### 기타

| 도구           | 용도                                    |
| -------------- | --------------------------------------- |
| pnpm           | 패키지 매니저                           |
| GitHub Actions | CI 파이프라인 (lint, 타입 체크, 테스트) |
| Lighthouse CI  | 성능 측정 (Phase 3~)                    |
| Sentry         | 에러 모니터링 (Phase 3~)                |

---

## 5. 다음 단계 (Claude Code가 해야 할 것)

### Step 2: 프로젝트 초기화 (대부분 완료)

1. ~~**Next.js App Router 프로젝트 생성**~~ ✅
2. ~~**Prettier 설정**~~ ✅
3. ~~**husky + lint-staged 설정**~~ ✅
4. ~~**Vitest + Playwright 초기 설정**~~ ✅
5. **ADR 001 작성** ← 미완료
   - `docs/adr/001-tech-stack.md` — 기술 스택 선정 근거
   - ADR_TEMPLATE.md를 복사해서 작성

### Step 3: Vercel 연동 + CI ← 지금 여기부터

- Vercel에 레포 연결, 프리뷰 배포 확인
- GitHub Actions: lint + 타입 체크 + 테스트 파이프라인

### Step 4: DB 스키마 설계 + Supabase 연동

### Step 5: 크롤링 파이프라인 구현

### Step 6: 알림 시스템 + 기본 UI → MVP 완성

---

## 6. 주의사항

- **얼마니(회사)와 기술적 차별화 필수**: Pages Router → App Router, Emotion → Tailwind, 폼/테이블 → 크롤링+알림+시각화
- **모든 주요 기술 선택에 ADR 작성**: "왜?"를 문서화
- **테스트 코드 반드시 포함**: 바이브코딩과 차별화의 핵심
- **커밋 컨벤션 준수**: `<type>: <description>` (feat, fix, test, docs, chore, style, refactor, perf)
- **main 직접 push 금지**: 항상 브랜치 → PR → 머지
- **스코프 관리**: Phase 1 MVP 최우선 완성, 기능 욕심 자제
- **docs/CODING_CONVENTION.md 참고**: 폴더 구조, 네이밍, TypeScript 규칙 등 확정된 컨벤션 있음
- **docs/PROCESS.md 참고**: 브랜치 전략, 커밋 컨벤션, PR 규칙 등 확정된 프로세스 있음
