# 정적 셸 + 클라이언트 개인화 — 모든 페이지에 붙는 "사람마다 다른 조각" 다루기

헤더의 로그인 표시, 메뉴의 현재 위치 표시처럼 **모든 페이지에 들어가지만 사람·경로마다 값이 다른 조각**은, 서버에서 그리는 순간 모든 페이지의 정적 렌더링을 깨뜨린다. #111 Step a에서 헤더를 만들며 확인한 **어느 프로젝트에나 가져갈 보편 패턴**을 추린다.

기준 버전: Next.js 16.2.1 (App Router, Turbopack, `cacheComponents: true`), `@supabase/ssr` 0.12.

선행 문서: [`step83-cache-components.md`](./step83-cache-components.md) — static shell과 Suspense 경계의 멘탈 모델. 이 문서는 그 모델 위에서 "레이아웃에 들어가는 개인화 조각"을 다룬다.

청안 고유 판단(왜 헤더에 계정 표시를 두는지, 하단 탭바 보류 등)은 ADR 018 개정과 `.impeccable/surfaces/`의 방향 계약 소관이다.

---

## 1. 문제 — 레이아웃의 동적 조각은 전 페이지에 번진다

페이지 하나의 동적 데이터는 그 페이지만 동적으로 만든다. 그런데 **루트 레이아웃**에 들어간 조각은 모든 라우트의 트리에 포함된다. 헤더에서 쿠키(세션)나 요청 경로를 서버에서 읽으면:

- 완전 정적(`○`)이던 페이지에도 동적 구멍이 생기고,
- 그 구멍을 채우려고 **요청마다 서버 함수가 깨어난다** — 로그인과 무관한 열람 화면까지.

"보여 주기만 하는" 정보 하나 때문에 CDN에서 즉시 나가던 페이지가 서버 왕복을 갖게 되는 것이다.

## 2. 두 가지 방법 — 판단 기준은 "표시인가, 권한인가"

|           | A. 서버에서 읽기                        | B. 브라우저에서 읽기                                       |
| --------- | --------------------------------------- | ---------------------------------------------------------- |
| 흐름      | 요청 → 서버가 쿠키 검증 → 개인화된 HTML | CDN이 정적 셸 응답 → JS가 브라우저 쿠키를 읽어 조각만 채움 |
| 서버 비용 | 요청마다                                | 0                                                          |
| 첫 화면   | 스트리밍으로 채워짐                     | 조각 자리가 잠깐 비어 있음                                 |
| 신뢰도    | 서버가 판정 → 믿을 수 있음              | 쿠키는 조작 가능 → **믿으면 안 됨**                        |
| 맞는 용도 | 권한이 걸린 화면(설정, 결제, 관리)      | 표시 전용 조각(헤더 계정 이름, 장바구니 개수)              |

원칙 하나로 정리된다.

> **표시는 클라이언트, 권한 판정은 서버.** 클라이언트 값이 틀려도(조작돼도) 잃는 것이 "잘못된 표시"뿐이라면 B가 맞다. 그 값으로 무언가를 허용·거부한다면 A여야 한다.

B를 택해도 권한이 필요한 동작은 여전히 서버(API, 서버 컴포넌트)가 다시 확인해야 한다. B는 A를 대체하는 것이 아니라 **표시 경로를 분리**하는 것이다.

## 3. Supabase에서 — `getSession()`과 `getUser()`/`getClaims()`

`@supabase/ssr`의 `createBrowserClient`는 세션을 쿠키에 두고, 브라우저 JS에서도 그 쿠키를 읽는다.

| 메서드         | 하는 일                         | 네트워크                                                               | 권한 판단에 |
| -------------- | ------------------------------- | ---------------------------------------------------------------------- | ----------- |
| `getSession()` | 저장된 세션을 그대로 읽음       | 보통 없음(만료 시 갱신 요청)                                           | ❌          |
| `getUser()`    | 인증 서버에 토큰을 보내 확인    | 있음                                                                   | ✅          |
| `getClaims()`  | JWT 서명을 검증해 클레임을 읽음 | 비대칭 서명 키면 공개키(JWKS) 조회 후 로컬 검증, 아니면 인증 서버 확인 | ✅          |

표시 전용 조각은 `getSession()`으로 충분하다. 로그인·로그아웃 직후나 **다른 탭의 변화**까지 따라가려면 `onAuthStateChange`를 구독하고, 언마운트 때 해제한다.

```tsx
useEffect(() => {
  let active = true;
  let unsubscribe: (() => void) | undefined;

  void import('@/lib/supabase/browserClient') // §5 지연 로드
    .then(async ({ getSupabaseBrowserClient }) => {
      if (!active) return;
      const { auth } = getSupabaseBrowserClient();
      const { data } = auth.onAuthStateChange((_e, session) =>
        setAccount(session ? (session.user.email ?? '') : null),
      );
      unsubscribe = () => data.subscription.unsubscribe();

      const { data: current } = await auth.getSession();
      if (active)
        setAccount(current.session ? (current.session.user.email ?? '') : null);
    })
    .catch(() => {}); // 표시 전용 — 실패하면 비워 둘 뿐

  return () => {
    active = false;
    unsubscribe?.();
  };
}, []);
```

`active` 플래그는 import가 끝나기 전에 언마운트된 경우(빠른 페이지 이동)에 상태 갱신과 구독 생성을 막는다.

## 4. 깜빡임 — "모름"을 별도 상태로 두고 자리를 예약한다

B의 대가는 첫 순간 조각을 모른다는 것이다. 흔한 실수 두 가지:

