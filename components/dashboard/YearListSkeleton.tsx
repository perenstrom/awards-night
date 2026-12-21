import { getYears } from '@/services/prisma';
import { YearCardSkeleton } from './YearCard';
import YearListWrapper from './YearListWrapper';

export const YearListSkeleton = async () => {
  const years = await getYears();

  return (
    <YearListWrapper>
      {years.map((year) => (
        <YearCardSkeleton key={year.year} year={year} />
      ))}
    </YearListWrapper>
  );
};
