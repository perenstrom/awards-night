import { expect, test } from '@playwright/test';
import { logIn } from './logIn';

test('an anonymous visitor is redirected from the admin page', async ({
  page
}) => {
  await page.goto('/admin');
  await expect(page).toHaveURL('/');
});

test('a regular player is redirected from the admin page', async ({
  page,
  context
}) => {
  await logIn(context, 'player');

  await page.goto('/me/bets/2026');
  await expect(
    page.getByRole('heading', { name: '2026 predictions' })
  ).toBeVisible();

  await page.goto('/admin');
  await expect(page).toHaveURL('/');
});
