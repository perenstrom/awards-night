import { cache } from 'react';
import { cacheUntilTagCleared } from '@/lib/cacheUntilTagCleared';
import {
  FILMS_CACHE_KEY,
  NOMINATIONS_CACHE_KEY,
  YEAR_CACHE_KEY,
  tags
} from '@/lib/cacheTags';
import {
  getCategories,
  getFilm,
  getYear as prismaGetYear,
  getYears
} from '@/services/prisma';
import { getNomination } from '@/services/prisma/nominations';
import {
  NormalizedCategories,
  NormalizedFilms,
  NormalizedNominations,
  // Year,
  NominationData
} from '@/types/nominations';
import { Nullable } from '@/types/utilityTypes';
import { calculateCompletedCategories } from '@/utils/nominations';

const getYear = async (year: number) => {
  'use cache';
  cacheUntilTagCleared(YEAR_CACHE_KEY, tags.years, tags.year(year));

  return prismaGetYear(year);
};

const getNominations = async (nominationIDs: number[], year: number) => {
  'use cache';
  cacheUntilTagCleared(
    NOMINATIONS_CACHE_KEY,
    tags.nominations,
    tags.year(year)
  );

  const unfilteredNominations = await Promise.all(
    nominationIDs.map((nom) => getNomination(nom))
  );

  return unfilteredNominations.filter((n) => !!n);
};

const getFilms = async (ids: string[]) => {
  'use cache';
  cacheUntilTagCleared(FILMS_CACHE_KEY, tags.films);

  const films = await Promise.all(ids.map((id) => getFilm(id)));
  return films.filter((f) => !!f);
};

export const getNominationData = cache(
  async (year: number): Promise<Nullable<NominationData>> => {
    const yearData = await getYear(year);
    if (!yearData) return null;

    const categories = await getCategories(yearData.categories);
    const normalizedCategories: NormalizedCategories = {};
    categories.forEach((c) => {
      normalizedCategories[c.slug] = c;
    });

    const nominations = await getNominations(yearData.nominations, year);

    const normalizedNominations: NormalizedNominations = {};
    nominations.forEach((n) => {
      if (!n) return;
      normalizedNominations[n.id] = n;
      normalizedCategories[n.category].nominations.push(n.id);
    });

    const filmsToFetch = nominations
      .map((n) => n.film)
      .sort((a, b) => b.localeCompare(a));
    const films = await getFilms(filmsToFetch);

    const normalizedFilms: NormalizedFilms = {};
    films.forEach((f) => (normalizedFilms[f.imdbId] = f));

    // Add decided property
    categories.forEach((category) => {
      const decided = category.nominations.some(
        (nominationId) => normalizedNominations[nominationId].decided
      );

      const sortedNominations = category.nominations.sort((a, b) =>
        normalizedFilms[normalizedNominations[a].film].name.localeCompare(
          normalizedFilms[normalizedNominations[b].film].name
        )
      );
      category.nominations = sortedNominations;

      category.decided = decided;
      normalizedCategories[category.slug].decided = decided;
    });

    const meta = {
      completedCategories: calculateCompletedCategories(
        Object.values(normalizedCategories),
        normalizedNominations
      )
    };

    return {
      year: yearData,
      categories: normalizedCategories,
      films: normalizedFilms,
      nominations: normalizedNominations,
      meta: meta
    };
  }
);

export const getAllNominationData = async (): Promise<NominationData[]> => {
  const years = await getYears();
  const nominationData = await Promise.all(
    years.map((year) => getNominationData(year.year))
  );
  return nominationData.filter((data) => data != null);
};
