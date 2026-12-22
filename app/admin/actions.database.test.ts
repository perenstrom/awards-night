import { updateTag } from 'next/cache';
import { isAdminKey } from '@/lib/authorization';
import prisma from '@/lib/prisma';
import { bets, categories, films, players, years } from '@/prisma/seedData';
import { form, logInAs } from '@/utils/testHelpers';
import { setBet } from '@/app/me/bets/actions';
import {
  addNomination,
  closeBetting,
  closeYear,
  createNominations,
  editNomination,
  removeNomination,
  setWinner
} from './actions';

const { year } = years.ceremony;

const toggleWinner = (nominationId: number) =>
  setWinner(form({ nominationId: String(nominationId) }));

const nominationsIn = (category: { slug: string }) =>
  prisma.nomination.findMany({
    where: { yearId: year, categoryId: category.slug },
    select: { id: true, won: true, decided: true },
    orderBy: { id: 'asc' }
  });

const allNominations = () =>
  prisma.nomination.findMany({ orderBy: { id: 'asc' } });

const phaseOf = (year: number) =>
  prisma.year.findUniqueOrThrow({
    where: { year },
    select: { bettingOpen: true, awardsFinished: true }
  });

const markWinners = (nominationIds: number[]) =>
  prisma.nomination.updateMany({
    where: { id: { in: nominationIds } },
    data: { won: true }
  });

beforeEach(() =>
  logInAs({ sub: players.admin.auth0UserId, [isAdminKey]: true })
);

describe('setWinner', () => {
  it('marks the first winner and decides the category', async () => {
    await toggleWinner(19);

    expect(await nominationsIn(categories.actress)).toEqual([
      { id: 19, won: true, decided: true },
      { id: 20, won: false, decided: true },
      { id: 21, won: false, decided: true }
    ]);
  });

  it('adds a second winner in the same category', async () => {
    await toggleWinner(16);

    expect(await nominationsIn(categories.director)).toEqual([
      { id: 16, won: true, decided: true },
      { id: 17, won: true, decided: true },
      { id: 18, won: false, decided: true }
    ]);
  });

  it('keeps the category decided when one of two winners is removed', async () => {
    await toggleWinner(13);

    expect(await nominationsIn(categories.picture)).toEqual([
      { id: 13, won: false, decided: true },
      { id: 14, won: true, decided: true },
      { id: 15, won: false, decided: true }
    ]);
  });

  it('makes the category undecided when the last winner is removed', async () => {
    await toggleWinner(17);

    expect(await nominationsIn(categories.director)).toEqual([
      { id: 16, won: false, decided: false },
      { id: 17, won: false, decided: false },
      { id: 18, won: false, decided: false }
    ]);
  });

  it.each([
    { phase: 'Betting open', change: 'set', nominationId: 25 },
    { phase: 'Finished', change: 'set', nominationId: 2 },
    { phase: 'Finished', change: 'clear', nominationId: 1 }
  ])(
    'does not $change a winner in a year that is $phase',
    async ({ nominationId }) => {
      const before = await allNominations();

      await toggleWinner(nominationId);

      expect(await allNominations()).toEqual(before);
    }
  );
});

describe('closeYear', () => {
  const close = (year: number) => closeYear(form({ year: String(year) }));

  it('finishes a year in Ceremony when every category has a winner', async () => {
    await markWinners([19, 22]);

    await close(years.ceremony.year);

    expect(await phaseOf(years.ceremony.year)).toEqual({
      bettingOpen: false,
      awardsFinished: true
    });
  });

  it('does nothing while one category has no winner', async () => {
    await markWinners([19]);

    await close(years.ceremony.year);

    expect(await phaseOf(years.ceremony.year)).toEqual({
      bettingOpen: false,
      awardsFinished: false
    });
    expect(updateTag).not.toHaveBeenCalled();
  });

  it('does nothing while betting is open, even when every category has a winner', async () => {
    await markWinners([25, 28, 31, 34]);

    await close(years.bettingOpen.year);

    expect(await phaseOf(years.bettingOpen.year)).toEqual({
      bettingOpen: true,
      awardsFinished: false
    });
  });

  it('does nothing on a year that is already Finished', async () => {
    await close(years.finished.year);

    expect(updateTag).not.toHaveBeenCalled();
  });
});

