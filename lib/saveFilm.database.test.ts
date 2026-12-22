import prisma from '@/lib/prisma';
import { films } from '@/prisma/seedData';
import { saveFilmByTmdbId } from './saveFilm';

const respondWith = (details: Record<string, unknown>) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json(details))
  );

afterEach(() => vi.unstubAllGlobals());

describe('saveFilmByTmdbId', () => {
  it('returns the film it added, with its IMDb ID', async () => {
    respondWith({
      imdb_id: 'tt0000001',
      title: 'Salt & Cinder',
      release_date: '2025-05-12'
    });

    expect(await saveFilmByTmdbId('1')).toEqual({
      statusMessage: { severity: 'success', message: 'Salt & Cinder added.' },
      film: {
        imdbId: 'tt0000001',
        name: 'Salt & Cinder',
        poster: null,
        releaseDate: 'Mon May 12 2025'
      }
    });
    expect(
      await prisma.film.count({ where: { imdbId: 'tt0000001' } })
    ).toBe(1);
  });

  it('returns the film that was already added', async () => {
    respondWith({ imdb_id: films.ferry.imdbId, title: 'Another name' });

    expect(await saveFilmByTmdbId('1')).toMatchObject({
      statusMessage: {
        severity: 'info',
        message: 'The Last Ferry to Nowhere is already added.'
      },
      film: {
        imdbId: films.ferry.imdbId,
        name: 'The Last Ferry to Nowhere'
      }
    });
  });

  it('returns no film when TMDB has none', async () => {
    respondWith({ success: false });

    expect(await saveFilmByTmdbId('1')).toEqual({
      statusMessage: {
        severity: 'error',
        message: "Couldn't get movie details from TMDb for 1."
      },
      film: null
    });
  });
});
