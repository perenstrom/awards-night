import { Bet, Category, NominationData } from '@/types/nominations';
import { FormAction } from '@/types/utilityTypes';
import { getBetForNomination } from '@/utils/nominations';
import { BetItem } from './BetItem';
import { Typography } from './base/Typography';

export const NominationList: React.FC<{
  formAction: FormAction;
  nominationData: NominationData;
  playerBets?: Bet[];
  playerBetsPending?: boolean;
  actionDisabled: boolean;
  renderCategoryFooter?: (category: Category) => React.ReactNode;
}> = async ({
  formAction,
  nominationData,
  playerBets,
  playerBetsPending,
  actionDisabled,
  renderCategoryFooter
}) => {
  const { categories, nominations, films } = nominationData;

  return (Object.values(categories) as Category[]).map((category) => (
    <div className="mb-8" key={category.slug}>
      <form action={formAction}>
        <Typography variant="h2" color="white">
          {category.name}
        </Typography>
        <ul className="flex flex-col gap-4 p-0">
          {category.nominations.map((nominationId) => {
            const nomination = nominations[nominationId];
            const activeBet = playerBets
              ? !!getBetForNomination(playerBets, nomination.id)
              : false;

            return (
              <BetItem
                key={nomination.id}
                nominationId={nomination.id}
                won={nomination.won}
                decided={nomination.decided}
                filmName={films[nomination.film].name}
                poster={films[nomination.film].poster}
                nominee={nomination.nominee}
                activeBet={activeBet}
                pressed={playerBets ? activeBet : nomination.won}
                disabled={actionDisabled}
                betPending={playerBetsPending}
              />
            );
          })}
        </ul>
      </form>
      {renderCategoryFooter?.(category)}
    </div>
  ));
};
