# Prerender year content at build time, so the build needs the database

A year's nominations, categories and films are set once, and its winners are set once, so `/[year]` and the nomination part of `/me/bets/[year]` are prerendered per year. Year data is cached with `'use cache'` and `cacheLife('max')`, and invalidated by tag when it changes. `generateStaticParams` lists every year in the database, and ISR with `partialPrefetching` covers years added after a build. Under Cache Components, `generateStaticParams` must return at least one real param, so `next build` reads the database. In CI the build runs against the seeded test database. For how the Coolify build reaches the database, see [ADR 0002](0002-build-with-a-dockerfile-so-the-build-can-reach-the-database.md).

## Considered Options

- **Cached data only, no `generateStaticParams`:** keeps the build database-free, and the data still comes from the cache, but every page is rendered per request and the year's content never goes into the shell. Rejected because the content hardly ever changes, so it should be static.

## Consequences

- A build without a reachable database fails. Year data reads must not swallow database errors (no catch-all returning `null`), or a database outage during a build would bake a 404 into a listed year.
- Prerendered pages hold the data as it was at build time until a tag is invalidated, so every mutation of year data must clear the matching tag.
