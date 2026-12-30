# Vanderbilt Simulator 3D

[Open the simulator](https://tonci213.github.io/vanderbilt-simulator-3d/)

An independent, interactive campus tour and student life simulation set in Nashville. This is a student project and is not an official Vanderbilt University navigation or admissions service.

## Play on GitHub Pages

[Student Life](https://tonci213.github.io/vanderbilt-simulator-3d/#student-life) starts a four-chapter story at Old Gym. Follow the gold trail, face your classmate and choose an action. Each of 16 decisions adds an entry to your campus guide. Open Mission to revisit the goal, choose an optional situation or read your guide.

[Vanderbilt Tour](https://tonci213.github.io/vanderbilt-simulator-3d/#tour) includes a [58-stop itinerary with photographs](https://tonci213.github.io/vanderbilt-simulator-3d/#photos). Look for Housing in the itinerary to explore sample rooms, including the [three layouts at Hank Ingram House](https://tonci213.github.io/vanderbilt-simulator-3d/#photos/hank). Some photographs are loaded from the credited publisher. The Vandy Cart departs when everyone is seated, with a brief welcome on the way to the next stop. The walk, bus and photo itinerary retain the full Old Gym introduction.

All 58 stops include recorded English AI narration. Most now tell a longer story. Open About this stop for written history in English, Indonesian or Spanish. The 25 official YouVisit links remain separate. In Student Life, choose Building guides from Pause to listen between conversations. Changing the text language never switches to a device voice. Personal recordings take priority for that language. With Auto on, the album and guided tour move to the next stop when the recording ends. On phones a tap on Listen may be needed to start playback.

In Student Life, students greet each other and wave goodbye before walking away. After a bump, check on the other pedestrian. If you walk into a moving car off the marked crossing, the game pauses for a fictional emergency response. No real call is placed. The follow-up mission starts back at Old Gym and leads to [Zerfoss Student Health Center](https://tonci213.github.io/vanderbilt-simulator-3d/#photos/zerfoss). Tap Student Health on the map to find it at any time.

The four new exterior stops include Zerfoss, [The Vanderbilt Clinic](https://tonci213.github.io/vanderbilt-simulator-3d/#photos/clinic), [BCM](https://tonci213.github.io/vanderbilt-simulator-3d/#photos/bcm) and the [Ben Schulman Center for Jewish Life](https://tonci213.github.io/vanderbilt-simulator-3d/#photos/schulman). The simulation uses illustrative models and game routes. See the source links in each guide for real campus information.

[Play online](https://tonci213.github.io/vanderbilt-simulator-3d/#online) to join at Old Gym. A nickname is optional. Nearby visitors can see your avatar, session name and game position while you share a space. Wave or invite a player to a one-to-one chat. Both players must agree before exchanging messages. Messages are processed on the game server and are not end-to-end encrypted. Avoid sensitive information. Leaving the session ends the conversation. Story progress stays individual.

On phones and tablets, drag the circular pad to walk and swipe the world to turn the camera. On desktop use the arrow keys. At a marked crossing, follow the prompts with the on-screen button or Z. In Student Life, wait at a VandyRide stop and select a seat when the shuttle boards you.

No GitHub sign-in is required. The Pages version runs in your browser. Game progress is saved on this device and does not transfer from a different website.

## Campus map and geometry

The [Vanderbilt campus map](https://www.vanderbilt.edu/map/) and the [Facilities campus plan](https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/20/2025/05/ColorCampusMap09102024-1.pdf) are visual references. The bundled Campus Viewer footprints, paths and roads supply coordinates. The map is a snapshot. Building heights, facades, stairs and interiors are illustrative, and routes are for play only.

The searchable map has 52 destinations, including all 42 entrances and ten outdoor viewpoints. Search by name, street or campus building number (try 121 for Sarratt or 23B for Zerfoss). Numbered pins identify simulator destinations. A shared footprint can have multiple destinations, and a single destination can span several buildings. The walking marker points to the in-game reader or outdoor viewing spot. The 34 passport stamps and 58-stop tour are separate collections.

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
