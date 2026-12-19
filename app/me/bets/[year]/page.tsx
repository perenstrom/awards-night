import { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { z } from 'zod';
import { yearParam } from '@/lib/yearParam';
import { getNominationData } from '@/lib/getNominationData';
import { MainContainer } from '@/components/MainContainer';
import { getLoggedInPlayer } from '@/lib/player';
import { NominationList } from '@/components/NominationList';
import { getBetsForPlayerCached } from '@/services/prisma/bets';
import { Typography } from '@/components/base/Typography';
import { Button } from '@/components/ui/button';
import { setBet } from '../actions';

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export const metadata: Metadata = {
  title: 'My predictions – Awards Night'
};

interface Props {
  params: Promise<{ year: string }>;
}

export default async function Page(props: Props) {
  const rawParams = await props.params;
  const params = z
    .object({
      year: yearParam
    })
    .safeParse(rawParams);

  if (params.success === false) notFound();

  const nominationData = await getNominationData(params.data.year);
  if (!nominationData) notFound();

  const player = await getLoggedInPlayer();
  if (!player) redirect('/');

  const { year, categories } = nominationData;

  const bets = await getBetsForPlayerCached(player.id, year.year);

  // Go to presentation mode without group slug - let the presentation mode handle group selection
  const presentationUrl = `/${year.year}/${Object.values(categories)[0].slug}`;

  return (
    <MainContainer>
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
      <NominationList
        formAction={setBet}
        nominationData={nominationData}
        playerBets={bets}
        actionDisabled={!year.bettingOpen}
      />
    </MainContainer>
  );
}
