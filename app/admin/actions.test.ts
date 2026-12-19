import { updateTag } from 'next/cache';
import type { Mock } from 'vitest';
import { isAdminKey, playerIdKey } from '@/lib/authorization';
import prisma from '@/lib/prisma';
import { form, logInAs } from '@/utils/testHelpers';
import * as actions from './actions';

vi.mock('@/lib/auth0', () => ({ auth0: { getSession: vi.fn() } }));

vi.mock('next/cache', () => ({
  updateTag: vi.fn(),
  cacheTag: vi.fn(),
  cacheLife: vi.fn()
}));

vi.mock('@/lib/prisma', () => {
  const model = () => ({
    findUnique: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    createMany: vi.fn(),
    update: vi.fn(),
    delete: vi.fn()
  });

  return {
    default: {
      category: model(),
      film: model(),
      group: model(),
      nomination: model(),
      player: model(),
      playerToGroup: model(),
      year: model(),
      yearToCategory: model()
    }
  };
});

const fetchMock = vi.fn();

const databaseCalls = () =>
  Object.values(prisma)
    .flatMap((model) => Object.values<Mock>(model))
    .flatMap((method) => method.mock.calls);

const callsWithValidInput: Record<
  keyof typeof actions,
  () => Promise<unknown>
> = {
  createFilm: () => actions.createFilm(null, form({ imdbId: 'tt0111161' })),
  createFilmByTmdb: () =>
    actions.createFilmByTmdb(null, form({ tmdbId: '278' })),
  searchFilms: () => actions.searchFilms(null, form({ filmQuery: 'Alien' })),
  createNominations: () =>
    actions.createNominations(
      null,
      form({
        year: '2026',
        category: 'best-picture',
        films: 'tt0111161',
        nominees: 'Niki Marvin'
      })
    ),
  setNominationsCount: () =>
    actions.setNominationsCount(null, form({ nominationCount: '10' })),
  setWinner: () => actions.setWinner(form({ nominationId: '1', year: '2026' })),
  closeYear: () => actions.closeYear(form({ year: '2026' })),
  closeBetting: () => actions.closeBetting(form({ year: '2026' })),
  revalidateTag: () =>
    actions.revalidateTag(null, form({ tag: 'YEAR_CACHE_KEY' })),
  createGroup: () =>
    actions.createGroup(
      null,
      form({ groupName: 'Friends', groupSlug: 'friends', ownerId: '1' })
    ),
  addPlayerToGroup: () =>
    actions.addPlayerToGroup(null, form({ playerId: '1', groupId: '2' })),
  removePlayerFromGroup: () =>
    actions.removePlayerFromGroup(null, form({ playerId: '1', groupId: '2' })),
  deleteGroup: () => actions.deleteGroup(null, form({ groupId: '2' })),
  createYear: () =>
    actions.createYear(
      null,
      form({
        year: '2026',
        name: 'Oscars 2026',
        date: '2026-03-15',
        categories: 'best-picture'
      })
    )
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe.each([
  { caller: 'an anonymous user', claims: null },
  {
    caller: 'a player who is not an admin',
    claims: { [playerIdKey]: 1, [isAdminKey]: false }
  }
])('called by $caller', ({ claims }) => {
  it.each(Object.entries(callsWithValidInput))(
    '%s does nothing',
    async (_name, callAction) => {
      logInAs(claims);

      const result = await callAction();

      expect(result).toBeUndefined();
      expect(databaseCalls()).toEqual([]);
      expect(fetchMock).not.toHaveBeenCalled();
      expect(updateTag).not.toHaveBeenCalled();
    }
  );
});

describe('called by an admin', () => {
  beforeEach(() => logInAs({ [isAdminKey]: true }));

  it('closeBetting closes betting for the year', async () => {
    await callsWithValidInput.closeBetting();

    expect(prisma.year.update).toHaveBeenCalledExactlyOnceWith({
      where: { year: 2026 },
      data: { bettingOpen: false }
    });
    expect(updateTag).toHaveBeenCalledWith('YEAR_CACHE_KEY');
  });

  it('setWinner marks the winner and decides the whole category', async () => {
    const nomination = {
      id: 1,
      yearId: 2026,
      categoryId: 'best-picture',
      filmId: 'tt0111161',
      nominee: 'Niki Marvin',
      won: false,
      decided: false
    };
    vi.mocked(prisma.nomination.findUnique).mockResolvedValue(nomination);
    vi.mocked(prisma.category.findUnique).mockResolvedValue({
      slug: 'best-picture',
      name: 'Best Picture',
      nominations: [nomination, { ...nomination, id: 2 }]
    } as never);
    vi.mocked(prisma.nomination.update).mockResolvedValue(nomination);

    await callsWithValidInput.setWinner();

    expect(prisma.nomination.update).toHaveBeenCalledTimes(2);
    expect(prisma.nomination.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { won: true, decided: true }
    });
    expect(prisma.nomination.update).toHaveBeenCalledWith({
      where: { id: 2 },
      data: { decided: true }
    });
    expect(updateTag).toHaveBeenCalledWith('NOMINATIONS_CACHE_KEY');
  });

  it('createYear clears the cached year list', async () => {
    vi.mocked(prisma.year.create).mockResolvedValue({ year: 2026 } as never);

    await callsWithValidInput.createYear();

    expect(updateTag).toHaveBeenCalledWith('YEARS_CACHE_KEY');
  });

  it('addPlayerToGroup clears the cached group memberships', async () => {
    await callsWithValidInput.addPlayerToGroup();

    expect(prisma.playerToGroup.create).toHaveBeenCalledOnce();
    expect(updateTag).toHaveBeenCalledWith('GROUPS_FOR_PLAYER_CACHE_KEY');
    expect(updateTag).toHaveBeenCalledWith('PLAYERS_WITH_BETS_CACHE_KEY');
    expect(updateTag).toHaveBeenCalledWith('PLAYER_BY_AUTH_ID_CACHE_KEY');
  });

  it('removePlayerFromGroup clears the cached group memberships', async () => {
    vi.mocked(prisma.playerToGroup.findMany).mockResolvedValue([
      { playerId: 1, groupId: 1 },
      { playerId: 1, groupId: 2 }
    ] as never);

    await callsWithValidInput.removePlayerFromGroup();

    expect(prisma.playerToGroup.delete).toHaveBeenCalledOnce();
    expect(updateTag).toHaveBeenCalledWith('GROUPS_FOR_PLAYER_CACHE_KEY');
    expect(updateTag).toHaveBeenCalledWith('PLAYERS_WITH_BETS_CACHE_KEY');
    expect(updateTag).toHaveBeenCalledWith('PLAYER_BY_AUTH_ID_CACHE_KEY');
  });
});
