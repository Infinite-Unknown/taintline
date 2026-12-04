import { expect, test } from '@playwright/test';

test('level 1 is fixed with bound parameters and the stamps survive a reload', async ({ page }) => {
  await page.goto('/#/level/1');
  await expect(page.getByTestId('run')).toBeEnabled();
  await page.fill('#f-username', "admin' --");
  await page.fill('#f-password', 'x');
  await page.getByTestId('run').click();
  await expect(page.getByTestId('stamp-broken')).toBeVisible();

  await page.getByTestId('apply-fix').click();
  await expect(page.getByTestId('tab-fixed')).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByTestId('app-code')).toContainText('username = ? AND password = ?');
  await expect(page.getByTestId('trace-code')).toContainText('?');
  await expect(page.locator('.ch-breach')).toHaveCount(0);
  await expect(page.getByTestId('trace-verdict')).toHaveText('Your input stayed data: 0 characters became code.');
  await expect(page.getByTestId('bound-values')).toContainText("admin' --");
  await expect(page.getByTestId('result-count')).toHaveText('0 rows from the real database');
  await expect(page.getByTestId('stamp-fixed')).toBeVisible();
  await expect(page.locator('.rail-level[data-level="1"] .stamp-fixed')).toBeVisible();

  await page.reload();
  await expect(page.locator('.rail-level[data-level="1"] .stamp-broken')).toBeVisible();
  await expect(page.locator('.rail-level[data-level="1"] .stamp-fixed')).toBeVisible();
});

test('level 2 can be broken then fixed', async ({ page }) => {
  await page.goto('/#/level/2');
  await expect(page.getByTestId('run')).toBeEnabled();
  await page.getByTestId('hint-toggle').click();
  await page.getByTestId('hint-use').click();
  await page.getByTestId('run').click();
  await expect(page.getByTestId('result-table')).toContainText('demo_key_4f9a2c');
  await expect(page.getByTestId('stamp-broken')).toBeVisible();
  await page.getByTestId('apply-fix').click();
  await expect(page.getByTestId('result-count')).toHaveText('0 rows from the real database');
  await expect(page.getByTestId('stamp-fixed')).toBeVisible();
});
