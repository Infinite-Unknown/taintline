import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import type { Database } from 'sql.js';
import { openDemoDb } from './demoDb';

let cached: Promise<Database> | null = null;

export function openBrowserDb(): Promise<Database> {
  if (!cached) cached = openDemoDb(() => wasmUrl);
  return cached;
}
