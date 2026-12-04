import { expect, test } from '@playwright/test';

test('entrance and feedback motion is in place', async ({ page }) => {
  await page.goto('/#/level/1');
  const h1 = page.locator('h1');
  await expect(h1).toHaveCSS('animation-name', 'rise-in');
  await expect(h1).toHaveCSS('animation-duration', '0.24s');
  await expect(page.getByTestId('run')).toBeEnabled();
  expect(await page.getByTestId('run').evaluate((el) => getComputedStyle(el).transitionProperty)).toContain('transform');

  await page.fill('#f-username', 'alice');
  await page.fill('#f-password', 'alice-pass-demo');
  await page.getByTestId('run').click();
  await expect(page.locator('.result-row').first()).toHaveCSS('animation-name', 'row-in');

  await page.fill('#f-username', "admin' --");
  await page.fill('#f-password', 'x');
  await page.getByTestId('run').click();
  const stamp = page.getByTestId('stamp-broken');
  await expect(stamp).toHaveClass(/is-new/);
  await expect(stamp).toHaveCSS('animation-name', 'stamp-in');
});
