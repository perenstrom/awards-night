## Git flow

- Branch features off `main` as `feature/<name>`, and target PRs at `main`. PRs are squash-merged, and the PR title must be a Conventional Commit.
- Merging to `main` deploys staging once the checks pass.
- Merging the release PR that release-please keeps open releases and deploys production. See "Deploying" and "Releasing" in `README.md`.

## Verifying changes

Run `npm run verify` before calling work finished, and fix whatever it reports. It runs typecheck, lint and tests in that order, stops at the first failure, and needs no database.

When a change affects bets, winners or their queries, also run the database tests. With Docker running and `npm run dev:test` stopped:

```bash
npm run db:test:start
npm run test:database
```

They run every `*.database.test.ts` file against the test database, and replace its data before each test. Run `npm run db:test:reseed` before using the app against it again. To run one file, add its path: `npm run test:database -- app/me/bets`.

When a change affects pages, forms, login or redirects, also run the browser tests. Install the browser once, and again after a Playwright upgrade:

```bash
npx playwright install chromium
```

With Docker running and `npm run dev` and `npm run dev:test` stopped:

```bash
npm run test:browser
```

This resets and seeds the test database, builds the app, runs it on port 3400 with a fake TMDB on port 3401, runs every `browser-tests/*.browser.test.ts` file, and stops both servers. To run one file, add its name: `npm run test:browser -- bets`. A failed test leaves a screenshot and a trace in `test-results/`; open the trace with `npx playwright show-trace <path to trace.zip>`. In a pull request, download them from the workflow run as `browser-test-results`.

The tests share one database and can run in any order, so give each test data that no other test changes.

## Checking a change in the browser

1. Start the app against the seeded test database by following "Running locally with a test database" in `README.md`. Leave `npm run dev:test` running in the background. The same section covers resetting the data.
2. Open http://localhost:3400/auth/logout to clear any old session. Its 500 error page is expected, since there is no real Auth0; the session is still cleared.
3. Create a session cookie for a role, `player` (Rolf Regular) or `admin` (Astrid Admin):

   ```bash
   npm run --silent login:test player
   ```

4. Run this JavaScript on any page of the app, with the printed line in place of `<cookie>`:

   ```js
   document.cookie = '<cookie>; path=/';
   ```

5. Open the page you changed. The player can open `/me/bets/2026`, where betting is open, but is redirected from `/admin` to `/`. The admin can open both. `prisma/seedData.ts` lists the other years and players.

To switch roles, repeat steps 2–4. Setting a new cookie without logging out first silently keeps the old role, because the app makes the cookie unreadable to JavaScript.

A new cookie lasts one hour, and visiting any page outside `/me/` extends it. When it has expired, pages that need a login redirect to `/auth/login`, which shows a 500 error page here; repeat steps 2–4 to log in again.

## Agent skills

### Issue tracker

Issues are tracked in Linear, project `Awards Night`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), applied as Linear labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`CONTEXT.md` + `docs/adr/` at repo root). See `docs/agents/domain.md`.
