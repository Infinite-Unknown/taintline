import { expect, test } from '@playwright/test';

test('the breach mark plays once per run, breach first, and never while typing', async ({ page }) => {
  await page.goto('/#/level/1');
  await expect(page.getByTestId('run')).toBeEnabled();
  await page.fill('#f-username', "admin' --");
  await page.fill('#f-password', 'x');
  await page.getByTestId('run').click();
  await expect(page.getByTestId('result-table')).toBeVisible();
  await expect(page.getByTestId('trace-code')).toHaveClass(/trace-animate/);
  const first = page.locator('.ch-breach').first();
  const anim = await first.evaluate((el) => {
    const s = getComputedStyle(el, '::after');
    return { name: s.animationName, dur: s.animationDuration };
  });
  expect(anim).toEqual({ name: 'mark-draw', dur: '0.32s' });
  expect(await first.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--i'))).toBe('0');
  const nBreach = await page.locator('.ch-breach').count();
  const offI = await page.locator('.ch-off').first().evaluate((el) => Number((el as HTMLElement).style.getPropertyValue('--i')));
  expect(offI).toBeGreaterThanOrEqual(nBreach);
  await page.locator('#f-password').pressSequentially('y');
  await expect(page.getByTestId('trace-code')).not.toHaveClass(/trace-animate/);
});
