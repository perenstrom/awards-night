import { cache } from 'react';
import { Nomination as PrismaNomination, Prisma } from '@prisma/generated';
import { prismaMap } from '@/services/maps/prismaMap';
import type { Bet, Nomination } from '@/types/nominations';
import type { PartialBy } from '@/types/utilityTypes';
import prisma from '@/lib/prisma';

export const createNominations = async (
  nominations: PartialBy<Nomination, 'id'>[]
): Promise<boolean> => {
  console.log('Creating nominations');
  const formattedNominations = nominations.map(prismaMap.nomination.toPrisma);

  const result = await prisma.nomination.createMany({
    data: formattedNominations
  });

  if (result.count > 0) {
    return true;
  } else {
    return false;
  }
};

export const createNominationsInEmptyCategories = async (
  year: number,
  nominations: Omit<Nomination, 'id'>[]
) => {
  console.log('Creating nominations in categories without any');
  return prisma.$transaction(async (tx) => {
    // The lock makes another import, or closing the betting, wait until this one is done.
    const [lockedYear] = await tx.$queryRaw<{ betting_open: boolean }[]>`
      SELECT betting_open FROM years WHERE year = ${year} FOR UPDATE
    `;
    if (!lockedYear?.betting_open) return null;

    const existingNominations = await tx.nomination.findMany({
      where: {
        yearId: year,
        categoryId: { in: nominations.map(({ category }) => category) }
      },
      distinct: ['categoryId'],
      select: { categoryId: true }
    });
    const skippedCategories = existingNominations.map(
      ({ categoryId }) => categoryId
    );
    const newNominations = nominations.filter(
      ({ category }) => !skippedCategories.includes(category)
    );

    const { count: linkedCount } = await tx.yearToCategory.createMany({
      data: newNominations.map(({ category }) => ({
        yearId: year,
        categoryId: category
      })),
      skipDuplicates: true
    });
    const { count: nominationCount } = await tx.nomination.createMany({
      data: newNominations.map(prismaMap.nomination.toPrisma)
    });

    return { nominationCount, linkedCount, skippedCategories };
  });
};

export const getNomination = cache(
  async (nomination: number): Promise<Nomination | null> => {
    console.log('Finding single nomination: ', nomination);
    const result = await prisma.nomination.findUnique({
      where: {
        id: nomination
      }
    });

    if (result) {
      return prismaMap.nomination.fromPrisma(result);
    } else {
      return null;
    }
  }
);

export const getNominations = cache(
  async (nominations: number[]): Promise<Nomination[]> => {
    console.log('Finding nominations');
    const result = await prisma.nomination.findMany({
      where: {
        id: { in: nominations }
      }
    });

    if (result.length === 0) {
      return [];
    } else {
      return result.map((nom) => prismaMap.nomination.fromPrisma(nom));
    }
  }
);

export const updateNomination = async (
  nominationId: number,
  nomination: Partial<PrismaNomination>
): Promise<Nomination> => {
  console.log('Updating nomination');
  try {
    const updatedNomination = await prisma.nomination.update({
      where: {
        id: nominationId
      },
      data: nomination
    });

    return prismaMap.nomination.fromPrisma(updatedNomination);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      console.log(error.message);
    }
    throw error;
  }
};

export const deleteNominationWithBets = async (
  nominationId: number
): Promise<Bet[]> => {
  console.log('Deleting nomination and its bets');
  return prisma.$transaction(async (tx) => {
    const bets = await tx.bet.findMany({ where: { nominationId } });
    await tx.bet.deleteMany({
      where: { id: { in: bets.map((bet) => bet.id) } }
    });
    await tx.nomination.delete({ where: { id: nominationId } });

    return bets.map((bet) => prismaMap.bet.fromPrisma(bet));
  });
};
