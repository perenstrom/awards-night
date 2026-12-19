import { cacheLife, cacheTag } from 'next/cache';
import {
  ALL_GROUPS_CACHE_KEY,
  ALL_PLAYERS_CACHE_KEY,
  BETS_FOR_NOMINATIONS_CACHE_KEY,
  BETS_FOR_PLAYER_CACHE_KEY,
  CATEGORIES_CACHE_KEY,
  FILMS_CACHE_KEY,
  GROUP_BY_SLUG_CACHE_KEY,
  GROUPS_FOR_PLAYER_CACHE_KEY,
  PLAYER_BY_AUTH_ID_CACHE_KEY,
  PLAYERS_WITH_BETS_CACHE_KEY,
  YEAR_CACHE_KEY,
  YEARS_CACHE_KEY
} from '@/lib/cacheTags';
import { getNominationData } from '@/lib/getNominationData';
import {
  getBetsForNominations,
  getBetsForPlayerCached
} from '@/services/prisma/bets';
import { getCategories } from '@/services/prisma/categories';
import { getFilms } from '@/services/prisma/films';
import {
  getAllGroups,
  getAllPlayers,
  getGroupBySlug,
  getGroupsForPlayer
} from '@/services/prisma/groups';
import prisma from '@/lib/prisma';
import {
  getPlayerByAuth0Id,
  getPlayersWithBetsForGroup
} from '@/services/prisma/players';
import { getYears } from '@/services/prisma/years';

vi.mock('next/cache', () => ({ cacheTag: vi.fn(), cacheLife: vi.fn() }));

vi.mock('@/lib/prisma', () => {
  const model = () => ({
    findUnique: vi.fn(async () => null),
    findMany: vi.fn(async () => [])
  });

  return {
    default: {
      bet: model(),
      category: model(),
      film: model(),
      group: model(),
      player: model(),
      year: model()
    }
  };
});

const cachedFunctions: [string, () => Promise<unknown>, string][] = [
  ['getNominationData', () => getNominationData(2026), YEAR_CACHE_KEY],
  [
    'getBetsForNominations',
    () => getBetsForNominations([1]),
    BETS_FOR_NOMINATIONS_CACHE_KEY
  ],
  [
    'getBetsForPlayerCached',
    () => getBetsForPlayerCached(1, 2026),
    BETS_FOR_PLAYER_CACHE_KEY
  ],
  ['getCategories', () => getCategories([]), CATEGORIES_CACHE_KEY],
  ['getFilms', () => getFilms([]), FILMS_CACHE_KEY],
  ['getGroupBySlug', () => getGroupBySlug('a'), GROUP_BY_SLUG_CACHE_KEY],
  [
    'getGroupsForPlayer',
    () => getGroupsForPlayer(1),
    GROUPS_FOR_PLAYER_CACHE_KEY
  ],
  ['getAllGroups', () => getAllGroups(), ALL_GROUPS_CACHE_KEY],
  ['getAllPlayers', () => getAllPlayers(), ALL_PLAYERS_CACHE_KEY],
  [
    'getPlayersWithBetsForGroup',
    () => getPlayersWithBetsForGroup(1),
    PLAYERS_WITH_BETS_CACHE_KEY
  ],
  ['getYears', () => getYears(), YEARS_CACHE_KEY]
];

describe('cached functions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each(cachedFunctions)(
    '%s tags its entry and keeps it until the tag is cleared',
    async (_name, call, tag) => {
      await call();

      expect(cacheTag).toHaveBeenCalledWith(tag);
      expect(cacheLife).toHaveBeenCalledWith('max');
    }
  );
});

describe('getPlayerByAuth0Id', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('keeps a found player until the tag is cleared', async () => {
    vi.mocked(prisma.player.findUnique).mockResolvedValueOnce({
      id: 1,
      auth0UserId: 'auth0|rolf',
      name: 'Rolf Regular',
      groups: []
    } as never);

    await getPlayerByAuth0Id('auth0|rolf');

    expect(cacheTag).toHaveBeenCalledWith(PLAYER_BY_AUTH_ID_CACHE_KEY);
    expect(cacheLife).toHaveBeenLastCalledWith('max');
  });

  it('keeps a missing player only briefly, since players are added outside the app', async () => {
    await getPlayerByAuth0Id('auth0|unknown');

    expect(cacheTag).toHaveBeenCalledWith(PLAYER_BY_AUTH_ID_CACHE_KEY);
    expect(cacheLife).toHaveBeenLastCalledWith('seconds');
  });
});
