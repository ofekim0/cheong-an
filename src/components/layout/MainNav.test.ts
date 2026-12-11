import { describe, expect, it } from 'vitest';

import { isNavItemActive } from './MainNav';

describe('isNavItemActive', () => {
  it('홈은 정확히 "/"일 때만 활성이다', () => {
    expect(isNavItemActive('/', '/')).toBe(true);
    expect(isNavItemActive('/announcements', '/')).toBe(false);
  });

  it('목록 메뉴는 상세 경로에서도 활성이다', () => {
    expect(isNavItemActive('/announcements', '/announcements')).toBe(true);
    expect(isNavItemActive('/announcements/6638', '/announcements')).toBe(true);
  });

  it('접두사만 같은 다른 경로는 활성이 아니다', () => {
    expect(isNavItemActive('/announcements-archive', '/announcements')).toBe(
      false,
    );
    expect(isNavItemActive('/subscribe', '/announcements')).toBe(false);
  });
});
