import { describe, expect, it } from 'vitest';
import { openDemoDb, runQuery } from '../../src/db/demoDb';

describe('demo database', () => {
  it('lets a string-built comment attack through', async () => {
    const db = await openDemoDb();
    const r = runQuery(db, "SELECT username FROM users WHERE username = 'admin' --' AND password = 'x'");
    expect(r).toMatchObject({ ok: true, rows: [['admin']] });
  });

  it('keeps the same text as data when bound', async () => {
    const db = await openDemoDb();
    const r = runQuery(db, 'SELECT username FROM users WHERE username = ? AND password = ?', ["admin' --", 'x']);
    expect(r).toMatchObject({ ok: true, rows: [] });
  });

  it('returns a syntax error as a value', async () => {
    const db = await openDemoDb();
    const r = runQuery(db, 'SELECT FROM');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/syntax error/);
  });
});
