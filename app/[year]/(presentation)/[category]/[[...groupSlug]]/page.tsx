import { Suspense } from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { clsx } from 'clsx';
import { yearParam } from '@/lib/yearParam';
import {
  getAllNominationData,
  getNominationData
} from '@/lib/getNominationData';
import { BetIcon, Category, NominationData } from '@/types/nominations';
import { NominatedFilm } from '@/components/presentationMode/NominatedFilm';
import { getBettingData } from '@/lib/getBettingData';
import { getSelectedGroup } from '@/lib/presentationGroups';
import { betIconsForNomination } from '@/utils/nominations';

interface Props {
  params: Promise<{ year: string; category: string; groupSlug?: string[] }>;
}

export async function generateStaticParams() {
  const nominationData = await getAllNominationData();
  return nominationData.flatMap(({ year, categories }) =>
    Object.keys(categories).map((category) => ({
      year: String(year.year),
      category,
      groupSlug: []
    }))
  );
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  return {
    title: `Nominations for ${params.year} - ${params.category}`
  };
}

const NominationGrid = ({
  nominationData,
  category,
  betsFor
}: {
  nominationData: NominationData;
  category: Category;
  betsFor: (nominationId: number) => BetIcon[];
}) => (
  <div
    className={clsx(
      'flex h-full flex-wrap content-start items-start justify-start gap-[1em]',
      category.nominations.length <= 6 ? 'text-[1em]' : 'text-[0.7em]'
    )}
  >
    {category.nominations.map((nominationId) => {
      const nomination = nominationData.nominations[nominationId];
      const film = nominationData.films[nomination.film];

      return (
        <NominatedFilm
          key={nomination.id}
          poster={film.poster}
          title={film.name}
          nominee={nomination.nominee}
          bets={betsFor(nomination.id)}
          won={nomination.won}
        />
      );
    })}
  </div>
);

const NominationGridWithBets = async ({
  nominationData,
  category,
  groupSlug
}: {
  nominationData: NominationData;
  category: Category;
  groupSlug: string | undefined;
}) => {
  const group = await getSelectedGroup(
    nominationData.year.year,
    category.slug,
    groupSlug
  );
  const bettingData = await getBettingData(nominationData, group.id);

  return (
    <NominationGrid
      nominationData={nominationData}
      category={category}
      betsFor={(nominationId) =>
        betIconsForNomination(bettingData, nominationId)
      }
    />
  );
};

const CategoryNominations = async ({ params }: Props) => {
  const parsedParams = z
    .object({
      year: yearParam,
      category: z.string(),
      groupSlug: z.array(z.string()).optional()
    })
    .safeParse(await params);

  if (parsedParams.success === false) notFound();

  const nominationData = await getNominationData(parsedParams.data.year);
  if (!nominationData) notFound();
  const category = nominationData.categories[parsedParams.data.category];
  if (!category) notFound();

  return (
    <>
      <h1 className="m-0 pb-[0.2em] text-[2.7em] font-light text-text-primary">
        {category.name}
      </h1>
      <Suspense
        fallback={
          <NominationGrid
            nominationData={nominationData}
            category={category}
            betsFor={() => []}
          />
        }
      >
        <NominationGridWithBets
          nominationData={nominationData}
          category={category}
          groupSlug={parsedParams.data.groupSlug?.[0]}
        />
      </Suspense>
    </>
  );
};

export default function Page(props: Props) {
  return (
    <div className="flex basis-full grow flex-col bg-[linear-gradient(180deg,#24242e_0%,#111115_24.3%)] p-[3em] pt-[1em]">
      <Suspense>
        <CategoryNominations params={props.params} />
      </Suspense>
    </div>
  );
}
