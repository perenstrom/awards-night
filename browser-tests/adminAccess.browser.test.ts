import { expect, test } from '@playwright/test';
import { logIn } from './logIn';

test('a regular player is redirected from the admin page', async ({
  page,
  context
}) => {
  await logIn(context, 'player');

  await page.goto('/me/bets/2026');
  await expect(
    page.getByRole('heading', { name: '2026 predictions' })
  ).toBeVisible();

  const response = await context.request.get('/admin', { maxRedirects: 0 });
  expect(response.status()).toBe(307);

  await page.goto('/admin');
  await expect(page).toHaveURL('/');
});
