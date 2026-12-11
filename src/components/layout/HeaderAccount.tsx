'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { SUBSCRIBE_PATH } from '@/constants/navigation';

/** 세션 확인 전(`undefined`), 비로그인(`null`), 로그인(이메일 — 없으면 빈 문자열). */
type AccountState = undefined | null | string;

/** 헤더에 보일 짧은 계정 이름. 이메일 앞부분, 이메일이 없는 계정(카카오 등)은 "내 계정". */
export function toAccountLabel(email: string): string {
  const local = email.split('@')[0];
  return local ? local : '내 계정';
}

/**
 * 헤더 끝의 계정 표시. **표시 전용**이다.
 *
 * 세션을 서버가 아니라 브라우저 쿠키에서 읽는다(`getSession`, 네트워크 없음). 서버에서
 * 읽으면 모든 페이지에 요청마다 세션 조회가 붙고 static shell이 깨진다(ADR 013·015).
 * 쿠키 값은 조작될 수 있으므로 권한 판단에는 쓰지 않는다 — 구독 페이지와 API는
 * 지금처럼 서버에서 `getClaims()`로 확인한다(ADR 009).
 *
 * 확인 전에는 아무것도 그리지 않고 자리 폭만 잡아 둔다. "로그인"을 먼저 그렸다가
 * 바꾸면 로그인한 사용자에게 틀린 정보를 잠깐 보여 주게 된다.
 *
 * Supabase 클라이언트는 화면이 뜬 뒤 `import()`로 지연 로드한다. 정적으로 import하면
 * 헤더가 있는 모든 페이지의 첫 로드 JS가 gzip 약 72KB 늘었다(2026-12-11 측정, 홈 184 → 256KB).
 */
export function HeaderAccount() {
  const [account, setAccount] = useState<AccountState>(undefined);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void import('@/lib/supabase/browserClient')
      .then(async ({ getSupabaseBrowserClient }) => {
        if (!active) return;
        const { auth } = getSupabaseBrowserClient();

        // 로그인·로그아웃 직후와 다른 탭의 변화도 반영한다.
        const { data } = auth.onAuthStateChange((_event, session) => {
          setAccount(session ? (session.user.email ?? '') : null);
        });
        unsubscribe = () => data.subscription.unsubscribe();

        const { data: current } = await auth.getSession();
        if (active) {
          setAccount(
            current.session ? (current.session.user.email ?? '') : null,
          );
        }
      })
      // 표시 전용이라 실패해도 자리를 비워 둘 뿐이다. 구독 페이지는 서버가 따로 판정한다.
      .catch(() => {});

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  return (
    <div className="flex w-[4.5rem] shrink-0 justify-end">
      {account === null && (
        <Link
          href={SUBSCRIBE_PATH}
          className="text-primary py-2 text-[15px] font-semibold whitespace-nowrap"
        >
          로그인
        </Link>
      )}
      {typeof account === 'string' && (
        <Link
          href={SUBSCRIBE_PATH}
          title={account || undefined}
          aria-label={`로그인됨${account ? `: ${account}` : ''} — 알림 구독 설정으로 이동`}
          className="bg-secondary text-secondary-foreground max-w-full truncate rounded-full px-2.5 py-1 text-[13px] font-medium"
        >
          {toAccountLabel(account)}
        </Link>
      )}
    </div>
  );
}
