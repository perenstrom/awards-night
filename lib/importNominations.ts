import { getYear } from '@/services/prisma';
import {
  getCategories,
  getCategoriesWithNominationsForYear
} from '@/services/prisma/categories';
import { getFilm, getFilms } from '@/services/prisma/films';
import { createNominationsInEmptyCategories } from '@/services/prisma/nominations';
import { getFilm as getFilmFromTmdb, searchFilms } from '@/services/tmdb';
import { isEligibleFilm } from '@/utils/films';
import { mapInBatches } from '@/utils/mapInBatches';
import { normalizeText, parseNominations } from '@/utils/parseNominations';
import { getGenericErrorMessage } from '@/utils/statusMessages';

import type {
  FilmMatch,
  ImportedNomination,
  ImportPreviewResult,
  ImportSaveResult
} from '@/types/nominationImport';
import type { Film, TmdbFilmResult } from '@/types/nominations';
import { addingLockedMessage } from './changeNominations';
import { saveFilm } from './saveFilm';

// A whole year's titles at once could exceed TMDB's rate limit.
const tmdbBatchSize = 8;

const unique = <T>(values: T[]) => [...new Set(values)];

export const findFilmDetails = async (
  imdbOrTmdbId: string
): Promise<Film | null> => {
  const savedFilm = await getFilm(imdbOrTmdbId);
  if (savedFilm) return savedFilm;

  const film = await getFilmFromTmdb(encodeURIComponent(imdbOrTmdbId));
  return film?.imdbId ? film : null;
};

const hasName =
  (title: string) =>
  ({ name }: { name: string }) =>
    normalizeText(name) === normalizeText(title);

const searchCandidates = async (
  title: string,
  year: number
): Promise<TmdbFilmResult[]> => {
  const candidates = await searchFilms(title);
  const hasEligibleNamesake = candidates.some(
    (film) => hasName(title)(film) && isEligibleFilm(film, year)
  );
  if (hasEligibleNamesake) return candidates;

  const candidatesByYear = await Promise.all(
    [year, year - 1, year - 2].map((releaseYear) =>
      searchFilms(title, releaseYear)
    )
  );
  const allCandidates = [...candidates, ...candidatesByYear.flat()];
  return [
    ...new Map(allCandidates.map((film) => [film.tmdbId, film])).values()
  ];
};

const matchTitle = async (
  title: string,
  year: number,
  savedFilms: Film[]
): Promise<FilmMatch> => {
  const isEligible = (film: { releaseDate?: string }) =>
    isEligibleFilm(film, year);

  const sameNameFilms = savedFilms.filter(hasName(title));
  const savedFilm = sameNameFilms.find(isEligible) ?? sameNameFilms[0];
  if (savedFilm) {
    return { title, film: savedFilm, candidates: [], searchFailed: false };
  }

  let candidates: TmdbFilmResult[] = [];
  try {
    candidates = await searchCandidates(title, year);
    const eligible = candidates.filter(isEligible);
    const best = eligible.find(hasName(title)) ?? eligible[0];
    const film = best ? await findFilmDetails(String(best.tmdbId)) : null;
    return { title, film, candidates, searchFailed: false };
  } catch {
    return { title, film: null, candidates, searchFailed: true };
  }
};

export const previewImport = async (
  year: number,
  text: string
): Promise<ImportPreviewResult> => {
  const fullYear = await getYear(year);
  if (!fullYear?.bettingOpen) {
    return { status: 'failed', message: addingLockedMessage };
  }

  const parsed = parseNominations(text, await getCategories([]));
  if (!parsed.success) return { status: 'invalid', errors: parsed.errors };

  const categories = await getCategoriesWithNominationsForYear(
    unique(parsed.rows.map(({ categorySlug }) => categorySlug)),
    year
  );
  const skippedCategories = categories
    .filter(({ nominations }) => nominations.length > 0)
    .map(({ category }) => category.slug);

  const titles = new Map<string, string>();
  const rows = parsed.rows
    .filter(({ categorySlug }) => !skippedCategories.includes(categorySlug))
    .map((row) => {
      const key = normalizeText(row.title);
      const title = titles.get(key) ?? row.title;
      titles.set(key, title);
      return { ...row, title };
    });

  const savedFilms = await getFilms([]);
  const filmMatches = await mapInBatches(
    [...titles.values()],
    tmdbBatchSize,
    (title) => matchTitle(title, year, savedFilms)
  );

  return {
    status: 'ready',
    preview: { year, rows, filmMatches, skippedCategories }
  };
};

const findDuplicate = (nominations: ImportedNomination[]) => {
  const keys = nominations.map(({ categorySlug, filmImdbId, nominee }) =>
    JSON.stringify([categorySlug, filmImdbId, nominee])
  );
  return nominations.find((_, index) => keys.indexOf(keys[index]) !== index);
};

const addMissingFilms = async (imdbIds: string[]) => {
  const results = await mapInBatches(imdbIds, tmdbBatchSize, saveFilm);
  return results.find(({ film }) => !film)?.statusMessage.message;
};

export const saveImport = async (
  year: number,
  importedNominations: ImportedNomination[]
): Promise<{ result: ImportSaveResult; hasLinkedCategories: boolean }> => {
  const refuse = (message: string) => ({
    result: { success: false as const, message },
    hasLinkedCategories: false
  });

  const fullYear = await getYear(year);
  if (!fullYear?.bettingOpen) return refuse(addingLockedMessage);

  const nominations = importedNominations.map((nomination) => ({
    ...nomination,
    nominee: nomination.nominee?.trim() ?? ''
  }));
  const duplicate = findDuplicate(nominations);
  if (duplicate) {
    const [category] = await getCategories([duplicate.categorySlug]);
    return refuse(
      `The same film and nominee cannot be nominated twice in ${category?.name ?? duplicate.categorySlug}.`
    );
  }

  const filmError = await addMissingFilms(
    unique(nominations.map(({ filmImdbId }) => filmImdbId))
  );
  if (filmError) return refuse(filmError);

  try {
    const created = await createNominationsInEmptyCategories(
      year,
      nominations.map(({ categorySlug, filmImdbId, nominee }) => ({
        year,
        category: categorySlug,
        film: filmImdbId,
        nominee,
        won: false,
        decided: false
      }))
    );
    if (!created) return refuse(addingLockedMessage);

    const { nominationCount, skippedCategories, linkedCount } = created;
    const categories = unique(
      nominations.map(({ categorySlug }) => categorySlug)
    );

    return {
      result: {
        success: true,
        nominationCount,
        savedCategories: categories.filter(
          (category) => !skippedCategories.includes(category)
        ),
        skippedCategories: categories.filter((category) =>
          skippedCategories.includes(category)
        )
      },
      hasLinkedCategories: linkedCount > 0
    };
  } catch (error) {
    console.error(error);
    return refuse(getGenericErrorMessage().message);
  }
};
