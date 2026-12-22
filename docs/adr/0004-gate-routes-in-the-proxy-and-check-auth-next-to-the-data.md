# Gate routes in the proxy, and check auth again next to the data

Under Cache Components a `redirect()` during render no longer sends a 307: the shell has already gone out, so the visitor gets a 200 and a client-side redirect. Neither `instant = false` nor `'use cache: private'` changes that. So `proxy.ts` gates every route that needs a login (`/me*`, `/admin*` and the presentation view) with a cookie-only session check, and redirects visitors with no session with a 307 to `/auth/login`, with `returnTo` set to the page they asked for. Non-admins are sent away from `/admin*` to `/` by the session's `is_admin` claim, because sending them to login would loop. Layouts don't read the session, because a layout check doesn't run again on client navigation and blocks streaming. The proxy never touches the database, so checks that do (no player row, no groups, not in the requested group) stay in render and accept a 200 with a client redirect.

## Considered Options

- **Redirect in layouts or pages, as before:** gives a 200 and a client redirect under Cache Components, and layout checks don't run again on client navigation.
- **Leave Auth0:** rejected, because the friction comes from Cache Components, not from the provider.

## Consequences

- A link from a public page to a gated route needs `prefetch={false}`, or every prefetch by a logged-out visitor starts an Auth0 login.
- The proxy is a gate, not the only check. `getLoggedInPlayer()` and `isAdmin()` still run next to the data.
- The proxy doesn't cover server actions, so every server action checks auth itself, with an awaited `isAdmin()` or `getLoggedInPlayer()`. Admin actions once checked an always-truthy promise and let anyone through; the `no-misused-promises` lint rule now catches an un-awaited check.
