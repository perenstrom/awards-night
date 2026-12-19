import { Metadata } from 'next';
import Link from 'next/link';
import { MainContainer } from '@/components/MainContainer';
import { Typography } from '@/components/base/Typography';
import { Button } from '@/components/ui/button';

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export const metadata: Metadata = {
  title: 'Dashboard – Awards Night'
};

export default async function Page() {
  return (
    <MainContainer>
      <div className="mb-8">
        <Typography variant="h1" noMargin={true} color="white">
          Dashboard
        </Typography>
      </div>
      <div className="flex flex-col gap-4">
        <Button asChild>
          <Link href="/me/bets">My Predictions</Link>
        </Button>
        <div className="mt-8">
          <Typography variant="h2" color="white">
            Group Memberships
          </Typography>
          <div className="mt-2">
            <Typography variant="body" color="white">
              Coming soon...
            </Typography>
          </div>
        </div>
      </div>
    </MainContainer>
  );
}
