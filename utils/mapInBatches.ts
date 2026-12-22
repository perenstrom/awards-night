export const mapInBatches = async <T, R>(
  items: T[],
  batchSize: number,
  callback: (item: T) => Promise<R>
): Promise<R[]> => {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    results.push(...(await Promise.all(batch.map((item) => callback(item)))));
  }
  return results;
};
