import { cacheLife, cacheTag } from 'next/cache';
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
      nomination: model(),
      player: model(),
      year: model()
    }
  };
});

const tagsPerRead = () =>
  vi
    .mocked(cacheTag)
    .mock.calls.map((tags) => tags.filter((tag) => !tag.endsWith('_CACHE_KEY')));

const cachedFunctions: [string, () => Promise<unknown>, string[]][] = [
  [
    'getBetsForNominations',
    () => getBetsForNominations([1], 2026),
    ['bets', 'bets:year:2026']
  ],
  [
    'getBetsForPlayerCached for one year',
    () => getBetsForPlayerCached(12, 2026),
    ['bets', 'bets:player:12']
  ],
  [
    'getBetsForPlayerCached for all years',
    () => getBetsForPlayerCached(12),
    ['bets', 'bets:player:12']
  ],
  ['getCategories', () => getCategories([]), ['categories']],
  ['getFilms', () => getFilms([]), ['films']],
  [
    'getGroupsForPlayer',
    () => getGroupsForPlayer(12),
    ['groups', 'groups:player:12']
  ],
  ['getAllGroups', () => getAllGroups(), ['groups']],
  ['getAllPlayers', () => getAllPlayers(), ['players']],
  ['getYears', () => getYears(), ['years']]
];

beforeEach(() => {
  vi.clearAllMocks();
});

describe('cached functions', () => {
  it.each(cachedFunctions)(
    '%s tags its entry and keeps it until a tag is cleared',
    async (_name, call, tags) => {
      await call();

      expect(tagsPerRead()).toEqual([tags]);
      expect(cacheLife).toHaveBeenCalledExactlyOnceWith('max');
    }
  );
});

describe('getNominationData', () => {
  it('tags a missing year, so creating the year clears it', async () => {
    await getNominationData(2027);

    expect(tagsPerRead()).toEqual([['years', 'year:2027']]);
    expect(cacheLife).toHaveBeenCalledExactlyOnceWith('max');
  });

  it("tags the year's own content with the year, and shared categories and films without it", async () => {
    vi.mocked(prisma.year.findUnique).mockResolvedValueOnce({
      year: 2026,
      name: 'Oscars 2026',
      date: new Date('2026-03-15'),
      nominations: [],
      yearsCategories: []
    } as never);

    await getNominationData(2026);

    expect(tagsPerRead()).toEqual([
      ['years', 'year:2026'],
      ['categories'],
      ['nominations', 'year:2026'],
      ['films']
    ]);
  });
});

describe('getPlayersWithBetsForGroup', () => {
  it("tags the group's members and each member's bets", async () => {
    const player = { name: 'Rolf Regular', bets: [], groups: [] };
    vi.mocked(prisma.player.findMany).mockResolvedValueOnce([
      { ...player, id: 12 },
      { ...player, id: 15 }
    ] as never);

    await getPlayersWithBetsForGroup(3);

    expect(tagsPerRead().flat()).toEqual([
      'players',
      'members:group:3',
      'bets:player:12',
      'bets:player:15'
    ]);
    expect(cacheLife).toHaveBeenCalledExactlyOnceWith('max');
  });

  it('tags an empty group, so adding its first member clears it', async () => {
    await getPlayersWithBetsForGroup(3);

    expect(tagsPerRead().flat()).toEqual(['players', 'members:group:3']);
  });
});

describe('getPlayerByAuth0Id', () => {
  it('keeps a found player until a tag is cleared', async () => {
    vi.mocked(prisma.player.findUnique).mockResolvedValueOnce({
      id: 12,
      auth0UserId: 'auth0|rolf',
      name: 'Rolf Regular',
      groups: []
    } as never);

    await getPlayerByAuth0Id('auth0|rolf');

    expect(tagsPerRead().flat()).toEqual(['players', 'groups:player:12']);
    expect(cacheLife).toHaveBeenLastCalledWith('max');
  });

  it('keeps a missing player only briefly, since players are added outside the app', async () => {
    await getPlayerByAuth0Id('auth0|unknown');

    expect(tagsPerRead().flat()).toEqual(['players']);
    expect(cacheLife).toHaveBeenLastCalledWith('seconds');
  });
});
