import { expect, test } from '@playwright/test';
import { logIn } from './logIn';

test('an admin creates, fills, empties and deletes a group without the page reloading', async ({
  page,
  context
}) => {
  await logIn(context, 'admin');
  await page.goto('/admin');

  let pageLoads = 0;
  page.on('load', () => pageLoads++);
  page.on('dialog', (dialog) => dialog.accept());

  const name = page.getByLabel('Group Name');
  const slug = page.getByLabel('Group Slug');
  const owner = page.getByLabel('Owner *');
  const createButton = page.getByRole('button', {
    name: 'Create',
    exact: true
  });

  await name.fill('Browser Test Group');
  await slug.fill('popcorn-club');
  await owner.click();
  await page.getByRole('option', { name: 'Birk Bestboy' }).click();
  await createButton.click();

  await expect(
    page.getByText('A group with this slug already exists.')
  ).toBeVisible();
  await expect(name).toHaveValue('Browser Test Group');
  await expect(slug).toHaveValue('popcorn-club');
  await expect(owner).toHaveText('Birk Bestboy');

  await slug.fill('browser-test-group');
  await createButton.click();

  await expect(
    page.getByText('Group "Browser Test Group" created successfully.')
  ).toBeVisible();
  await expect(name).toHaveValue('');
  await expect(slug).toHaveValue('');
  await expect(owner).toHaveText('Select owner...');

  const group = page
    .locator('[data-slot="card"]')
    .filter({ has: page.getByText('Slug: browser-test-group') })
    .last();
  const playerToAdd = group.getByLabel('Add player');
  await playerToAdd.click();
  await page.getByRole('option', { name: 'Vera Voiceover' }).click();
  await group.getByRole('button', { name: 'Add Player' }).click();

  await expect(page.getByText('Player added to group.')).toBeVisible();
  await expect(group.getByText('Members (1)')).toBeVisible();
  await expect(playerToAdd).toHaveText('Select player to add...');

  await group.getByRole('button', { name: 'Remove Vera Voiceover' }).click();

  await expect(page.getByText('Player removed from group.')).toBeVisible();
  await expect(group.getByText('Members (1)')).toHaveCount(0);

  await group.getByRole('button', { name: 'Delete Group' }).click();

  await expect(page.getByText('Group deleted successfully.')).toBeVisible();
  await expect(page.getByText('Slug: browser-test-group')).toHaveCount(0);
  expect(pageLoads).toBe(0);
});
