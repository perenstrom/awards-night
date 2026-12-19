import React from 'react';
import { redirect } from 'next/navigation';
import { getAllNominationData } from '@/lib/getNominationData';
import { getBettingDataForPlayer } from '@/lib/getBettingData';
import { YearCard } from '@/components/dashboard/YearCard';
import { getLoggedInPlayer } from '@/lib/player';
import YearListWrapper from './YearListWrapper';

const betsForYear = (
  bettingData: Awaited<ReturnType<typeof getBettingDataForPlayer>>,
  year: number
) => {
  const { bets, yearBets } = bettingData;

  return bets.filter((bet) => yearBets[year].includes(bet.id));
};

export default async function YearList() {
  const player = await getLoggedInPlayer();
  if (!player) redirect('/');

  const nominationData = await getAllNominationData();

  const bettingData = await getBettingDataForPlayer(player.id, nominationData);

  return (
    <YearListWrapper>
      {nominationData.map((nomData) => (
        <YearCard
          key={nomData.year.year}
          nominationData={nomData}
          bets={betsForYear(bettingData, nomData.year.year)}
        />
      ))}
    </YearListWrapper>
  );
}
