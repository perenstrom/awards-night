import { expect, test } from '@playwright/test';
import { logIn } from './logIn';

test('only the visible presentation view keeps refreshing after moving to another category', async ({
  page,
  context
}) => {
  await logIn(context, 'player');
  await page.clock.install();
  await page.clock.pauseAt(new Date());

  let refreshes = 0;
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.headers()['next-action']) {
      refreshes++;
    }
  });

  await page.goto('/2025/best-actress');
  await page.getByRole('link', { name: 'Best Original Score' }).click();
  await page.waitForURL('/2025/best-original-score');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Best Original Score' })
  ).toBeVisible();

  await page.clock.runFor(30_000);

  await expect.poll(() => refreshes).toBe(3);
  await page.waitForTimeout(1_000);
  expect(refreshes).toBe(3);
});
