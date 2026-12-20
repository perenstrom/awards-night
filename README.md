Alpha (non public) web app companion for social competition in predicting Academy Award winners. Each player can enter their predictions for each category, and during the ceremony you can view the current category and see who predicted what, winners, and current standings among players.

## Prediction entering
![Screenshot 2021-04-06 at 16 08 06](https://user-images.githubusercontent.com/765759/113726125-40e70280-96f4-11eb-836f-0d0a8b49170e.png)

Each player has their own page for entering their predictions. When the ceremony is over and the winners decided the player can see which predictions were right, and which were wrong.

## Night of the Academy Awards
![Screenshot 2021-04-06 at 16 02 33](https://user-images.githubusercontent.com/765759/113726730-c4085880-96f4-11eb-97fc-c592f7e29a0f.png)

Each category is displayed on its own, and updated every few seconds to check winners. The page shows all player predictions and overall standing (correct out of decided categories).

## Technology
Awards Night uses NextJS for both frontend and backend functionality. Data is stored in PostgreSQL and accessed via PrismaJS. Movie posters are fetched from The Movie DB API.

## Running locally with a test database
With Docker running, these commands start the app on http://localhost:3400 against a disposable database filled with made-up test data. They need no `.env.local` and no real credentials.

```bash
npm ci
npm run db:test:reseed
npm run dev:test
```

- `npm run db:test:reseed` deletes the database, recreates it and fills it with the data in `prisma/seedData.ts`. Stop the app first, since a running app keeps old data in memory.
- `npm run db:test:start` starts Postgres 17 on `127.0.0.1:54338` and applies all migrations. It is safe to run again.
- `npm run dev:test` runs the app against it.
- `npm run db:test:reset` deletes the database, recreates it and applies all migrations, leaving it empty. Stop the app first here too.

The settings come from `.env.test`, which takes priority over both `.env.local` and variables exported in your shell. It holds only dummy values, so the Auth0 login and searching for films don't work. To log in as a seeded player or admin without Auth0, see "Checking a change in the browser" in `CLAUDE.md`.

The seed only runs against an empty, local database, so it never overwrites existing data. The IDs, names and Auth0 IDs in `prisma/seedData.ts` are fixed, and tests can import them.

All clones and worktrees on a machine share the same test database.

## Deploying

Awards Night runs as two Coolify apps, staging and production. Coolify's own auto-deploy is off for both, so GitHub Actions is the only thing that triggers a deploy. Both apps build from the `Dockerfile` with Coolify's Dockerfile build pack. The build runs `prisma migrate deploy` and then `next build`, so migrations run before the new code goes live, and the container only runs `next start`. Both steps read the database, so in both apps `DB_CONNECTION_STRING` must be marked as a build variable, and "Network hosts during build" must be on. [ADR 0002](docs/adr/0002-build-with-a-dockerfile-so-the-build-can-reach-the-database.md) explains why, and why migrations must stay backward-compatible. CI's `build` job builds against the seeded test database instead, and the `Docker build` workflow builds the image against it whenever the Dockerfile, `.dockerignore`, `.nvmrc` or the package files change.

- **Staging** deploys when a push to `main` passes the checks (the `deploy-staging` job in `.github/workflows/checks.yml`).
- **Production** deploys when a release PR is merged (see [Releasing](#releasing)), or when someone runs the "Deploy to production" workflow (`.github/workflows/deploy-production.yml`) by hand. Either way the workflow refuses any ref but `main`, waits until `verify`, `build`, `database-tests` and `browser-tests` are green on the commit it deploys, moves the `production` branch to that commit, triggers the deploy, waits for Coolify to report it finished, and fails unless Coolify deployed that exact commit.

The production app builds the `production` branch, not `main`. Coolify builds whatever its branch points to when it fetches, and a release deploy waits several minutes for the checks, so tracking `main` would ship any PR merged in the meantime: unchecked, and not the release the tag and changelog describe. Only the release GitHub App can push to `production`, and only this workflow uses it.

To deploy `main`'s current HEAD by hand, run the workflow against `main`. A manual deploy doesn't wait for the checks, so they must already be green. Tick `force` for a clean rebuild without the image cache.

```bash
gh workflow run deploy-production.yml --ref main
```

To roll back, pass an older commit on `main` whose checks are green:

```bash
gh workflow run deploy-production.yml --ref main -f sha=<commit>
```

A rollback leaves the release PR and tags as they are. The next release deploys `main` again.

Config lives in the `staging` and `production` GitHub environments: variables `COOLIFY_URL` and `COOLIFY_STAGING_APP_UUID` / `COOLIFY_PROD_APP_UUID`, and secrets `COOLIFY_STAGING_TOKEN` / `COOLIFY_PROD_TOKEN`. `COOLIFY_PROD_TOKEN` can only deploy. The release GitHub App's credentials, variable `RELEASE_APP_CLIENT_ID` and secret `RELEASE_APP_PRIVATE_KEY`, are set in both the `release` and `production` environments (see [Releasing](#releasing)).

## Releasing

Releases are cut by [release-please](https://github.com/googleapis/release-please) (`.github/workflows/release.yml`, configured in `release-please-config.json` and `.release-please-manifest.json`).

1. Every push to `main` opens or updates a single release PR titled `chore(main): release X.Y.Z`. It bumps the version in `package.json` and `package-lock.json` and adds the commits since the last release to `CHANGELOG.md`. The checks run on it like on any PR.
2. To ship, merge the release PR. That tags the merge commit `vX.Y.Z`, creates a GitHub Release and calls "Deploy to production" with that commit (see [Deploying](#deploying)).

The next version comes from the Conventional Commit messages on `main`, which are the squash-merged PR titles. `fix`, `perf` and `revert` give a patch bump, `feat` a minor bump, and a breaking change (`!` or `BREAKING CHANGE:`) a major bump. `feat`, `fix`, `perf` and `revert` show in the changelog. The other types don't, and on their own they don't create a release.

release-please opens the release PR with the release GitHub App's token, because a PR opened with the default `GITHUB_TOKEN` doesn't trigger the checks and branch protection would wait forever for them. The first release only reads commits after `bootstrap-sha` in `release-please-config.json`, the 4.7.0 commit, so history from before release-please isn't parsed.

### Setup

These live outside the repo and need admin access:

- **Release GitHub App**: a GitHub App installed on this repository, with repository permissions Contents and Pull requests set to read and write. Store its client ID as the variable `RELEASE_APP_CLIENT_ID` and a private key as the secret `RELEASE_APP_PRIVATE_KEY` in both the `release` and `production` environments. Limit both environments' deployment branches to `main`, so only workflows on `main` can mint the app's token.
- **`production` branch**: create it at the commit production runs today, before the first deploy (the workflow updates the branch and fails if it's missing). Protect it so only the release app can push, force pushes included (rollbacks move it backwards), and nobody can delete it.
- **Coolify**: turn off auto-deploy on both apps. Set the staging app's branch to `main`, and the production app's branch to `production` with its commit at `HEAD`.
- **Merge settings**: allow squash merging only, with the PR title as the commit message and a blank body. Once the `PR title` check has run on a PR, add it to `main`'s required status checks alongside `verify`, `build`, `database-tests` and `browser-tests`.

## Commits

PRs are squash-merged, so each PR lands on `main` as one commit whose message is the PR title. That title is what release-please reads to pick the next version and write the changelog (see [Releasing](#releasing)), so PR titles follow [Conventional Commits](https://www.conventionalcommits.org/), and the required `PR title` check fails a PR whose title doesn't. Commits on a branch follow the same format, so the branch reads well in review:

```
<type>[optional scope]: <description>
```

- **type**: one of `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- **scope**: optional, the area touched (e.g. `feat(bets): ...`).
- **description**: imperative, lower case, no trailing period. The `PR title` check enforces the type list and a subject that doesn't start with an upper-case letter, and runs again when the title is edited.
- **Length**: keep it to the single `<type>[scope]: <description>` line. Only add a body when the change needs context a reviewer can't get from the diff.
- **Linear ticket**: Linear's GitHub integration completes an issue whenever a PR whose branch name, title or commit references that issue's ID is merged, whether or not the PR finishes the work. So the `(PER-XXX)` suffix, and the ticket's Linear-suggested branch name, are reserved for the PR that finishes it. Put the suffix in the PR title, since that becomes the commit on `main`, e.g. `fix(bets): keep selection after reload (PER-42)`. A PR that only relates to a ticket references it in the PR body as `Refs PER-XXX` instead.
- **Breaking changes**: mark with `!` after the type or scope in the PR title (`feat(api)!: ...`). Squash commits on `main` have no body, so the `!` is what release-please sees. A `BREAKING CHANGE:` footer in the PR description doesn't reach `main`, so explain the break there for reviewers only.

## Pull requests

Branch from `main` and target PRs at `main`. PRs can only be squash-merged. The PR title becomes the commit message on `main` (see [Commits](#commits)), so one PR is one change: a behaviour change and an unrelated cleanup only land as separate commits if they go in separate PRs. Separate commits on the branch still help the review.

Write PR descriptions in plain paragraphs and standard Markdown lists, without manual line breaks inside a paragraph. GitHub's mobile app shows each hard-broken line as its own block, so a paragraph with mid-sentence breaks reads as a staircase of fragments on a phone.
