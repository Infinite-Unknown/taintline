import { expect, test } from '@playwright/test';

test('the whole lab: break and fix all three levels, then read the report', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto('/');
  await expect(page).toHaveURL(/#\/level\/1$/);
  await expect(page.getByTestId('run')).toBeEnabled();
  await page.getByTestId('hint-toggle').click();
  await page.getByTestId('hint-use').click();
  await page.fill('#f-password', 'x');
  await page.getByTestId('run').click();
  await expect(page.getByTestId('stamp-broken')).toBeVisible();
  await expect(page.getByTestId('result-table')).toContainText('admin');
  await page.getByTestId('apply-fix').click();
  await expect(page.getByTestId('stamp-fixed')).toBeVisible();
  await expect(page.getByTestId('result-count')).toHaveText('0 rows from the real database');

  await page.locator('.rail-level[data-level="2"]').click();
  await expect(page.getByTestId('run')).toBeEnabled();
  await page.getByTestId('hint-toggle').click();
  await page.getByTestId('hint-use').click();
  await page.getByTestId('run').click();
  await expect(page.getByTestId('result-table')).toContainText('RC-7731-DEMO');
  await page.getByTestId('apply-fix').click();
  await expect(page.getByTestId('stamp-fixed')).toBeVisible();

  await page.locator('.rail-level[data-level="3"]').click();
  await page.fill('#f-name', 'Sam');
  await page.getByTestId('hint-toggle').click();
  await page.getByTestId('hint-use').click();
  await page.getByTestId('run').click();
  await expect(page.getByTestId('frame-status')).toHaveAttribute('data-state', 'ran');
  await page.getByTestId('apply-fix').click();
  await expect(page.getByTestId('frame-status')).toHaveAttribute('data-state', 'safe');
  await expect(page.getByTestId('stamp-fixed')).toBeVisible();

  await page.getByRole('link', { name: 'Lab report' }).click();
  const rows = page.locator('[data-testid=report-table] tbody tr');
  await expect(rows).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    await expect(rows.nth(i).locator('.stamp-broken')).toBeVisible();
    await expect(rows.nth(i).locator('.stamp-fixed')).toBeVisible();
  }
  await expect(page.getByTestId('report-action')).toHaveText('Start again');
  await expect(page.locator('.rail .stamp-broken:visible')).toHaveCount(3);
  await expect(page.locator('.rail .stamp-fixed:visible')).toHaveCount(3);
  expect(errors).toEqual([]);
});
