import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { prismaMap } from '@/services/maps/prismaMap';
import { YEARS_CACHE_KEY } from '@/lib/cacheTags';
import type { Nullable } from '@/types/utilityTypes';
import type { BaseYear, Year } from '@/types/nominations';
import prisma from '@/lib/prisma';

export const getYear = cache(async (year: number): Promise<Nullable<Year>> => {
  console.log(`Finding year ${year}`);
  const result = await prisma.year.findUnique({
    where: {
      year: year
    },
    include: {
      nominations: {
        orderBy: {
          id: 'asc'
        }
      },
      yearsCategories: true
    }
  });

  if (result) {
    return prismaMap.year.fromPrisma(result);
  } else {
    return null;
  }
});

export const getYears = unstable_cache(
  cache(async (): Promise<BaseYear[]> => {
    console.log('Getting years');
    const result = await prisma.year.findMany({
      orderBy: [
        {
          year: 'desc'
        }
      ]
    });

    if (result.length === 0) {
      return [];
    } else {
      return result.map((year) => prismaMap.baseYear.fromPrisma(year));
    }
  }),
  ['services/prisma/years:getYears'],
  { tags: [YEARS_CACHE_KEY] }
);

export const connectCategoryToYear = async (
  category: string,
  year: number
): Promise<boolean> => {
  console.log(`Connecting category ${category} to year ${year}`);
  const result = await prisma.yearToCategory.create({
    data: {
      categories: {
        connect: {
          slug: category
        }
      },
      years: {
        connect: {
          year: year
        }
      }
    }
  });

  if (result) {
    return true;
  } else {
    return false;
  }
};

export const closeYear = async (year: number): Promise<boolean> => {
  console.log(`Closing year ${year}`);
  const result = await prisma.year.update({
    where: {
      year: year
    },
    data: {
      bettingOpen: false,
      awardsFinished: true
    }
  });

  if (result) {
    return true;
  } else {
    return false;
  }
};

export const closeBetting = async (year: number): Promise<boolean> => {
  console.log(`Closing betting ${year}`);
  const result = await prisma.year.update({
    where: {
      year: year
    },
    data: {
      bettingOpen: false
    }
  });

  if (result) {
    return true;
  } else {
    return false;
  }
};

export const createYear = async (
  year: number,
  name: string,
  date: Date,
  bettingOpen: boolean,
  awardsFinished: boolean,
  categories: string[]
): Promise<boolean> => {
  console.log(`Creating year ${year}`);
  
  try {
    // Create the year
    const result = await prisma.year.create({
      data: {
        year: year,
        name: name,
        date: date,
        bettingOpen: bettingOpen,
        awardsFinished: awardsFinished
      }
    });

    if (!result) {
      return false;
    }

    // Connect all selected categories to the year
    await Promise.all(
      categories.map((category) => connectCategoryToYear(category, year))
    );

    return true;
  } catch (error) {
    console.error('Error creating year:', error);
    return false;
  }
};
