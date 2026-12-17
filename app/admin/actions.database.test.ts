import { isAdminKey } from '@/lib/authorization';
import prisma from '@/lib/prisma';
import { categories, players, years } from '@/prisma/seedData';
import { form, logInAs } from '@/utils/testHelpers';
import { setWinner } from './actions';

const { year } = years.ceremony;

const toggleWinner = (nominationId: number) =>
  setWinner(form({ nominationId: String(nominationId), year: String(year) }));

const nominationsIn = (category: { slug: string }) =>
  prisma.nomination.findMany({
    where: { yearId: year, categoryId: category.slug },
    select: { id: true, won: true, decided: true },
    orderBy: { id: 'asc' }
  });

describe('setWinner', () => {
  beforeEach(() =>
    logInAs({ sub: players.admin.auth0UserId, [isAdminKey]: true })
  );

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
});
