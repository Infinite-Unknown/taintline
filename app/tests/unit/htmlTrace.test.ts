import { describe, expect, it } from 'vitest';
import { app, buildTainted, input } from '../../src/engine/taint';
import { escapeHtml, tokenizeHtml, traceHtml } from '../../src/engine/htmlTrace';

const entry = (name: string, comment: string) =>
  buildTainted([app('<li class="entry"><b>'), input(name, 'name'), app('</b>: '), input(comment, 'comment'), app('</li>')]);

describe('traceHtml', () => {
  it('leaves plain text, even with a lone <, as data', () => {
    expect(traceHtml(entry('Sam', 'hello <3')).breachCount).toBe(0);
  });

  it('marks a typed tag with an onerror handler', () => {
    expect(traceHtml(entry('Sam', '<img src=x onerror=alert(1)>')).breachCount).toBe(28);
  });

  it('marks nothing once the comment is escaped', () => {
    const t = traceHtml(buildTainted([app('<li class="entry"><b>'), input('Sam', 'name'), app('</b>: '), input(escapeHtml('<img src=x onerror=alert(1)>'), 'comment'), app('</li>')]));
    expect(t.breachCount).toBe(0);
  });

  it('reports an unclosed tag as unsupported', () => {
    expect(traceHtml(entry('Sam', '<p title="x')).unsupported).toBe(true);
  });

  it('escapes the five special characters', () => {
    expect(escapeHtml('<a href="x">\'&')).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;');
  });

  it('tokenizes comments, tags and text', () => {
    expect(tokenizeHtml('a<!-- c --><b>').map((t) => t.type)).toEqual(['text', 'comment', 'tag']);
  });
});
