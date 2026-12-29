# Vanderbilt Simulator 3D

[Open the simulator](https://vandy-nashville-simulator.toncirafael.chatgpt.site)

An independent, interactive campus tour and student life simulation set in Nashville. This is a student project and is not an official Vanderbilt University navigation or admissions service.

## Sharing

Share the simulator link above with visitors. They do not need access to this private repository. This repository is a copy of the published source. Pushing here does not automatically update the live site.

## Development

Use Node.js 22.13 or later and npm. From the repository root, run

```sh
npm run install:ci
npm run dev
```

Open the local address printed by the development server (normally port 5173). To build and preview the production bundle, run `npm run build` followed by `npm start`.

- `game.html` and `public/app.js` contain the simulator entry points. The campus modules and media are in `public/`.
- `worker/index.ts` handles the Worker routes. Multiplayer uses a D1 database bound as `DB`. On a new, empty database, apply the SQL migrations in `drizzle/` in ascending numerical order.
- `scripts/build-campus.mjs` bundles the browser modules and styles. Generated bundles, dependencies, credentials and live player data are excluded from this copy.

Use a separate development database when testing. Keep personal credentials and local environment files out of Git.
