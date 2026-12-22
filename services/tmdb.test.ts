import { getFilm, searchFilms } from './tmdb';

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

describe('film search on TMDB', () => {
  const fetchMock = vi.fn(async (url: string) => {
    void url;
    return Response.json({
      results: [{ id: 1, title: 'Found Film', release_date: '2025-05-12' }]
    });
  });

  const searchedParams = () => new URL(fetchMock.mock.calls[0][0]).searchParams;

  beforeEach(() => {
    fetchMock.mockClear();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('TMDB_BASE_URL', 'https://tmdb.test/3');
    vi.stubEnv('TMDB_API_KEY', 'key');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it.each(['Salt & Cinder', 'Room #9', '100% Wool + Silk?'])(
    'searches for the whole title "%s"',
    async (title) => {
      expect(await searchFilms(title)).toEqual([
        { tmdbId: 1, name: 'Found Film', releaseDate: '2025-05-12' }
      ]);
      expect(searchedParams().get('query')).toBe(title);
      expect(searchedParams().get('api_key')).toBe('key');
    }
  );

  it('limits the search to a release year when given one', async () => {
    await searchFilms('Emma', 2020);

    expect(searchedParams().get('primary_release_year')).toBe('2020');
  });

  it('searches all release years when not given one', async () => {
    await searchFilms('Emma');

    expect(searchedParams().has('primary_release_year')).toBe(false);
  });
});
