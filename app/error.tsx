'use client';

import { MainContainer } from '@/components/MainContainer';
import { Typography } from '@/components/base/Typography';
import { Button } from '@/components/ui/button';

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <MainContainer>
      <Typography variant="h1" color="white">
        Something went wrong
      </Typography>
      <Typography variant="body" color="white">
        The page could not be loaded.
      </Typography>
      <Button onClick={retry}>Try again</Button>
    </MainContainer>
  );
}
