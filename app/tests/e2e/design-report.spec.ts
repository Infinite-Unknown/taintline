import { expect, test } from '@playwright/test';

test('the report matches the design at 1440 px', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#/report');
  const table = page.locator('.report-table');
  await expect(table).toHaveCSS('border-radius', '12px');
  await expect(table).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(page.getByTestId('report-action')).toHaveCSS('background-color', 'rgb(10, 107, 106)');
  await expect(page.locator('.not-yet').first()).toHaveCSS('color', 'rgb(75, 94, 95)');
});

test('the report folds at 375 px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/#/report');
  await expect(page.locator('.report-table th').nth(3)).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
