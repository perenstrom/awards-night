'use server';

import { updateTag } from 'next/cache';
import { isAdmin } from '@/lib/authorization';
import { saveFilm, saveFilmByTmdbId } from '@/lib/saveFilm';
import { saveNominations } from '@/lib/saveNominations';
import {
  deleteSavedNomination,
  saveAddedNomination,
  saveEditedNomination
} from '@/lib/changeNominations';
import {
  findFilmDetails,
  previewImport,
  saveImport
} from '@/lib/importNominations';
import { searchFilms as searchFilmsTmdb } from '@/services/tmdb';
import type { ImportedNomination } from '@/types/nominationImport';
import { BaseYear, TmdbFilmResult } from '@/types/nominations';
import { Maybe, Nullable, StatusMessage } from '@/types/utilityTypes';
import { ERROR_CODES, getError } from '@/utils/errors';
import { createError, createSuccess } from '@/utils/maybeHelper';
import { tags } from '@/lib/cacheTags';
import {
  getNomination,
  updateNomination
} from '@/services/prisma/nominations';
import { getGenericErrorMessage, getStatusMessage } from '@/utils/statusMessages';
import {
  getCategoriesWithNominationsForYear,
  getCategoryWithNominationsForYear
} from '@/services/prisma/categories';
import {
  addPlayerToGroup as addPlayerToGroupPrisma,
  createGroup as createGroupPrisma,
  deleteGroup as deleteGroupPrisma,
  removePlayerFromGroup as removePlayerFromGroupPrisma
} from '@/services/prisma/groups';
import {
  closeYear as closeYearPrisma,
  closeBetting as closeBettingPrisma,
  createYear as createYearPrisma,
  getYear
} from '@/services/prisma/years';

export const createFilm = async (
  previousState: StatusMessage | null | undefined,
  formData: FormData
) => {
  if (!(await isAdmin())) return;

  const imdb = formData.get('imdbId') as string;
  if (!imdb) return;

  const { statusMessage } = await saveFilm(imdb);
  updateTag(tags.films);

  return statusMessage;
};

export const createFilmByTmdb = async (
  previousState: StatusMessage | null | undefined,
  formData: FormData
) => {
  if (!(await isAdmin())) return;

  const tmdbId = formData.get('tmdbId') as string;
  if (!tmdbId) return;

  const { statusMessage } = await saveFilmByTmdbId(tmdbId);
  updateTag(tags.films);

  return statusMessage;
};

export const searchFilms = async (
  previousState: Maybe<TmdbFilmResult[]> | undefined | null,
  formData: FormData
) => {
  if (!(await isAdmin())) return;

  const query = formData.get('filmQuery') as string;
  if (!query) return;

  try {
    const result = await searchFilmsTmdb(query);
    return createSuccess(result);
  } catch {
    return createError(getError(ERROR_CODES.TMDB_SEARCH_ERROR));
  }
};

export const createNominations = async (
  previousState: StatusMessage | null | undefined,
  formData: FormData
) => {
  if (!(await isAdmin())) return;

  const rawYear = formData.get('year') as string;
  const category = formData.get('category') as string;
  const films = formData.getAll('films') as string[];
  const nominees = formData.getAll('nominees') as string[];

  if (!category || !rawYear || !films || !nominees) return;
  const year = parseInt(rawYear, 10);

  const result = await saveNominations({
    category,
    year,
    films,
    nominees
  });

  updateTag(tags.year(year));
  return result;
};

export const previewNominationImport = async (year: number, text: string) => {
  if (!(await isAdmin())) return;

  return previewImport(year, text);
};

export const findFilm = async (imdbOrTmdbId: string) => {
  if (!(await isAdmin())) return;

  return findFilmDetails(imdbOrTmdbId);
};

export const importNominations = async (
  year: number,
  nominations: ImportedNomination[]
) => {
  if (!(await isAdmin())) return;

  const { result, hasLinkedCategories } = await saveImport(year, nominations);

  updateTag(tags.films);
  if (result.success && result.nominationCount > 0) updateTag(tags.year(year));
  if (hasLinkedCategories) updateTag(tags.categories);

  return result;
};

export const addNomination = async (
  previousState: Nullable<StatusMessage>,
  formData: FormData
) => {
  if (!(await isAdmin())) return;

  const rawYear = formData.get('year') as string;
  const category = formData.get('category') as string;
  const film = formData.get('film') as string;
  const nominee = ((formData.get('nominee') as string) ?? '').trim();
  if (!rawYear || !category || !film) return;
  const year = parseInt(rawYear, 10);

  const result = await saveAddedNomination({ year, category, film, nominee });
  if (result.severity === 'success') updateTag(tags.year(year));

  return result;
};

