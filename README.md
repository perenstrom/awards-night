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
With Docker running, these commands start the app on http://localhost:3400 against an empty, disposable database. They need no `.env.local` and no real credentials.

```bash
npm ci
npm run db:test:start
npm run dev:test
```

- `npm run db:test:start` starts Postgres 17 on `127.0.0.1:54338` and applies all migrations. It is safe to run again.
- `npm run dev:test` runs the app against it.
- `npm run db:test:reset` deletes the database, recreates it and applies all migrations. Stop the app first, since a running app keeps old data in memory.

The settings come from `.env.test`, which takes priority over both `.env.local` and variables exported in your shell. It holds only dummy values, so logging in and searching for films don't work.

All clones and worktrees on a machine share the same test database. `npm run dev` and `npm run dev:test` share Next's data cache; run `npm run cache:clear` before going back to `npm run dev`.

If every page fails with `next/font/google queries have exactly one entry`, Google Fonts returned a URL format Next can't read. Restart the app.
