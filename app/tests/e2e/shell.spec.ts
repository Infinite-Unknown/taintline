import { expect, test } from '@playwright/test';

test('opens on level 1', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/#\/level\/1$/);
  await expect(page.locator('h1')).toHaveText('Log in as admin');
});

test('rail lists three levels and marks the current one', async ({ page }) => {
  await page.goto('/');
  const links = page.locator('.rail-level');
  await expect(links).toHaveCount(3);
  await expect(links.locator('.rail-title')).toHaveText(['Log in as admin', 'Read the secrets table', 'Run code in the guestbook']);
  await links.nth(1).click();
  await expect(page.locator('h1')).toHaveText('Read the secrets table');
  await expect(links.nth(1)).toHaveAttribute('aria-current', 'page');
});

test('unknown routes fall back to level 1', async ({ page }) => {
  await page.goto('/#/nope');
  await expect(page).toHaveURL(/#\/level\/1$/);
});

test('report route shows the report heading', async ({ page }) => {
  await page.goto('/#/report');
  await expect(page.locator('h1')).toHaveText('Lab report');
});
