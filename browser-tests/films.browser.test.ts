import { expect, test } from '@playwright/test';
import { fakeFilm } from './fakeTmdb';
import { logIn } from './logIn';

test('an admin searches for a film and adds it', async ({ page, context }) => {
  await logIn(context, 'admin');
  await page.goto('/admin');

  const result = page.getByRole('button', { name: `${fakeFilm.title} (2025)` });

  // The page clears the search field when it finishes loading, so search again if that happens.
  await expect(async () => {
    await page.getByLabel('Film name').fill('picnic');
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(result).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 20_000 });

  await result.click();
  await expect(page.getByText(`${fakeFilm.title} added.`)).toBeVisible();
});
