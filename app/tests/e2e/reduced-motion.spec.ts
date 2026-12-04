import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('with reduced motion the entrance and the breach mark are plain fades', async ({ page }) => {
  await page.goto('/#/level/1');
  await expect(page.locator('h1')).toHaveCSS('animation-name', 'fade-in');
  await expect(page.getByTestId('run')).toBeEnabled();
  await page.fill('#f-username', "admin' --");
  await page.fill('#f-password', 'x');
  await page.getByTestId('run').click();
  await expect(page.getByTestId('result-table')).toBeVisible();
  const s = await page.locator('.ch-breach').first().evaluate((el) => {
    const c = getComputedStyle(el, '::after');
    return { name: c.animationName, delay: c.animationDelay };
  });
  expect(s).toEqual({ name: 'fade-in', delay: '0s' });
});

test('with reduced motion the mobile sheet does not slide', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/#/level/1');
  await expect(page.locator('.rail-panel')).toHaveCSS('transform', 'none');
});
