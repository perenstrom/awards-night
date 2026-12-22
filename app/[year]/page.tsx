import { Suspense } from 'react';
import { Metadata } from 'next';
import { z } from 'zod';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { yearParam } from '@/lib/yearParam';
import { MainContainer } from '@/components/MainContainer';
import { getNominationData } from '@/lib/getNominationData';
import { Typography } from '@/components/base/Typography';
import { getYears } from '@/services/prisma';

type Props = {
  params: Promise<{ year: string }>;
};

export async function generateStaticParams() {
  const years = await getYears();
  return years.map(({ year }) => ({ year: String(year) }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  return {
    title: `Nominations for ${params.year}`
  };
}

const Nominations = async ({ params }: Props) => {
  const parsedParams = z
    .object({
      year: yearParam
    })
    .safeParse(await params);

  if (parsedParams.success === false) notFound();

  const nominationData = await getNominationData(parsedParams.data.year);
  if (!nominationData) notFound();
  const { year } = nominationData;

  return (
    <>
      <Typography variant="h1" color="white">
        Nominations for {year.year}
      </Typography>
      <ul className="text-text-primary [&_a]:text-text-primary">
        {Object.values(nominationData.categories).map((category) => (
          <li key={category.slug}>
            {/* Logged out, each prefetch would start an Auth0 login. */}
            <Link href={`/${year.year}/${category.slug}`} prefetch={false}>
              {category.name}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
};

export default function Page(props: Props) {
  return (
    <MainContainer>
      <Suspense>
        <Nominations params={props.params} />
      </Suspense>
    </MainContainer>
  );
}
