import { describe, expect, it } from 'vitest';
import { tokenizeSql } from '../../src/engine/sqlTokens';

const types = (s: string) => tokenizeSql(s).filter((t) => t.type !== 'space').map((t) => t.type);

describe('tokenizeSql', () => {
  it('splits a login query with an injected comment', () => {
    const sql = "SELECT id FROM users WHERE username = 'admin' --' AND password = ''";
    expect(types(sql)).toEqual(['keyword', 'identifier', 'keyword', 'identifier', 'keyword', 'identifier', 'operator', 'string', 'comment']);
    const comment = tokenizeSql(sql).find((t) => t.type === 'comment');
    expect(comment?.text).toBe("--' AND password = ''");
  });

  it('treats a doubled quote as an escaped quote', () => {
    const t = tokenizeSql("'it''s'");
    expect(t).toHaveLength(1);
    expect(t[0].type).toBe('string');
  });

  it('flags an unterminated string', () => {
    const t = tokenizeSql("'abc");
    expect(t).toHaveLength(1);
    expect(t[0].unterminated).toBe(true);
  });

  it('reads block comments', () => {
    expect(types('/* x */1')).toEqual(['comment', 'number']);
  });

  it('tells minus from a line comment', () => {
    expect(types('a-b')).toEqual(['identifier', 'operator', 'identifier']);
    expect(types('a--b')).toEqual(['identifier', 'comment']);
  });

  it('covers the whole input with no gaps', () => {
    for (const s of ["SELECT id FROM users WHERE username = 'admin' --' AND password = ''", "'it''s'", "'abc", '/* x */1', 'a-b', 'a--b', 'x <> 1 || ?']) {
      const toks = tokenizeSql(s);
      expect(toks.map((t) => t.text).join('')).toBe(s);
      let pos = 0;
      for (const t of toks) {
        expect(t.start).toBe(pos);
        pos = t.end;
      }
    }
  });
});
