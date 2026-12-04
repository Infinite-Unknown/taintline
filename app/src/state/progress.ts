export interface LevelProgress { broken: boolean; fixed: boolean; payload: string | null }
export type LevelId = 1 | 2 | 3;
export type Progress = Record<LevelId, LevelProgress>;
export const STORAGE_KEY = 'taintline.progress.v1';

export function emptyProgress(): Progress {
  const blank = (): LevelProgress => ({ broken: false, fixed: false, payload: null });
  return { 1: blank(), 2: blank(), 3: blank() };
}

export function loadProgress(storage: Storage | null): Progress {
  if (!storage) return emptyProgress();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return emptyProgress();
    const base = emptyProgress();
    for (const id of [1, 2, 3] as LevelId[]) {
      if (parsed[id] && typeof parsed[id] === 'object') base[id] = { ...base[id], ...parsed[id] };
    }
    return base;
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(storage: Storage | null, p: Progress): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

export function markBroken(p: Progress, level: LevelId, payload: string): Progress {
  return { ...p, [level]: { ...p[level], broken: true, payload } };
}

export function markFixed(p: Progress, level: LevelId): Progress {
  if (!p[level].broken) return { ...p };
  return { ...p, [level]: { ...p[level], fixed: true } };
}

export function nextLevel(p: Progress): LevelId | null {
  for (const id of [1, 2, 3] as LevelId[]) {
    if (!(p[id].broken && p[id].fixed)) return id;
  }
  return null;
}

export function safeStorage(): Storage | null {
  try {
    const s = window.localStorage;
    s.setItem('taintline.check', '1');
    s.removeItem('taintline.check');
    return s;
  } catch {
    return null;
  }
}
