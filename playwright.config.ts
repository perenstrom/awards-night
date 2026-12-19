import { defineConfig } from '@playwright/test';
import { assertLocalDatabase } from './prisma/assertLocalDatabase';
import { fakeTmdbPort, fakeTmdbUrl } from './browser-tests/fakeTmdb';

assertLocalDatabase(process.env.DB_CONNECTION_STRING);

const appUrl = process.env.APP_BASE_URL;

export default defineConfig({
  testDir: 'browser-tests',
  testMatch: '*.browser.test.ts',
  timeout: 60_000,
  forbidOnly: !!process.env.CI,
  // Clicking the same bet or winner again removes it, so a retry could undo the first attempt.
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: appUrl,
    browserName: 'chromium',
    launchOptions: {
      args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost']
    },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  },
  webServer: [
    {
      name: 'Fake TMDB',
      command: 'tsx browser-tests/fakeTmdbServer.ts',
      port: fakeTmdbPort
    },
    {
      name: 'App',
      command: 'npm run build && npm run start -- -p 3400',
      url: appUrl,
      timeout: 180_000,
      env: {
        EXPOSE_TESTING_API: '1',
        TMDB_BASE_URL: `${fakeTmdbUrl}/3`,
        TMDB_POSTER_BASE_URL: `${fakeTmdbUrl}/t/p/w342`
      }
    }
  ]
});
