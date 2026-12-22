'use server';

import { cacheLife, cacheTag, updateTag } from 'next/cache';
import { cacheUntilTagCleared } from '@/lib/cacheUntilTagCleared';
import { getLoggedInPlayer } from '@/lib/player';
import {
  BETS_FOR_NOMINATIONS_CACHE_KEY,
  BETS_FOR_PLAYER_CACHE_KEY,
  CATEGORIES_CACHE_KEY,
  NOMINATIONS_CACHE_KEY,
  PLAYERS_WITH_BETS_CACHE_KEY,
  tags
} from '@/lib/cacheTags';
import {
  createBet,
  deleteBet,
  getBetsForPlayer,
  updateBet
} from '@/services/prisma/bets';
import { getNomination } from '@/services/prisma/nominations';
import { getCategoryWithNominationsForYear } from '@/services/prisma/categories';

const getNominationCached = async (nominationId: number) => {
  'use cache';
  cacheTag(NOMINATIONS_CACHE_KEY, tags.nominations);

  const nomination = await getNomination(nominationId);
  if (!nomination) {
    cacheLife('seconds');
    return null;
  }

  cacheTag(tags.year(nomination.year));
  cacheLife('max');
  return nomination;
};

const getCategoryWithNominationsForYearCached = async (
  category: string,
  year: number
) => {
  'use cache';
  cacheUntilTagCleared(
    NOMINATIONS_CACHE_KEY,
    CATEGORIES_CACHE_KEY,
    tags.nominations,
    tags.categories,
    tags.year(year)
  );

  return getCategoryWithNominationsForYear(category, year);
};

export const setBet = async (formData: FormData) => {
  const player = await getLoggedInPlayer();
  if (!player) return;

  const rawNominationId = formData.get('nominationId') as string;
  if (!rawNominationId) return;
  const nominationId = parseInt(rawNominationId, 10);

  const year = formData.get('year') as string;
  if (!year) return;

  const nomination = await getNominationCached(nominationId);
  if (!nomination) return;

  const category = await getCategoryWithNominationsForYearCached(
    nomination.category,
    parseInt(year, 10)
  );
  if (!category) return;

  const allBets = await getBetsForPlayer(player.id, parseInt(year, 10));

  const nominationIdsInCategory = category.nominations.map((n) => n.id);
  const betsInCurrentCategory = allBets.filter((b) =>
    nominationIdsInCategory.includes(b.nomination)
  );

  if (betsInCurrentCategory.length > 1) {
    throw new Error('Multiple bets in one category');
  }

  const currentBet =
    betsInCurrentCategory.length === 1 ? betsInCurrentCategory[0] : null;

  if (currentBet && currentBet.nomination === nominationId) {
    // Clicked nomination already predicted as winner
    // Removing bet
    await deleteBet(currentBet.id);
  } else if (currentBet && currentBet.nomination !== nominationId) {
    // Clicked nomination when another already predicted as winner
    // Updating bet in category

    await updateBet(currentBet.id, nominationId);
  } else {
    // First bet in category
    await createBet({
      player: player.id,
      nomination: nominationId
    });
  }

  updateTag(PLAYERS_WITH_BETS_CACHE_KEY);
  updateTag(BETS_FOR_PLAYER_CACHE_KEY);
  updateTag(BETS_FOR_NOMINATIONS_CACHE_KEY);
};
