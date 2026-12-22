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

const clearedTags = () => vi.mocked(updateTag).mock.calls.flat();

const databaseCalls = () =>
  Object.values(prisma)
    .flatMap((model) => Object.values<Mock>(model))
    .flatMap((method) => method.mock.calls);

const mockYear = (phase: { bettingOpen: boolean; awardsFinished: boolean }) =>
  vi.mocked(prisma.year.findUnique).mockResolvedValue({
    year: 2026,
    name: 'Oscars 2026',
    date: new Date('2026-03-15'),
    nominations: [],
    yearsCategories: [],
    ...phase
  } as never);

const bettingOpen = { bettingOpen: true, awardsFinished: false };
const ceremony = { bettingOpen: false, awardsFinished: false };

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
  previewNominationImport: () =>
    actions.previewNominationImport(2026, 'Best Picture,Alien'),
  findFilm: () => actions.findFilm('tt0111161'),
  importNominations: () =>
    actions.importNominations(2026, [
      {
        categorySlug: 'best-picture',
        filmImdbId: 'tt0111161',
        nominee: 'Niki Marvin'
      }
    ]),
  addNomination: () =>
    actions.addNomination(
      null,
      form({
        year: '2026',
        category: 'best-picture',
        film: 'tt0111161',
        nominee: 'Niki Marvin'
      })
    ),
  editNomination: () =>
    actions.editNomination(
      null,
      form({ nominationId: '1', film: 'tt0111161', nominee: 'Niki Marvin' })
    ),
  removeNomination: () =>
    actions.removeNomination(null, form({ nominationId: '1' })),
  setNominationsCount: () =>
    actions.setNominationsCount(null, form({ nominationCount: '10' })),
  setWinner: () => actions.setWinner(form({ nominationId: '1' })),
  closeYear: () => actions.closeYear(form({ year: '2026' })),
  closeBetting: () => actions.closeBetting(form({ year: '2026' })),
  revalidateTag: () => actions.revalidateTag(null, form({ tag: 'year:2026' })),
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
    mockYear(bettingOpen);

    await callsWithValidInput.closeBetting();

    expect(prisma.year.update).toHaveBeenCalledExactlyOnceWith({
      where: { year: 2026 },
      data: { bettingOpen: false }
    });
    expect(clearedTags()).toEqual(['year:2026']);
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
    mockYear(ceremony);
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
    expect(clearedTags()).toEqual(['year:2026']);
  });

  it('createYear clears the year lists, the year and the categories', async () => {
    vi.mocked(prisma.year.create).mockResolvedValue({ year: 2026 } as never);

    await callsWithValidInput.createYear();

    expect(clearedTags()).toEqual(['years', 'year:2026', 'categories']);
  });

  it('addPlayerToGroup clears the cached group memberships', async () => {
    await callsWithValidInput.addPlayerToGroup();

    expect(prisma.playerToGroup.create).toHaveBeenCalledOnce();
    expect(clearedTags()).toEqual([
      'groups',
      'players',
      'members:group:2',
      'groups:player:1'
    ]);
  });

  it('removePlayerFromGroup clears the cached group memberships', async () => {
    vi.mocked(prisma.playerToGroup.findMany).mockResolvedValue([
      { playerId: 1, groupId: 1 },
      { playerId: 1, groupId: 2 }
    ] as never);

    await callsWithValidInput.removePlayerFromGroup();

    expect(prisma.playerToGroup.delete).toHaveBeenCalledOnce();
    expect(clearedTags()).toEqual([
      'groups',
      'players',
      'members:group:2',
      'groups:player:1'
    ]);
  });

  it('closeYear clears only that year', async () => {
    mockYear(ceremony);
    vi.mocked(prisma.category.findMany).mockResolvedValue([]);

    await callsWithValidInput.closeYear();

    expect(clearedTags()).toEqual(['year:2026']);
  });

  it('createNominations clears only that year', async () => {
    await callsWithValidInput.createNominations();

    expect(clearedTags()).toEqual(['year:2026']);
  });

  it.each(['createFilm', 'createFilmByTmdb'] as const)(
    '%s clears the films',
    async (action) => {
      vi.spyOn(console, 'error').mockImplementation(() => {});

      await callsWithValidInput[action]();

      expect(clearedTags()).toEqual(['films']);
    }
  );

  it('createGroup clears the groups', async () => {
    vi.mocked(prisma.group.findUnique).mockResolvedValue(null);
    vi.mocked(prisma.player.findUnique).mockResolvedValue({ id: 1 } as never);
    vi.mocked(prisma.group.create).mockResolvedValue({ id: 2 } as never);

    await callsWithValidInput.createGroup();

    expect(clearedTags()).toEqual(['groups']);
  });

  it('deleteGroup clears the groups', async () => {
    vi.mocked(prisma.playerToGroup.findMany).mockResolvedValue([]);

    await callsWithValidInput.deleteGroup();

    expect(clearedTags()).toEqual(['groups']);
  });

  it('revalidateTag clears the tag the admin typed', async () => {
    await callsWithValidInput.revalidateTag();

    expect(clearedTags()).toEqual(['year:2026']);
  });
});
