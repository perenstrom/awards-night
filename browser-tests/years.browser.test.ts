import { expect, test } from '@playwright/test';
import { logIn } from './logIn';

test('a year page lists the categories of a seeded year', async ({ page }) => {
  await page.goto('/2025');

  await expect(
    page.getByRole('heading', { name: 'Nominations for 2025' })
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Best Actress' })).toHaveAttribute(
    'href',
    '/2025/best-actress'
  );
});

test('a year created by an admin gets a year page with its categories', async ({
  page,
  context
}) => {
  await logIn(context, 'admin');

  await page.goto('/admin');
  // Year lists put the newest year first, so a year older than the seeded ones
  // leaves the seeded years where other tests expect them.
  await page.getByLabel('Year', { exact: true }).fill('2001');
  await page.getByLabel('Name', { exact: true }).fill('Browser Test Awards');
  await page.getByLabel('Date', { exact: true }).fill('2001-03-02');
  await page.getByLabel('Best Director').check();
  await page.getByRole('button', { name: 'Create Year' }).click();
  await expect(page.getByText('Year 2001 created successfully.')).toBeVisible();

  await page.goto('/2001');

  await expect(
    page.getByRole('heading', { name: 'Nominations for 2001' })
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Best Director' })
  ).toHaveAttribute('href', '/2001/best-director');
  await expect(page.getByRole('link', { name: 'Best Picture' })).toHaveCount(0);
});
