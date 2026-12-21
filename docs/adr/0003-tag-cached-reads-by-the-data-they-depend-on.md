# Tag cached reads by the data they depend on

Each cached read tags itself with the data it depends on, and each mutation clears only the tags of the data it changed, so a mutation never needs to know which reads exist. A tag names the kind of data and its owner, `<data>:<owner>:<id>` (`bets:player:12`, `bets:year:2026`, `groups:player:12`, `members:group:3`), with a bare `year:<n>` for a year's own content (the year, its nominations and winners). Every read also carries one type-wide tag (`bets`, `players`, `years`, ...) that the admin "revalidate tag" form can clear by hand. Tags come from a read's arguments, not from the rows it returns, because an empty result would carry no tag and the first write would never clear it. The one exception is a read whose argument isn't the owner's id, such as looking a player up by Auth0 id.

## Considered Options

- **One tag per data type** (the previous scheme): every bet cleared every player's bets, every year change re-rendered every prerendered year (see [ADR 0001](0001-prerender-year-content-at-build.md)), and each mutation had to list every affected tag by hand.
- **Bare entity tags** (`player:12`, `year:2026`): rejected because a bet would clear `year:2026` and re-render that year's prerendered content, which bets don't touch.
- **One tag per nomination or category id**: rejected because a year's nominations come close to Next.js's limit of 128 tags per cache entry, and the entry holds the whole year anyway.
- **A central map from mutation to tags**: rejected because it keeps the problem of remembering every read when a mutation changes.

## Consequences

- Categories are shared between years, so they keep only the type-wide `categories` tag, cleared when a year is created.
- Films are only ever created, so they keep only the type-wide `films` tag.
- Mutations clear tags with `updateTag`, not `revalidateTag(tag, 'max')`, which serves stale data first: a player or admin must see their own bet or winner straight away.
- Looking a player up by Auth0 id caches a miss for seconds only, since players are added outside the app and a cached miss would lock a new player out.
