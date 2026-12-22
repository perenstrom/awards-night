import { cacheLife, cacheTag, updateTag } from 'next/cache';
import prisma from '@/lib/prisma';
import { getBetsForNominations } from '@/services/prisma/bets';
import { form, logInAs } from '@/utils/testHelpers';
import { setBet } from './actions';

vi.mock('@/lib/auth0', () => ({ auth0: { getSession: vi.fn() } }));

vi.mock('next/cache', () => ({
  updateTag: vi.fn(),
  cacheTag: vi.fn(),
  cacheLife: vi.fn()
}));

vi.mock('next/server', () => ({ connection: vi.fn() }));

vi.mock('@/lib/prisma', () => ({
  default: {
    bet: {
      create: vi.fn(),
      delete: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn()
    },
    category: { findUnique: vi.fn() },
    nomination: { findUnique: vi.fn() },
    player: { findUnique: vi.fn() },
    year: { findUnique: vi.fn() }
  }
}));

const nomination = {
  id: 1,
  yearId: 2026,
  categoryId: 'best-picture',
  filmId: 'tt0111161',
  nominee: 'Niki Marvin',
  won: false,
  decided: false
};

const betOnNomination = () => setBet(form({ nominationId: '1' }));

const tagsPerRead = () => vi.mocked(cacheTag).mock.calls;

const clearedTags = () => vi.mocked(updateTag).mock.calls.flat();

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, 'log').mockImplementation(() => {});

  logInAs({ sub: 'auth0|rolf' });
  vi.mocked(prisma.player.findUnique).mockResolvedValue({
    id: 12,
    auth0UserId: 'auth0|rolf',
    name: 'Rolf Regular',
    groups: []
  } as never);
  vi.mocked(prisma.nomination.findUnique).mockResolvedValue(nomination);
  vi.mocked(prisma.year.findUnique).mockResolvedValue({
    year: 2026,
    name: 'Oscars 2026',
    date: new Date('2026-03-15'),
    bettingOpen: true,
    awardsFinished: false,
    nominations: [],
    yearsCategories: []
  } as never);
  vi.mocked(prisma.category.findUnique).mockResolvedValue({
    slug: 'best-picture',
    name: 'Best Picture',
    nominations: [nomination, { ...nomination, id: 2 }]
  } as never);
  vi.mocked(prisma.bet.findMany).mockResolvedValue([]);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('the nominations setBet looks up', () => {
  it("are tagged with the nomination's year", async () => {
    await betOnNomination();

    expect(tagsPerRead().slice(-3)).toEqual([
      ['nominations'],
      ['year:2026'],
      ['nominations', 'categories', 'year:2026']
    ]);
    expect(cacheLife).toHaveBeenLastCalledWith('max');
  });

  it('are kept only briefly when missing, since no year tag can clear them', async () => {
    vi.mocked(prisma.nomination.findUnique).mockResolvedValue(null);

    await betOnNomination();

    expect(tagsPerRead().at(-1)).toEqual(['nominations']);
    expect(cacheLife).toHaveBeenLastCalledWith('seconds');
  });
});

describe('setBet', () => {
  it.each([
    { change: 'placing', currentBets: [], write: prisma.bet.create },
    {
      change: 'moving',
      currentBets: [{ id: 7, playerId: 12, nominationId: 2 }],
      write: prisma.bet.update
    },
    {
      change: 'removing',
      currentBets: [{ id: 7, playerId: 12, nominationId: 1 }],
      write: prisma.bet.delete
    }
  ])(
    "$change a bet clears only the player's bets and the year's bets",
    async ({ currentBets, write }) => {
      vi.mocked(prisma.bet.findMany).mockResolvedValue(currentBets);
      vi.mocked(prisma.bet.update).mockResolvedValue({
        id: 7,
        playerId: 12,
        nominationId: 1
      });

      await betOnNomination();

      expect(write).toHaveBeenCalledOnce();
      expect(clearedTags()).toEqual(['bets:player:12', 'bets:year:2026']);
    }
  );

  it("clears the year's cached bets when it places the first bet of the year", async () => {
    expect(await getBetsForNominations([1, 2], 2026)).toEqual([]);
    const tagsOnEmptyResult = tagsPerRead().flat();

    await betOnNomination();

    expect(
      clearedTags().filter((tag) => tagsOnEmptyResult.includes(tag))
    ).toEqual(['bets:year:2026']);
  });
});
