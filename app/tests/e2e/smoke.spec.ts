import { expect, test } from '@playwright/test';

test('the app loads with its name in the title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Taintline');
  await expect(page.locator('#app')).not.toBeEmpty();
});
