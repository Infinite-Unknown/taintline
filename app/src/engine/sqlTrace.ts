import { plain } from './taint';
import type { Mark, TChar, Trace, TraceChar } from './taint';
import { tokenizeSql } from './sqlTokens';

export function traceSql(chars: TChar[]): Trace {
  const tokens = tokenizeSql(plain(chars));
  const out: TraceChar[] = chars.map((c) => ({ ch: c.ch, mark: (c.source === 'input' ? 'typed' : 'app') as Mark, tokenIndex: 0 }));

  tokens.forEach((tok, ti) => {
    for (let k = tok.start; k < tok.end; k++) out[k].tokenIndex = ti;
    if (tok.type === 'space' || tok.end <= tok.start) return;
    const first = tok.start;
    const last = tok.end - 1;
    if (tok.type === 'string') {
      if (chars[first].source === 'input') out[first].mark = 'breach';
      if (!tok.unterminated && chars[last].source === 'input') out[last].mark = 'breach';
    } else if (tok.type === 'comment') {
      if (chars[first].source === 'input') {
        for (let k = first; k < first + 2 && k < tok.end; k++) {
          if (chars[k].source === 'input') out[k].mark = 'breach';
        }
        for (let k = first; k < tok.end; k++) {
          if (chars[k].source === 'app') out[k].mark = 'off';
        }
      }
    } else {
      for (let k = first; k < tok.end; k++) {
        if (chars[k].source === 'input') out[k].mark = 'breach';
      }
    }
  });

  return {
    chars: out,
    breachCount: out.filter((c) => c.mark === 'breach').length,
    offCount: out.filter((c) => c.mark === 'off').length,
    unsupported: false,
  };
}
