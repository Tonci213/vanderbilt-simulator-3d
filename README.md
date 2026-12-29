# Vanderbilt Simulator 3D

[Open the simulator](https://tonci213.github.io/vanderbilt-simulator-3d/)

An independent, interactive campus tour and student life simulation set in Nashville. This is a student project and is not an official Vanderbilt University navigation or admissions service.

## Play on GitHub Pages

Choose **Vanderbilt Tour** to visit the campus or **Student Life** to start a simulation. No GitHub sign-in is required. The Pages version runs in your browser. Game progress is saved on this device and does not transfer from a different website.

## Publishing

The source is on `main`. GitHub Pages serves the root of `gh-pages`, which includes the compiled game, media, fonts and credits. Publish changes by updating that branch. The server-backed version on `main` also supports online players through a Worker and D1. The static Pages build omits online presence.

## Development

Use Node.js 22.13 or later and npm. From the repository root, run

```sh
npm run install:ci
npm run dev
```

Open the local address printed by the development server (normally port 5173). To build and preview the production bundle, run `npm run build` followed by `npm start`.

- `game.html` and `public/app.js` contain the simulator entry points. The campus modules and media are in `public/`.
- `worker/index.ts` handles the Worker routes. Multiplayer uses a D1 database bound as `DB`. On a new, empty database, apply the SQL migrations in `drizzle/` in ascending numerical order.
- `scripts/build-campus.mjs` bundles the browser modules and styles. Generated bundles, dependencies, credentials and live player data are excluded from the source branch.

Use a separate development database when testing. Keep personal credentials and local environment files out of Git.
