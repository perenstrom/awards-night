'use client';

import { ReactNode } from 'react';
import { usePresentationSegments } from './usePresentationSegments';

export const SelectedGroup = ({
  byGroupSlug,
  defaultGroupSlug
}: {
  byGroupSlug: Record<string, ReactNode>;
  defaultGroupSlug: string;
}) => {
  const { groupSlug = defaultGroupSlug } = usePresentationSegments();

  return byGroupSlug[groupSlug] ?? null;
};
