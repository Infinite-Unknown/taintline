import { runQuery } from '../db/demoDb';
import { traceSql } from '../engine/sqlTrace';
import { app, buildTainted, plain } from '../engine/taint';
import type { Level, SqlLevel } from '../levels/levels';
import { markBroken, markFixed } from '../state/progress';
import { mountHtmlLevel } from './htmlLevelView';
import { renderError, renderIdle, renderLoading, renderRows } from './resultView';
import type { AppContext } from './shell';
import { renderTrace } from './traceView';

export function levelMarkup(level: Level, traceTitle: string): string {
  const fields = level.fields
    .map((f) => {
      const control =
        f.type === 'textarea'
          ? `<textarea id="f-${f.name}" name="${f.name}" placeholder="" autocomplete="off" spellcheck="false" rows="3"></textarea>`
          : `<input id="f-${f.name}" name="${f.name}" type="${f.type}" placeholder="" autocomplete="off" spellcheck="false">`;
      return `<div class="field"><label for="f-${f.name}"></label>${control}</div>`;
    })
    .join('');
  return `<div class="level-grid"><div class="level-col level-col-left"><section class="pane pane-target"><div class="pane-head"><h2></h2></div><form class="target-form" data-testid="target-form" novalidate>${fields}<div class="form-actions"><button type="submit" class="btn btn-primary" data-testid="run"></button><button type="button" class="btn-text" data-testid="hint-toggle" aria-expanded="false">Show a hint</button></div><div class="hint" data-testid="hint" hidden><code class="payload-chip"></code><button type="button" class="btn btn-secondary btn-small" data-testid="hint-use">Use this</button></div></form></section><section class="pane pane-code"><div class="pane-head"><h2>App code</h2></div><div class="tabs" role="tablist" aria-label="Code version"><button type="button" role="tab" aria-selected="true" data-testid="tab-vulnerable">Vulnerable</button><button type="button" role="tab" aria-selected="false" data-testid="tab-fixed">Fixed</button></div><pre class="code-block" data-testid="app-code"></pre><button type="button" class="btn btn-secondary" data-testid="apply-fix">Apply the fix</button></section></div><div class="level-col level-col-right"><section class="pane pane-trace"><div class="pane-head"><h2>${traceTitle}</h2></div><div class="trace" data-testid="trace"></div></section><section class="pane pane-result"><div class="pane-head"><h2>Result</h2><span class="stamps"><span class="stamp stamp-broken" data-testid="stamp-broken" hidden>BROKEN</span><span class="stamp stamp-fixed" data-testid="stamp-fixed" hidden>FIXED</span></span></div><div class="result" data-testid="result"></div></section></div></div>`;
}

/** Fill in the text parts of the level markup (kept out of the template so no level text is parsed as HTML). */
export function fillLevelText(body: HTMLElement, level: Level): void {
  body.querySelector('.pane-target h2')!.textContent = level.targetTitle;
  level.fields.forEach((f) => {
    body.querySelector(`label[for="f-${f.name}"]`)!.textContent = f.label;
    body.querySelector(`#f-${f.name}`)!.setAttribute('placeholder', f.placeholder);
  });
  body.querySelector('[data-testid=run]')!.textContent = level.submitLabel;
  body.querySelector('.payload-chip')!.textContent = level.hint.payload;
  body.querySelector('[data-testid=app-code]')!.textContent = level.vulnerableCode;
}

