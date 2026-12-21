import { clsx } from 'clsx';
import { Player } from '@/types/nominations';
import { LeaderboardItem } from './LeaderboardItem';
import { LeaderboardItemSmall } from './LeaderboardItemSmall';
import { LeaderboardItemRest } from './LeaderboardItemSmallRest';
import { SidebarHeading } from './SidebarHeading';

const listClassName =
  'mb-[0.5em] p-0 font-bold text-white [&_li]:flex [&_li]:items-baseline [&_li]:justify-between [&_li]:gap-[0.5em] [&_li]:overflow-hidden [&_li]:rounded-lg [&_li]:px-[0.5em] [&_li]:py-[0.2em] [&_li]:text-[0.8em] [&_ol]:[counter-reset:position]';
const gridClassName = 'grid grid-cols-3 gap-[0.5em] p-0 text-base';

const heading = (bettingOpen: boolean) =>
  bettingOpen ? 'Players' : 'Leaderboard';

interface Props {
  players: Player[];
  bettingOpen: boolean;
  completedCategoriesCount: number;
}

export const Leaderboard = ({
  players,
  bettingOpen,
  completedCategoriesCount
}: Props) => {
  if (!players.length) return null;

  const playersSortedByCorrect = players.toSorted(
    (a, b) => b.correct - a.correct
  );

  return (
    <>
      <SidebarHeading size="lg">{heading(bettingOpen)}</SidebarHeading>
      <ol className={listClassName}>
        {bettingOpen ? (
          <ol className={gridClassName}>
            {players.slice(0, 18).map((player) => (
              <LeaderboardItemSmall
                key={player.id}
                name={player.name}
                correct={0}
                itemStyle={player.style}
                showScore={false}
              />
            ))}
            {players.length > 19 ? (
              <LeaderboardItemRest />
            ) : (
              players.length === 19 && (
                <LeaderboardItemSmall
                  name={players[18].name}
                  correct={0}
                  itemStyle={players[18].style}
                  showScore={false}
                />
              )
            )}
          </ol>
        ) : (
          <>
            {playersSortedByCorrect.slice(0, 4).map((player, index) => (
              <LeaderboardItem
                key={player.id}
                name={player.name}
                correct={player.correct}
                total={completedCategoriesCount}
                itemStyle={player.style}
                place={index + 1}
              />
            ))}
            {playersSortedByCorrect.length > 4 && (
              <ol className={gridClassName}>
                {playersSortedByCorrect.slice(4, 9).map((player) => (
                  <LeaderboardItemSmall
                    key={player.id}
                    name={player.name}
                    correct={player.correct}
                    itemStyle={player.style}
                  />
                ))}
                {playersSortedByCorrect.length > 10 ? (
                  <LeaderboardItemRest />
                ) : (
                  playersSortedByCorrect.length === 10 && (
                    <LeaderboardItemSmall
                      name={playersSortedByCorrect[9].name}
                      correct={playersSortedByCorrect[9].correct}
                      itemStyle={playersSortedByCorrect[9].style}
                    />
                  )
                )}
              </ol>
            )}
          </>
        )}
      </ol>
    </>
  );
};

const placeholderClassName = 'bg-white/5';

export const LeaderboardSkeleton = ({
  bettingOpen
}: {
  bettingOpen: boolean;
}) => (
  <div aria-hidden className="animate-pulse">
    <SidebarHeading size="lg">{heading(bettingOpen)}</SidebarHeading>
    <ol className={listClassName}>
      {!bettingOpen &&
        [1, 2, 3, 4].map((place) => (
          <li
            key={place}
            className={clsx(
              'mb-2.5 text-base first:mb-1.5 first:px-2 first:py-0.5 first:text-xl',
              placeholderClassName
            )}
          >
            &nbsp;
          </li>
        ))}
      <ol className={gridClassName}>
        {[1, 2, 3, 4, 5, 6].map((slot) => (
          <li key={slot} className={clsx('flex-1', placeholderClassName)}>
            &nbsp;
          </li>
        ))}
      </ol>
    </ol>
  </div>
);
