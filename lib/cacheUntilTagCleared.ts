import { cacheLife, cacheTag } from 'next/cache';

export const cacheUntilTagCleared = (...tags: string[]) => {
  cacheTag(...tags);
  cacheLife('max');
};
