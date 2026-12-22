import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { MainContainer } from '@/components/MainContainer';
import { AddYear } from '@/components/admin/AddYear';
import { AddFilm } from '@/components/admin/AddFilm';
import { AddFilmBySearch } from '@/components/admin/AddFilmBySearch';
import { AddNominations } from '@/components/admin/AddNominations';
import { ImportNominations } from '@/components/admin/ImportNominations';
import { isAdmin } from '@/lib/authorization';
import { Typography } from '@/components/base/Typography';
import { RevalidateTag } from '@/components/admin/RevalidateTag';
import { GroupAdmin } from '@/components/admin/GroupAdmin';

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export const metadata: Metadata = {
  title: 'Admin dashboard – Awards Night'
};

export default async function Page() {
  const admin = await isAdmin();
  if (!admin) return redirect('/');

  return (
    <MainContainer>
      <Typography variant="h1" color="white">
        Admin panel
      </Typography>
      <AddYear />
      <AddFilm />
      <AddFilmBySearch />
      <AddNominations />
      <ImportNominations />
      <RevalidateTag />
      <GroupAdmin />
    </MainContainer>
  );
}
