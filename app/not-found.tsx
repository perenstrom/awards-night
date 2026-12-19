import Link from 'next/link';
import { MainContainer } from '@/components/MainContainer';
import { Typography } from '@/components/base/Typography';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <MainContainer>
      <Typography variant="h1" color="white">
        Page not found
      </Typography>
      <Typography variant="body" color="white">
        There is nothing at this address.
      </Typography>
      <Button asChild>
        <Link href="/">Go to the start page</Link>
      </Button>
    </MainContainer>
  );
}
