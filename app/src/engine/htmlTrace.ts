import type { Mark, TChar, Trace, TraceChar } from './taint';

export type HtmlTokenType = 'text' | 'tag' | 'comment' | 'unknown';
export interface HtmlToken { type: HtmlTokenType; start: number; end: number; text: string }

function startsMarkup(html: string, i: number): boolean {
  if (html.charAt(i) !== '<') return false;
  if (html.startsWith('<!--', i)) return true;
  return /[A-Za-z\/!]/.test(html.charAt(i + 1));
}

export function tokenizeHtml(html: string): HtmlToken[] {
  const tokens: HtmlToken[] = [];
  const n = html.length;
  let i = 0;
  const push = (type: HtmlTokenType, end: number) => {
    tokens.push({ type, start: i, end, text: html.slice(i, end) });
    i = end;
  };
  while (i < n) {
    if (html.startsWith('<!--', i)) {
      const close = html.indexOf('-->', i + 4);
      push('comment', close === -1 ? n : close + 3);
    } else if (startsMarkup(html, i)) {
      let j = i + 1;
      let quote = '';
      let end = -1;
      while (j < n) {
        const c = html.charAt(j);
        if (quote) {
          if (c === quote) quote = '';
        } else if (c === '"' || c === "'") {
          quote = c;
        } else if (c === '>') {
          end = j + 1;
          break;
        }
        j++;
      }
      if (end === -1) push('unknown', n);
      else push('tag', end);
    } else {
      let j = i + 1;
      while (j < n && !startsMarkup(html, j)) j++;
      push('text', j);
    }
  }
  return tokens;
}

export function traceHtml(chars: TChar[]): Trace {
  const html = chars.map((c) => c.ch).join('');
  const out: TraceChar[] = chars.map((c) => ({ ch: c.ch, mark: (c.source === 'input' ? 'typed' : 'app') as Mark, tokenIndex: 0 }));
  let unsupported = false;
  tokenizeHtml(html).forEach((tok, ti) => {
    for (let k = tok.start; k < tok.end; k++) {
      out[k].tokenIndex = ti;
      if ((tok.type === 'tag' || tok.type === 'comment') && chars[k].source === 'input') out[k].mark = 'breach';
    }
    if (tok.type === 'unknown') unsupported = true;
  });
  return { chars: out, breachCount: out.filter((c) => c.mark === 'breach').length, offCount: 0, unsupported };
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
