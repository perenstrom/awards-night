import { expect, test, type Page } from '@playwright/test';
import { logIn } from './logIn';

const openEditor = async (page: Page, category: string) => {
  const summary = page.getByText(`Edit ${category} nominations`);
  await summary.click();
  return page.locator('details').filter({ has: summary });
};

const answerNextDialog = (page: Page, answer: 'accept' | 'dismiss') =>
  new Promise<string>((resolve) =>
    page.once('dialog', async (dialog) => {
      await dialog[answer]();
      resolve(dialog.message());
    })
  );

test('an admin adds, edits and removes nominations while betting is open', async ({
  page,
  context
}) => {
  await logIn(context, 'admin');
  await page.goto('/admin/2026');

  const editor = await openEditor(page, 'Best Director');
  const row = (name: string) =>
    editor.getByRole('listitem').filter({ hasText: name });

  const addForm = editor.getByRole('form', { name: 'Add a nomination' });
  await addForm.getByLabel('Film').click();
  await page.getByRole('option', { name: 'Seven Quiet Trombones' }).click();
  await addForm.getByLabel('Nominee').fill('Late Director');
  await addForm.getByRole('button', { name: 'Add' }).click();
  await expect(editor.getByText('Nomination added.')).toBeVisible();
  await expect(row('Seven Quiet Trombones – Late Director')).toBeVisible();
  await expect(addForm.getByLabel('Nominee')).toHaveValue('');

  const edited = row('The Last Ferry to Nowhere – Mirabel Stoneham');
  await edited.getByLabel('Film').click();
  await page.getByRole('option', { name: 'Snow on the Escalator' }).click();
  await edited.getByLabel('Nominee').fill('Mirabel Stoneham-Lee');

  const dismissed = answerNextDialog(page, 'dismiss');
  await edited.getByRole('button', { name: 'Save' }).click();
  expect(await dismissed).toContain('2 bets');
  await expect(edited).toBeVisible();

  const accepted = answerNextDialog(page, 'accept');
  await edited.getByRole('button', { name: 'Save' }).click();
  expect(await accepted).toContain('2 bets');
  await expect(editor.getByText('Nomination saved.')).toBeVisible();
  const renamed = row('Snow on the Escalator – Mirabel Stoneham-Lee');
  await expect(renamed.getByLabel('Film')).toHaveText(
    'Snow on the Escalator (2024)'
  );
  await expect(renamed.getByLabel('Nominee')).toHaveValue(
    'Mirabel Stoneham-Lee'
  );

  const removal = answerNextDialog(page, 'accept');
  await row('Sylvester Krone').getByRole('button', { name: 'Remove' }).click();
  expect(await removal).toContain('1 bet');
  await expect(editor.getByText('Nomination removed.')).toBeVisible();
  await expect(row('Sylvester Krone')).toHaveCount(0);

  await page.goto('/me/bets/2026');
  await expect(
    page.getByRole('button', { name: 'Mirabel Stoneham-Lee' })
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Late Director' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Sylvester Krone' })
  ).toHaveCount(0);
});

test("an admin can only fix a nominee's name once betting has closed", async ({
  page,
  context
}) => {
  await logIn(context, 'admin');
  await page.goto('/admin/2025');

  const editor = await openEditor(page, 'Best Picture');
  await expect(editor.getByLabel('Nominee')).toHaveCount(3);
  await expect(editor.getByLabel('Film')).toHaveCount(0);
  await expect(editor.getByRole('button', { name: 'Remove' })).toHaveCount(0);
  await expect(editor.getByRole('button', { name: 'Add' })).toHaveCount(0);

  const winner = editor
    .getByRole('listitem')
    .filter({ hasText: 'Rosalind Verhoeft' });
  await winner.getByLabel('Nominee').fill('Rosalind Verhoeven');
  await winner.getByRole('button', { name: 'Save' }).click();
  await expect(editor.getByText('Nomination saved.')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Rosalind Verhoeven', pressed: true })
  ).toBeVisible();
});
