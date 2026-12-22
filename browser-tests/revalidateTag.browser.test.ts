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

  await tag.fill('year:1999');
  await page.getByRole('button', { name: 'Revalidate' }).click();
  await expect(page.getByText('Tag year:1999 revalidated.')).toBeVisible();
  await expect(tag).toHaveValue('');
  await expect(tag).toBeFocused();
});
