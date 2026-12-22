import { expect, test } from '@playwright/test';
import { logIn } from './logIn';

test('an admin clears one year with a tag that follows the hint', async ({
  page,
  context
}) => {
  await logIn(context, 'admin');
  await page.goto('/admin');

  const tag = page.getByLabel('Tag', { exact: true });
  await expect(tag).toHaveAccessibleDescription(
    /years, nominations, categories, films, bets, groups, players\..*<data>:<owner>:<id>/
  );

  const confirmation = page.getByText('Tag year:1999 revalidated.');

  // The page clears the tag field when it finishes loading, so submit again if that happens.
  await expect(async () => {
    await tag.fill('year:1999');
    await page.getByRole('button', { name: 'Revalidate' }).click();
    await expect(confirmation).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
});
