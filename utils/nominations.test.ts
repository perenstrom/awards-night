import {
  Bet,
  BettingData,
  Category,
  NormalizedNominations,
  Player
} from '@/types/nominations';
import {
  betIconsForNomination,
  calculateCompletedCategories,
  addPlayersWinnings
} from './nominations';

const categories: Category[] = [
  {
    slug: 'cat-a',
    name: 'cat a',
    nominations: [1, 2],
    nextCategory: 'cat-b',
    previousCategory: null,
    decided: true
  },
  {
    name: 'cat b',
    nominations: [3, 4],
    slug: 'cat-b',
    nextCategory: 'cat-c',
    previousCategory: 'cat-a',
    decided: true
  },
  {
    name: 'cat c',
    nominations: [5, 6],
    slug: 'cat-c',
    previousCategory: 'cat-b',
    nextCategory: null,
    decided: true
  }
];

const nominations: NormalizedNominations = {
  // Cat a
  1: {
    category: 'a',
    film: 'a',
    id: 1,
    nominee: '',
    won: true,
    year: 2021,
    decided: true
  },
  2: {
    category: 'a',
    film: 'b',
    id: 2,
    nominee: '',
    won: false,
    year: 2021,
    decided: true
  },
  // Cat b
  3: {
    category: 'b',
    film: 'c',
    id: 3,
    nominee: '',
    won: false,
    year: 2021,
    decided: true
  },
  4: {
    category: 'b',
    film: 'd',
    id: 4,
    nominee: '',
    won: true,
    year: 2021,
    decided: true
  },
  // Cat c
  5: {
    category: 'c',
    film: 'e',
    id: 5,
    nominee: '',
    won: false,
    year: 2021,
    decided: true
  },
  6: {
    category: 'c',
    film: 'f',
    id: 6,
    nominee: '',
    won: false,
    year: 2021,
    decided: true
  }
};

const players: Player[] = [
  {
    id: 1,
    bets: [1, 3],
    correct: 0,
    name: 'Player A',
    groups: [1],
    style: 0
  },
  {
    id: 2,
    bets: [2, 4],
    correct: 0,
    name: 'Player B',
    groups: [1],
    style: 1
  }
];

const bets: Bet[] = [
  {
    id: 1,
    nomination: 1,
    player: 1
  },
  {
    id: 2,
    nomination: 1,
    player: 2
  },
  {
    id: 3,
    nomination: 3,
    player: 1
  },
  {
    id: 4,
    nomination: 4,
    player: 2
  }
];
describe('calculateCompletedCategories', () => {
  it('returns correct number of completed categories', async () => {
    const completedCategories = calculateCompletedCategories(
      categories,
      nominations
    );
    expect(completedCategories).toEqual(2);
  });
});

describe('calculatePlayerWinnings', () => {
  it('returns the expected players object', async () => {
    const expectedPlayers: Player[] = [
      {
        id: 1,
        bets: [1, 3],
        correct: 1,
        name: 'Player A',
        groups: [1],
        style: 0
      },
      {
        id: 2,
        bets: [2, 4],
        correct: 2,
        name: 'Player B',
        groups: [1],
        style: 1
      }
    ];

    const enhancedPlayers: Player[] = addPlayersWinnings(
      players,
      nominations,
      bets
    );
    expect(enhancedPlayers).toEqual(expectedPlayers);
  });
});

describe('betIconsForNomination', () => {
  const groupPlayers: Player[] = [
    { id: 1, bets: [1], correct: 0, name: 'Ada', groups: [1], style: 3 },
    { id: 2, bets: [2], correct: 0, name: 'Bo', groups: [1], style: 7 }
  ];
  const bettingData: BettingData = {
    players: groupPlayers,
    bets: [
      { id: 1, player: 1, nomination: 10 },
      { id: 2, player: 2, nomination: 10 },
      { id: 3, player: 99, nomination: 10 }
    ],
    nominationBets: { 10: [1, 2, 3] }
  };

  it("shows an icon for each group player's bet on the nomination", () => {
    expect(betIconsForNomination(bettingData, 10)).toEqual([
      { id: 'Ada-1', letter: 'A', style: 3 },
      { id: 'Bo-2', letter: 'B', style: 7 }
    ]);
  });

  it('shows no icons for a nomination nobody bet on', () => {
    expect(betIconsForNomination(bettingData, 11)).toEqual([]);
  });

  it('shows no icons while betting is open and the bets are hidden', () => {
    expect(
      betIconsForNomination(
        { players: groupPlayers, bets: [], nominationBets: {} },
        10
      )
    ).toEqual([]);
  });
});