export function mountLevel(body: HTMLElement, level: Level, ctx: AppContext): void {
  if (level.kind === 'html') {
    mountHtmlLevel(body, level, ctx);
    return;
  }
  const lvl: SqlLevel = level;
  body.innerHTML = levelMarkup(lvl, 'Live query');
  fillLevelText(body, lvl);

  const q = <T extends HTMLElement>(id: string) => body.querySelector(`[data-testid=${id}]`) as T;
  const form = q<HTMLFormElement>('target-form');
  const traceEl = q('trace');
  const resultEl = q('result');
  const stampBroken = q('stamp-broken');
  const stampFixed = q('stamp-fixed');
  const runBtn = q<HTMLButtonElement>('run');
  let mode: 'vulnerable' | 'fixed' = 'vulnerable';
  let lastValues: Record<string, string> | null = null;
  const emptyHint = 'Type in the form to see your input inside the query.';

  const values = (): Record<string, string> => {
    const v: Record<string, string> = {};
    for (const f of lvl.fields) v[f.name] = (body.querySelector(`#f-${f.name}`) as HTMLInputElement).value;
    return v;
  };

  const drawTrace = (animate: boolean) => {
    if (mode === 'fixed') {
      const { sql, params } = lvl.buildFixed(values());
      renderTrace(traceEl, traceSql(buildTainted([app(sql)])), { kind: 'sql', animate, emptyHint, boundValues: params });
    } else {
      renderTrace(traceEl, traceSql(buildTainted(lvl.buildQuery(values()))), { kind: 'sql', animate, emptyHint });
    }
  };

  const setMode = (m: 'vulnerable' | 'fixed') => {
    mode = m;
    q('tab-vulnerable').setAttribute('aria-selected', String(m === 'vulnerable'));
    q('tab-fixed').setAttribute('aria-selected', String(m === 'fixed'));
    const pre = document.createElement('pre');
    pre.className = 'code-block';
    pre.dataset.testid = 'app-code';
    pre.textContent = m === 'fixed' ? lvl.fixedCode : lvl.vulnerableCode;
    q('app-code').replaceWith(pre);
  };

  drawTrace(false);
  const idleText = 'Run the query to see what the database returns.';
  runBtn.disabled = true;
  runBtn.textContent = 'Starting database...';
  renderLoading(resultEl);
  ctx.dbPromise.then(
    () => {
      runBtn.disabled = false;
      runBtn.textContent = lvl.submitLabel;
      if (!resultEl.querySelector('[data-testid=result-count], [data-testid=result-error]')) renderIdle(resultEl, idleText);
    },
    () => {
      runBtn.textContent = lvl.submitLabel;
      renderError(resultEl, 'The practice database could not start in this browser.', 'Reload the page to try again.', 'text');
    },
  );
  if (ctx.progress[lvl.id].broken) stampBroken.hidden = false;
  if (ctx.progress[lvl.id].fixed) stampFixed.hidden = false;

  form.addEventListener('input', () => drawTrace(false));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const db = await ctx.dbPromise;
    const v = values();
    lastValues = v;
    let res;
    if (mode === 'fixed') {
      const { sql, params } = lvl.buildFixed(v);
      res = runQuery(db, sql, params);
    } else {
      res = runQuery(db, plain(buildTainted(lvl.buildQuery(v))));
    }
    drawTrace(true);
    if (!res.ok) {
      renderError(resultEl, 'The database rejected this query', res.error);
      return;
    }
    const broken = lvl.isBroken(res, v);
    const leak = mode === 'vulnerable' && broken ? (row: (typeof res.rows)[number]) => lvl.isBroken({ ...res, rows: [row] }, v) : undefined;
    renderRows(resultEl, res, leak);
    if (mode === 'vulnerable' && broken) {
      stampBroken.hidden = false;
      stampBroken.classList.add('is-new');
      ctx.onProgress(markBroken(ctx.progress, lvl.id, v[lvl.hint.field]));
    } else if (mode === 'fixed' && !broken && ctx.progress[lvl.id].broken) {
      stampFixed.hidden = false;
      stampFixed.classList.add('is-new');
      ctx.onProgress(markFixed(ctx.progress, lvl.id));
    }
  });

  q('tab-vulnerable').addEventListener('click', () => {
    setMode('vulnerable');
    drawTrace(false);
  });
  q('tab-fixed').addEventListener('click', () => {
    setMode('fixed');
    drawTrace(false);
  });
  q('apply-fix').addEventListener('click', () => {
    setMode('fixed');
    if (lastValues) {
      for (const f of lvl.fields) (body.querySelector(`#f-${f.name}`) as HTMLInputElement).value = lastValues[f.name] ?? '';
      form.requestSubmit();
    } else {
      drawTrace(false);
    }
  });

  const hint = q('hint');
  q('hint-toggle').addEventListener('click', () => {
    hint.hidden = !hint.hidden;
    q('hint-toggle').textContent = hint.hidden ? 'Show a hint' : 'Hide the hint';
    q('hint-toggle').setAttribute('aria-expanded', String(!hint.hidden));
  });
  q('hint-use').addEventListener('click', () => {
    const field = body.querySelector(`#f-${lvl.hint.field}`) as HTMLInputElement;
    field.value = lvl.hint.payload;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    runBtn.focus();
  });
}
