import { cache } from 'react';
import { cacheLife, cacheTag } from 'next/cache';
import { cacheUntilTagCleared } from '@/lib/cacheUntilTagCleared';
import { prismaMap } from '@/services/maps/prismaMap';
import {
  PLAYER_BY_AUTH_ID_CACHE_KEY,
  PLAYERS_WITH_BETS_CACHE_KEY,
  tags
} from '@/lib/cacheTags';
import { Player } from '@/types/nominations';
import { Nullable } from '@/types/utilityTypes';
import prisma from '@/lib/prisma';

export const getPlayersWithBetsForGroup = async (
  group: number
): Promise<Player[]> => {
  'use cache';
  cacheUntilTagCleared(
    PLAYERS_WITH_BETS_CACHE_KEY,
    tags.players,
    tags.membersOfGroup(group)
  );

  console.log(`Finding players with bets for group ${group}`);
  const result = await prisma.player.findMany({
    where: {
      groups: {
        some: {
          groupId: group
        }
      }
    },
    include: {
      bets: true,
      groups: true
    }
  });

  if (!result || result.length === 0) {
    return [];
  } else {
    cacheTag(...result.map((player) => tags.betsForPlayer(player.id)));
    return result.map((player) => prismaMap.playerWithBets.fromPrisma(player));
  }
};

export const getPlayerWithBets = cache(
  async (playerId: number): Promise<Player | null> => {
    console.log(`Finding player with bets for player ${playerId}`);
    const result = await prisma.player.findUnique({
      where: {
        id: playerId
      },
      include: {
        bets: true,
        groups: true
      }
    });

    if (!result) {
      return null;
    } else {
      return prismaMap.playerWithBets.fromPrisma(result);
    }
  }
);

export const getPlayerByAuth0Id = async (
  auth0Id: string
): Promise<Nullable<Player>> => {
  'use cache';
  cacheTag(PLAYER_BY_AUTH_ID_CACHE_KEY, tags.players);

  console.log(`Finding player with auth0id ${auth0Id}`);
  const result = await prisma.player.findUnique({
    where: {
      auth0UserId: auth0Id
    },
    include: {
      groups: true
    }
  });

  if (!result) {
    cacheLife('seconds');
    return null;
  }

  cacheTag(tags.groupsForPlayer(result.id));
  cacheLife('max');
  return prismaMap.playerWithGroups.fromPrisma(result);
};
