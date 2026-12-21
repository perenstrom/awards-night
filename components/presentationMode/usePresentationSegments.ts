import { useSelectedLayoutSegments } from 'next/navigation';

export const usePresentationSegments = () => {
  const [category, groupSegments] = useSelectedLayoutSegments();

  return { category, groupSlug: groupSegments?.split('/')[0] || undefined };
};
