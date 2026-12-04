import { expect, test } from '@playwright/test';

test('the trace marks use the design colours', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#/level/1');
  await expect(page.getByTestId('run')).toBeEnabled();
  await page.fill('#f-username', "admin' --");
  await page.fill('#f-password', 'x');
  await page.getByTestId('run').click();
  await expect(page.getByTestId('result-table')).toBeVisible();
  const breach = page.locator('.ch-breach').first();
  await expect(breach).toHaveCSS('background-color', 'rgb(253, 228, 225)');
  await expect(breach).toHaveCSS('color', 'rgb(179, 38, 30)');
  const after = await breach.evaluate((el) => {
    const s = getComputedStyle(el, '::after');
    return { height: s.height, bg: s.backgroundColor };
  });
  expect(after).toEqual({ height: '2px', bg: 'rgb(179, 38, 30)' });
  await expect(page.locator('.ch-typed').first()).toHaveCSS('background-color', 'rgb(255, 233, 194)');
  const off = await page.locator('.ch-off').first().evaluate((el) => getComputedStyle(el, '::after').height);
  expect(off).toBe('1px');
  await expect(page.locator('.trace-legend li')).toHaveText(['You typed', 'Became code', 'Switched off']);
});
