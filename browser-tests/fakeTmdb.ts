export const fakeTmdbPort = 3401;
export const fakeTmdbUrl = `http://localhost:${fakeTmdbPort}`;

export const fakeFilm = {
  id: 9001,
  imdb_id: 'fake-tmdb-film-1',
  title: 'The Clockmaker’s Picnic',
  release_date: '2025-06-20',
  poster_path: '/clockmakers-picnic.svg'
};

export const fakeFilmAddedByImdbId = {
  id: 9002,
  imdb_id: 'fake-tmdb-film-2',
  title: 'A Ladder for the Moon',
  release_date: '2025-02-14',
  poster_path: '/ladder-for-the-moon.svg'
};

export const fakeFilms = [fakeFilm, fakeFilmAddedByImdbId];

export const fakeFilmWithoutDetails = {
  id: 9003,
  title: 'The Vanishing Reel',
  release_date: '2025-09-05'
};
