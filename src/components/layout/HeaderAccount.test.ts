import { describe, expect, it } from 'vitest';

import { toAccountLabel } from './HeaderAccount';

describe('toAccountLabel', () => {
  it('이메일 앞부분을 쓴다', () => {
    expect(toAccountLabel('cheongan.user@gmail.com')).toBe('cheongan.user');
  });

  it('이메일이 없는 계정(카카오 등)은 "내 계정"', () => {
    expect(toAccountLabel('')).toBe('내 계정');
  });
});
