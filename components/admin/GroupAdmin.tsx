import { getAllGroups, getAllPlayers } from '@/services/prisma/groups';
import { GroupAdminClient } from './GroupAdminClient';

export const GroupAdmin = async () => {
  const groups = await getAllGroups();
  const players = await getAllPlayers();

  return <GroupAdminClient groups={groups} players={players} />;
};
