export type SqlTokenType = 'string' | 'comment' | 'keyword' | 'identifier' | 'number' | 'operator' | 'punctuation' | 'placeholder' | 'space' | 'unknown';
export interface SqlToken { type: SqlTokenType; start: number; end: number; text: string; unterminated?: boolean }
export const KEYWORDS: Set<string> = new Set(['SELECT','FROM','WHERE','AND','OR','NOT','UNION','ALL','LIKE','INSERT','INTO','VALUES','UPDATE','SET','DELETE','DROP','TABLE','ORDER','BY','LIMIT','OFFSET','AS','NULL','IS','IN','JOIN','ON','GROUP','HAVING','CREATE','DISTINCT']);

const TWO_CHAR = ['<>', '!=', '<=', '>=', '||'];

export function tokenizeSql(sql: string): SqlToken[] {
  const tokens: SqlToken[] = [];
  const n = sql.length;
  let i = 0;
  const push = (type: SqlTokenType, end: number, unterminated?: boolean) => {
    const t: SqlToken = { type, start: i, end, text: sql.slice(i, end) };
    if (unterminated) t.unterminated = true;
    tokens.push(t);
    i = end;
  };
  while (i < n) {
    const c = sql.charAt(i);
    const rest = sql.slice(i);
    let m: RegExpMatchArray | null;
    if ((m = rest.match(/^\s+/))) {
      push('space', i + m[0].length);
    } else if (rest.startsWith('--')) {
      const nl = sql.indexOf('\n', i);
      push('comment', nl === -1 ? n : nl);
    } else if (rest.startsWith('/*')) {
      const close = sql.indexOf('*/', i + 2);
      push('comment', close === -1 ? n : close + 2);
    } else if (c === "'") {
      let j = i + 1;
      let closed = false;
      while (j < n) {
        if (sql.charAt(j) === "'") {
          if (sql.charAt(j + 1) === "'") {
            j += 2;
            continue;
          }
          closed = true;
          j += 1;
          break;
        }
        j += 1;
      }
      push('string', j, !closed);
    } else if ((m = rest.match(/^[0-9]+(\.[0-9]+)?/))) {
      push('number', i + m[0].length);
    } else if ((m = rest.match(/^[A-Za-z_][A-Za-z0-9_]*/))) {
      push(KEYWORDS.has(m[0].toUpperCase()) ? 'keyword' : 'identifier', i + m[0].length);
    } else if (c === '?') {
      push('placeholder', i + 1);
    } else if (TWO_CHAR.includes(rest.slice(0, 2))) {
      push('operator', i + 2);
    } else if ('=<>+-*/%'.includes(c)) {
      push('operator', i + 1);
    } else if ('(),;.'.includes(c)) {
      push('punctuation', i + 1);
    } else {
      push('unknown', i + 1);
    }
  }
  return tokens;
}
