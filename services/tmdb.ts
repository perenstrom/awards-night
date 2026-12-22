import { cache } from 'react';
import { ExternalFilm, TmdbFilmResult } from '@/types/nominations';
import { Nullable } from '@/types/utilityTypes';
import { MovieDetails, MovieResult, MovieSearchResults } from './tmdb.types';

export const getFilm = cache(
  (tmdbId: string): Promise<Nullable<ExternalFilm>> => {
    return fetch(
      `${process.env.TMDB_BASE_URL}/movie/${tmdbId}?api_key=${process.env.TMDB_API_KEY}&language=en-US`
    )
      .then((response) => response.json())
      .then((data) => {
        if (data.success === false) {
          console.warn(data);
          return null;
        } else {
          return formatTmdbFilm(data);
        }
      })
      .catch((error) => {
        console.warn(`Failed to fetch movie details for ${tmdbId}, ${error}`);
        throw error;
      });
  }
);

export const getFilmByImdb = (
  imdbId: string
): Promise<Nullable<ExternalFilm>> => getFilm(imdbId);

export const searchFilms = (
  searchString: string,
  releaseYear?: number
): Promise<TmdbFilmResult[]> => {
  const query = encodeURIComponent(searchString);
  const yearFilter = releaseYear ? `&primary_release_year=${releaseYear}` : '';

  return fetch(
    `${process.env.TMDB_BASE_URL}/search/movie?api_key=${process.env.TMDB_API_KEY}&language=en-US&query=${query}${yearFilter}`
  )
    .then((response) => response.json())
    .then((data: MovieSearchResults) => {
      return data.results.map((filmResponse) =>
        formatTmdbSearchResult(filmResponse)
      );
    })
    .catch((error) => {
      console.warn(
        `Failed to fetch search results for "${searchString}", ${error}`
      );
      throw error;
    });
};

const formatTmdbFilm = (film: MovieDetails): ExternalFilm => ({
  imdbId: film.imdb_id || '',
  name: film.title || '',
  poster: film.poster_path
    ? `${process.env.TMDB_POSTER_BASE_URL}${film.poster_path}`
    : null,
  releaseDate: film.release_date
});

const formatTmdbSearchResult = (film: MovieResult): TmdbFilmResult => ({
  tmdbId: film.id,
  name: film.title,
  releaseDate: film.release_date
});
