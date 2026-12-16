import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, type Prisma } from '@prisma/generated';
import { assertLocalDatabase } from './assertLocalDatabase';
import {
  bets,
  categories,
  films,
  groups,
  nominations,
  players,
  playersToGroups,
  years,
  yearsToCategories
} from './seedData';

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

const insertData = async (tx: Prisma.TransactionClient) => {
  await tx.player.createMany({ data: Object.values(players) });
  await tx.group.createMany({ data: Object.values(groups) });
  await tx.playerToGroup.createMany({ data: playersToGroups });
  await tx.year.createMany({ data: Object.values(years) });
  await tx.category.createMany({ data: Object.values(categories) });
  await tx.yearToCategory.createMany({ data: yearsToCategories });
  await tx.film.createMany({ data: Object.values(films) });
  await tx.nomination.createMany({ data: nominations });
  await tx.bet.createMany({ data: bets });
};

const moveSequencesPastSeededIds = async (tx: Prisma.TransactionClient) => {
  for (const table of ['players', 'groups', 'nominations', 'bets']) {
    await tx.$queryRawUnsafe(
      `SELECT setval(pg_get_serial_sequence('${table}', 'id'), MAX(id)) FROM ${table}`
    );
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
      await insertData(tx);
      await moveSequencesPastSeededIds(tx);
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
