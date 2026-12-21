import { expect, test, type Request } from '@playwright/test';
import { instant } from '@next/playwright';
import { logIn } from './logIn';

const isServerAction = (request: Request) => !!request.headers()['next-action'];

const isRouterRefresh = (request: Request) => {
  const headers = request.headers();
  return (
    headers['rsc'] === '1' &&
    !!headers['next-router-state-tree'] &&
    !headers['next-router-prefetch'] &&
    !headers['next-action']
  );
};

test('only the visible presentation view keeps refreshing after moving to another category', async ({
  page,
  context
}) => {
  await logIn(context, 'player');
  // React reveals streamed content with timers, so let the clock run until
  // the page has rendered.
  await page.clock.install();

  let refreshes = 0;
  let serverActions = 0;
  page.on('request', (request) => {
    if (isServerAction(request)) serverActions++;
    if (isRouterRefresh(request)) refreshes++;
  });

  await page.goto('/2025/best-actress');
  await page.getByRole('link', { name: 'Best Original Score' }).click();
  await page.waitForURL('/2025/best-original-score');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Best Original Score' })
  ).toBeVisible();

  await page.clock.pauseAt(Date.now() + 1_000);
  refreshes = 0;
  await page.clock.runFor(30_000);

  await expect.poll(() => refreshes).toBe(3);
  await page.waitForTimeout(1_000);
  expect(refreshes).toBe(3);
  expect(serverActions).toBe(0);
});

test("a category shows its nominations before the player's leaderboard streams in", async ({
  page,
  context,
  baseURL
}) => {
  await logIn(context, 'player');

  const heading = page.getByRole('heading', { level: 1, name: 'Best Actress' });
  const nominee = page.getByText('Saskia Thornbury');
  const otherCategory = page.getByRole('link', { name: 'Best Original Score' });
  const leaderboardEntry = page
    .getByRole('listitem')
    .filter({ hasText: 'Rolf Regular' });

  // Other tests clear the year data tags, which expires the prerendered page
  // until a visit renders it again.
  await expect(async () => {
    await page.goto('/2025/best-actress');
    await expect(heading).toBeVisible();

    await instant(
      page,
      async () => {
        await page.goto('/2025/best-actress');

        await expect(heading).toBeVisible({ timeout: 1000 });
        await expect(nominee).toBeVisible();
        await expect(otherCategory).toBeVisible();
        await expect(leaderboardEntry).toHaveCount(0);
      },
      { baseURL }
    );
  }).toPass({ timeout: 15000 });

  await expect(leaderboardEntry).toBeVisible();
});

test('switching category shows the new category at once and keeps the leaderboard', async ({
  page,
  context,
  baseURL
}) => {
  await logIn(context, 'player');

  await page.goto('/2025/best-actress');
  const leaderboardEntry = page
    .getByRole('listitem')
    .filter({ hasText: 'Rolf Regular' });
  await expect(leaderboardEntry).toBeVisible();

  await instant(
    page,
    async () => {
      await page.getByRole('link', { name: 'Best Original Score' }).click();
      await page.waitForURL('/2025/best-original-score');

      await expect(
        page.getByRole('heading', { level: 1, name: 'Best Original Score' })
      ).toBeVisible({ timeout: 1000 });
      await expect(page.getByText('Florian Gatsby-Moor')).toBeVisible();
      await expect(leaderboardEntry).toBeVisible();
    },
    { baseURL }
  );
});

test("a group's presentation view shows its leaderboard and keeps the group in category links", async ({
  page,
  context
}) => {
  await logIn(context, 'player');

  await page.goto('/2025/best-actress/popcorn-club');

  await expect(
    page.getByRole('listitem').filter({ hasText: 'Rolf Regular' })
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Best Original Score' })
  ).toHaveAttribute('href', '/2025/best-original-score/popcorn-club');
});
