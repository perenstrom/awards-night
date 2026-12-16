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
