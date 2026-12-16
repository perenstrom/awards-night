import { bets, groups, nominations, players, years } from '@/prisma/seedData';
import { getBettingData } from './getBettingData';
import { getNominationData } from './getNominationData';

const bettingDataFor = async (
  { year }: { year: number },
  group: { id: number }
) => {
  const nominationData = await getNominationData(year);
  return getBettingData(nominationData!, group.id);
};

const betOnByBothGroups = 13;

const betOf = (player: { id: number }, nominationId: number) =>
  bets.find(
    (bet) => bet.playerId === player.id && bet.nominationId === nominationId
  )!.id;

const ceremonyNominationIds = nominations
  .filter((nomination) => nomination.yearId === years.ceremony.year)
  .map((nomination) => nomination.id);

const ascending = (ids: number[]) => ids.toSorted((a, b) => a - b);

describe('getBettingData', () => {
  it('hides all bets while betting is open', async () => {
    const data = await bettingDataFor(years.bettingOpen, groups.admins);

    expect(data.bets).toEqual([]);
    expect(data.nominationBets).toEqual({});
    expect(data.players.map(({ id, bets }) => ({ id, bets }))).toEqual([
      { id: players.admin.id, bets: [] },
      { id: players.greta.id, bets: [] },
      { id: players.regular.id, bets: [] }
    ]);
  });

  describe.each([
    {
      name: 'admins',
      group: groups.admins,
      members: [players.admin, players.greta, players.regular],
      betOnSharedNomination: betOf(players.admin, betOnByBothGroups)
    },
    {
      name: 'other',
      group: groups.other,
      members: [players.birk, players.vera],
      betOnSharedNomination: betOf(players.birk, betOnByBothGroups)
    }
  ])(
    'when betting is closed, for the $name group',
    ({ group, members, betOnSharedNomination }) => {
      const memberIds = members.map((player) => player.id);
      const groupBets = bets.filter(
        ({ playerId, nominationId }) =>
          memberIds.includes(playerId) &&
          ceremonyNominationIds.includes(nominationId)
      );
      const groupBetIds = groupBets.map((bet) => bet.id);

      it('returns only players in the group, with their bets', async () => {
        const data = await bettingDataFor(years.ceremony, group);

        expect(data.players.map((player) => player.id)).toEqual(memberIds);
        expect(
          ascending(data.players.flatMap((player) => player.bets))
        ).toEqual(groupBetIds);
      });

      it('returns only bets from the group', async () => {
        const data = await bettingDataFor(years.ceremony, group);

        expect(data.bets.toSorted((a, b) => a.id - b.id)).toEqual(
          groupBets.map(({ id, playerId, nominationId }) => ({
            id,
            player: playerId,
            nomination: nominationId
          }))
        );
      });

      it('lists only bets from the group on each nomination', async () => {
        const { nominationBets } = await bettingDataFor(years.ceremony, group);

        expect(nominationBets[betOnByBothGroups]).toEqual([
          betOnSharedNomination
        ]);
        expect(ascending(Object.values(nominationBets).flat())).toEqual(
          groupBetIds
        );
      });
    }
  );
});