- **기본값을 "비로그인"으로 그린다** → 로그인한 사용자에게 "로그인" 링크가 잠깐 보였다가 이름으로 바뀐다. 틀린 정보를 보여 주는 셈이다.
- **자리를 비워 두되 폭을 안 잡는다** → 채워지는 순간 옆 요소가 밀린다(CLS).

해법은 상태를 셋으로 나누는 것이다.

```ts
type AccountState =
  | undefined /* 확인 전 */
  | null /* 비로그인 */
  | string /* 로그인 */;
```

`undefined`일 때는 **아무것도 그리지 않고 고정 폭 컨테이너만** 둔다. 값이 정해지면 그 안에 그린다 — 주변 레이아웃은 움직이지 않는다.

같은 원리가 **굵기로 상태를 표시하는 링크**에도 적용된다. 현재 메뉴만 굵게 하면 글자 폭이 늘어 옆 항목이 밀린다. 굵은 사본을 보이지 않게 겹쳐 두면 폭이 처음부터 굵은 쪽으로 잡힌다.

```tsx
<span className="grid">
  <span
    aria-hidden="true"
    className="invisible col-start-1 row-start-1 font-bold"
  >
    {label}
  </span>
  <span className="col-start-1 row-start-1">{label}</span>
</span>
```

`visibility: hidden`은 보조 기술에도 숨겨지지만, 의도를 분명히 하려고 `aria-hidden`을 함께 둔다.

## 5. 지연 로드 — 첫 로드 JS에서 SDK를 빼낸다

레이아웃의 클라이언트 컴포넌트가 SDK를 **정적으로 import**하면, 그 SDK는 **모든 페이지의 첫 로드 번들**에 들어간다. 표시 전용 조각은 첫 화면을 그리는 데 필요하지 않으므로 `useEffect` 안에서 `import()`로 불러오면 된다. 번들러가 별도 청크로 분리하고, 브라우저는 화면을 그린 뒤 받는다.

청안 측정(2026-12-11, 홈 첫 로드 JS gzip):

| 구성                        | 크기          |
| --------------------------- | ------------- |
| 헤더 추가 전                | 184KB         |
| 헤더 + Supabase 정적 import | 256KB (+72KB) |
| 헤더 + Supabase `import()`  | 194KB (+10KB) |

**측정 방법**: 빌드 산출물의 프리렌더 HTML(`.next/server/app/index.html`)에서 `<script src="/_next/static/chunks/...">`를 모아 gzip 크기를 합산한다. 변경 전 값은 `git stash -u` → 빌드 → 측정 → `git stash pop`으로 같은 방식으로 얻는다. 감으로 판단하지 말고 전후를 같은 방법으로 잰다.

## 6. `usePathname`도 Suspense가 필요하다 (Cache Components)

현재 위치 표시는 경로가 필요하다. 서버에서 경로를 읽을 수 없으니 클라이언트의 `usePathname()`을 쓰는데, `cacheComponents: true`에서는 **동적 세그먼트 라우트**에서 빌드가 실패한다.

```
Error: Route "/announcements/[boardId]": Uncached data was accessed outside of <Suspense>.
    at MainNav.tsx — const pathname = usePathname();
```

빌드 시점에 `/announcements/[boardId]`의 실제 경로를 모르기 때문이다(정적 경로 `/`, `/announcements`에서는 문제없다). 해법은 `useSearchParams`와 같다 — Suspense로 감싸고, **fallback을 "기능은 같고 표시만 없는" 버전**으로 만든다.

```tsx
export function MainNav() {
  return (
    <Suspense fallback={<MainNavLinks pathname={null} />}>
      <CurrentMainNav /> {/* usePathname() → <MainNavLinks pathname={...} /> */}
    </Suspense>
  );
}
```

fallback이 static shell에 들어가므로 **링크는 JS 없이도 동작**하고, 브라우저에서 경로가 정해지면 현재 위치 표시만 붙는다. fallback을 스켈레톤이나 빈 칸으로 두면 내비게이션이 셸에서 사라지니 피한다.

확인은 빌드 출력의 라우트 기호로 한다. 변경 전후로 `○`(정적)·`◐`(부분 프리렌더)가 그대로면 셸이 유지된 것이다.

## 7. 함정 — E2E가 엉뚱한 서버를 재사용한다

Playwright의 `webServer.reuseExistingServer`가 켜져 있으면(로컬 기본값), **설정된 포트에 이미 떠 있는 서버를 그대로 쓴다.** 캡처나 확인용으로 같은 포트에 `next start`를 띄워 둔 채 E2E를 돌리면, 테스트 DB 대신 개발 환경 설정(`.env.local`)으로 뜬 서버를 상대로 테스트가 돈다. 시드 데이터가 안 보이고 로그인 주입이 안 먹는 식으로 실패하는데, 코드 결함처럼 보여서 헷갈린다.

- 수동 확인용 서버는 E2E 포트를 피해서 띄운다.
- E2E가 이상하게 실패하면 먼저 그 포트를 누가 점유하고 있는지 본다.

## 8. 체크리스트

- [ ] 이 조각은 **표시 전용**인가? 그 값으로 허용·거부를 하면 서버에서 판정한다.
- [ ] 레이아웃에서 쿠키·헤더·경로를 **서버에서** 읽지 않았는가? (빌드 기호 `○`/`◐` 전후 비교)
- [ ] "모름" 상태를 따로 두고, 그동안은 **그리지 않되 자리는 예약**했는가?
- [ ] 무거운 SDK는 `import()`로 **첫 로드 번들에서 뺐는가**? 전후를 같은 방법으로 쟀는가?
- [ ] `usePathname`·`useSearchParams`는 Suspense 안에 있고, fallback이 **기능을 유지**하는가?
- [ ] 인증 상태 구독은 언마운트 때 해제되는가?
