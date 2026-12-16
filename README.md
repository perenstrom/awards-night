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

All clones and worktrees on a machine share the same test database. `npm run dev`, `npm run dev:test` and `npm run test:browser` share Next's data cache; run `npm run cache:clear` before going back to `npm run dev`.
