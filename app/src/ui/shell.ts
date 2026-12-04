import type { Database } from 'sql.js';
import { LEVELS } from '../levels/levels';
import type { LevelId, Progress } from '../state/progress';

export type Route = { name: 'level'; id: 1 | 2 | 3 } | { name: 'report' };

export function parseRoute(hash: string): Route | null {
  const m = /^#\/level\/([123])$/.exec(hash);
  if (m) return { name: 'level', id: Number(m[1]) as 1 | 2 | 3 };
  if (hash === '#/report') return { name: 'report' };
  return null;
}

export interface AppContext {
  progress: Progress;
  storage: Storage | null;
  dbPromise: Promise<Database>;
  onProgress(next: Progress): void;
  navigate(hash: string): void;
}

export interface ShellApi { main: HTMLElement; setActive(route: Route): void; setStamps(p: Progress): void }

export function renderShell(root: HTMLElement): ShellApi {
  const levelItems = LEVELS.map(
    (l) =>
      `<li><a class="rail-level" data-level="${l.id}" href="#/level/${l.id}"><span class="rail-num">${l.id}</span><span class="rail-title"></span><span class="rail-stamps"><span class="stamp stamp-broken" hidden>BROKEN</span><span class="stamp stamp-fixed" hidden>FIXED</span></span></a></li>`,
  ).join('');
  root.innerHTML = `<div class="app-frame"><nav class="rail" aria-label="Levels"><a class="rail-brand" href="#/level/1">Taintline</a><button class="rail-menu" type="button" aria-expanded="false" aria-controls="rail-panel">Levels</button><div class="rail-panel" id="rail-panel"><ol class="rail-levels">${levelItems}</ol><a class="rail-report" href="#/report">Lab report</a><p class="rail-note">All data here is made up for practice. Nothing leaves this page.</p></div></nav><main class="app-main" id="main" tabindex="-1"></main></div>`;
  root.querySelectorAll<HTMLElement>('.rail-level').forEach((a) => {
    const level = LEVELS.find((l) => l.id === Number(a.dataset.level));
    const t = a.querySelector('.rail-title');
    if (t && level) t.textContent = level.title;
  });
  const main = root.querySelector('main') as HTMLElement;

  const rail = root.querySelector('.rail') as HTMLElement;
  const menu = root.querySelector('.rail-menu') as HTMLButtonElement;
  const setOpen = (open: boolean) => {
    rail.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
  };
  menu.addEventListener('click', () => setOpen(!rail.classList.contains('is-open')));
  root.querySelector('.rail-panel')?.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && rail.classList.contains('is-open')) {
      setOpen(false);
      menu.focus();
    }
  });

  return {
    main,
    setActive(route) {
      root.querySelectorAll('.rail-level, .rail-report').forEach((a) => a.removeAttribute('aria-current'));
      const target =
        route.name === 'level' ? root.querySelector(`.rail-level[data-level="${route.id}"]`) : root.querySelector('.rail-report');
      target?.setAttribute('aria-current', 'page');
    },
    setStamps(p) {
      for (const id of [1, 2, 3] as LevelId[]) {
        const link = root.querySelector(`.rail-level[data-level="${id}"]`);
        const broken = link?.querySelector<HTMLElement>('.stamp-broken');
        const fixed = link?.querySelector<HTMLElement>('.stamp-fixed');
        if (broken) broken.hidden = !p[id].broken;
        if (fixed) fixed.hidden = !p[id].fixed;
      }
    },
  };
}
