import { expect, test } from '@playwright/test';
import {
  fakeFilm,
  fakeFilmAddedByImdbId,
  fakeFilmWithoutDetails
} from './fakeTmdb';
import { logIn } from './logIn';

test('an admin searches for a film and adds it', async ({ page, context }) => {
  await logIn(context, 'admin');
  await page.goto('/admin');

  const query = page.getByLabel('Film name');
  const searchButton = page.getByRole('button', { name: 'Search' });

  await query.fill('vanishing');
  await searchButton.click();
  await page
    .getByRole('button', { name: `${fakeFilmWithoutDetails.title} (2025)` })
    .click();
  await expect(
    page.getByText(
      `Couldn't get movie details from TMDb for ${fakeFilmWithoutDetails.id}.`
    )
  ).toBeVisible();
  await expect(query).toHaveValue('vanishing');

  const result = page.getByRole('button', { name: `${fakeFilm.title} (2025)` });
  await query.fill('picnic');
  await searchButton.click();
  await result.click();
  await expect(page.getByText(`${fakeFilm.title} added.`)).toBeVisible();
  await expect(result).toHaveCount(0);
  await expect(query).toHaveValue('');
  await expect(query).toBeFocused();
});

test('the IMDb ID stays after a failed attempt and is cleared once the film is added', async ({
  page,
  context
}) => {
  await logIn(context, 'admin');
  await page.goto('/admin');

  const imdbId = page.getByLabel('IMDb ID');
  const addButton = page.getByRole('button', { name: 'Add', exact: true });

  await imdbId.fill('unknown-film');
  await addButton.click();
  await expect(
    page.getByText("Couldn't get movie details from TMDb for unknown-film.")
  ).toBeVisible();
  await expect(imdbId).toHaveValue('unknown-film');

  await imdbId.fill(fakeFilmAddedByImdbId.imdb_id);
  await addButton.click();
  await expect(
    page.getByText(`${fakeFilmAddedByImdbId.title} added.`)
  ).toBeVisible();
  await expect(imdbId).toHaveValue('');
  await expect(imdbId).toBeFocused();
});
