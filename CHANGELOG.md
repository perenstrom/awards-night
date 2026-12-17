# Changelog

## [4.8.0](https://github.com/perenstrom/awards-night/compare/v4.7.0...v4.8.0) (2026-12-17)


### Features

* **a11y:** expose selected bets and winners to assistive technology ([45e38ac](https://github.com/perenstrom/awards-night/commit/45e38ac7ae8e9ea6c5dfe8e5d0c955405f464adc))
* **dev:** add disposable test database and environment ([94e7861](https://github.com/perenstrom/awards-night/commit/94e7861f64c6f12470270e510d5d13382501132d))
* **dev:** add disposable test database and environment ([a891f93](https://github.com/perenstrom/awards-night/commit/a891f93130b3e057f645b2a7842780ae149126b6))
* **dev:** add test login for seeded player and admin ([9bd15c9](https://github.com/perenstrom/awards-night/commit/9bd15c9ccfe0c0105b4789fbe9b46cee03164d85))
* **dev:** add test login for seeded player and admin ([12d7f5d](https://github.com/perenstrom/awards-night/commit/12d7f5dbfadbcf74282c385badf02d88803177c6))
* **seed:** replace broken seed with fixed, made-up test data ([1a94571](https://github.com/perenstrom/awards-night/commit/1a9457121510101ecd026b9f68a1067bd9be8077))
* **seed:** replace broken seed with fixed, made-up test data ([702d1d4](https://github.com/perenstrom/awards-night/commit/702d1d457b69b8d23ec407e619b8801b0642d373))


### Bug Fixes

* **admin:** await admin check in server actions ([7b340d2](https://github.com/perenstrom/awards-night/commit/7b340d2782ef3154933631da47850e3d6ce72ad8))
* **admin:** await admin check in server actions ([50f242d](https://github.com/perenstrom/awards-night/commit/50f242d2d23c9f3474737348bcb4a9b31e7c993c))
* **bets:** leave other groups' bets out of betting data ([37a65ef](https://github.com/perenstrom/awards-night/commit/37a65efa0d28b0230b37a2305626a671bbdeefde))
* **deps:** update dependencies within current majors ([77a97e2](https://github.com/perenstrom/awards-night/commit/77a97e2e0fb3aad63a350a00d59b270790408d6a))
* **deps:** update dependencies within current majors ([0622314](https://github.com/perenstrom/awards-night/commit/0622314a04a0df7c7d7adf74983f71b0322ed2d9))
* **dev:** reject connection strings containing whitespace ([ad4584d](https://github.com/perenstrom/awards-night/commit/ad4584d792ec9e08980d4081ef1717a81443ccd0))
* **fonts:** serve fonts from the repo instead of Google Fonts ([7cf8771](https://github.com/perenstrom/awards-night/commit/7cf8771dd2409003e3a0f23ed3efdc6b3529135d))
* **fonts:** serve fonts from the repo instead of Google Fonts ([6c44a33](https://github.com/perenstrom/awards-night/commit/6c44a339878794ebb778b5d9ad5b798a4ecded4a))
* **prisma:** stop npm install from running migrations ([63b817e](https://github.com/perenstrom/awards-night/commit/63b817e90a3ab32b815a9b63d3888aecea214920))
* **prisma:** stop npm install from running migrations ([fccaf26](https://github.com/perenstrom/awards-night/commit/fccaf26e2954336a96537224cad619ccd00971ba))

## 4.7.0

- Redesign start page
- Redesign admin page
- Minor styling adjustments across the app
- Migrate code to ShadCN, Tailwind, and remove sass

## 4.6.0

- Allow multiple winners
- Add owners to groups
- Migrate landing page to tailwind
- Migrate me-page styles
- Use ShadCN UI

## 4.5.2

- Update prisma and fix cascading bugs

## 4.5.1

- Filter movie list when adding nominations to current and last two years

## 4.5.0

- Add possibility to be part of multiple groups
- Change url for presentation mode to be group specific

## 4.4.1

- Update dependencies

## 4.4.0

- Add correct/incorrect colors to prediction list
- Add admin functionality to close betting
- Add admin functionality to close year
- Stop polling for updates on presentation view if year is closed

## 4.3.1

- Prevent update of predictions when betting is closed

## 4.3.0

- Add data cache to basically everything
- Add loading state to prediction checkbox

## 4.2.1

- Update styles for /me

## 4.2

- Migrated to NextJS App router
- Updated design of /me

## 4.1.2

- Filter non playing players
- Sort years on /me

## 4.1.1

- Minor style adjustments

## 4.1

- New design for presentation mode

## 4.0.2

- Re-brand to Awards Night

## 4.0.1

- Bug fixes

## 4.0.0

- Replace Airtable with Prisma + PostgreSQL.

## 3.8.5

- Activate Typescript Strict

## 3.8.4

- Sort categories alphabetically

## 3.8.3

- Add log in link to start page
- Fix bug when adding movies without release date

## 3.8.2

Fix start page responsiveness.

## 3.8.1

Fix start page typos.

## 3.8

New start page.

## 3.7.3

- Fix bug when adding a movie by search in admin interface.

## 3.7.2

- Fix bug when a user doesn't belong to a group.

## 3.7.1

- Fix MUI props leak.

## 3.7

### Group functionality

- All users now belong to one (and only one) group.
- A user only sees the bets from other players in the same group.

## 3.6.1

Fix bug in server side rendering of MUI.

## 3.6

Update Material UI (now MUI) to version 5.

## 3.5

### Admin interface

- Now a card to search and add movies by name.

## 3.4.1

- Set category as decided when marking winners.
- Correctly mark bets as wrong when category is decided.

## 3.4

Restore admin interface for marking winners, with support for all years.

## 3.3.3

Refactoring. Upgraded to Next 11.

## 3.3.2

Bug-fix with imdb-id in Admin interface.

## 3.3.1

Admin actions now trigger deploy.

## 3.3.0

### Admin interface

- Admin HOC to restrict access
- Form for adding a movie via IMDb ID
- Form for adding nominations

## 3.2.0

### Support for different years.

Both presentation mode and user betting now has an added level, years. Betting can be done on `/me/:year`, and a list of available years can be found on `/me`. Presentation mode for the years can be found at `/:year`.

## 3.1.0

### User authentication via Auth0.

Users can now sign in via Auth0 instead of going to hashed url.

## 3.0.0

NextJS + Airtable version.

## 2.0.0

React version

## 1.0.0

Google sheets version.
