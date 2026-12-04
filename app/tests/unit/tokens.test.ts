import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');

describe('design tokens', () => {
  const roles = [
    '--color-bg', '--color-surface', '--color-text', '--color-text-muted', '--color-border',
    '--color-accent', '--color-accent-text', '--color-success', '--color-warning', '--color-danger',
    '--color-taint', '--color-rail', '--radius-md', '--shadow-pane', '--space-8', '--ease-out',
  ];
  it.each(roles)('defines %s', (role) => {
    expect(css).toMatch(new RegExp(role + '\\s*:'));
  });
});
