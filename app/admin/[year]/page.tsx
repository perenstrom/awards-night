import { Metadata } from 'next';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { yearParam } from '@/lib/yearParam';
import { MainContainer } from '@/components/MainContainer';
import { getNominationData } from '@/lib/getNominationData';
import { closeBetting, closeYear, setWinner } from '@/app/admin/actions';
import { NominationList } from '@/components/NominationList';
import { EditNominations } from '@/components/admin/EditNominations';
import { getFilms } from '@/services/prisma';
import { getBetsForNominations } from '@/services/prisma/bets';
import { getEligibleFilms } from '@/utils/films';
import { isAdmin } from '@/lib/authorization';
import { Typography } from '@/components/base/Typography';
import { Button } from '@/components/ui/button';

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export const metadata: Metadata = {
  title: 'Admin dashboard – Awards Night'
};

interface Props {
  params: Promise<{ year: string; category: string }>;
}
export default async function Page(props: Props) {
  const admin = await isAdmin();
  if (!admin) return redirect('/');

  const rawParams = await props.params;
  const params = z
    .object({
      year: yearParam
    })
    .safeParse(rawParams);

  if (params.success === false) redirect('/admin');

  const nominationData = await getNominationData(params.data.year);
  if (!nominationData) redirect('/admin');
  const {
    year,
    meta,
    categories: normalizedCategories,
    nominations,
    films
  } = nominationData;
  const eligibleFilms = getEligibleFilms(await getFilms([]), year.year);
  const bets = await getBetsForNominations(year.nominations, year.year);

  const completedCategoriesCount = meta.completedCategories;
  const categories = Object.values(normalizedCategories);
  const allCategoriesDecided = completedCategoriesCount === categories.length;

  return (
    <MainContainer>
      <Typography variant="h1" color="white">
        Admin page for {year.year}
      </Typography>
      {year.bettingOpen && (
        <form action={closeBetting} className="mb-4 flex">
          <input type="hidden" name="year" value={year.year} />
          <Button type="submit">Close betting</Button>
        </form>
      )}
      {!year.bettingOpen && !year.awardsFinished && allCategoriesDecided && (
        <form action={closeYear} className="mb-4 flex">
          <input type="hidden" name="year" value={year.year} />
          <Button type="submit">Close year</Button>
        </form>
      )}
      <NominationList
        formAction={setWinner}
        nominationData={nominationData}
        actionDisabled={year.bettingOpen || year.awardsFinished}
        renderCategoryFooter={(category) => (
          <EditNominations
            year={year.year}
            category={category}
            nominations={category.nominations.map((id) => ({
              id,
              film: films[nominations[id].film],
              nominee: nominations[id].nominee,
              betCount: bets.filter((bet) => bet.nomination === id).length
            }))}
            eligibleFilms={eligibleFilms}
            bettingOpen={year.bettingOpen}
          />
        )}
      />
    </MainContainer>
  );
}
