import { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { z } from 'zod';
import { yearParam } from '@/lib/yearParam';
import { getNominationData } from '@/lib/getNominationData';
import { MainContainer } from '@/components/MainContainer';
import { getLoggedInPlayer } from '@/lib/player';
import { NominationList } from '@/components/NominationList';
import { getYears } from '@/services/prisma';
import { getBetsForPlayerCached } from '@/services/prisma/bets';
import { Typography } from '@/components/base/Typography';
import { Button } from '@/components/ui/button';
import { NominationData } from '@/types/nominations';
import { setBet } from '../actions';

export const metadata: Metadata = {
  title: 'My predictions – Awards Night'
};

interface Props {
  params: Promise<{ year: string }>;
}

export async function generateStaticParams() {
  const years = await getYears();
  return years.map(({ year }) => ({ year: String(year) }));
}

const PlayerNominationList = async ({
  nominationData
}: {
  nominationData: NominationData;
}) => {
  const player = await getLoggedInPlayer();
  if (!player) redirect('/');

  const { year } = nominationData;
  const bets = await getBetsForPlayerCached(player.id, year.year);

  return (
    <NominationList
      formAction={setBet}
      nominationData={nominationData}
      playerBets={bets}
      actionDisabled={!year.bettingOpen}
    />
  );
};

const YearPredictions = async ({ params }: Props) => {
  const parsedParams = z
    .object({
      year: yearParam
    })
    .safeParse(await params);

  if (parsedParams.success === false) notFound();

  const nominationData = await getNominationData(parsedParams.data.year);
  if (!nominationData) notFound();

  const { year, categories } = nominationData;

  // Go to presentation mode without group slug - let the presentation mode handle group selection
  const presentationUrl = `/${year.year}/${Object.values(categories)[0].slug}`;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Typography variant="h1" noMargin={true} color="white">
          {year.bettingOpen
            ? `${year.year} predictions`
            : `${year.year} results`}
        </Typography>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="md:hidden">
            <Button asChild>
              <Link href="/me/bets">&lt; My Bets</Link>
            </Button>
          </div>
          <Button asChild>
            <Link href={presentationUrl}>Go to presentation mode &gt;</Link>
          </Button>
        </div>
      </div>
      <Suspense
        fallback={
          <NominationList
            formAction={setBet}
            nominationData={nominationData}
            playerBets={[]}
            playerBetsPending={true}
            actionDisabled={true}
          />
        }
      >
        <PlayerNominationList nominationData={nominationData} />
      </Suspense>
    </>
  );
};

export default function Page(props: Props) {
  return (
    <MainContainer>
      <Suspense>
        <YearPredictions params={props.params} />
      </Suspense>
    </MainContainer>
  );
}
