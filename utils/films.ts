import type { Film } from '@/types/nominations';

export const isEligibleFilm = (
  { releaseDate }: Pick<Film, 'releaseDate'>,
  year: number
) => {
  if (!releaseDate) return false;

  const releaseYear = new Date(releaseDate).getFullYear();
  return releaseYear <= year && releaseYear >= year - 2;
};

export const getEligibleFilms = (films: Film[], year: number) =>
  films.filter((film) => isEligibleFilm(film, year));
