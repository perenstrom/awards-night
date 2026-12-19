import { cache } from 'react';
import { connection } from 'next/server';
import { getPlayerByAuth0Id } from '@/services/prisma/players';
import { auth0 } from './auth0';

export const getLoggedInPlayer = cache(async () => {
  await connection();
  const session = await auth0.getSession();
  const auth0id = session?.user?.sub;

  if (!auth0id) return null;

  return getPlayerByAuth0Id(auth0id);
});
