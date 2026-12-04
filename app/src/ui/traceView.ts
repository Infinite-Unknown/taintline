import type { Mark, Trace } from '../engine/taint';

export interface TraceViewOptions { kind: 'sql' | 'html'; animate: boolean; emptyHint: string; boundValues?: string[] }

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function renderTrace(container: HTMLElement, trace: Trace, opts: TraceViewOptions): void {
  container.replaceChildren();

  const pre = el('pre', 'trace-code');
  pre.dataset.testid = 'trace-code';
  if (opts.animate) pre.classList.add('trace-animate');
  let nBreach = 0;
  let nOff = 0;
  let run: { mark: Mark; text: string } | null = null;
  const groups: { mark: Mark; text: string }[] = [];
  for (const c of trace.chars) {
    if (run && run.mark === c.mark) run.text += c.ch;
    else {
      run = { mark: c.mark, text: c.ch };
      groups.push(run);
    }
  }
  const breachGroups = groups.filter((g) => g.mark === 'breach').length;
  for (const g of groups) {
    const span = el('span', 'ch ch-' + g.mark, g.text);
    span.dataset.mark = g.mark;
    // Breach marks draw first; strike lines continue the count after them.
    if (g.mark === 'breach') span.style.setProperty('--i', String(nBreach++));
    else if (g.mark === 'off') span.style.setProperty('--i', String(breachGroups + nOff++));
    pre.appendChild(span);
  }
  container.appendChild(pre);

  const legend = el('ul', 'trace-legend');
  legend.appendChild(el('li', 'legend-chip legend-typed', 'You typed'));
  legend.appendChild(el('li', 'legend-chip legend-breach', 'Became code'));
  legend.appendChild(el('li', 'legend-chip legend-off', 'Switched off'));
  container.appendChild(legend);

  const verdict = el('p', 'trace-verdict');
  verdict.dataset.testid = 'trace-verdict';
  const hasTyped = trace.chars.some((c) => c.mark === 'typed');
  const hasBound = (opts.boundValues ?? []).some((v) => v !== '');
  if (trace.breachCount > 0) {
    verdict.dataset.state = 'breach';
    let text = `${trace.breachCount} of your characters became ${opts.kind === 'html' ? 'HTML markup' : 'SQL code'}.`;
    if (trace.offCount > 0) text += ` ${trace.offCount} characters of the app's own code were switched off.`;
    verdict.textContent = text;
  } else if (hasTyped || hasBound) {
    verdict.dataset.state = 'data';
    verdict.textContent = 'Your input stayed data: 0 characters became code.';
  } else {
    verdict.dataset.state = 'empty';
    verdict.textContent = opts.emptyHint;
  }
  container.appendChild(verdict);

  if (trace.unsupported) {
    const w = el('p', 'trace-warning', 'Part of this markup is outside what this lab reads: shown unmarked.');
    w.dataset.testid = 'trace-warning';
    container.appendChild(w);
  }

  if (opts.boundValues) {
    const box = el('div', 'bound-values');
    box.dataset.testid = 'bound-values';
    box.appendChild(el('span', 'bound-label', 'Bound values'));
    for (const v of opts.boundValues) box.appendChild(el('code', 'bound-chip', v));
    container.appendChild(box);
  }
}
