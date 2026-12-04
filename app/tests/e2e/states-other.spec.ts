import { expect, test } from '@playwright/test';

test('the guestbook starts with its seed entries and an empty hint', async ({ page }) => {
  await page.goto('/#/level/3');
  const verdict = page.getByTestId('trace-verdict');
  await expect(verdict).toHaveAttribute('data-state', 'empty');
  await expect(verdict).toHaveText('Type a comment to see where it lands in the page.');
  await expect(page.frameLocator('[data-testid=guestbook-frame]').locator('body')).toContainText('Marco');
});

test('markup the lab cannot read gets a warning', async ({ page }) => {
  await page.goto('/#/level/3');
  await page.fill('#f-comment', '<p title="x');
  await expect(page.getByTestId('trace-warning')).toBeVisible();
  await expect(page.getByTestId('trace-warning')).toHaveText('Part of this markup is outside what this lab reads: shown unmarked.');
});

test('posting finishes with the frame settled and Run enabled again', async ({ page }) => {
  await page.goto('/#/level/3');
  await page.fill('#f-comment', 'hello');
  await page.getByTestId('run').click();
  await expect(page.locator('.frame-wrap')).toHaveAttribute('data-pending', 'false');
  await expect(page.getByTestId('run')).toBeEnabled();
  await expect(page.getByTestId('frame-status')).toHaveAttribute('data-state', 'safe');
});

test('the report warns when storage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    });
  });
  await page.goto('/#/report');
  await expect(page.getByTestId('storage-warning')).toBeVisible();
});
