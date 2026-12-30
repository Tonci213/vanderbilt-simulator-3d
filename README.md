# Vanderbilt Simulator 3D

[Open the simulator](https://tonci213.github.io/vanderbilt-simulator-3d/)

An independent, interactive campus tour and student life simulation set in Nashville. This is a student project and is not an official Vanderbilt University navigation or admissions service.

## Play on GitHub Pages

[Student Life](https://tonci213.github.io/vanderbilt-simulator-3d/#student-life) starts a four-chapter story at Old Gym. Follow the gold trail, face your classmate and choose an action. Each of 16 decisions adds an entry to your campus guide. Open Mission to revisit the goal, choose an optional situation or read your guide.

[Vanderbilt Tour](https://tonci213.github.io/vanderbilt-simulator-3d/#tour) includes a [housing preview](https://tonci213.github.io/vanderbilt-simulator-3d/#dorms), a 54-stop circuit and a [photo guide](https://tonci213.github.io/vanderbilt-simulator-3d/#photos). Some photographs are loaded from the credited publisher. Open Building guides from the home screen to listen to all 54 stops. Each stop includes an English AI-narrated recording, its full transcript and translated text in Indonesian and Spanish. Extra local information appears below the transcript. The 25 official YouVisit links are still available separately. In Student Life, choose Building guides from Pause to listen between conversations. Changing the text language never switches to a device voice. Saved recordings take priority for that language. Use Auto to toggle playback on arrival.

[Play online](https://tonci213.github.io/vanderbilt-simulator-3d/#online) to join at Old Gym. A nickname is optional. Nearby visitors can see your avatar, session name and game position while you share a space. Wave or invite a player to a one-to-one chat. Both players must agree before exchanging messages. Messages are processed on the game server and are not end-to-end encrypted. Avoid sensitive information. Leaving the session ends the conversation. Story progress stays individual.

On phones and tablets, drag the circular pad to walk and swipe the world to turn the camera. On desktop use the arrow keys. At a marked crossing, follow the prompts with the on-screen button or Z. In Student Life, wait at a VandyRide stop and select a seat when the shuttle boards you.

No GitHub sign-in is required. The Pages version runs in your browser. Game progress is saved on this device and does not transfer from a different website.

## Publishing

The source is on `main`. GitHub Pages serves the root of `gh-pages`, which includes the compiled game, media, fonts and credits. Publish changes by updating that branch. Run `node scripts/build-pages.mjs` after installing dependencies to generate the static client in an empty `out-pages/` folder. GitHub Pages hosts the game. The existing Cloudflare Worker and D1 handle multiplayer separately. The Worker accepts the specific GitHub Pages origin for this project. Other deployments must configure their own endpoint and allowed origin in `public/peers.js` and `worker/multiplayer.ts`.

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
