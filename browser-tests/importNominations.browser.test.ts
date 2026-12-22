import { expect, test } from '@playwright/test';
import { fakeImportedFilm, fakeRemakeOutsideWindow } from './fakeTmdb';
import { logIn } from './logIn';

test('an admin pastes nominations, confirms their films and saves them in one go', async ({
  page,
  context
}) => {
  await logIn(context, 'admin');
  await page.goto('/admin');

  await page.getByLabel('Year', { exact: true }).fill('2003');
  await page.getByLabel('Name', { exact: true }).fill('Import Awards');
  await page.getByLabel('Date', { exact: true }).fill('2003-03-23');
  await page.getByLabel('Best Picture').check();
  await page.getByRole('button', { name: 'Create Year' }).click();
  await expect(page.getByText('Year 2003 created successfully.')).toBeVisible();

  const year = page.getByLabel('Import to year');
  const paste = page.getByLabel('Pasted nominations');
  const continueButton = page.getByRole('button', { name: 'Continue' });
  const saveButton = page.getByRole('button', { name: 'Save nominations' });
  const film = (title: string) =>
    page
      .getByRole('region', { name: 'Films' })
      .getByRole('listitem', { name: title, exact: true });

  const chooseYear = async (name: string) => {
    await year.click();
    await page.getByRole('option', { name }).click();
  };
  await chooseYear('2003');

  await paste.fill('Category\tTitle\tNominee\nBest Hat\tSalt & Cinder #2\t');
  await continueButton.click();
  await expect(
    page.getByText('Line 2: Unknown category "Best Hat".')
  ).toBeVisible();
  await expect(saveButton).toHaveCount(0);

  const text = [
    'Category\tTitle\tNominee',
    'Best Picture\tSalt & Cinder #2\t',
    'Best Picture\tA Goat Named Tuesday\t',
    'Best Director\tsalt & cinder #2\tFirst Drector',
    'Best Director\tAn Unfindable Title\tSecond Director',
    'Best Director\tA Goat Named Tuesday\tRemoved Director'
  ].join('\n');
  await paste.fill(text);

  // Changing the year while the films are looked up must not change where they are saved.
  const yearChanged = Promise.withResolvers<void>();
  await page.route(
    '**/admin',
    async (route) => {
      await yearChanged.promise;
      await route.continue();
    },
    { times: 1 }
  );
  await continueButton.click();
  await chooseYear('2026');
  yearChanged.resolve();

  const shared = film('Salt & Cinder #2');
  await expect(
    page.getByRole('heading', { name: 'Films for 2003' })
  ).toBeVisible();
  await expect(shared).toContainText('Best Picture, Best Director');
  await expect(shared).toContainText('Salt & Cinder #2 (2002)');
  await expect(shared).toContainText(`IMDb ID: ${fakeImportedFilm.imdb_id}`);
  await expect(film('A Goat Named Tuesday')).toContainText(
    'IMDb ID: seed-film-3'
  );
  await expect(film('An Unfindable Title')).toContainText('No film selected');
  await expect(saveButton).toBeDisabled();

  await page.getByRole('button', { name: 'Back' }).click();
  await expect(paste).toHaveValue(text);
  await chooseYear('2003');
  await continueButton.click();

  await shared.getByLabel('Search results').click();
  await page
    .getByRole('option', { name: 'Salt & Cinder #2: The Remake (2019)' })
    .click();
  await expect(shared).toContainText(
    `IMDb ID: ${fakeRemakeOutsideWindow.imdb_id}`
  );
  await shared.getByLabel('IMDb ID').fill(fakeImportedFilm.imdb_id);
  await shared.getByRole('button', { name: 'Use' }).click();
  await expect(shared).toContainText(`IMDb ID: ${fakeImportedFilm.imdb_id}`);

  const unfindable = film('An Unfindable Title');
  await unfindable.getByLabel('Search again').fill('the remake');
  await unfindable.getByRole('button', { name: 'Search' }).click();
  await unfindable.getByLabel('Search results').click();
  await page.getByRole('option', { name: /The Remake/ }).click();
  await expect(unfindable).toContainText(
    `IMDb ID: ${fakeRemakeOutsideWindow.imdb_id}`
  );
  await expect(saveButton).toBeEnabled();

  await page
    .getByLabel('Nominee for Salt & Cinder #2 in Best Director')
    .fill('First Director');
  await page
    .getByRole('button', {
      name: 'Remove A Goat Named Tuesday in Best Director, Removed Director'
    })
    .click();
  await saveButton.click();
  await expect(
    page.getByText('Saved 4 nominations in 2 categories.')
  ).toBeVisible();
  await expect(paste).toHaveValue('');

  await paste.fill('Best Picture,A Goat Named Tuesday,Too Late');
  await continueButton.click();
  await expect(
    page.getByText('Best Picture already has nominations, will be skipped')
  ).toBeVisible();
  await expect(saveButton).toBeDisabled();

  await page.goto('/admin/2003');
  for (const name of [
    'Salt & Cinder #2 First Director',
    'Salt & Cinder #2: The Remake Second Director'
  ]) {
    await expect(page.getByRole('button', { name })).toBeVisible();
  }
  await expect(
    page.getByRole('button', { name: /A Goat Named Tuesday/ })
  ).toHaveCount(1);
  await expect(page.getByText('Removed Director')).toHaveCount(0);
  await expect(page.getByText('Too Late')).toHaveCount(0);
});
