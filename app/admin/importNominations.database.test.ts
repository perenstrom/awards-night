import { updateTag } from 'next/cache';
import { isAdminKey } from '@/lib/authorization';
import prisma from '@/lib/prisma';
import { categories, films, players, years } from '@/prisma/seedData';
import { logInAs } from '@/utils/testHelpers';
import { findFilm, importNominations, previewNominationImport } from './actions';

const year = 2022;
const emma = { id: 1, title: 'Emma', release_date: '2021-02-14' };
const emmaDetails = { ...emma, imdb_id: 'tt0000001' };

const fetchMock = vi.fn();

const answerTmdb = (answers: {
  search?: (params: URLSearchParams) => object[];
  films?: Record<string, object>;
}) =>
  fetchMock.mockImplementation(async (url: string) => {
    const { pathname, searchParams } = new URL(url);
    if (pathname.endsWith('/search/movie')) {
      return Response.json({ results: answers.search?.(searchParams) ?? [] });
    }
    const id = pathname.split('/').at(-1)!;
    return Response.json(answers.films?.[id] ?? { success: false });
  });

const clearedTags = () => vi.mocked(updateTag).mock.calls.flat().sort();

const nominationsIn = (year: number) =>
  prisma.nomination.findMany({
    where: { yearId: year },
    orderBy: { id: 'asc' }
  });

const linkedCategories = async (year: number) =>
  (await prisma.yearToCategory.findMany({ where: { yearId: year } })).map(
    ({ categoryId }) => categoryId
  );

