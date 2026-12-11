/**
 * 홈 E2E (#111 Step b-2).
 *
 * 시드 공고는 setup 프로젝트가 넣는다(`global.setup.ts`). 테스트 DB에는 시드 외
 * 공고가 없어 "최근 공고"에는 시드가 들어 있어야 한다.
 */

import { expect, test } from '@playwright/test';

import { SEED_ANNOUNCEMENT } from './helpers/announcements';

test('홈페이지가 정상적으로 로드된다', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/청안/);
});

test.describe('홈 (비로그인)', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('진입점 2개가 구독·목록을 가리킨다', async ({ page }) => {
    await page.goto('/');
    const main = page.getByRole('main');

    await expect(
      main.getByRole('link', { name: '알림 받기', exact: true }),
    ).toHaveAttribute('href', '/subscribe');
    await expect(
      main.getByRole('link', { name: '공고 목록 보기', exact: true }),
    ).toHaveAttribute('href', '/announcements');
  });

  /**
   * 사전 렌더링된 HTML에는 카드 자리표시만 있고, 브라우저가 오늘 날짜를 구한 뒤
   * 카드로 바뀐다(`useTodayInSeoul`). 카드 링크가 보이면 그 전환까지 끝난 것이다.
   */
  test('최근 공고에 시드 공고 카드가 보이고 상세로 연결된다', async ({
    page,
  }) => {
    await page.goto('/');
    const recent = page.getByRole('region', { name: '최근 공고' });

    const card = recent.getByRole('link', { name: SEED_ANNOUNCEMENT.title });
    await expect(card).toBeVisible();
    await expect(card).toHaveAttribute(
      'href',
      `/announcements/${SEED_ANNOUNCEMENT.board_id}`,
    );
    await expect(
      recent.getByRole('link', { name: '전체 보기' }),
    ).toHaveAttribute('href', '/announcements');
  });
});
