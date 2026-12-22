import { expect, test } from '@playwright/test';
import { logIn } from './logIn';

test('a player places a bet, changes it and still sees it after a reload', async ({
  page,
  context
}) => {
  await logIn(context, 'player');
  await page.goto('/me/bets/2026');

  const seededBet = page.getByRole('button', { name: 'Tamsin Eklöv' });
  const firstBet = page.getByRole('button', { name: 'Gunhild Amory' });
  const changedBet = page.getByRole('button', { name: 'Celestine Drury' });

  await expect(seededBet).toHaveAttribute('aria-pressed', 'true');
  await seededBet.click();
  await expect(seededBet).toHaveAttribute('aria-pressed', 'false');

  await firstBet.click();
  await expect(firstBet).toHaveAttribute('aria-pressed', 'true');

  await changedBet.click();
  await expect(changedBet).toHaveAttribute('aria-pressed', 'true');
  await expect(firstBet).toHaveAttribute('aria-pressed', 'false');

  await page.reload();
  await expect(changedBet).toHaveAttribute('aria-pressed', 'true');
  await expect(firstBet).toHaveAttribute('aria-pressed', 'false');
  await expect(seededBet).toHaveAttribute('aria-pressed', 'false');
});

test('a film without a poster shows a placeholder on the bet page', async ({
  page,
  context
}) => {
  await logIn(context, 'player');
  await page.goto('/me/bets/2026');

  const withoutPoster = page.getByRole('button', { name: 'Crispin Vale' });
  const withPoster = page.getByRole('button', { name: 'Reinhold Pascoe' });

  await expect(
    withoutPoster.getByRole('img', { name: 'No poster' })
  ).toBeVisible();
  await expect(withoutPoster.locator('img')).toHaveCount(0);
  await expect(withPoster.locator('img')).toHaveAttribute(
    'src',
    /^data:image\//
  );
});
