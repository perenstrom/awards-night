import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const recordedKeyParts = vi.hoisted(() => [] as string[][]);

vi.mock('next/cache', () => ({
  updateTag: vi.fn(),
  unstable_cache: (fn: unknown, keyParts: string[] = []) => {
    recordedKeyParts.push(keyParts);
    return fn;
  }
}));
vi.mock('@/lib/auth0', () => ({ auth0: { getSession: vi.fn() } }));
vi.mock('@/lib/prisma', () => ({ default: {} }));

const root = join(__dirname, '..');

const findSourceFiles = (dir: string): string[] =>
  readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return findSourceFiles(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.ts$/.test(entry.name)
      ? [path]
      : [];
  });

const filesUsingUnstableCache = ['app', 'components', 'lib', 'services']
  .flatMap(findSourceFiles)
  .map((path) => ({
    path: relative(root, join(root, path)),
    callCount:
      readFileSync(join(root, path), 'utf8').split('unstable_cache(').length - 1
  }))
  .filter(({ callCount }) => callCount > 0);

describe('unstable_cache key parts', () => {
  beforeAll(async () => {
    for (const { path } of filesUsingUnstableCache) {
      await import(/* @vite-ignore */ `@/${path}`);
    }
  });

  it('records every unstable_cache call in the source', () => {
    const expectedCalls = filesUsingUnstableCache.reduce(
      (sum, { callCount }) => sum + callCount,
      0
    );

    expect(expectedCalls).toBeGreaterThan(0);
    expect(recordedKeyParts).toHaveLength(expectedCalls);
  });

  it('gives every call key parts of its own', () => {
    const keys = recordedKeyParts.map((keyParts) => keyParts.join(','));

    expect(keys).not.toContain('');
    expect(new Set(keys).size).toBe(keys.length);
  });
});
