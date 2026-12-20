import { cache } from 'react';
import { redirect } from 'next/navigation';
import { getLoggedInPlayer } from '@/lib/player';
import { getGroupsForPlayer } from '@/services/prisma/groups';

export const getLoggedInPlayerGroups = cache(async () => {
  const player = await getLoggedInPlayer();
  if (!player) redirect('/');

  const groups = await getGroupsForPlayer(player.id);
  if (groups.length === 0) redirect('/');

  return groups;
});

export const getSelectedGroup = async (
  year: number,
  category: string,
  groupSlug: string | undefined
) => {
  const groups = await getLoggedInPlayerGroups();
  if (!groupSlug) return groups[0];

  const group = groups.find(({ slug }) => slug === groupSlug);
  if (!group) redirect(`/${year}/${category}`);

  return group;
};
