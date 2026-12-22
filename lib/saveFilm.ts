import { Film } from '@/types/nominations';
import { Nullable, StatusMessage } from '@/types/utilityTypes';
import {
  getFilmByImdb as getFilmFromTmdbByImdbId,
  getFilm as getFilmFromTmdbByTmdbId
} from '@/services/tmdb';
import {
  getGenericErrorMessage,
  getStatusMessage
} from '@/utils/statusMessages';
import { createFilm, getFilm } from '@/services/prisma/films';

interface SaveFilmResult {
  statusMessage: StatusMessage;
  film: Nullable<Film>;
}

const withoutFilm = (statusMessage: StatusMessage): SaveFilmResult => ({
  statusMessage,
  film: null
});

const withoutDetails = (id: string) =>
  withoutFilm(
    getStatusMessage('error', `Couldn't get movie details from TMDb for ${id}.`)
  );

const alreadyAdded = (film: Film): SaveFilmResult => ({
  statusMessage: getStatusMessage('info', `${film.name} is already added.`),
  film
});

const addFilm = async (filmDetails: Film): Promise<SaveFilmResult> => {
  let savedFilm = null;
  try {
    savedFilm = await createFilm(filmDetails);
  } catch (error) {
    // Error in prisma call
    console.error(error);
    return withoutFilm(getGenericErrorMessage());
  }

  if (savedFilm) {
    // Film successfully saved
    return {
      statusMessage: getStatusMessage('success', `${savedFilm.name} added.`),
      film: savedFilm
    };
  } else {
    // Error in saving
    console.error('No film returned by save call');
    return withoutFilm(getGenericErrorMessage());
  }
};

export const saveFilm = async (imdbId: string): Promise<SaveFilmResult> => {
  let film: Nullable<Film>;
  try {
    film = await getFilm(imdbId);
  } catch (error) {
    // Prisma error
    console.error(error);
    return withoutFilm(getGenericErrorMessage());
  }

  if (!film) {
    // Film is not already in the system
    let filmDetails: Nullable<Film> = null;
    try {
      filmDetails = await getFilmFromTmdbByImdbId(imdbId);
    } catch (error) {
      // TMDb error
      console.error(error);
      return withoutFilm(getGenericErrorMessage());
    }

    if (!filmDetails) {
      // Couldn't fetch info from TMDb
      return withoutDetails(imdbId);
    }

    return addFilm(filmDetails);
  } else {
    // Film is already in the system
    return alreadyAdded(film);
  }
};

export const saveFilmByTmdbId = async (
  tmdbId: string
): Promise<SaveFilmResult> => {
  let filmDetails: Nullable<Film> = null;
  try {
    filmDetails = await getFilmFromTmdbByTmdbId(tmdbId);
  } catch {
    // Network error
    return withoutDetails(tmdbId);
  }

  if (!filmDetails) {
    // Couldn't fetch info from TMDb
    return withoutDetails(tmdbId);
  }

  let film: Nullable<Film>;
  try {
    film = await getFilm(filmDetails.imdbId);
  } catch (error) {
    // Prisma error
    console.error(error);
    return withoutFilm(getGenericErrorMessage());
  }

  if (!film) {
    // Film is not already in the system
    return addFilm(filmDetails);
  } else {
    // Film is already in the system
    return alreadyAdded(film);
  }
};
