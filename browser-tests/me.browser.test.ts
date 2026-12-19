import { expect, test } from '@playwright/test';
import { instant } from '@next/playwright';
import { logIn } from './logIn';

test('the dashboard is a static shell', async ({ page, context, baseURL }) => {
  await logIn(context, 'player');

  await instant(
    page,
    async () => {
      await page.goto('/me');

      await expect(
        page.getByRole('heading', { name: 'Dashboard' })
      ).toBeVisible();
      await expect(
        page.getByRole('link', { name: 'My Predictions' })
      ).toHaveAttribute('href', '/me/bets');
    },
    { baseURL }
  );
});

test("a year's predictions show the nominations before the player's bets and years stream in", async ({
  page,
  context,
  baseURL
}) => {
  await logIn(context, 'player');

  const nomination = page.getByRole('button', { name: 'Reinhold Pascoe' });
  const otherYear = page.locator('a[href="/me/bets/2025"]');

  await instant(
    page,
    async () => {
      await page.goto('/me/bets/2026');

      await expect(
        page.getByRole('heading', { name: '2026 predictions' })
      ).toBeVisible();
      await expect(nomination).toBeVisible();
      await expect(nomination).toBeDisabled();
      await expect(otherYear).toHaveCount(0);
    },
    { baseURL }
  );

  await expect(nomination).toBeEnabled();
  await expect(otherYear).toBeVisible();
});
