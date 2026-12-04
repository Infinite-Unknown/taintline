import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 375, height: 812 } });

test('at 375 px the app is one column with a working Levels sheet', async ({ page }) => {
  await page.goto('/#/level/1');
  const scrollW = () => page.evaluate(() => document.documentElement.scrollWidth);
  expect(await scrollW()).toBeLessThanOrEqual(375);
  expect((await page.locator('.rail').boundingBox())?.height).toBe(56);
  await expect(page.locator('.rail-menu')).toBeVisible();
  await expect(page.locator('.rail-panel')).toBeHidden();
  const run = (await page.getByTestId('run').boundingBox())!;
  expect(run.y + run.height).toBeLessThanOrEqual(812);

  await page.locator('.rail-menu').click();
  await expect(page.locator('.rail-menu')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.rail-level').nth(1)).toBeVisible();
  await page.locator('.rail-level').nth(1).click();
  await expect(page.locator('h1')).toHaveText('Read the secrets table');
  await expect(page.locator('.rail-panel')).toBeHidden();

  await expect(page.getByTestId('run')).toBeEnabled();
  await page.getByTestId('hint-toggle').click();
  await page.getByTestId('hint-use').click();
  await page.getByTestId('run').click();
  await expect(page.getByTestId('result-table')).toBeVisible();
  expect(await scrollW()).toBeLessThanOrEqual(375);
});
