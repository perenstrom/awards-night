import { expect, test } from '@playwright/test';
import { logIn } from './logIn';

test('the presentation view shows a winner set by an admin and the new score', async ({
  page,
  context
}) => {
  await logIn(context, 'admin');

  const presentation = await context.newPage();
  await presentation.goto('/2025/best-actress');
  const trophy = presentation.getByRole('img', { name: 'Winner' });
  const score = presentation
    .getByRole('listitem')
    .filter({ hasText: 'Rolf Regular' });
  await expect(score).toContainText('1 / 2');
  await expect(trophy).toHaveCount(0);

  await page.goto('/admin/2025');
  const winner = page.getByRole('button', { name: 'Leocadia Finch' });
  await winner.click();
  await expect(winner).toHaveAttribute('aria-pressed', 'true');

  // The presentation view refreshes itself every 10 seconds.
  await expect(
    presentation
      .getByText('Leocadia Finch')
      .locator('..')
      .getByRole('img', { name: 'Winner' })
  ).toBeVisible({ timeout: 20_000 });
  await expect(trophy).toHaveCount(1);
  await expect(score).toContainText('2 / 3');
});
