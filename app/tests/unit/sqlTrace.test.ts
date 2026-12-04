import { describe, expect, it } from 'vitest';
import { app, buildTainted, input } from '../../src/engine/taint';
import { traceSql } from '../../src/engine/sqlTrace';

const login = (u: string, p: string) =>
  buildTainted([app("SELECT id, username, role FROM users WHERE username = '"), input(u, 'username'), app("' AND password = '"), input(p, 'password'), app("'")]);

describe('traceSql', () => {
  it('marks nothing as code for honest input', () => {
    const t = traceSql(login('alice', 'pw1'));
    expect(t.breachCount).toBe(0);
    expect(t.offCount).toBe(0);
    expect(t.unsupported).toBe(false);
  });

  it('marks the quote and dashes of a comment attack and the code it switches off', () => {
    const t = traceSql(login("admin' --", 'x'));
    expect(t.breachCount).toBe(3);
    expect(t.chars.filter((c) => c.mark === 'breach').map((c) => c.ch).join('')).toBe("'--");
    expect(t.offCount).toBe(19);
  });

  it('marks a UNION injection into a LIKE search', () => {
    const t = traceSql(
      buildTainted([app("SELECT name, price FROM products WHERE name LIKE '%"), input("' UNION SELECT label, value FROM secrets --", 'q'), app("%'")]),
    );
    expect(t.breachCount).toBe(36);
    expect(t.offCount).toBe(2);
  });

  it('keeps an escaped quote inside the string', () => {
    expect(traceSql(login("it''s", 'x')).breachCount).toBe(0);
  });
});
