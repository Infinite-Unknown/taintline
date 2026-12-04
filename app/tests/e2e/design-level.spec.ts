import { expect, test } from '@playwright/test';

test('the level screen lays out as designed at 1440 px', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#/level/1');
  const target = (await page.locator('.pane-target').boundingBox())!;
  const trace = (await page.locator('.pane-trace').boundingBox())!;
  expect(Math.abs(target.y - trace.y)).toBeLessThanOrEqual(1);
  expect(trace.x).toBeGreaterThan(target.x);
  await expect(page.locator('.pane').first()).toHaveCSS('border-radius', '12px');
  const run = page.getByTestId('run');
  await expect(run).toHaveCSS('background-color', 'rgb(10, 107, 106)');
  const box = (await run.boundingBox())!;
  expect(box.y + box.height).toBeLessThan(900);
});

test('the level screen folds to one column under 1024 px', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 900 });
  await page.goto('/#/level/1');
  const tops: number[] = [];
  for (const sel of ['.pane-target', '.pane-trace', '.pane-result', '.pane-code']) {
    tops.push((await page.locator(sel).boundingBox())!.y);
  }
  expect(tops[0]).toBeLessThan(tops[1]);
  expect(tops[1]).toBeLessThan(tops[2]);
  expect(tops[2]).toBeLessThan(tops[3]);
});
