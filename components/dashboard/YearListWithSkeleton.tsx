import { Suspense } from 'react';
import { BaseYear } from '@/types/nominations';
import { getYears } from '@/services/prisma';
import { YearCardSkeleton } from './YearCard';
import YearList from './YearList';
import YearListWrapper from './YearListWrapper';

const YearListSkeleton = ({ years }: { years: BaseYear[] }) => (
  <YearListWrapper>
    {years.map((year) => (
      <YearCardSkeleton key={year.year} year={year} />
    ))}
  </YearListWrapper>
);

export const YearListWithSkeleton = async () => {
  const years = await getYears();

  return (
    <Suspense fallback={<YearListSkeleton years={years} />}>
      <YearList />
    </Suspense>
  );
};
