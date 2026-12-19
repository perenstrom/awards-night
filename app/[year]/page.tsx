import { Metadata } from 'next';
import { z } from 'zod';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { yearParam } from '@/lib/yearParam';
import { MainContainer } from '@/components/MainContainer';
import { getNominationData } from '@/lib/getNominationData';
import { Typography } from '@/components/base/Typography';

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

type Props = {
  params: Promise<{ year: number }>;
};
export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  return {
    title: `Nominations for ${params.year}`
  };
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
  const { year } = nominationData;

  return (
    <MainContainer>
      <Typography variant="h1" color="white">
        Nominations for {year.year}
      </Typography>
      <ul className="text-text-primary [&_a]:text-text-primary">
        {Object.values(nominationData.categories).map((category) => (
          <li key={category.slug}>
            <Link href={`/${year.year}/${category.slug}`}>{category.name}</Link>
          </li>
        ))}
      </ul>
    </MainContainer>
  );
}
