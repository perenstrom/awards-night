import prisma from '@/lib/prisma';
import { bets, players, years } from '@/prisma/seedData';
import { form, logInAs } from '@/utils/testHelpers';
import { setBet } from './actions';

const regularsPick = 26;
const otherInSameCategory = 25;
const actressNominee = 31;

const isRegularsPick = (bet: { playerId: number; nominationId: number }) =>
  bet.playerId === players.regular.id && bet.nominationId === regularsPick;

const betOn = (nominationId: number) =>
  setBet(
    form({
      nominationId: String(nominationId),
      year: String(years.bettingOpen.year)
    })
  );

const allBets = () => prisma.bet.findMany({ orderBy: { id: 'asc' } });

describe('setBet', () => {
  it('creates one bet for the logged-in player when it is their first in the category', async () => {
    logInAs({ sub: players.withoutBets.auth0UserId });

    await betOn(actressNominee);

    expect(await allBets()).toEqual([
      ...bets,
      {
        id: expect.any(Number),
        playerId: players.withoutBets.id,
        nominationId: actressNominee
      }
    ]);
  });

  it('moves the bet when another nomination in the category is chosen', async () => {
    logInAs({ sub: players.regular.auth0UserId });

    await betOn(otherInSameCategory);

    expect(await allBets()).toEqual(
      bets.map((bet) =>
        isRegularsPick(bet)
          ? { ...bet, nominationId: otherInSameCategory }
          : bet
      )
    );
  });

  it('removes the bet when the same nomination is chosen again', async () => {
    logInAs({ sub: players.regular.auth0UserId });

    await betOn(regularsPick);

    expect(await allBets()).toEqual(bets.filter((bet) => !isRegularsPick(bet)));
  });

  it('writes nothing without a session', async () => {
    logInAs(null);

    await betOn(actressNominee);

    expect(await allBets()).toEqual(bets);
  });
});
