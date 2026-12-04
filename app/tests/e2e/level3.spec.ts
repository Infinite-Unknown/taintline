import { expect, test } from '@playwright/test';

test('level 3 is broken by a real handler in a sandboxed frame and fixed by escaping', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/#/level/3');
  const frame = page.frameLocator('[data-testid=guestbook-frame]');
  await expect(frame.locator('body')).toContainText('Priya');

  await page.fill('#f-name', 'Sam');
  await page.fill('#f-comment', 'See you next week!');
  await page.getByTestId('run').click();
  await expect(page.getByTestId('frame-status')).toHaveAttribute('data-state', 'safe');
  await expect(frame.locator('body')).toContainText('See you next week!');

  await page.fill('#f-comment', '<img src=x onerror=alert(1)>');
  await page.getByTestId('run').click();
  await expect(page.getByTestId('frame-status')).toHaveAttribute('data-state', 'ran');
  await expect(page.getByTestId('frame-status')).toContainText('alert(1)');
  const breach = await page.locator('.ch-breach').allTextContents();
  expect(breach.join('')).toBe('<img src=x onerror=alert(1)>');
  await expect(page.getByTestId('stamp-broken')).toBeVisible();

  await page.getByTestId('apply-fix').click();
  await expect(page.getByTestId('frame-status')).toHaveAttribute('data-state', 'safe');
  await expect(frame.locator('body')).toContainText('<img src=x onerror=alert(1)>');
  await expect(page.getByTestId('stamp-fixed')).toBeVisible();
  expect(errors).toEqual([]);
});
