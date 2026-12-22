import { getFilm } from './tmdb';

const respondWith = (details: Record<string, unknown>) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json({
        imdb_id: 'tt0000001',
        title: 'The Paper Lighthouse',
        release_date: '2023-05-12',
        ...details
      })
    )
  );

describe('film details from TMDB', () => {
  beforeEach(() => {
    vi.stubEnv('TMDB_POSTER_BASE_URL', 'https://posters.test/w342');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it.each([
    ['a null', { poster_path: null }],
    ['a missing', {}]
  ])('gives a film without a poster for %s poster path', async (_, details) => {
    respondWith(details);

    expect(await getFilm('1')).toMatchObject({
      imdbId: 'tt0000001',
      poster: null
    });
  });

  it('gives a film with the full poster URL when TMDB has a poster', async () => {
    respondWith({ poster_path: '/lighthouse.jpg' });

    expect(await getFilm('1')).toMatchObject({
      poster: 'https://posters.test/w342/lighthouse.jpg'
    });
  });
});