describe('closeBetting', () => {
  const close = (year: number) => closeBetting(form({ year: String(year) }));

  it('moves a year from Betting open to Ceremony', async () => {
    await close(years.bettingOpen.year);

    expect(await phaseOf(years.bettingOpen.year)).toEqual({
      bettingOpen: false,
      awardsFinished: false
    });
  });

  it.each([
    { phase: 'Ceremony', year: years.ceremony.year },
    { phase: 'Finished', year: years.finished.year }
  ])('does nothing on a year that is $phase', async ({ year }) => {
    await close(year);

    expect(updateTag).not.toHaveBeenCalled();
  });
});

const clearedTags = () => vi.mocked(updateTag).mock.calls.flat();

const lockedPhases = [
  { phase: 'Ceremony', year: years.ceremony.year, nominationId: 19 },
  { phase: 'Finished', year: years.finished.year, nominationId: 2 }
];

const duplicateError = {
  severity: 'error',
  message: 'The same film and nominee cannot be nominated twice.'
};

describe('addNomination', () => {
  const add = (fields: { year?: number; film?: string; nominee?: string }) =>
    addNomination(
      null,
      form({
        year: String(fields.year ?? years.bettingOpen.year),
        category: categories.actress.slug,
        film: fields.film ?? films.umbrella.imdbId,
        nominee: fields.nominee ?? 'Late Nominee'
      })
    );

  it('adds a nomination that can be bet on to a category that already has some', async () => {
    expect(await add({})).toEqual({
      severity: 'success',
      message: 'Nomination added.'
    });
    expect(clearedTags()).toEqual(['year:2026']);

    const added = await prisma.nomination.findFirstOrThrow({
      where: { nominee: 'Late Nominee' }
    });
    expect(added).toEqual({
      id: expect.any(Number),
      yearId: 2026,
      categoryId: 'best-actress',
      filmId: films.umbrella.imdbId,
      nominee: 'Late Nominee',
      won: false,
      decided: false
    });

    logInAs({ sub: players.withoutBets.auth0UserId });
    await setBet(form({ nominationId: String(added.id) }));
    expect(
      await prisma.bet.count({ where: { nominationId: added.id } })
    ).toBe(1);
  });

  it('refuses a film and nominee already saved in the category', async () => {
    const before = await allNominations();

    expect(
      await add({ film: films.turnip.imdbId, nominee: ' Gunhild Amory ' })
    ).toEqual(duplicateError);

    expect(await allNominations()).toEqual(before);
  });

  it.each(lockedPhases)(
    'refuses to add to a year that is $phase',
    async ({ year }) => {
      const before = await allNominations();

      expect(await add({ year })).toEqual({
        severity: 'error',
        message: 'Nominations can only be added while betting is open.'
      });

      expect(await allNominations()).toEqual(before);
      expect(updateTag).not.toHaveBeenCalled();
    }
  );
});

const allBets = () => prisma.bet.findMany({ orderBy: { id: 'asc' } });

