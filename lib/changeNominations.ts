import { getYear } from '@/services/prisma';
import { getCategoryWithNominationsForYear } from '@/services/prisma/categories';
import {
  createNominations,
  deleteNominationWithBets,
  updateNomination
} from '@/services/prisma/nominations';
import { getGenericErrorMessage, getStatusMessage } from '@/utils/statusMessages';

import type { Bet, Nomination } from '@/types/nominations';
import type { StatusMessage } from '@/types/utilityTypes';

export const addingLockedMessage =
  'Nominations can only be added while betting is open.';

type NewNomination = Pick<
  Nomination,
  'year' | 'category' | 'film' | 'nominee'
>;

const isAlreadyNominated = async (
  nomination: NewNomination & { id?: number }
) => {
  const category = await getCategoryWithNominationsForYear(
    nomination.category,
    nomination.year
  );

  return !!category?.nominations.some(
    ({ id, film, nominee }) =>
      id !== nomination.id &&
      film === nomination.film &&
      nominee.trim() === nomination.nominee
  );
};

const getDuplicateMessage = () =>
  getStatusMessage(
    'error',
    'The same film and nominee cannot be nominated twice.'
  );

export const saveAddedNomination = async (
  nomination: NewNomination
): Promise<StatusMessage> => {
  const year = await getYear(nomination.year);
  if (!year?.categories.includes(nomination.category)) {
    return getGenericErrorMessage();
  }
  if (!year.bettingOpen) {
    return getStatusMessage('error', addingLockedMessage);
  }
  if (await isAlreadyNominated(nomination)) return getDuplicateMessage();

  try {
    await createNominations([{ ...nomination, won: false, decided: false }]);
  } catch (error) {
    console.log(error);
    return getGenericErrorMessage();
  }

  return getStatusMessage('success', 'Nomination added.');
};

export const saveEditedNomination = async (
  nomination: Nomination,
  changes: Pick<Nomination, 'film' | 'nominee'>
): Promise<StatusMessage> => {
  const year = await getYear(nomination.year);
  if (!year?.bettingOpen && changes.film !== nomination.film) {
    return getStatusMessage(
      'error',
      "A nomination's film can only be changed while betting is open."
    );
  }
  if (await isAlreadyNominated({ ...nomination, ...changes })) {
    return getDuplicateMessage();
  }

  try {
    await updateNomination(nomination.id, {
      filmId: changes.film,
      nominee: changes.nominee
    });
  } catch (error) {
    console.log(error);
    return getGenericErrorMessage();
  }

  return getStatusMessage('success', 'Nomination saved.');
};

export const deleteSavedNomination = async (
  nomination: Nomination
): Promise<{ statusMessage: StatusMessage; deletedBets: Bet[] }> => {
  const year = await getYear(nomination.year);
  if (!year?.bettingOpen) {
    return {
      statusMessage: getStatusMessage(
        'error',
        'Nominations can only be removed while betting is open.'
      ),
      deletedBets: []
    };
  }

  try {
    return {
      deletedBets: await deleteNominationWithBets(nomination.id),
      statusMessage: getStatusMessage('success', 'Nomination removed.')
    };
  } catch (error) {
    console.log(error);
    return { statusMessage: getGenericErrorMessage(), deletedBets: [] };
  }
};
