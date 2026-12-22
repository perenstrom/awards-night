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

export const fakeImportedFilm = {
  id: 9004,
  imdb_id: 'fake-tmdb-film-4',
  title: 'Salt & Cinder #2',
  release_date: '2002-10-04',
  poster_path: '/salt-and-cinder-2.svg'
};

export const fakeRemakeOutsideWindow = {
  id: 9005,
  imdb_id: 'fake-tmdb-film-5',
  title: 'Salt & Cinder #2: The Remake',
  release_date: '2019-10-04',
  poster_path: '/salt-and-cinder-2-remake.svg'
};

export const fakeFilms = [
  fakeFilm,
  fakeFilmAddedByImdbId,
  fakeRemakeOutsideWindow,
  fakeImportedFilm
];

export const fakeFilmWithoutDetails = {
  id: 9003,
  title: 'The Vanishing Reel',
  release_date: '2025-09-05'
};
