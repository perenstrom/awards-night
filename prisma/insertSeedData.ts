import type { Prisma } from '@prisma/generated';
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

export const insertSeedData = async (tx: Prisma.TransactionClient) => {
  await insertData(tx);
  await moveSequencesPastSeededIds(tx);
};
