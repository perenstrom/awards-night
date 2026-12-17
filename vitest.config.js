import { fileURLToPath } from 'node:url';
import { configDefaults, defineConfig } from 'vitest/config';

const root = fileURLToPath(new URL('.', import.meta.url));

export const databaseTests = '**/*.database.test.ts';

export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^@prisma\/generated$/,
        replacement: `${root}prisma/generated/prisma/client`
      },
      { find: /^@\//, replacement: root }
    ]
  },
  test: {
    environment: 'node',
    globals: true,
    exclude: [...configDefaults.exclude, databaseTests, '**/*.browser.test.ts']
  }
});
