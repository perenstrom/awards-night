# Unknown years and categories render the not-found page with status 200

An unknown year or category calls `notFound()` and renders the root `app/not-found.tsx`. Before this, a bad year redirected to `/admin` and an unknown category crashed. With Cache Components the static shell is sent before `notFound()` runs, so the status stays 200 and Next marks the page `noindex`. We accept this soft 404: crawlers get `noindex`, and nothing in the app relies on the status code.

## Considered Options

- **Return a 404 from `proxy.ts`:** the proxy would have to read the database for every year and category request (see [ADR 0004](0004-gate-routes-in-the-proxy-and-check-auth-next-to-the-data.md)).
- **Rely on `generateStaticParams` for unknown params:** years added after a build must still render, so unknown params can't be rejected outright (see [ADR 0001](0001-prerender-year-content-at-build.md)).

## Consequences

- Monitoring and tests can't tell a missing page by its status. The browser tests check the heading and the `noindex` tag instead.
- The admin year page is opted out of Cache Components and still redirects a bad year to `/admin`.
