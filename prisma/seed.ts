import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, type Prisma } from '@prisma/generated';
import { assertLocalDatabase } from './assertLocalDatabase';
import { insertSeedData } from './insertSeedData';

const assertEmpty = async (tx: Prisma.TransactionClient) => {
  // Rows in all other tables require a row in one of these.
  const rowCount =
    (await tx.player.count()) +
    (await tx.year.count()) +
    (await tx.category.count()) +
    (await tx.film.count());

  if (rowCount > 0) {
    throw new Error('The database already has data. Nothing was changed.');
  }
};

const seed = async () => {
  const connectionString = process.env.DB_CONNECTION_STRING;
  assertLocalDatabase(connectionString);

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString })
  });

  try {
    await prisma.$transaction(async (tx) => {
      await assertEmpty(tx);
      await insertSeedData(tx);
    });
  } finally {
    await prisma.$disconnect();
  }
};

try {
  await seed();
  console.log('Seeded the database.');
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
