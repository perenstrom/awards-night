import { renderToStaticMarkup } from 'react-dom/server';
import { Player } from '@/types/nominations';
import { Leaderboard } from './Leaderboard';

const players = (count: number): Player[] =>
  Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Player ${index + 1}`,
    correct: 0,
    bets: [],
    groups: [1],
    style: index
  }));

const renderWhileBettingOpen = (count: number) =>
  renderToStaticMarkup(
    <Leaderboard
      players={players(count)}
      bettingOpen={true}
      completedCategoriesCount={0}
    />
  );

describe('Leaderboard while betting is open', () => {
  it('lists all 18 players of a group of 18', () => {
    const html = renderWhileBettingOpen(18);

    expect(html).toContain('Player 18');
  });

  it('lists the 19th player of a group of 19', () => {
    const html = renderWhileBettingOpen(19);

    expect(html).toContain('Player 19');
  });
});
