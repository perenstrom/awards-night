# Changelog

## [4.9.0](https://github.com/perenstrom/awards-night/compare/v4.8.0...v4.9.0) (2026-12-22)


### Features

* **admin:** add, edit and remove a category's nominations after they're saved (PER-581) ([#72](https://github.com/perenstrom/awards-night/issues/72)) ([a4a980d](https://github.com/perenstrom/awards-night/commit/a4a980d674b17f892710310d277e2dd0f1fa14a0))
* **admin:** import a pasted list of nominations from the admin page (PER-591) ([#75](https://github.com/perenstrom/awards-night/issues/75)) ([e5bdb1a](https://github.com/perenstrom/awards-night/commit/e5bdb1afe556b892d6464e1a4ba9941559247e17))
* **admin:** parse, match and save a pasted import of nominations (PER-590) ([#74](https://github.com/perenstrom/awards-night/issues/74)) ([01e1722](https://github.com/perenstrom/awards-night/commit/01e17228b2f57f810645d859e304c33771e4c085))
* **auth:** send logged-out visitors to login and back to the page they asked for (PER-561) ([#71](https://github.com/perenstrom/awards-night/issues/71)) ([1167715](https://github.com/perenstrom/awards-night/commit/1167715dca64708718bb81fc60797053a897cb80))


### Bug Fixes

* **admin:** clear admin forms only after a successful submit (PER-550) ([#70](https://github.com/perenstrom/awards-night/issues/70)) ([523df4c](https://github.com/perenstrom/awards-night/commit/523df4c3b147aabed0ee76656c4a95ab62be2335))
* enforce a year's phase rules in the bet, winner and closing actions ([#69](https://github.com/perenstrom/awards-night/issues/69)) ([a9cf6c0](https://github.com/perenstrom/awards-night/commit/a9cf6c01a5ae1982f3c90eebf06da0426d9b2273))
* show a placeholder when a film has no poster ([#67](https://github.com/perenstrom/awards-night/issues/67)) ([b4f0779](https://github.com/perenstrom/awards-night/commit/b4f0779e1b6fdd7d48abe7fd0b215c287b20ca0b))
* **tmdb:** encode search titles, accept a release year and return the saved film (PER-589) ([#73](https://github.com/perenstrom/awards-night/issues/73)) ([a674d32](https://github.com/perenstrom/awards-night/commit/a674d324889446ed3a13ff5858583d56cace7608))


### Performance Improvements

* **cache:** clear only the cached data a change affects ([#68](https://github.com/perenstrom/awards-night/issues/68)) ([7c6ef29](https://github.com/perenstrom/awards-night/commit/7c6ef2985324e4a019c1c4b016c7ef7139db2b48))
* give the presentation route a static shell ([#54](https://github.com/perenstrom/awards-night/issues/54)) ([12cd4e2](https://github.com/perenstrom/awards-night/commit/12cd4e23f2f46a52523e366f97d83bbb63887f32))
* refresh the presentation poller with router.refresh() instead of revalidatePath('/') ([#56](https://github.com/perenstrom/awards-night/issues/56)) ([45bcf99](https://github.com/perenstrom/awards-night/commit/45bcf99411a9f776b33e4906ad3adad7cb158694))
* replace the empty Suspense fallbacks with content-matching skeletons ([#57](https://github.com/perenstrom/awards-night/issues/57)) ([afd283c](https://github.com/perenstrom/awards-night/commit/afd283c9b269d36236573ba7175cbfcaaea74df8))

## [4.8.0](https://github.com/perenstrom/awards-night/compare/v4.7.0...v4.8.0) (2026-12-20)


### Features

* **a11y:** expose selected bets and winners to assistive technology ([45e38ac](https://github.com/perenstrom/awards-night/commit/45e38ac7ae8e9ea6c5dfe8e5d0c955405f464adc))
* **dev:** add disposable test database and environment ([94e7861](https://github.com/perenstrom/awards-night/commit/94e7861f64c6f12470270e510d5d13382501132d))
* **dev:** add disposable test database and environment ([a891f93](https://github.com/perenstrom/awards-night/commit/a891f93130b3e057f645b2a7842780ae149126b6))
* **dev:** add test login for seeded player and admin ([9bd15c9](https://github.com/perenstrom/awards-night/commit/9bd15c9ccfe0c0105b4789fbe9b46cee03164d85))
* **dev:** add test login for seeded player and admin ([12d7f5d](https://github.com/perenstrom/awards-night/commit/12d7f5dbfadbcf74282c385badf02d88803177c6))
* **seed:** replace broken seed with fixed, made-up test data ([1a94571](https://github.com/perenstrom/awards-night/commit/1a9457121510101ecd026b9f68a1067bd9be8077))
* **seed:** replace broken seed with fixed, made-up test data ([702d1d4](https://github.com/perenstrom/awards-night/commit/702d1d457b69b8d23ec407e619b8801b0642d373))
* turn on Cache Components with every route opted out ([#48](https://github.com/perenstrom/awards-night/issues/48)) ([f9deeee](https://github.com/perenstrom/awards-night/commit/f9deeee8416d61a596706cc71e3856dd75f18a04))


### Bug Fixes

* **admin:** await admin check in server actions ([7b340d2](https://github.com/perenstrom/awards-night/commit/7b340d2782ef3154933631da47850e3d6ce72ad8))
* **admin:** await admin check in server actions ([50f242d](https://github.com/perenstrom/awards-night/commit/50f242d2d23c9f3474737348bcb4a9b31e7c993c))
* **admin:** clear the cache tags that mutations currently miss ([#42](https://github.com/perenstrom/awards-night/issues/42)) ([180b70a](https://github.com/perenstrom/awards-night/commit/180b70adf53769371ad2e32fa2bd3258b2971bee))
* **bets:** leave other groups' bets out of betting data ([37a65ef](https://github.com/perenstrom/awards-night/commit/37a65efa0d28b0230b37a2305626a671bbdeefde))
* **deps:** update dependencies within current majors ([77a97e2](https://github.com/perenstrom/awards-night/commit/77a97e2e0fb3aad63a350a00d59b270790408d6a))
* **deps:** update dependencies within current majors ([0622314](https://github.com/perenstrom/awards-night/commit/0622314a04a0df7c7d7adf74983f71b0322ed2d9))
* **dev:** reject connection strings containing whitespace ([ad4584d](https://github.com/perenstrom/awards-night/commit/ad4584d792ec9e08980d4081ef1717a81443ccd0))
* **fonts:** serve fonts from the repo instead of Google Fonts ([7cf8771](https://github.com/perenstrom/awards-night/commit/7cf8771dd2409003e3a0f23ed3efdc6b3529135d))
* **fonts:** serve fonts from the repo instead of Google Fonts ([6c44a33](https://github.com/perenstrom/awards-night/commit/6c44a339878794ebb778b5d9ad5b798a4ecded4a))
* give every unstable_cache call its own key parts ([#41](https://github.com/perenstrom/awards-night/issues/41)) ([cd5403e](https://github.com/perenstrom/awards-night/commit/cd5403ec169b4f3c97cb8d04161b23723168b9f8))
* **prisma:** stop npm install from running migrations ([63b817e](https://github.com/perenstrom/awards-night/commit/63b817e90a3ab32b815a9b63d3888aecea214920))
* **prisma:** stop npm install from running migrations ([fccaf26](https://github.com/perenstrom/awards-night/commit/fccaf26e2954336a96537224cad619ccd00971ba))
* show not-found and error pages for bad years, categories and failures ([#46](https://github.com/perenstrom/awards-night/issues/46)) ([cc082a5](https://github.com/perenstrom/awards-night/commit/cc082a57522e6b453df09fb422caa4aeda57cc54))


### Performance Improvements

* drop the unused Auth0Provider and stream the home page's login UI ([#45](https://github.com/perenstrom/awards-night/issues/45)) ([350aa9c](https://github.com/perenstrom/awards-night/commit/350aa9c44bb0b4616920a1e7176717392f9dc50a))
* give /me and /me/bets/[year] static shells ([#52](https://github.com/perenstrom/awards-night/issues/52)) ([7416d51](https://github.com/perenstrom/awards-night/commit/7416d510a96c7c718eda09d87d6b4805e073696c))
* give the root layout and home page a static shell ([#50](https://github.com/perenstrom/awards-night/issues/50)) ([25f9831](https://github.com/perenstrom/awards-night/commit/25f98313732ff8cfa3671b8ab1c49e4dda1bedb7))
* prerender the year page for every year ([#51](https://github.com/perenstrom/awards-night/issues/51)) ([6c9bca4](https://github.com/perenstrom/awards-night/commit/6c9bca4f36cdce1ba5f23eb5d16103b9feefdbee))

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
