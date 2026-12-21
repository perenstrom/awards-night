# TMDB id on films

The `films` table keys films by IMDb id alone. It doesn't store a TMDB id.

## Why this is out of scope

Awards Night calls TMDB only when an admin adds a film:

- `searchFilms` in `app/admin/actions.ts` searches TMDB and returns each result with its TMDB id, taken from the search response.
- `saveFilm` and `saveFilmByTmdbId` in `lib/saveFilm.ts` fetch the film's details once, then save its name, release date and poster URL in the `films` row.

After that, every page reads films from the database. Nothing calls TMDB again for a saved film, so nothing would read a stored TMDB id.

Storing one would still cost something: a migration, a backfill for every existing film, and changes to the seed data and the fake TMDB used in browser tests. And the IMDb id is enough to find a film on TMDB again, because TMDB's movie lookup accepts IMDb ids too:

```ts
// services/tmdb.ts
export const getFilmByImdb = (imdbId: string) => getFilm(imdbId);
```

Reconsider this if a feature needs to call TMDB again for saved films in bulk, such as refreshing posters, and the IMDb lookup turns out to be too slow or unreliable for it.

## Prior requests

- PER-12: "Add TMDB id to film table" (originally [perenstrom/awards-night#7](https://github.com/perenstrom/awards-night/issues/7))
