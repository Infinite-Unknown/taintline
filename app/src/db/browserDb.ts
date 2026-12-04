import type { Database } from 'sql.js';
import { openDemoDb } from './demoDb';

let cached: Promise<Database> | null = null;

// The wasm address is imported on demand so a failed download rejects this promise
// instead of stopping the whole app from loading.
export function openBrowserDb(): Promise<Database> {
  if (!cached) {
    cached = import('sql.js/dist/sql-wasm.wasm?url').then((m) => openDemoDb(() => m.default));
  }
  return cached;
}