beforeEach(async () => {
  logInAs({ sub: players.admin.auth0UserId, [isAdminKey]: true });
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('TMDB_BASE_URL', 'https://tmdb.test/3');
  await prisma.year.create({
    data: { year, name: 'Import Awards', date: new Date('2022-03-27') }
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const previewOf = async (year: number, text: string) => {
  const result = await previewNominationImport(year, text);
  if (result?.status !== 'ready') throw new Error(JSON.stringify(result));
  return result.preview;
};

describe('previewNominationImport', () => {
  it('returns the errors in the paste without looking anything up on TMDB', async () => {
    expect(
      await previewNominationImport(year, 'Best Picture,Emma\nBest Hat,Emma')
    ).toEqual({
      status: 'invalid',
      errors: [{ line: 2, message: 'Unknown category "Best Hat".' }]
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('matches a title that is already a film, ignoring case, without a TMDB lookup', async () => {
    const preview = await previewOf(
      year,
      'Best Picture,a goat named TUESDAY\nBest Director,A Goat Named Tuesday,Bo'
    );

    expect(preview.filmMatches).toMatchObject([
      {
        title: 'a goat named TUESDAY',
        film: { imdbId: films.goat.imdbId, name: 'A Goat Named Tuesday' }
      }
    ]);
    expect(preview.rows.map(({ title }) => title)).toEqual([
      'a goat named TUESDAY',
      'a goat named TUESDAY'
    ]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('preselects a TMDB result released in the window over one outside it', async () => {
    answerTmdb({
      search: () => [
        { id: 2, title: 'Emma', release_date: '1996-08-02' },
        { id: 3, title: 'Emma Returns', release_date: '2022-01-02' },
        emma
      ],
      films: { 1: emmaDetails }
    });

    const { filmMatches } = await previewOf(year, 'Best Picture,Emma');

    expect(filmMatches).toMatchObject([
      {
        film: { imdbId: 'tt0000001', releaseDate: '2021-02-14' },
        candidates: [{ tmdbId: 2 }, { tmdbId: 3 }, { tmdbId: 1 }],
        searchFailed: false
      }
    ]);
  });

  it.each([
    ['are all outside it', { title: 'Emma', release_date: '1996-08-02' }],
    ['have another name', { title: 'Emma Returns', release_date: '2022-01-02' }]
  ])('searches the years in the window when the first results %s', async (_, film) => {
    const first = { id: 2, ...film };
    answerTmdb({
      search: (params) =>
        ({ null: [first], 2021: [emma] })[
          String(params.get('primary_release_year'))
        ] ?? [],
      films: { 1: emmaDetails }
    });

    const { filmMatches } = await previewOf(year, 'Best Picture,Emma');

    expect(filmMatches).toMatchObject([
      {
        film: { imdbId: 'tt0000001' },
        candidates: [{ tmdbId: 2 }, { tmdbId: 1 }]
      }
    ]);
  });

  it('preselects nothing when no result was released in the window', async () => {
    answerTmdb({
      search: () => [{ id: 2, title: 'Emma', release_date: '1996-08-02' }]
    });

    const { filmMatches } = await previewOf(year, 'Best Picture,Emma');

    expect(filmMatches[0].film).toBeNull();
    expect(filmMatches[0].candidates).toHaveLength(1);
  });

  it('still returns the other titles when TMDB fails for one', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    fetchMock.mockRejectedValue(new Error('TMDB is down'));

    const { filmMatches } = await previewOf(
      year,
      'Best Picture,Emma\nBest Picture,A Goat Named Tuesday'
    );

    expect(filmMatches).toMatchObject([
      { title: 'Emma', film: null, searchFailed: true },
      { film: { imdbId: films.goat.imdbId }, searchFailed: false }
    ]);
  });

  it('skips categories that already have nominations and looks up none of their titles', async () => {
    await prisma.nomination.create({
      data: {
        yearId: year,
        categoryId: categories.picture.slug,
        filmId: films.goat.imdbId
      }
    });

    expect(
      await previewOf(
        year,
        'Best Picture,Unknown Film\nBest Director,A Goat Named Tuesday,Bo'
      )
    ).toMatchObject({
      year,
      skippedCategories: ['best-picture'],
      rows: [{ line: 2, categorySlug: 'best-director', nominee: 'Bo' }],
      filmMatches: [{ title: 'A Goat Named Tuesday' }]
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([years.ceremony.year, years.finished.year])(
    'refuses %i, where betting is closed',
    async (year) => {
      expect(await previewNominationImport(year, 'Best Picture,Emma')).toEqual({
        status: 'failed',
        message: 'Nominations can only be added while betting is open.'
      });
    }
  );
});

describe('findFilm', () => {
  it('finds a saved film by IMDb ID without a TMDB lookup', async () => {
    expect(await findFilm(films.ferry.imdbId)).toMatchObject({
      name: 'The Last Ferry to Nowhere'
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('finds an unsaved film on TMDB and does not save it', async () => {
    answerTmdb({ films: { 1: emmaDetails } });

    expect(await findFilm('1')).toMatchObject({ imdbId: 'tt0000001' });
    expect(
      await prisma.film.count({ where: { imdbId: 'tt0000001' } })
    ).toBe(0);
  });

  it.each([
    ['is unknown to TMDB', {}],
    ['has no IMDb ID', { 1: emma }]
  ])('finds nothing when the film %s', async (_, films) => {
    answerTmdb({ films });

    expect(await findFilm('1')).toBeNull();
  });
});

describe('importNominations', () => {
  const nomination = (
    category: { slug: string },
    filmImdbId: string,
    nominee: string | null = null
  ) => ({ categorySlug: category.slug, filmImdbId, nominee });

  it('adds missing films and saves every category, linking those the year lacks', async () => {
    answerTmdb({ films: { tt0000001: emmaDetails } });
    await prisma.yearToCategory.create({
      data: { yearId: year, categoryId: categories.picture.slug }
    });

    expect(
      await importNominations(year, [
        nomination(categories.picture, 'tt0000001'),
        nomination(categories.picture, films.goat.imdbId),
        nomination(categories.director, 'tt0000001', ' Ann Lee ')
      ])
    ).toEqual({
      success: true,
      nominationCount: 3,
      savedCategories: ['best-picture', 'best-director'],
      skippedCategories: []
    });

    const unmarked = { yearId: year, won: false, decided: false };
    expect(await nominationsIn(year)).toMatchObject([
      { ...unmarked, categoryId: 'best-picture', filmId: 'tt0000001' },
      { ...unmarked, categoryId: 'best-picture', filmId: films.goat.imdbId },
      {
        ...unmarked,
        categoryId: 'best-director',
        filmId: 'tt0000001',
        nominee: 'Ann Lee'
      }
    ]);
    expect((await linkedCategories(year)).sort()).toEqual([
      'best-director',
      'best-picture'
    ]);
    expect(clearedTags()).toEqual(['categories', 'films', 'year:2022']);
  });

  it('leaves a category that already has nominations unchanged', async () => {
    const before = await nominationsIn(years.bettingOpen.year);
    await prisma.nomination.deleteMany({
      where: {
        yearId: years.bettingOpen.year,
        categoryId: categories.score.slug,
        bets: { none: {} }
      }
    });
    const kept = await nominationsIn(years.bettingOpen.year);
    expect(kept.length).toBeLessThan(before.length);

    expect(
      await importNominations(years.bettingOpen.year, [
        nomination(categories.picture, films.umbrella.imdbId, 'New'),
        nomination(categories.score, films.umbrella.imdbId, 'New')
      ])
    ).toEqual({
      success: true,
      nominationCount: 0,
      savedCategories: [],
      skippedCategories: ['best-picture', 'best-original-score']
    });
    expect(clearedTags()).toEqual(['films']);
    expect(await nominationsIn(years.bettingOpen.year)).toEqual(kept);
  });

  it('saves nothing in any category when saving the nominations fails, but keeps the added film', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    answerTmdb({ films: { tt0000001: emmaDetails } });

    expect(
      await importNominations(year, [
        nomination(categories.picture, 'tt0000001'),
        // Postgres refuses a null character in text.
        nomination(categories.director, 'tt0000001', 'Ann\u0000Lee')
      ])
    ).toEqual({
      success: false,
      message: 'Something went wrong, please try again.'
    });

    expect(await nominationsIn(year)).toEqual([]);
    expect(await linkedCategories(year)).toEqual([]);
    expect(
      await prisma.film.count({ where: { imdbId: 'tt0000001' } })
    ).toBe(1);
    expect(clearedTags()).toContain('films');
  });

  it('saves no nominations when a film cannot be added', async () => {
    answerTmdb({});

    expect(
      await importNominations(year, [
        nomination(categories.picture, films.goat.imdbId),
        nomination(categories.picture, 'tt404')
      ])
    ).toEqual({
      success: false,
      message: "Couldn't get movie details from TMDb for tt404."
    });
    expect(await nominationsIn(year)).toEqual([]);
  });

  it('saves nothing when betting closes while the films are being added', async () => {
    fetchMock.mockImplementation(async () => {
      await prisma.year.update({
        where: { year },
        data: { bettingOpen: false }
      });
      return Response.json(emmaDetails);
    });

    expect(
      await importNominations(year, [
        nomination(categories.picture, 'tt0000001')
      ])
    ).toEqual({
      success: false,
      message: 'Nominations can only be added while betting is open.'
    });
    expect(await nominationsIn(year)).toEqual([]);
  });

  it('refuses the same film and nominee twice in a category', async () => {
    expect(
      await importNominations(year, [
        nomination(categories.picture, films.goat.imdbId, 'Bo'),
        nomination(categories.picture, films.goat.imdbId, 'Bo ')
      ])
    ).toEqual({
      success: false,
      message:
        'The same film and nominee cannot be nominated twice in Best Picture.'
    });
    expect(await nominationsIn(year)).toEqual([]);
  });

  it.each([years.ceremony.year, years.finished.year])(
    'refuses %i, where betting is closed',
    async (year) => {
      const before = await nominationsIn(year);

      expect(
        await importNominations(year, [
          nomination(categories.picture, films.goat.imdbId)
        ])
      ).toEqual({
        success: false,
        message: 'Nominations can only be added while betting is open.'
      });
      expect(await nominationsIn(year)).toEqual(before);
    }
  );
});
