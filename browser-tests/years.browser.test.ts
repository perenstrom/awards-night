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
  await page.getByLabel('Year', { exact: true }).fill('2031');
  await page.getByLabel('Name', { exact: true }).fill('Browser Test Awards');
  await page.getByLabel('Date', { exact: true }).fill('2031-03-02');
  await page.getByLabel('Best Director').check();
  await page.getByRole('button', { name: 'Create Year' }).click();
  await expect(page.getByText('Year 2031 created successfully.')).toBeVisible();

  await page.goto('/2031');

  await expect(
    page.getByRole('heading', { name: 'Nominations for 2031' })
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Best Director' })
  ).toHaveAttribute('href', '/2031/best-director');
  await expect(page.getByRole('link', { name: 'Best Picture' })).toHaveCount(0);
});
