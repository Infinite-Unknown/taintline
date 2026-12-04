import { expect, test } from '@playwright/test';

const KEY = 'taintline.progress.v1';
const blank = { broken: false, fixed: false, payload: null };
const done = { broken: true, fixed: true, payload: "admin' --" };

test('the report follows saved progress', async ({ page }) => {
  await page.goto('/#/report');
  await expect(page.locator('[data-testid=report-table] tbody tr')).toHaveCount(3);
  await expect(page.locator('[data-testid=report-table] .not-yet', { hasText: 'Not yet' })).toHaveCount(6);
  await expect(page.getByTestId('report-action')).toHaveText('Start Level 1');

  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify({ 1: done, 2: blank, 3: blank })]);
  await page.reload();
  const row = page.locator('tr[data-level="1"]');
  await expect(row.locator('.stamp-broken')).toBeVisible();
  await expect(row.locator('.stamp-fixed')).toBeVisible();
  await expect(row.locator('.payload-chip')).toHaveText("admin' --");
  await expect(page.getByTestId('report-action')).toHaveText('Continue');
  await page.getByTestId('report-action').click();
  await expect(page).toHaveURL(/#\/level\/2$/);

  await page.goto('/#/report');
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify({ 1: done, 2: done, 3: done })]);
  await page.reload();
  await expect(page.getByTestId('report-action')).toHaveText('Start again');
  page.once('dialog', (d) => d.accept());
  await page.getByTestId('report-action').click();
  await expect(page).toHaveURL(/#\/level\/1$/);
  await page.goto('/#/report');
  await expect(page.locator('[data-testid=report-table] .not-yet', { hasText: 'Not yet' })).toHaveCount(6);
});
