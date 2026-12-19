import prisma from '@/lib/prisma';
import { insertSeedData } from './insertSeedData';

vi.mock('@/lib/auth0', () => ({ auth0: { getSession: vi.fn() } }));

vi.mock('next/cache', () => ({
  updateTag: vi.fn(),
  cacheTag: vi.fn(),
  cacheLife: vi.fn()
}));

vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  connection: vi.fn()
}));

beforeEach(async () => {
  vi.resetAllMocks();

  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`TRUNCATE players, years, categories, films CASCADE`;
    await insertSeedData(tx);
  });
});
