import { describe, expect, it } from 'vitest';
import { STORAGE_KEY, emptyProgress, loadProgress, markBroken, markFixed, nextLevel, saveProgress } from '../../src/state/progress';

function fakeStorage(): Storage {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => (m.has(k) ? (m.get(k) as string) : null),
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  } as unknown as Storage;
}

describe('progress', () => {
  it('round-trips through storage', () => {
    const s = fakeStorage();
    const p = markBroken(emptyProgress(), 2, "' OR 1");
    expect(saveProgress(s, p)).toBe(true);
    expect(loadProgress(s)).toEqual(p);
  });

  it('loads as empty from invalid JSON', () => {
    const s = fakeStorage();
    s.setItem(STORAGE_KEY, '{nope');
    expect(loadProgress(s)).toEqual(emptyProgress());
  });

  it('does not fix a level that is not broken', () => {
    expect(markFixed(emptyProgress(), 1)[1].fixed).toBe(false);
  });

  it('keeps the payload when broken then fixed', () => {
    const p = markFixed(markBroken(emptyProgress(), 1, "admin' --"), 1);
    expect(p[1]).toEqual({ broken: true, fixed: true, payload: "admin' --" });
  });

  it('picks the next level', () => {
    expect(nextLevel(emptyProgress())).toBe(1);
    let p = emptyProgress();
    for (const id of [1, 2, 3] as const) p = markFixed(markBroken(p, id, 'x'), id);
    expect(nextLevel(p)).toBeNull();
  });

  it('works without storage', () => {
    expect(loadProgress(null)).toEqual(emptyProgress());
    expect(saveProgress(null, emptyProgress())).toBe(false);
  });
});
