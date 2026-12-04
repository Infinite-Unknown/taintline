import { expect, test } from '@playwright/test';

test('a database that fails to start shows a warning and keeps Run disabled', async ({ page }) => {
  await page.route('**/*.wasm*', (r) => r.abort());
  await page.goto('/#/level/1');
  await expect(page.getByTestId('result-error')).toContainText('could not start');
  await expect(page.getByTestId('run')).toBeDisabled();
});

test('a slow database start shows the loading state, then the idle state', async ({ page }) => {
  await page.route('**/*.wasm*', async (route) => {
    await new Promise((res) => setTimeout(res, 1500));
    await route.continue();
  });
  await page.goto('/#/level/1');
  await expect(page.getByTestId('run')).toBeDisabled();
  await expect(page.getByTestId('run')).toHaveText('Starting database...');
  await expect(page.getByTestId('result-loading')).toBeVisible();
  await expect(page.getByTestId('run')).toBeEnabled({ timeout: 10_000 });
  await expect(page.getByTestId('run')).toHaveText('Run attack');
  await expect(page.getByTestId('result-idle')).toHaveText('Run the query to see what the database returns.');
});

test('the empty first screen still shows the whole query', async ({ page }) => {
  await page.goto('/#/level/1');
  const verdict = page.getByTestId('trace-verdict');
  await expect(verdict).toHaveAttribute('data-state', 'empty');
  await expect(verdict).toHaveText('Type in the form to see your input inside the query.');
  await expect(page.getByTestId('trace-code')).toContainText("username = ''");
});
