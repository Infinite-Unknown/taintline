import type { QueryOk } from '../db/demoDb';

export function renderIdle(el: HTMLElement, text: string): void {
  const p = document.createElement('p');
  p.className = 'result-idle';
  p.dataset.testid = 'result-idle';
  p.textContent = text;
  el.replaceChildren(p);
}

export function renderLoading(el: HTMLElement): void {
  const box = document.createElement('div');
  box.className = 'skeleton';
  box.dataset.testid = 'result-loading';
  box.setAttribute('aria-label', 'Starting database');
  box.style.minHeight = 'var(--space-5)'; // keeps the placeholder visible before the level styles load
  for (let i = 0; i < 3; i++) box.appendChild(document.createElement('span'));
  el.replaceChildren(box);
}

export function renderRows(el: HTMLElement, r: QueryOk, isLeak?: (row: QueryOk['rows'][number]) => boolean): void {
  const n = r.rows.length;
  const count = document.createElement('p');
  count.className = 'result-count';
  count.dataset.testid = 'result-count';
  count.textContent = n === 1 ? '1 row from the real database' : `${n} rows from the real database`;
  el.replaceChildren(count);
  if (n > 0) {
    const table = document.createElement('table');
    table.className = 'result-table';
    table.dataset.testid = 'result-table';
    const head = document.createElement('tr');
    for (const col of r.columns) {
      const th = document.createElement('th');
      th.textContent = col;
      head.appendChild(th);
    }
    const thead = document.createElement('thead');
    thead.appendChild(head);
    const tbody = document.createElement('tbody');
    let leaks = 0;
    r.rows.forEach((row, k) => {
      const tr = document.createElement('tr');
      tr.className = 'result-row';
      tr.style.setProperty('--i', String(k));
      if (isLeak?.(row)) {
        tr.classList.add('is-leak');
        leaks++;
      }
      for (const cell of row) {
        const td = document.createElement('td');
        td.textContent = cell === null ? 'NULL' : String(cell);
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    });
    table.append(thead, tbody);
    el.appendChild(table);
    if (leaks > 0) {
      const note = document.createElement('p');
      note.className = 'result-leak';
      note.dataset.testid = 'result-leak';
      note.textContent = leaks === 1 ? '1 row here leaked: the app should never show it.' : leaks + ' rows here leaked: the app should never show them.';
      count.after(note);
    }
  } else {
    const p = document.createElement('p');
    p.className = 'result-empty';
    p.textContent = 'The database returned no rows.';
    el.appendChild(p);
  }
}

export function renderError(el: HTMLElement, title: string, message: string, detailKind: 'code' | 'text' = 'code'): void {
  const box = document.createElement('div');
  box.className = 'notice notice-warning';
  box.setAttribute('role', 'status');
  box.dataset.testid = 'result-error';
  const t = document.createElement('p');
  t.className = 'notice-title';
  t.textContent = title;
  const detail = document.createElement(detailKind === 'code' ? 'pre' : 'p');
  detail.className = detailKind === 'code' ? 'notice-detail' : 'notice-detail-text';
  detail.textContent = message;
  box.append(t, detail);
  el.replaceChildren(box);
}
