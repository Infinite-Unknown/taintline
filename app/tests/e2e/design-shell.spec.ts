import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1440, height: 900 } });

test('the shell matches the design at 1440 px', async ({ page }) => {
  await page.goto('/#/level/1');
  const rail = page.locator('.rail');
  await expect(rail).toHaveCSS('background-color', 'rgb(14, 59, 61)');
  expect((await rail.boundingBox())?.width).toBe(248);
  expect((await page.locator('h1').boundingBox())?.x).toBe(280);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => Promise.all([document.fonts.load('700 28px "Public Sans"'), document.fonts.load('400 14px "JetBrains Mono"')]));
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('700 28px "Public Sans"'))).toBe(true);
  expect(await page.evaluate(() => document.fonts.check('400 14px "JetBrains Mono"'))).toBe(true);
  await expect(page.locator('.rail-menu')).toBeHidden();
});
