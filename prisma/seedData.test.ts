import { prismaMap } from '@/services/maps/prismaMap';
import type { NormalizedNominations } from '@/types/nominations';
import { addPlayersWinnings } from '@/utils/nominations';
import {
  bets,
  films,
  groups,
  nominations,
  players,
  playersToGroups,
  years,
  yearsToCategories
} from './seedData';

const nominationById = (id: number) => nominations.find((n) => n.id === id)!;

const nominationsByCategory = (year: number) =>
  Object.groupBy(
    nominations.filter((n) => n.yearId === year),
    (n) => n.categoryId
  );

const categoriesOf = (year: number) =>
  Object.values(nominationsByCategory(year)).map((inCategory) => inCategory!);

const isDecided = (category: typeof nominations) =>
  category.every((n) => n.decided);

const membersOf = (group: { id: number }) =>
  playersToGroups
    .filter((membership) => membership.groupId === group.id)
    .map((membership) => membership.playerId);

const betsFor = (year: number, group: { id: number }) =>
  bets.filter(
    (bet) =>
      nominationById(bet.nominationId).yearId === year &&
      membersOf(group).includes(bet.playerId)
  );

const scoresFor = (year: number, group: { id: number }) => {
  const normalizedNominations: NormalizedNominations = Object.fromEntries(
    nominations.map((n) => [n.id, prismaMap.nomination.fromPrisma(n)])
  );
  const groupBets = betsFor(year, group);
  const playing = Object.values(players).filter((player) =>
    groupBets.some((bet) => bet.playerId === player.id)
  );

  return addPlayersWinnings(
    playing.map((player) => prismaMap.player.fromPrisma(player)),
    normalizedNominations,
    groupBets.map((bet) => prismaMap.bet.fromPrisma(bet))
  ).map((player) => player.correct);
};

describe('seed data', () => {
  it('has a year in each stage', () => {
    expect(years).toMatchObject({
      bettingOpen: { bettingOpen: true, awardsFinished: false },
      ceremony: { bettingOpen: false, awardsFinished: false },
      finished: { bettingOpen: false, awardsFinished: true }
    });
  });

  it('decides no category while betting is open, some during the ceremony and all when finished', () => {
    const decided = (year: number) => categoriesOf(year).map(isDecided);

    expect(new Set(decided(years.bettingOpen.year))).toEqual(new Set([false]));
    expect(new Set(decided(years.ceremony.year))).toEqual(
      new Set([true, false])
    );
    expect(new Set(decided(years.finished.year))).toEqual(new Set([true]));
  });

  it('gives decided categories a winner and leaves undecided ones untouched', () => {
    Object.values(years)
      .flatMap(({ year }) => categoriesOf(year))
      .forEach((category) => {
        expect(category.some((n) => n.won)).toBe(isDecided(category));
        expect(new Set(category.map((n) => n.decided)).size).toBe(1);
      });
  });

  it('has a category with two winners', () => {
    const winnerCounts = Object.values(years)
      .flatMap(({ year }) => categoriesOf(year))
      .map((category) => category.filter((n) => n.won).length);

    expect(winnerCounts).toContain(2);
  });

  it('connects every year to exactly the categories it has nominations in', () => {
    Object.values(years).forEach(({ year }) => {
      const connected = yearsToCategories
        .filter((connection) => connection.yearId === year)
        .map((connection) => connection.categoryId);

      expect(connected.toSorted()).toEqual(
        Object.keys(nominationsByCategory(year)).toSorted()
      );
    });
  });

  it('gives each player at most one bet per category and year', () => {
    const betKeys = bets.map(({ playerId, nominationId }) => {
      const { yearId, categoryId } = nominationById(nominationId);
      return `${playerId} ${yearId} ${categoryId}`;
    });

    expect(new Set(betKeys).size).toBe(betKeys.length);
  });

  it('puts every player in exactly one of the two groups', () => {
    const members = [...membersOf(groups.admins), ...membersOf(groups.other)];

    expect(members.toSorted()).toEqual(
      Object.values(players)
        .map((player) => player.id)
        .toSorted()
    );
  });

  it('has bets from both groups in every year', () => {
    Object.values(years).forEach(({ year }) => {
      expect(betsFor(year, groups.admins)).not.toHaveLength(0);
      expect(betsFor(year, groups.other)).not.toHaveLength(0);
    });
  });

  it('has bets for the admin and regular player, but none for the player without bets', () => {
    const betting = new Set(bets.map((bet) => bet.playerId));

    expect(betting).toContain(players.admin.id);
    expect(betting).toContain(players.regular.id);
    expect(betting).not.toContain(players.withoutBets.id);
  });

  it.each([
    ['ceremony', 'admins', [2, 1, 0]],
    ['ceremony', 'other', [2, 1]],
    ['finished', 'admins', [1, 3, 2]],
    ['finished', 'other', [4, 0]]
  ] as const)(
    'gives players different scores in the %s year, %s group',
    (year, group, scores) => {
      expect(scoresFor(years[year].year, groups[group])).toEqual(scores);
    }
  );

  it("has bets in an undecided ceremony category from the admin's group, which fits among the top four", () => {
    const ceremonyBets = betsFor(years.ceremony.year, groups.admins);

    expect(membersOf(groups.admins)).toContain(players.admin.id);
    expect(
      ceremonyBets.some((bet) => !nominationById(bet.nominationId).decided)
    ).toBe(true);
    expect(
      new Set(ceremonyBets.map((bet) => bet.playerId)).size
    ).toBeLessThanOrEqual(4);
  });

  it('loads no poster over the network', () => {
    Object.values(films)
      .filter((film) => film.posterUrl !== null)
      .forEach((film) => expect(film.posterUrl).toMatch(/^data:image\//));
  });

  it('nominates a film without a poster while betting is open', () => {
    const { imdbId, posterUrl } = films.withoutPoster;

    expect(posterUrl).toBeNull();
    expect(
      nominations.some(
        (n) => n.filmId === imdbId && n.yearId === years.bettingOpen.year
      )
    ).toBe(true);
  });
});
