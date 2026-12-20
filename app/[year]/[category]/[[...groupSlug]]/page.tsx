import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { clsx } from 'clsx';
import { yearParam } from '@/lib/yearParam';
import { getNominationData } from '@/lib/getNominationData';
import { Nomination } from '@/types/nominations';
import { NominatedFilm } from '@/components/presentationMode/NominatedFilm';
import { getBettingData } from '@/lib/getBettingData';
import { getSelectedGroup } from '@/lib/presentationGroups';
import { betIconsForNomination } from '@/utils/nominations';

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

interface Props {
  params: Promise<{ year: string; category: string; groupSlug?: string[] }>;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  return {
    title: `Nominations for ${params.year} - ${params.category}`
  };
}

export default async function Page(props: Props) {
  const rawParams = await props.params;
  const params = z
    .object({
      year: yearParam,
      category: z.string(),
      groupSlug: z.array(z.string()).optional()
    })
    .safeParse(rawParams);

  if (params.success === false) notFound();

  const nominationData = await getNominationData(params.data.year);
  if (!nominationData) notFound();
  const {
    films,
    categories: normalizedCategories,
    nominations: normalizedNominations
  } = nominationData;
  const category = normalizedCategories[params.data.category];
  if (!category) notFound();

  const categoryNominations: Nomination[] = category.nominations.map(
    (n) => normalizedNominations[n]
  );

  const group = await getSelectedGroup(
    params.data.year,
    params.data.category,
    params.data.groupSlug?.[0]
  );
  const bettingData = await getBettingData(nominationData, group.id);

  return (
    <div className="flex basis-full grow flex-col bg-[linear-gradient(180deg,#24242e_0%,#111115_24.3%)] p-[3em] pt-[1em]">
      <h1 className="m-0 pb-[0.2em] text-[2.7em] font-light text-text-primary">
        {category.name}
      </h1>
      <div
        className={clsx(
          'flex h-full flex-wrap content-start items-start justify-start gap-[1em]',
          categoryNominations.length <= 6 ? 'text-[1em]' : 'text-[0.7em]'
        )}
      >
        {categoryNominations.map((nomination) => (
          <NominatedFilm
            key={nomination.id}
            poster={films[nomination.film].poster}
            title={films[nomination.film].name}
            nominee={nomination.nominee}
            bets={betIconsForNomination(bettingData, nomination.id)}
            won={nomination.won}
          />
        ))}
      </div>
    </div>
  );
}
