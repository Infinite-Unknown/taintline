import { openBrowserDb } from './db/browserDb';
import { getLevel } from './levels/levels';
import { loadProgress, safeStorage, saveProgress } from './state/progress';
import type { Progress } from './state/progress';
import { mountLevel } from './ui/levelView';
import { mountReport } from './ui/reportView';
import { parseRoute, renderShell } from './ui/shell';
import type { AppContext } from './ui/shell';

export function mountApp(root: HTMLElement): void {
  const storage = safeStorage();
  const dbPromise = openBrowserDb();
  dbPromise.catch(() => undefined);
  const shell = renderShell(root);

  const ctx: AppContext = {
    progress: loadProgress(storage),
    storage,
    dbPromise,
    onProgress(next: Progress) {
      ctx.progress = next;
      saveProgress(storage, next);
      shell.setStamps(next);
    },
    navigate(hash: string) {
      location.hash = hash;
    },
  };

  function render(): void {
    const route = parseRoute(location.hash);
    if (!route) {
      location.replace('#/level/1');
      return;
    }
    const main = shell.main;
    main.replaceChildren();
    let title: string;
    if (route.name === 'level') {
      const level = getLevel(route.id);
      if (!level) return;
      title = level.title;
      const kicker = document.createElement('p');
      kicker.className = 'level-kicker';
      kicker.textContent = `Level ${level.id} of 3`;
      const h1 = document.createElement('h1');
      h1.textContent = level.title;
      const mission = document.createElement('p');
      mission.className = 'mission';
      mission.textContent = level.mission;
      const body = document.createElement('div');
      body.className = 'level-body';
      body.dataset.testid = 'level-body';
      main.append(kicker, h1, mission, body);
      mountLevel(body, level, ctx);
    } else {
      title = 'Lab report';
      const h1 = document.createElement('h1');
      h1.textContent = 'Lab report';
      const body = document.createElement('div');
      body.className = 'report-body';
      body.dataset.testid = 'report-body';
      main.append(h1, body);
      mountReport(body, ctx);
    }
    shell.setActive(route);
    shell.setStamps(ctx.progress);
    document.title = `${title} - Taintline`;
    main.classList.remove('route-enter');
    void main.offsetWidth;
    main.classList.add('route-enter');
  }

  window.addEventListener('hashchange', render);
  render();
}
