import { expect, test } from '@playwright/test';
import { instant } from '@next/playwright';
import { logIn } from './logIn';

type Box = { x: number; y: number; width: number; height: number };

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

  const heading = page.getByRole('heading', { name: '2026 predictions' });
  const nomination = page.getByRole('button', { name: 'Reinhold Pascoe' });
  const otherYear = page.locator('a[href="/me/bets/2025"]');
  const otherYearHeading = page.getByRole('heading', {
    name: '2025 - Seed Awards 2025'
  });

  // Other tests clear the cache tags this page's shell depends on. Until a
  // visit renders it again, the prerendered HTML and the static data that
  // instant() hydrates it from can come from different renders, and the page
  // then never streams in its dynamic parts.
  await expect(async () => {
    await page.goto('/me/bets/2026');
    await expect(heading).toBeVisible();

    let shellPositions: (Box | null)[] = [];
    await instant(
      page,
      async () => {
        await page.goto('/me/bets/2026');

        await expect(heading).toBeVisible({ timeout: 1000 });
        await expect(nomination).toBeVisible();
        await expect(nomination).toBeDisabled();
        await expect(nomination).toHaveAttribute('aria-busy', 'true');
        await expect(otherYear).toHaveCount(0);
        await expect(otherYearHeading).toBeVisible();

        shellPositions = await Promise.all([
          nomination.boundingBox(),
          otherYearHeading.boundingBox()
        ]);
      },
      { baseURL }
    );

    await expect(nomination).toBeEnabled();
    await expect(nomination).not.toHaveAttribute('aria-busy', 'true');
    await expect(otherYear).toBeVisible();
    expect(shellPositions).not.toContain(null);
    expect(
      await Promise.all([
        nomination.boundingBox(),
        otherYearHeading.boundingBox()
      ])
    ).toEqual(shellPositions);
  }).toPass({ timeout: 30000 });
});
