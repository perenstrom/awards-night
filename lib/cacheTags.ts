export const tags = {
  years: 'years',
  nominations: 'nominations',
  categories: 'categories',
  films: 'films',
  bets: 'bets',
  groups: 'groups',
  players: 'players',
  year: (year: number) => `year:${year}`,
  betsForYear: (year: number) => `bets:year:${year}`,
  betsForPlayer: (playerId: number) => `bets:player:${playerId}`,
  groupsForPlayer: (playerId: number) => `groups:player:${playerId}`,
  membersOfGroup: (groupId: number) => `members:group:${groupId}`
};
