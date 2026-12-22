import type { Film } from '@/types/nominations';

export const getEligibleFilms = (films: Film[], year: number) =>
  films.filter((film) => {
    if (!film.releaseDate) return false;

    const releaseYear = new Date(film.releaseDate).getFullYear();
    return releaseYear <= year && releaseYear >= year - 2;
  });
