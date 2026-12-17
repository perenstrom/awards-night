import { configDefaults, defineConfig } from 'vitest/config';
import baseConfig, { databaseTests } from './vitest.config.js';

export default defineConfig({
  ...baseConfig,
  test: {
    ...baseConfig.test,
    include: [databaseTests],
    exclude: configDefaults.exclude,
    globalSetup: 'prisma/databaseTestGlobalSetup.ts',
    setupFiles: 'prisma/databaseTestSetup.ts',
    fileParallelism: false,
    silent: 'passed-only'
  }
});