export const editNomination = async (
  previousState: Nullable<StatusMessage>,
  formData: FormData
) => {
  if (!(await isAdmin())) return;

  const rawNominationId = formData.get('nominationId') as string;
  const film = formData.get('film') as string | null;
  const nominee = formData.get('nominee') as string | null;
  if (!rawNominationId || nominee === null) return;

  const nomination = await getNomination(parseInt(rawNominationId, 10));
  if (!nomination) return getGenericErrorMessage();

  const result = await saveEditedNomination(nomination, {
    film: film || nomination.film,
    nominee: nominee.trim()
  });
  if (result.severity === 'success') updateTag(tags.year(nomination.year));

  return result;
};

export const removeNomination = async (
  previousState: Nullable<StatusMessage>,
  formData: FormData
) => {
  if (!(await isAdmin())) return;

  const rawNominationId = formData.get('nominationId') as string;
  if (!rawNominationId) return;

  const nomination = await getNomination(parseInt(rawNominationId, 10));
  if (!nomination) return getGenericErrorMessage();

  const { statusMessage, deletedBets } =
    await deleteSavedNomination(nomination);
  if (statusMessage.severity === 'success') {
    updateTag(tags.year(nomination.year));
    updateTag(tags.betsForYear(nomination.year));
    deletedBets.forEach((bet) => updateTag(tags.betsForPlayer(bet.player)));
  }

  return statusMessage;
};

export const setNominationsCount = async (
  previousState: number | null | undefined,
  formData: FormData
) => {
  if (!(await isAdmin())) return;

  const nominationCount = formData.get('nominationCount') as string;
  if (!nominationCount) return 5;

  return parseInt(nominationCount, 10);
};

const isInCeremony = (year: BaseYear) =>
  !year.bettingOpen && !year.awardsFinished;

export const setWinner = async (formData: FormData) => {
  if (!(await isAdmin())) return;

  const rawNominationId = formData.get('nominationId') as string;
  if (!rawNominationId) return;
  const nominationId = parseInt(rawNominationId, 10);

  const nomination = await getNomination(nominationId);
  if (!nomination) return;

  const year = await getYear(nomination.year);
  if (!year || !isInCeremony(year)) return;

  const category = await getCategoryWithNominationsForYear(
    nomination.category,
    nomination.year
  );
  if (!category) return;

  const relatedNominations = category.nominations.filter(
    (n) => n.id !== nominationId
  );

  if (nomination.won) {
    console.log('Toggling off winner');
    // Nomination is currently a winner - toggle it off
    // Check if there are other winners remaining in the category
    const otherWinners = category.nominations.filter(
      (n) => n.won && n.id !== nominationId
    );
    
    if (otherWinners.length === 0) {
      // This is the last winner - set all nominations to undecided
      await Promise.all([
        updateNomination(nominationId, { won: false, decided: false }),
        ...relatedNominations.map((n) =>
          updateNomination(n.id, { decided: false })
        )
      ]);
    } else {
      // There are other winners - just toggle this one off
      await updateNomination(nominationId, { won: false });
    }
  } else {
    console.log('Toggling on winner');
    // Nomination is not a winner - toggle it on
    // Mark this nomination as winner and set all nominations as decided
    await Promise.all([
      updateNomination(nominationId, {
        won: true,
        decided: true
      }),
      ...relatedNominations.map((n) =>
        updateNomination(n.id, { decided: true })
      )
    ]);
  }

  updateTag(tags.year(nomination.year));
};

export const closeYear = async (formData: FormData) => {
  if (!(await isAdmin())) return;

  const rawYear = formData.get('year') as string;
  if (!rawYear) return;

  const year = await getYear(parseInt(rawYear, 10));
  if (!year || !isInCeremony(year)) return;

  const categories = await getCategoriesWithNominationsForYear(
    year.categories,
    year.year
  );
  const allCategoriesDecided = categories.every(({ nominations }) =>
    nominations.some((nomination) => nomination.won)
  );
  if (!allCategoriesDecided) return;

  await closeYearPrisma(year.year);

  updateTag(tags.year(year.year));
};

export const closeBetting = async (formData: FormData) => {
  if (!(await isAdmin())) return;

  const rawYear = formData.get('year') as string;
  if (!rawYear) return;

  const year = await getYear(parseInt(rawYear, 10));
  if (!year?.bettingOpen) return;

  await closeBettingPrisma(year.year);

  updateTag(tags.year(year.year));
};

export const revalidateTag = async (
  previousState: StatusMessage | null | undefined,
  formData: FormData
) => {
  if (!(await isAdmin())) return;

  const tag = formData.get('tag') as string;
  if (!tag) return;

  updateTag(tag);

  return getStatusMessage('info', `Tag ${tag} revalidated.`);
};

