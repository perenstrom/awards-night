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

test('the add year form keeps its fields after a failed attempt and is cleared once the year is created', async ({
  page,
  context
}) => {
  await logIn(context, 'admin');
  await page.goto('/admin');

  const year = page.getByLabel('Year', { exact: true });
  const name = page.getByLabel('Name', { exact: true });
  const date = page.getByLabel('Date', { exact: true });
  const checkedCategories = page.getByRole('checkbox', { checked: true });
  const createButton = page.getByRole('button', { name: 'Create Year' });

  await year.fill('2024');
  await name.fill('Kept Awards');
  await date.fill('2002-03-24');
  await page.getByRole('button', { name: 'Select All' }).click();
  await page.getByLabel('Best Actress').uncheck();
  await createButton.click();

  await expect(page.getByText('Year 2024 already exists.')).toBeVisible();
  await expect(year).toHaveValue('2024');
  await expect(name).toHaveValue('Kept Awards');
  await expect(date).toHaveValue('2002-03-24');
  await expect(checkedCategories).toHaveCount(3);
  await expect(page.getByLabel('Best Actress')).not.toBeChecked();
  await expect(
    page.getByRole('button', { name: 'Deselect All' })
  ).toBeVisible();

  await year.fill('2002');
  await createButton.click();

  await expect(page.getByText('Year 2002 created successfully.')).toBeVisible();
  await expect(year).toHaveValue('');
  await expect(name).toHaveValue('');
  await expect(date).toHaveValue('');
  await expect(checkedCategories).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Select All', exact: true })
  ).toBeVisible();
  await expect(year).toBeFocused();
});
