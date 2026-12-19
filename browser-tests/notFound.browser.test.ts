import { expect, test } from '@playwright/test';
import { logIn } from './logIn';

const notFoundHeading = { name: 'Page not found' };

test('an unknown year shows the not-found page', async ({ page }) => {
  const response = await page.goto('/1999');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', notFoundHeading)).toBeVisible();
});

test('a year that is not a number shows the not-found page', async ({
  page
}) => {
  const response = await page.goto('/not-a-year');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', notFoundHeading)).toBeVisible();
});

test('an unknown year on the bets page shows the not-found page', async ({
  page,
  context
}) => {
  await logIn(context, 'player');

  const response = await page.goto('/me/bets/1999');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', notFoundHeading)).toBeVisible();
});

test('an unknown category in the presentation view shows the not-found page', async ({
  page,
  context
}) => {
  await logIn(context, 'player');

  const response = await page.goto('/2026/no-such-category');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', notFoundHeading)).toBeVisible();
});