export const createGroup = async (
  previousState: StatusMessage | null | undefined,
  formData: FormData
) => {
  if (!(await isAdmin())) return;

  const rawName = formData.get('groupName') as string;
  const rawSlug = formData.get('groupSlug') as string;
  const rawOwnerId = formData.get('ownerId') as string;

  if (!rawName || !rawSlug || !rawOwnerId) {
    return getStatusMessage('error', 'Name, slug, and owner are required.');
  }

  const ownerId = parseInt(rawOwnerId, 10);
  if (isNaN(ownerId)) {
    return getStatusMessage('error', 'Invalid owner ID.');
  }

  try {
    await createGroupPrisma(rawName, rawSlug, ownerId);

    updateTag(tags.groups);
    return getStatusMessage(
      'success',
      `Group "${rawName}" created successfully.`
    );
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Failed to create group.';
    return getStatusMessage('error', errorMessage);
  }
};

const clearGroupMembershipTags = (playerId: number, groupId: number) => {
  updateTag(tags.groups);
  updateTag(tags.players);
  updateTag(tags.membersOfGroup(groupId));
  updateTag(tags.groupsForPlayer(playerId));
};

export const addPlayerToGroup = async (
  previousState: StatusMessage | null | undefined,
  formData: FormData
) => {
  if (!(await isAdmin())) return;

  const rawPlayerId = formData.get('playerId') as string;
  const rawGroupId = formData.get('groupId') as string;

  if (!rawPlayerId || !rawGroupId) return;

  try {
    const playerId = parseInt(rawPlayerId, 10);
    const groupId = parseInt(rawGroupId, 10);

    await addPlayerToGroupPrisma(playerId, groupId);

    clearGroupMembershipTags(playerId, groupId);
    return getStatusMessage('success', 'Player added to group.');
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Failed to add player to group.';

    // Handle the "already in group" case as info instead of error
    if (errorMessage.includes('already in this group')) {
      return getStatusMessage('info', errorMessage);
    }

    return getStatusMessage('error', errorMessage);
  }
};

export const removePlayerFromGroup = async (
  previousState: StatusMessage | null | undefined,
  formData: FormData
) => {
  if (!(await isAdmin())) return;

  const rawPlayerId = formData.get('playerId') as string;
  const rawGroupId = formData.get('groupId') as string;

  if (!rawPlayerId || !rawGroupId) return;

  try {
    const playerId = parseInt(rawPlayerId, 10);
    const groupId = parseInt(rawGroupId, 10);

    await removePlayerFromGroupPrisma(playerId, groupId);

    clearGroupMembershipTags(playerId, groupId);
    return getStatusMessage('success', 'Player removed from group.');
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : 'Failed to remove player from group.';
    return getStatusMessage('error', errorMessage);
  }
};

export const deleteGroup = async (
  previousState: StatusMessage | null | undefined,
  formData: FormData
) => {
  if (!(await isAdmin())) return;

  const rawGroupId = formData.get('groupId') as string;

  if (!rawGroupId) return;

  try {
    const groupId = parseInt(rawGroupId, 10);

    await deleteGroupPrisma(groupId);

    updateTag(tags.groups);
    return getStatusMessage('success', 'Group deleted successfully.');
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Failed to delete group.';
    return getStatusMessage('error', errorMessage);
  }
};

export const createYear = async (
  previousState: StatusMessage | null | undefined,
  formData: FormData
) => {
  if (!(await isAdmin())) return;

  const rawYear = formData.get('year') as string;
  const name = formData.get('name') as string;
  const rawDate = formData.get('date') as string;
  const categories = formData.getAll('categories') as string[];

  // Use default values for bettingOpen and awardsFinished
  const bettingOpen = true;
  const awardsFinished = false;

  // Validate required fields
  if (!rawYear || !name || !rawDate) {
    return getStatusMessage('error', 'Year, name, and date are required.');
  }

  // Parse and validate year
  const year = parseInt(rawYear, 10);
  if (isNaN(year) || year < 1900 || year > 2100) {
    return getStatusMessage('error', 'Year must be a valid number between 1900 and 2100.');
  }

  // Validate at least one category selected
  if (categories.length === 0) {
    return getStatusMessage('error', 'At least one category must be selected.');
  }

  // Check if year already exists
  const existingYear = await getYear(year);
  if (existingYear) {
    return getStatusMessage('error', `Year ${year} already exists.`);
  }

  // Parse date
  const date = new Date(rawDate);
  if (isNaN(date.getTime())) {
    return getStatusMessage('error', 'Invalid date format.');
  }

  try {
    const result = await createYearPrisma(
      year,
      name,
      date,
      bettingOpen,
      awardsFinished,
      categories
    );

    if (!result) {
      return getStatusMessage('error', 'Failed to create year.');
    }

    updateTag(tags.years);
    updateTag(tags.year(year));
    updateTag(tags.categories);

    return getStatusMessage('success', `Year ${year} created successfully.`);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Failed to create year.';
    return getStatusMessage('error', errorMessage);
  }
};
