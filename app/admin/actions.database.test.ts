import { updateTag } from 'next/cache';
import { isAdminKey } from '@/lib/authorization';
import prisma from '@/lib/prisma';
import { categories, players, years } from '@/prisma/seedData';
import { form, logInAs } from '@/utils/testHelpers';
import { closeBetting, closeYear, setWinner } from './actions';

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
