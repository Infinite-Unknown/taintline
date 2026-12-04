import { describe, expect, it } from 'vitest';
import { app, buildTainted, input, plain } from '../../src/engine/taint';

describe('buildTainted', () => {
  const chars = buildTainted([app("SELECT '"), input('ab', 'username'), app("'")]);

  it('keeps the joined text and the origin of each character', () => {
    expect(chars).toHaveLength(11);
    expect(plain(chars)).toBe("SELECT 'ab'");
    expect(chars[8]).toEqual({ ch: 'a', source: 'input', field: 'username', index: 8 });
  });

  it('adds nothing for an empty input part', () => {
    const c = buildTainted([app('x'), input('', 'f'), app('y')]);
    expect(plain(c)).toBe('xy');
    expect(c.every((k) => k.source === 'app')).toBe(true);
  });

  it('numbers items 0..n-1 with no gaps', () => {
    expect(chars.map((c) => c.index)).toEqual(Array.from({ length: 11 }, (_, i) => i));
  });
});
