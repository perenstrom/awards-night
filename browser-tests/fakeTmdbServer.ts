import { createServer } from 'node:http';
import { fakeFilms, fakeFilmWithoutDetails, fakeTmdbPort } from './fakeTmdb';

const poster =
  '<svg xmlns="http://www.w3.org/2000/svg" width="342" height="513"><rect width="100%" height="100%" fill="seagreen"/></svg>';

const search = (query: string) =>
  [...fakeFilms, fakeFilmWithoutDetails].filter(({ title }) =>
    title.toLowerCase().includes(query.toLowerCase())
  );

createServer((request, response) => {
  const { pathname, searchParams } = new URL(
    request.url ?? '/',
    'http://localhost'
  );

  const sendJson = (status: number, body: object) =>
    response
      .writeHead(status, { 'Content-Type': 'application/json' })
      .end(JSON.stringify(body));

  if (pathname === '/3/search/movie') {
    return sendJson(200, { results: search(searchParams.get('query') ?? '') });
  }

  const film = fakeFilms.find(({ id, imdb_id }) =>
    [`/3/movie/${id}`, `/3/movie/${imdb_id}`].includes(pathname)
  );
  if (film) return sendJson(200, film);

  const hasPoster = fakeFilms.some(
    ({ poster_path }) => pathname === `/t/p/w342${poster_path}`
  );
  if (hasPoster) {
    return response
      .writeHead(200, { 'Content-Type': 'image/svg+xml' })
      .end(poster);
  }

  return sendJson(404, { success: false });
}).listen(fakeTmdbPort);
