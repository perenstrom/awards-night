import { createServer } from 'node:http';
import { fakeFilm, fakeTmdbPort } from './fakeTmdb';

const poster =
  '<svg xmlns="http://www.w3.org/2000/svg" width="342" height="513"><rect width="100%" height="100%" fill="seagreen"/></svg>';

const search = (query: string) =>
  fakeFilm.title.toLowerCase().includes(query.toLowerCase()) ? [fakeFilm] : [];

createServer((request, response) => {
  const { pathname, searchParams } = new URL(
    request.url ?? '/',
    'http://localhost'
  );

  const sendJson = (status: number, body: object) =>
    response
      .writeHead(status, { 'Content-Type': 'application/json' })
      .end(JSON.stringify(body));

  switch (pathname) {
    case '/3/search/movie':
      return sendJson(200, {
        results: search(searchParams.get('query') ?? '')
      });
    case `/3/movie/${fakeFilm.id}`:
    case `/3/movie/${fakeFilm.imdb_id}`:
      return sendJson(200, fakeFilm);
    case `/t/p/w342${fakeFilm.poster_path}`:
      return response
        .writeHead(200, { 'Content-Type': 'image/svg+xml' })
        .end(poster);
    default:
      return sendJson(404, { success: false });
  }
}).listen(fakeTmdbPort);
