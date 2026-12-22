import { cacheLife, cacheTag } from 'next/cache';
import prisma from '@/lib/prisma';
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
    player: { findUnique: vi.fn() }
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

const betOnNomination = () =>
  setBet(form({ nominationId: '1', year: '2026' }));

const tagsPerRead = () =>
  vi
    .mocked(cacheTag)
    .mock.calls.map((tags) => tags.filter((tag) => !tag.endsWith('_CACHE_KEY')));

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
