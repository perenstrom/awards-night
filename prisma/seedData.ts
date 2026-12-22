import type { Prisma } from '@prisma/generated';

export const players = {
  // Admin rights come from the login session, so log in as this player with the admin claim set.
  admin: { id: 1, name: 'Astrid Admin', auth0UserId: 'auth0|seed-admin' },
  regular: { id: 2, name: 'Rolf Regular', auth0UserId: 'auth0|seed-regular' },
  withoutBets: {
    id: 3,
    name: 'Nora Nobets',
    auth0UserId: 'auth0|seed-without-bets'
  },
  greta: { id: 4, name: 'Greta Gaffer', auth0UserId: 'auth0|seed-greta' },
  birk: { id: 5, name: 'Birk Bestboy', auth0UserId: 'auth0|seed-birk' },
  vera: { id: 6, name: 'Vera Voiceover', auth0UserId: 'auth0|seed-vera' }
} satisfies Record<string, Prisma.PlayerCreateManyInput>;

export const groups = {
  admins: {
    id: 1,
    name: 'Popcorn Club',
    slug: 'popcorn-club',
    ownerId: players.admin.id
  },
  other: {
    id: 2,
    name: 'Back Row',
    slug: 'back-row',
    ownerId: players.birk.id
  }
} satisfies Record<string, Prisma.GroupCreateManyInput>;

const addToGroup = (group: { id: number }, members: { id: number }[]) =>
  members.map((player) => ({ playerId: player.id, groupId: group.id }));

export const playersToGroups = [
  ...addToGroup(groups.admins, [
    players.admin,
    players.regular,
    players.withoutBets,
    players.greta
  ]),
  ...addToGroup(groups.other, [players.birk, players.vera])
];

export const years = {
  finished: {
    year: 2024,
    name: 'Seed Awards 2024',
    date: new Date('2024-03-10'),
    bettingOpen: false,
    awardsFinished: true
  },
  ceremony: {
    year: 2025,
    name: 'Seed Awards 2025',
    date: new Date('2025-03-02'),
    bettingOpen: false,
    awardsFinished: false
  },
  bettingOpen: {
    year: 2026,
    name: 'Seed Awards 2026',
    date: new Date('2026-03-15'),
    bettingOpen: true,
    awardsFinished: false
  }
} satisfies Record<string, Prisma.YearCreateManyInput>;

export const categories = {
  picture: { slug: 'best-picture', name: 'Best Picture' },
  director: { slug: 'best-director', name: 'Best Director' },
  actress: { slug: 'best-actress', name: 'Best Actress' },
  score: { slug: 'best-original-score', name: 'Best Original Score' }
} satisfies Record<string, Prisma.CategoryCreateManyInput>;

export const yearsToCategories = Object.values(years).flatMap(({ year }) =>
  Object.values(categories).map(({ slug }) => ({
    yearId: year,
    categoryId: slug
  }))
);

