import { expect, test } from '@playwright/test';
import { logIn } from './logIn';

test('the nominations form keeps its fields after a failed attempt and is cleared once the nominations are added', async ({
  page,
  context
}) => {
  await logIn(context, 'admin');
  await page.goto('/admin');

  await page.getByLabel('Year', { exact: true }).fill('2023');
  await page.getByLabel('Name', { exact: true }).fill('Nominations Awards');
  await page.getByLabel('Date', { exact: true }).fill('2023-03-12');
  await page.getByLabel('Best Original Score').check();
  await page.getByRole('button', { name: 'Create Year' }).click();
  await expect(page.getByText('Year 2023 created successfully.')).toBeVisible();

  await page.getByLabel('Nomination count').click();
  await page.getByRole('option', { name: '3 nominations' }).click();
  await page.getByRole('button', { name: 'Update' }).click();

  const saveButton = page.getByRole('button', { name: 'Save' });
  const form = page.locator('form').filter({ has: saveButton });
  const [year, category, ...films] = [0, 1, 2, 3, 4].map((index) =>
    form.getByRole('combobox').nth(index)
  );
  const nominees = form.getByRole('textbox');
  await expect(nominees).toHaveCount(3);

  const choose = async (select: typeof year, option: string) => {
    await select.click();
    await page.getByRole('option', { name: option }).click();
  };

  await choose(year, '2026');
  await choose(category, 'Best Original Score');
  await choose(films[0], 'Orchestra of Moths');
  await nominees.first().fill('Kept Nominee');
  await saveButton.click();

  await expect(
    page.getByText('Nominations for Best Original Score 2026 already exist.')
  ).toBeVisible();
  await expect(year).toHaveText('2026');
  await expect(category).toHaveText('Best Original Score');
  await expect(films[0]).toHaveText('Orchestra of Moths (2025)');
  await expect(nominees.first()).toHaveValue('Kept Nominee');

  await choose(year, '2023');
  await choose(films[0], 'The Paper Lighthouse');
  await choose(films[1], 'Midnight at the Laundromat');
  await choose(films[2], 'A Goat Named Tuesday');
  await saveButton.click();

  await expect(page.getByText('Nominations added.')).toBeVisible();
  await expect(nominees.first()).toHaveValue('');
  await expect(year).toHaveText('2026');
  await expect(category).not.toHaveText('Best Original Score');
});
