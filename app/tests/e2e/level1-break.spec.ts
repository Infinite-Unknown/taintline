import { expect, test } from '@playwright/test';

test('level 1 can be broken against the real database', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/#/level/1');
  await expect(page.getByTestId('run')).toBeEnabled();

  await page.fill('#f-username', 'alice');
  await page.fill('#f-password', 'alice-pass-demo');
  await expect(page.getByTestId('trace-code')).toContainText("username = 'alice'");
  await expect(page.locator('.ch-typed').first()).toContainText('alice');
  await page.getByTestId('run').click();
  await expect(page.getByTestId('result-count')).toHaveText('1 row from the real database');
  await expect(page.getByTestId('result-table')).toContainText('alice');
  await expect(page.getByTestId('stamp-broken')).toBeHidden();

  await page.fill('#f-username', "admin' --");
  await page.fill('#f-password', 'x');
  await page.press('#f-password', 'Enter');
  await expect(page.getByTestId('result-table')).toContainText('admin');
  const breach = await page.locator('.ch-breach').allTextContents();
  expect(breach.join('')).toBe("'--");
  await expect(page.getByTestId('trace-verdict')).toContainText(/^3 of your characters became SQL code\./);
  await expect(page.getByTestId('stamp-broken')).toBeVisible();
  await expect(page.locator('.rail-level[data-level="1"] .stamp-broken')).toBeVisible();

  await page.fill('#f-username', "'");
  await page.getByTestId('run').click();
  await expect(page.getByTestId('result-error')).toContainText('The database rejected this query');

  await page.getByTestId('hint-toggle').click();
  await expect(page.getByTestId('hint')).toBeVisible();
  await expect(page.getByTestId('hint')).toContainText("admin' --");
  await page.getByTestId('hint-use').click();
  await expect(page.locator('#f-username')).toHaveValue("admin' --");
  expect(errors).toEqual([]);
});
