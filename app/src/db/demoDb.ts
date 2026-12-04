import initSqlJs from 'sql.js';
import type { Database } from 'sql.js';
import { SEED_SQL } from './seed';

export interface QueryOk { ok: true; columns: string[]; rows: (string | number | null)[][] }
export interface QueryErr { ok: false; error: string }
export type QueryResult = QueryOk | QueryErr;

export async function openDemoDb(locateFile?: (file: string) => string): Promise<Database> {
  const SQL = await initSqlJs(locateFile ? { locateFile } : undefined);
  const db = new SQL.Database();
  db.run(SEED_SQL);
  return db;
}

// prepare() runs only the first statement, so stacked queries never execute. That is intended.
export function runQuery(db: Database, sql: string, params?: (string | number)[]): QueryResult {
  try {
    const stmt = db.prepare(sql);
    if (params) stmt.bind(params);
    const columns = stmt.getColumnNames();
    const rows: (string | number | null)[][] = [];
    while (stmt.step()) rows.push(stmt.get() as (string | number | null)[]);
    stmt.free();
    return { ok: true, columns, rows };
  } catch (e) {
    return { ok: false, error: String((e as Error).message ?? e) };
  }
}
