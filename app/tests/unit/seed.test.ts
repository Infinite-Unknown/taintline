import initSqlJs from 'sql.js';
import { describe, expect, it } from 'vitest';
import { ADMIN_PASSWORD, GUESTBOOK_SEED, SECRET_VALUES, SEED_SQL } from '../../src/db/seed';

async function open() {
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  db.run(SEED_SQL);
  return db;
}
const count = (db: Awaited<ReturnType<typeof open>>, table: string) => Number(db.exec(`SELECT COUNT(*) FROM ${table}`)[0].values[0][0]);

describe('demo dataset', () => {
  it('has the expected row counts', async () => {
    const db = await open();
    expect(count(db, 'users')).toBe(6);
    expect(count(db, 'products')).toBe(8);
    expect(count(db, 'secrets')).toBe(4);
  });

  it('has an admin row with the admin role and password', async () => {
    const db = await open();
    const rows = db.exec("SELECT role, password FROM users WHERE username = 'admin'")[0].values;
    expect(rows).toEqual([['admin', ADMIN_PASSWORD]]);
  });

  it('keeps every secret clearly marked as made up', async () => {
    const db = await open();
    const values = db.exec('SELECT value FROM secrets ORDER BY id')[0].values.map((r) => String(r[0]));
    expect(values).toEqual(SECRET_VALUES);
    for (const v of values) expect(v).toMatch(/demo/i);
    expect(GUESTBOOK_SEED).toHaveLength(2);
  });
});
