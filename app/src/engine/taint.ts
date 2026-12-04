export type Source = 'app' | 'input';
export interface Part { text: string; source: Source; field?: string }
export interface TChar { ch: string; source: Source; field?: string; index: number }
export type Mark = 'app' | 'typed' | 'breach' | 'off';
export interface TraceChar { ch: string; mark: Mark; tokenIndex: number }
export interface Trace { chars: TraceChar[]; breachCount: number; offCount: number; unsupported: boolean }

export function buildTainted(parts: Part[]): TChar[] {
  const out: TChar[] = [];
  for (const part of parts) {
    for (let i = 0; i < part.text.length; i++) {
      const c: TChar = { ch: part.text.charAt(i), source: part.source, index: out.length };
      if (part.field !== undefined) c.field = part.field;
      out.push(c);
    }
  }
  return out;
}

export function plain(chars: TChar[]): string {
  return chars.map((c) => c.ch).join('');
}

export function app(text: string): Part {
  return { text, source: 'app' };
}

export function input(text: string, field: string): Part {
  return { text, source: 'input', field };
}