describe('editNomination', () => {
  const edit = (fields: {
    nominationId: number;
    film?: string;
    nominee: string;
  }) =>
    editNomination(
      null,
      form({
        nominationId: String(fields.nominationId),
        ...(fields.film && { film: fields.film }),
        nominee: fields.nominee
      })
    );

  const saved = { severity: 'success', message: 'Nomination saved.' };

  it('changes the film while betting is open and keeps the bets', async () => {
    const before = await allNominations();

    expect(
      await edit({
        nominationId: 25,
        film: films.umbrella.imdbId,
        nominee: 'Beatrix Hollander'
      })
    ).toEqual(saved);

    expect(await allNominations()).toEqual(
      before.map((nomination) =>
        nomination.id === 25
          ? { ...nomination, filmId: films.umbrella.imdbId }
          : nomination
      )
    );
    expect(await allBets()).toEqual(bets);
    expect(clearedTags()).toEqual(['year:2026']);
  });

  it.each([
    { phase: 'Betting open', nominationId: 25, year: 2026 },
    { phase: 'Ceremony', nominationId: 13, year: 2025 },
    { phase: 'Finished', nominationId: 1, year: 2024 }
  ])(
    "changes only the nominee's text in a year that is $phase, even on a winner",
    async ({ nominationId, year }) => {
      const before = await allNominations();

      expect(await edit({ nominationId, nominee: ' Fixed Name ' })).toEqual(
        saved
      );

      expect(await allNominations()).toEqual(
        before.map((nomination) =>
          nomination.id === nominationId
            ? { ...nomination, nominee: 'Fixed Name' }
            : nomination
        )
      );
      expect(await allBets()).toEqual(bets);
      expect(clearedTags()).toEqual([`year:${year}`]);
    }
  );

  it.each(lockedPhases)(
    'refuses to change the film in a year that is $phase',
    async ({ nominationId }) => {
      const before = await allNominations();

      expect(
        await edit({
          nominationId,
          film: films.turnip.imdbId,
          nominee: 'Fixed Name'
        })
      ).toEqual({
        severity: 'error',
        message:
          "A nomination's film can only be changed while betting is open."
      });

      expect(await allNominations()).toEqual(before);
      expect(updateTag).not.toHaveBeenCalled();
    }
  );

  it('refuses a film and nominee that another nomination in the category has', async () => {
    const before = await allNominations();

    expect(
      await edit({
        nominationId: 25,
        film: films.ferry.imdbId,
        nominee: 'Magnus Tillerby'
      })
    ).toEqual(duplicateError);

    expect(await allNominations()).toEqual(before);
  });
});

describe('removeNomination', () => {
  const remove = (nominationId: number) =>
    removeNomination(null, form({ nominationId: String(nominationId) }));

  it('deletes the nomination and only its own bets', async () => {
    const before = await allNominations();

    expect(await remove(25)).toEqual({
      severity: 'success',
      message: 'Nomination removed.'
    });

    expect(await allNominations()).toEqual(
      before.filter(({ id }) => id !== 25)
    );
    expect(await allBets()).toEqual(
      bets.filter(({ nominationId }) => nominationId !== 25)
    );
  });

  it('clears the year, its bets and the bets of the players who lost one', async () => {
    await remove(25);

    expect(clearedTags().sort()).toEqual([
      `bets:player:${players.admin.id}`,
      `bets:player:${players.birk.id}`,
      'bets:year:2026',
      'year:2026'
    ]);
  });

  it('leaves an emptied category on the year, open for new nominations', async () => {
    for (const id of [31, 32, 33]) await remove(id);

    expect(
      await prisma.yearToCategory.count({
        where: { yearId: 2026, categoryId: categories.actress.slug }
      })
    ).toBe(1);
    expect(
      await createNominations(
        null,
        form({
          year: '2026',
          category: categories.actress.slug,
          films: films.turnip.imdbId,
          nominees: 'Gunhild Amory'
        })
      )
    ).toEqual({ severity: 'success', message: 'Nominations added.' });
  });

  it.each(lockedPhases)(
    'refuses to remove from a year that is $phase',
    async ({ nominationId }) => {
      const before = await allNominations();

      expect(await remove(nominationId)).toEqual({
        severity: 'error',
        message: 'Nominations can only be removed while betting is open.'
      });

      expect(await allNominations()).toEqual(before);
      expect(await allBets()).toEqual(bets);
      expect(updateTag).not.toHaveBeenCalled();
    }
  );
});