const poster = (color: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="342" height="513"><rect width="100%" height="100%" fill="${color}"/></svg>`
  )}`;

const film = (
  imdbId: string,
  name: string,
  releaseDate: string,
  color: string | null
) => ({
  imdbId,
  name,
  releaseDate: new Date(releaseDate),
  posterUrl: color && poster(color)
});

export const films = {
  lighthouse: film(
    'seed-film-1',
    'The Paper Lighthouse',
    '2023-05-12',
    'steelblue'
  ),
  laundromat: film(
    'seed-film-2',
    'Midnight at the Laundromat',
    '2023-08-25',
    'indigo'
  ),
  goat: film('seed-film-3', 'A Goat Named Tuesday', '2023-11-17', 'olive'),
  trombones: film(
    'seed-film-4',
    'Seven Quiet Trombones',
    '2024-04-19',
    'darkorange'
  ),
  umbrella: film(
    'seed-film-5',
    'The Cartographer’s Umbrella',
    '2024-09-06',
    'teal'
  ),
  escalator: film(
    'seed-film-6',
    'Snow on the Escalator',
    '2024-12-13',
    'slategray'
  ),
  turnip: film('seed-film-7', 'Goodbye, Mister Turnip', '2025-03-28', 'purple'),
  ferry: film('seed-film-8', 'The Last Ferry to Nowhere', '2025-07-11', 'navy'),
  withoutPoster: film('seed-film-9', 'Orchestra of Moths', '2025-10-31', null)
} satisfies Record<string, Prisma.FilmCreateManyInput>;

const nominate = (
  { year }: { year: number },
  { slug }: { slug: string },
  nominees: [id: number, film: { imdbId: string }, nominee: string][],
  winnerIds: number[] = []
) =>
  nominees.map(([id, { imdbId }, nominee]) => ({
    id,
    yearId: year,
    categoryId: slug,
    filmId: imdbId,
    nominee,
    won: winnerIds.includes(id),
    decided: winnerIds.length > 0
  }));

export const nominations = [
  ...nominate(
    years.finished,
    categories.picture,
    [
      [1, films.lighthouse, 'Ottilie Brandt'],
      [2, films.laundromat, 'Casimir Holt'],
      [3, films.goat, 'Petra Lindqvale']
    ],
    [1]
  ),
  ...nominate(
    years.finished,
    categories.director,
    [
      [4, films.lighthouse, 'Ivo Marchetta'],
      [5, films.laundromat, 'Delphine Oakes'],
      [6, films.goat, 'Tobias Wrenfield']
    ],
    [5]
  ),
  ...nominate(
    years.finished,
    categories.actress,
    [
      [7, films.lighthouse, 'Marguerite Sol'],
      [8, films.laundromat, 'Hanneke Pryce'],
      [9, films.goat, 'Ilse Corrigan']
    ],
    [9]
  ),
  ...nominate(
    years.finished,
    categories.score,
    [
      [10, films.lighthouse, 'Bartholomew Quist'],
      [11, films.laundromat, 'Yvaine Castellan'],
      [12, films.goat, 'Lucian Fairweather']
    ],
    [10]
  ),

  ...nominate(
    years.ceremony,
    categories.picture,
    [
      [13, films.trombones, 'Rosalind Verhoeft'],
      [14, films.umbrella, 'Anselm Duarte-Lind'],
      [15, films.escalator, 'Wilhelmina Frost']
    ],
    [13, 14]
  ),
  ...nominate(
    years.ceremony,
    categories.director,
    [
      [16, films.trombones, 'Cornelius Ashgrove'],
      [17, films.umbrella, 'Philippa Nordahl'],
      [18, films.escalator, 'Emeric Valcourt']
    ],
    [17]
  ),
  ...nominate(years.ceremony, categories.actress, [
    [19, films.trombones, 'Saskia Thornbury'],
    [20, films.umbrella, 'Leocadia Finch'],
    [21, films.escalator, 'Annika Bellweather']
  ]),
  ...nominate(years.ceremony, categories.score, [
    [22, films.trombones, 'Florian Gatsby-Moor'],
    [23, films.umbrella, 'Henrike Solvang'],
    [24, films.escalator, 'Ignatius Perle']
  ]),

  ...nominate(years.bettingOpen, categories.picture, [
    [25, films.turnip, 'Beatrix Hollander'],
    [26, films.ferry, 'Magnus Tillerby'],
    [27, films.withoutPoster, 'Odile Ravenscar']
  ]),
  ...nominate(years.bettingOpen, categories.director, [
    [28, films.turnip, 'Sylvester Krone'],
    [29, films.ferry, 'Mirabel Stoneham'],
    [30, films.withoutPoster, 'Lazlo Winterbourne']
  ]),
  ...nominate(years.bettingOpen, categories.actress, [
    [31, films.turnip, 'Gunhild Amory'],
    [32, films.ferry, 'Celestine Drury'],
    [33, films.withoutPoster, 'Tamsin Eklöv']
  ]),
  ...nominate(years.bettingOpen, categories.score, [
    [34, films.turnip, 'Reinhold Pascoe'],
    [35, films.ferry, 'Isaura Blomqvist-Hale'],
    [36, films.withoutPoster, 'Crispin Vale']
  ])
] satisfies Prisma.NominationCreateManyInput[];

const betsByPlayer: [player: { id: number }, nominationIds: number[]][] = [
  [players.admin, [1, 4, 7, 11, 13, 17, 19, 22, 25, 29]],
  [players.regular, [1, 5, 9, 12, 14, 16, 20, 22, 26, 28, 33, 34]],
  [players.greta, [2, 5, 8, 10, 15, 18, 19, 27]],
  [players.birk, [1, 5, 9, 10, 13, 17, 21, 24, 25, 30, 31, 35]],
  [players.vera, [3, 6, 7, 12, 14, 18, 20, 23, 27, 29]]
];

export const bets = betsByPlayer
  .flatMap(([player, nominationIds]) =>
    nominationIds.map((nominationId) => ({ playerId: player.id, nominationId }))
  )
  .map((bet, index) => ({
    id: index + 1,
    ...bet
  })) satisfies Prisma.BetCreateManyInput[];
