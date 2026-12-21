'use client';

import { ReactNode } from 'react';
import { usePresentationSegments } from './usePresentationSegments';

export const SelectedGroupLeaderboard = ({
  leaderboardsByGroupSlug,
  defaultGroupSlug
}: {
  leaderboardsByGroupSlug: Record<string, ReactNode>;
  defaultGroupSlug: string;
}) => {
  const { groupSlug = defaultGroupSlug } = usePresentationSegments();

  return leaderboardsByGroupSlug[groupSlug] ?? null;
};
