import { beforeAll, describe, expect, it } from 'vitest';
import type { Database } from 'sql.js';
import { openDemoDb, runQuery } from '../../src/db/demoDb';
import type { QueryOk } from '../../src/db/demoDb';
import { traceHtml } from '../../src/engine/htmlTrace';
import { buildTainted, plain } from '../../src/engine/taint';
import { getLevel } from '../../src/levels/levels';
import type { HtmlLevel, SqlLevel } from '../../src/levels/levels';

let db: Database;
beforeAll(async () => {
  db = await openDemoDb();
});

function attack(level: SqlLevel, values: Record<string, string>) {
  const r = runQuery(db, plain(buildTainted(level.buildQuery(values))));
  expect(r.ok).toBe(true);
  return r as QueryOk;
}
function fixed(level: SqlLevel, values: Record<string, string>) {
  const f = level.buildFixed(values);
  const r = runQuery(db, f.sql, f.params);
  expect(r.ok).toBe(true);
  return r as QueryOk;
}

describe.each([1, 2])('SQL level %i', (id) => {
  const level = getLevel(id) as SqlLevel;
  const values: Record<string, string> = {};
  for (const f of level.fields) values[f.name] = f.name === level.hint.field ? level.hint.payload : 'x';

  it('is broken by its hint payload', () => {
    expect(level.isBroken(attack(level, values), values)).toBe(true);
  });
  it('holds once the query is bound', () => {
    expect(level.isBroken(fixed(level, values), values)).toBe(false);
  });
});

describe('level data and honest input', () => {
  it('level 1 returns alice for her own login without breaking', () => {
    const level = getLevel(1) as SqlLevel;
    const values = { username: 'alice', password: 'alice-pass-demo' };
    const r = attack(level, values);
    expect(r.rows.map((row) => row[1])).toEqual(['alice']);
    expect(level.isBroken(r, values)).toBe(false);
  });
  it('level 2 returns the pen for pen without breaking', () => {
    const level = getLevel(2) as SqlLevel;
    const values = { q: 'pen' };
    const r = attack(level, values);
    expect(r.rows.map((row) => row[0])).toContain('Gel pen, black');
    expect(level.isBroken(r, values)).toBe(false);
  });
  it('level 3 marks 28 breach characters, and none once escaped', () => {
    const level = getLevel(3) as HtmlLevel;
    const values = { name: 'x', comment: level.hint.payload };
    expect(traceHtml(buildTainted(level.buildMarkup(values))).breachCount).toBe(28);
    expect(traceHtml(buildTainted(level.buildFixedMarkup(values))).breachCount).toBe(0);
  });
  it('has no level 4', () => {
    expect(getLevel(4)).toBeUndefined();
  });
});
