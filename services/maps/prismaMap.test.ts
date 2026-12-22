import { prismaMap } from './prismaMap';

const databaseFilm = {
  imdbId: 'tt0000001',
  name: 'The Paper Lighthouse',
  releaseDate: null
};

describe('film from the database', () => {
  it('has no poster when its poster URL is null', () => {
    const film = prismaMap.film.fromPrisma({ ...databaseFilm, posterUrl: null });

    expect(film.poster).toBeNull();
  });

  it('keeps its poster URL', () => {
    const film = prismaMap.film.fromPrisma({
      ...databaseFilm,
      posterUrl: 'https://posters.test/w342/lighthouse.jpg'
    });

    expect(film.poster).toBe('https://posters.test/w342/lighthouse.jpg');
  });
});
