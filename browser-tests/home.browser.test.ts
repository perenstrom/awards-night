import { expect, test } from '@playwright/test';
import { instant } from '@next/playwright';
import { logIn } from './logIn';

test('the home page shows its static shell before the login links stream in', async ({
  page,
  baseURL
}) => {
  const learnMore = page.getByRole('link', { name: 'LEARN MORE' });
  let shellPosition: Awaited<ReturnType<typeof learnMore.boundingBox>> = null;

  await instant(
    page,
    async () => {
      await page.goto('/');

      await expect(
        page.getByRole('heading', { name: 'PREDICT. COMPETE. WATCH.' })
      ).toBeVisible();
      await expect(learnMore).toBeVisible();
      await expect(page.getByRole('link', { name: 'LOGIN' })).toHaveCount(0);
      await expect(page.getByRole('link', { name: 'GET STARTED' })).toHaveCount(
        0
      );

      shellPosition = await learnMore.boundingBox();
    },
    { baseURL }
  );

  await expect(page.getByRole('link', { name: 'LOGIN' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'GET STARTED' })).toBeVisible();
  expect(await learnMore.boundingBox()).toEqual(shellPosition);
});

test('an anonymous visitor is sent to log in from the home page', async ({
  page
}) => {
  await page.goto('/');

  await expect(page.getByRole('link', { name: 'LOGIN' })).toHaveAttribute(
    'href',
    '/auth/login'
  );
  await expect(page.getByRole('link', { name: 'GET STARTED' })).toHaveAttribute(
    'href',
    '/auth/login'
  );
  await expect(page.getByRole('link', { name: 'DASHBOARD' })).toHaveCount(0);
});

test('a logged-in player is sent to their dashboard from the home page', async ({
  page,
  context
}) => {
  await logIn(context, 'player');

  await page.goto('/');

  await expect(page.getByRole('link', { name: 'DASHBOARD' })).toHaveAttribute(
    'href',
    '/me'
  );
  await expect(page.getByRole('link', { name: 'GET STARTED' })).toHaveAttribute(
    'href',
    '/me'
  );
  await expect(page.getByRole('link', { name: 'LOGIN' })).toHaveCount(0);
});
