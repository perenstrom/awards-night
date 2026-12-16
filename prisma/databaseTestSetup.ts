import prisma from 'lib/prisma';
import { insertSeedData } from './insertSeedData';

vi.mock('lib/auth0', () => ({ auth0: { getSession: vi.fn() } }));

vi.mock('next/cache', () => ({
  revalidateTag: vi.fn(),
  unstable_cache: (fn: unknown) => fn
}));

beforeEach(async () => {
  vi.resetAllMocks();

  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`TRUNCATE players, years, categories, films CASCADE`;
    await insertSeedData(tx);
  });
});
