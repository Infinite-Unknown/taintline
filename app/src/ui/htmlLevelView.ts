import { GUESTBOOK_SEED } from '../db/seed';
import { escapeHtml, traceHtml } from '../engine/htmlTrace';
import { buildTainted, plain } from '../engine/taint';
import { renderGuestbook } from '../lab/sandboxFrame';
import type { HtmlLevel } from '../levels/levels';
import { markBroken, markFixed } from '../state/progress';
import { fillLevelText, levelMarkup } from './levelView';
import type { AppContext } from './shell';
import { renderTrace } from './traceView';

export function mountHtmlLevel(body: HTMLElement, level: HtmlLevel, ctx: AppContext): void {
  body.innerHTML = levelMarkup(level, 'Live markup');
  fillLevelText(body, level);

  const q = <T extends HTMLElement>(id: string) => body.querySelector(`[data-testid=${id}]`) as T;
  const form = q<HTMLFormElement>('target-form');
  const traceEl = q('trace');
  const resultEl = q('result');
  const stampBroken = q('stamp-broken');
  const stampFixed = q('stamp-fixed');
  const runBtn = q<HTMLButtonElement>('run');

  resultEl.innerHTML =
    '<div class="frame-wrap" data-pending="false"><iframe class="guestbook-frame" data-testid="guestbook-frame" title="Guestbook page" sandbox="allow-scripts"></iframe></div><p class="frame-status" data-testid="frame-status" data-state="idle">Post a comment to see the page update.</p>';
  const wrap = resultEl.querySelector('.frame-wrap') as HTMLElement;
  const frame = q<HTMLIFrameElement>('guestbook-frame');
  const status = q('frame-status');

  let mode: 'vulnerable' | 'fixed' = 'vulnerable';
  let lastValues: Record<string, string> | null = null;
  const emptyHint = 'Type a comment to see where it lands in the page.';
  const seedEntries = GUESTBOOK_SEED.map((e) => `<li class="entry"><b>${escapeHtml(e.name)}</b>: ${escapeHtml(e.comment)}</li>`);

  const values = (): Record<string, string> => {
    const v: Record<string, string> = {};
    for (const f of level.fields) v[f.name] = (body.querySelector(`#f-${f.name}`) as HTMLInputElement).value;
    return v;
  };
  const parts = (v: Record<string, string>) => (mode === 'fixed' ? level.buildFixedMarkup(v) : level.buildMarkup(v));
  const drawTrace = (animate: boolean) => {
    renderTrace(traceEl, traceHtml(buildTainted(parts(values()))), { kind: 'html', animate, emptyHint });
  };
  const setMode = (m: 'vulnerable' | 'fixed') => {
    mode = m;
    q('tab-vulnerable').setAttribute('aria-selected', String(m === 'vulnerable'));
    q('tab-fixed').setAttribute('aria-selected', String(m === 'fixed'));
    const pre = document.createElement('pre');
    pre.className = 'code-block';
    pre.dataset.testid = 'app-code';
    pre.textContent = m === 'fixed' ? level.fixedCode : level.vulnerableCode;
    q('app-code').replaceWith(pre);
  };

  drawTrace(false);
  void renderGuestbook(frame, seedEntries);
  if (ctx.progress[level.id].broken) stampBroken.hidden = false;
  if (ctx.progress[level.id].fixed) stampFixed.hidden = false;

  form.addEventListener('input', () => drawTrace(false));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = values();
    lastValues = v;
    drawTrace(true);
    wrap.dataset.pending = 'true';
    runBtn.disabled = true;
    const entry = plain(buildTainted(parts(v)));
    const outcome = await renderGuestbook(frame, [...seedEntries, entry]);
    wrap.dataset.pending = 'false';
    runBtn.disabled = false;
    if (outcome.ran) {
      status.dataset.state = 'ran';
      status.textContent = `The page ran your code: alert(${outcome.message}) was called.`;
      if (mode === 'vulnerable') {
        stampBroken.hidden = false;
        stampBroken.classList.add('is-new');
        ctx.onProgress(markBroken(ctx.progress, 3, v.comment));
      }
    } else {
      status.dataset.state = 'safe';
      status.textContent = 'The page showed your text and ran nothing.';
      if (mode === 'fixed' && ctx.progress[3].broken) {
        stampFixed.hidden = false;
        stampFixed.classList.add('is-new');
        ctx.onProgress(markFixed(ctx.progress, 3));
      }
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
      for (const f of level.fields) (body.querySelector(`#f-${f.name}`) as HTMLInputElement).value = lastValues[f.name] ?? '';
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
    const field = body.querySelector(`#f-${level.hint.field}`) as HTMLInputElement;
    field.value = level.hint.payload;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    runBtn.focus();
  });
}
