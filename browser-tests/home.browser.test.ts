import { expect, test } from '@playwright/test';
import { logIn } from './logIn';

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
