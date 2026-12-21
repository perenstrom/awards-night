# Build with a Dockerfile so the build can reach the database

ADR 0001 needs the database during `next build`. Coolify built the app with Railpack, whose BuildKit frontend ignores `--add-host` and `--network host`, so its builds can't reach containers on the Coolify network and every deploy failed with Prisma `P1001`. Coolify declined to support this ([coollabsio/coolify#12314](https://github.com/coollabsio/coolify/issues/12314)) and recommends the Dockerfile build pack. So both Coolify apps build from the `Dockerfile` in the repo, which runs `prisma migrate deploy` and then `next build` in one step, with `DB_CONNECTION_STRING` passed as a build arg. Migrations run there and nowhere else; the container only runs `next start`.

## Considered Options

- **Attach the Railpack builder to the `coolify` network:** unsupported by Coolify, and the frontend would still ignore the host flags.
- **Expose the database on a host port for the build:** opens a port to the database. Rejected.
- **Coolify's pre- or post-deployment command:** the pre-deployment command runs in the old container, and a failing post-deployment command doesn't stop the deploy, which leaves new code on the old schema.
- **Run migrations in `postinstall` or `npm run build`:** installing or building would migrate whatever database `DB_CONNECTION_STRING` points at, so CI and agents couldn't build without touching one.
- **Revert ADR 0001:** rejected, because year content is static and should stay prerendered.

## Consequences

- Coolify's per-app "Network hosts during build" setting must stay on, or the build loses the database.
- A build on a separate Coolify build server would lose database access.
- Migrations apply before the build, so a failed build leaves the old containers running on the migrated schema. Migrations must therefore stay backward-compatible: expand first, contract in a later release.
- The Dockerfile has to be maintained, Node version included. It installs the version in `.nvmrc`, so bumping `.nvmrc` is enough, and CI's `Docker build` workflow catches a broken Dockerfile before it reaches Coolify.
- Staging needs its own database. Every staging build migrates the database it builds against, so a staging app pointed at production would apply migrations to production before a release, skipping the checks and the `production` branch.
