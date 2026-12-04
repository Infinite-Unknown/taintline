// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { traceHtml } from '../../src/engine/htmlTrace';
import { traceSql } from '../../src/engine/sqlTrace';
import { app, buildTainted, input } from '../../src/engine/taint';
import { renderTrace } from '../../src/ui/traceView';

const login = (u: string, p: string) =>
  buildTainted([app("SELECT id, username, role FROM users WHERE username = '"), input(u, 'username'), app("' AND password = '"), input(p, 'password'), app("'")]);
const sqlOpts = { kind: 'sql' as const, animate: false, emptyHint: 'Type in the form.' };

describe('renderTrace', () => {
  it('shows the breach marks and the verdict for the attack', () => {
    const box = document.createElement('div');
    renderTrace(box, traceSql(login("admin' --", 'x')), sqlOpts);
    const breach = [...box.querySelectorAll('.ch-breach')].map((s) => s.textContent).join('');
    expect(breach).toBe("'--");
    const verdict = box.querySelector('[data-testid=trace-verdict]') as HTMLElement;
    expect(verdict.textContent?.startsWith('3 of your characters became SQL code.')).toBe(true);
    expect(verdict.textContent).toContain('19 characters');
    expect(verdict.dataset.state).toBe('breach');
  });

  it('shows the hint when only app characters exist', () => {
    const box = document.createElement('div');
    renderTrace(box, traceSql(buildTainted([app('SELECT 1')])), sqlOpts);
    const v = box.querySelector('[data-testid=trace-verdict]') as HTMLElement;
    expect(v.dataset.state).toBe('empty');
    expect(v.textContent).toBe('Type in the form.');
  });

  it('says the input stayed data when values are bound', () => {
    const box = document.createElement('div');
    renderTrace(box, traceSql(buildTainted([app('SELECT 1 WHERE a = ?')])), { ...sqlOpts, boundValues: ["admin' --", 'x'] });
    const v = box.querySelector('[data-testid=trace-verdict]') as HTMLElement;
    expect(v.dataset.state).toBe('data');
    expect(box.querySelectorAll('.bound-chip')).toHaveLength(2);
  });

  it('never turns typed markup into elements', () => {
    const box = document.createElement('div');
    const chars = buildTainted([app('<li>'), input('<b>x</b>', 'comment'), app('</li>')]);
    renderTrace(box, traceHtml(chars), { kind: 'html', animate: false, emptyHint: '' });
    expect(box.querySelector('b')).toBeNull();
    expect(box.querySelector('.trace-code')?.textContent).toBe('<li><b>x</b></li>');
  });
});
