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

export const YEAR_CACHE_KEY = 'YEAR_CACHE_KEY';
export const YEARS_CACHE_KEY = 'YEARS_CACHE_KEY';
export const CATEGORIES_CACHE_KEY = 'CATEGORIES_CACHE_KEY';
export const NOMINATIONS_CACHE_KEY = 'NOMINATIONS_CACHE_KEY';
export const FILMS_CACHE_KEY = 'FILMS_CACHE_KEY';
export const BETS_FOR_NOMINATIONS_CACHE_KEY = 'BETS_FOR_NOMINATIONS_CACHE_KEY';
export const BETS_FOR_PLAYER_CACHE_KEY = 'BETS_FOR_PLAYER_CACHE_KEY';
export const PLAYERS_WITH_BETS_CACHE_KEY = 'PLAYERS_WITH_BETS_CACHE_KEY';
export const GROUPS_FOR_PLAYER_CACHE_KEY = 'GROUPS_FOR_PLAYER_CACHE_KEY';
export const ALL_GROUPS_CACHE_KEY = 'ALL_GROUPS_CACHE_KEY';
export const ALL_PLAYERS_CACHE_KEY = 'ALL_PLAYERS_CACHE_KEY';
export const PLAYER_BY_AUTH_ID_CACHE_KEY = 'PLAYER_BY_AUTH_ID_CACHE_KEY';
