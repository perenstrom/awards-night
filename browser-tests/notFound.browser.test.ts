import { expect, test, type Page } from '@playwright/test';
import { logIn } from './logIn';

// With Cache Components the shell is sent before notFound() runs, so the
// status stays 200 and Next marks the page noindex instead.
const expectNotFoundPage = async (page: Page) => {
  await expect(
    page.getByRole('heading', { name: 'Page not found' })
  ).toBeVisible();
  await expect(
    page.locator('meta[name="robots"][content*="noindex"]').first()
  ).toBeAttached();
};

test('an unknown year shows the not-found page', async ({ page }) => {
  await page.goto('/1999');

  await expectNotFoundPage(page);
});

test('a year that is not a number shows the not-found page', async ({
  page
}) => {
  await page.goto('/not-a-year');

  await expectNotFoundPage(page);
});

test('an unknown year on the bets page shows the not-found page', async ({
  page,
  context
}) => {
  await logIn(context, 'player');

  await page.goto('/me/bets/1999');

  await expectNotFoundPage(page);
});

test('an unknown category in the presentation view shows the not-found page', async ({
  page,
  context
}) => {
  await logIn(context, 'player');

  await page.goto('/2026/no-such-category');

  await expectNotFoundPage(page);
});
