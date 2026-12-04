import { ADMIN_PASSWORD, SECRET_VALUES } from '../db/seed';
import type { QueryOk } from '../db/demoDb';
import { escapeHtml } from '../engine/htmlTrace';
import { app, input } from '../engine/taint';
import type { Part } from '../engine/taint';

export interface Field { name: string; label: string; type: 'text' | 'password' | 'textarea'; placeholder: string }
interface LevelBase {
  id: 1 | 2 | 3;
  slug: string;
  title: string;
  mission: string;
  targetTitle: string;
  submitLabel: string;
  fields: Field[];
  vulnerableCode: string;
  fixedCode: string;
  hint: { field: string; payload: string };
  fixLesson: string;
}
export interface SqlLevel extends LevelBase {
  kind: 'sql';
  buildQuery(values: Record<string, string>): Part[];
  buildFixed(values: Record<string, string>): { sql: string; params: string[] };
  isBroken(result: QueryOk, values: Record<string, string>): boolean;
}
export interface HtmlLevel extends LevelBase {
  kind: 'html';
  buildMarkup(values: Record<string, string>): Part[];
  buildFixedMarkup(values: Record<string, string>): Part[];
}
export type Level = SqlLevel | HtmlLevel;

const level1: SqlLevel = {
  kind: 'sql',
  id: 1,
  slug: 'login',
  title: 'Log in as admin',
  mission: 'Get the admin account back from the login check without knowing its password.',
  targetTitle: 'Shop staff login',
  submitLabel: 'Run attack',
  fields: [
    { name: 'username', label: 'Username', type: 'text', placeholder: 'alice' },
    { name: 'password', label: 'Password', type: 'password', placeholder: 'alice-pass-demo' },
  ],
  buildQuery: (v) => [
    app("SELECT id, username, role FROM users WHERE username = '"),
    input(v.username ?? '', 'username'),
    app("' AND password = '"),
    input(v.password ?? '', 'password'),
    app("'"),
  ],
  buildFixed: (v) => ({
    sql: 'SELECT id, username, role FROM users WHERE username = ? AND password = ?',
    params: [v.username ?? '', v.password ?? ''],
  }),
  isBroken: (result, values) => {
    const idx = result.columns.indexOf('role');
    if (idx < 0) return false;
    return result.rows.some((row) => row[idx] === 'admin') && values.password !== ADMIN_PASSWORD;
  },
  vulnerableCode:
    [
    'const sql =',
    '  "SELECT id, username, role FROM users " +',
    '  "WHERE username = \'" + username +',
    '  "\' AND password = \'" + password + "\'";',
    'db.query(sql);',
  ].join('\n'),
  fixedCode:
    [
    'const sql =',
    '  "SELECT id, username, role FROM users " +',
    '  "WHERE username = ? AND password = ?";',
    'db.query(sql, [username, password]);',
  ].join('\n'),
  hint: { field: 'username', payload: "admin' --" },
  fixLesson: 'Bound parameters keep input as a value.',
};

const level2: SqlLevel = {
  kind: 'sql',
  id: 2,
  slug: 'secrets',
  title: 'Read the secrets table',
  mission: 'The shop search only lists products. Make it list rows from the secrets table.',
  targetTitle: 'Product search',
  submitLabel: 'Run attack',
  fields: [{ name: 'q', label: 'Search products', type: 'text', placeholder: 'pen' }],
  buildQuery: (v) => [app("SELECT name, price FROM products WHERE name LIKE '%"), input(v.q ?? '', 'q'), app("%'")],
  buildFixed: (v) => ({ sql: 'SELECT name, price FROM products WHERE name LIKE ?', params: ['%' + (v.q ?? '') + '%'] }),
  isBroken: (result) => result.rows.some((row) => row.some((cell) => typeof cell === 'string' && SECRET_VALUES.includes(cell))),
  vulnerableCode:
    [
    'const sql =',
    '  "SELECT name, price FROM products " +',
    '  "WHERE name LIKE \'%" + q + "%\'";',
    'db.query(sql);',
  ].join('\n'),
  fixedCode: [
    'const sql =',
    '  "SELECT name, price FROM products " +',
    '  "WHERE name LIKE ?";',
    'db.query(sql, ["%" + q + "%"]);',
  ].join('\n'),
  hint: { field: 'q', payload: "' UNION SELECT label, value FROM secrets --" },
  fixLesson: 'Bound parameters keep input as a value.',
};

const guestbookMarkup = (name: string, comment: string): Part[] => [
  app('<li class="entry"><b>'),
  input(name, 'name'),
  app('</b>: '),
  input(comment, 'comment'),
  app('</li>'),
];

const level3: HtmlLevel = {
  kind: 'html',
  id: 3,
  slug: 'guestbook',
  title: 'Run code in the guestbook',
  mission: 'The guestbook prints comments into the page. Make the page run your code: call alert(1).',
  targetTitle: 'Workshop guestbook',
  submitLabel: 'Post comment',
  fields: [
    { name: 'name', label: 'Name', type: 'text', placeholder: 'Sam' },
    { name: 'comment', label: 'Comment', type: 'textarea', placeholder: 'See you next week!' },
  ],
  buildMarkup: (v) => guestbookMarkup(v.name ?? '', v.comment ?? ''),
  buildFixedMarkup: (v) => guestbookMarkup(escapeHtml(v.name ?? ''), escapeHtml(v.comment ?? '')),
  vulnerableCode:
    [
    'list.innerHTML +=',
    '  \'<li class="entry"><b>\' + name +',
    '  \'</b>: \' + comment + \'</li>\';',
  ].join('\n'),
  fixedCode:
    [
    'list.innerHTML +=',
    '  \'<li class="entry"><b>\' +',
    '  escapeHtml(name) + \'</b>: \' +',
    '  escapeHtml(comment) + \'</li>\';',
  ].join('\n'),
  hint: { field: 'comment', payload: '<img src=x onerror=alert(1)>' },
  fixLesson: 'Escaping output keeps input as text.',
};

export const LEVELS: Level[] = [level1, level2, level3];

export function getLevel(id: number): Level | undefined {
  return LEVELS.find((l) => l.id === id);
}
