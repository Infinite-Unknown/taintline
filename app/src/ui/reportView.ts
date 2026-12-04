import { LEVELS } from '../levels/levels';
import { emptyProgress, nextLevel } from '../state/progress';
import type { AppContext } from './shell';

function span(cls: string, text: string): HTMLSpanElement {
  const s = document.createElement('span');
  s.className = cls;
  s.textContent = text;
  return s;
}

export function mountReport(body: HTMLElement, ctx: AppContext): void {
  const table = document.createElement('table');
  table.className = 'report-table';
  table.dataset.testid = 'report-table';
  const head = document.createElement('tr');
  for (const h of ['Level', 'Broken', 'Fixed', 'Payload']) {
    const th = document.createElement('th');
    th.textContent = h;
    head.appendChild(th);
  }
  const thead = document.createElement('thead');
  thead.appendChild(head);
  const tbody = document.createElement('tbody');
  for (const level of LEVELS) {
    const p = ctx.progress[level.id];
    const tr = document.createElement('tr');
    tr.dataset.level = String(level.id);
    const cells: HTMLElement[] = [
      document.createTextNode(level.title) as unknown as HTMLElement,
      p.broken ? span('stamp stamp-broken', 'BROKEN') : span('not-yet', 'Not yet'),
      p.fixed ? span('stamp stamp-fixed', 'FIXED') : span('not-yet', 'Not yet'),
      p.payload ? (() => {
        const c = document.createElement('code');
        c.className = 'payload-chip';
        c.textContent = p.payload;
        return c;
      })() : span('not-yet', 'None'),
    ];
    for (const c of cells) {
      const td = document.createElement('td');
      td.appendChild(c);
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
  table.append(thead, tbody);

  const lessons = document.createElement('p');
  lessons.className = 'report-lessons';
  lessons.textContent = 'Bound parameters keep input as a value. Escaping output keeps input as text.';

  const n = nextLevel(ctx.progress);
  const anyBroken = LEVELS.some((l) => ctx.progress[l.id].broken);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-primary';
  btn.dataset.testid = 'report-action';
  btn.textContent = n === null ? 'Start again' : anyBroken ? 'Continue' : 'Start Level 1';
  btn.addEventListener('click', () => {
    if (n !== null) {
      ctx.navigate(`#/level/${n}`);
    } else if (window.confirm('Clear your progress and start again?')) {
      ctx.onProgress(emptyProgress());
      ctx.navigate('#/level/1');
    }
  });

  body.replaceChildren(table, lessons, btn);
  if (ctx.storage === null) {
    const warn = document.createElement('p');
    warn.className = 'notice notice-warning';
    warn.dataset.testid = 'storage-warning';
    warn.textContent = 'Progress cannot be saved in this browser; it will reset on reload.';
    body.prepend(warn);
  }
}
