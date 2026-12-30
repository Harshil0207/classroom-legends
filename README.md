# Classroom Legends

Seven Games. One Classroom. Endless Memories.

A single-screen WebGL 2 game collection. Pick an object, its label or the Games list. Select a mode, then Play. No account, network service or installation is needed by players. Use an HTTP server, as browser module imports do not work reliably over file URLs.

## Run locally

Use a current Node.js 22.18+ or 24+ installation and npm.

```sh
npm install
npm run dev
npm test
npm run build
npm run preview
```

Vite is selected automatically after installation. The configuration uses a relative base for subdirectory hosting. For the supplied static archive, extract it and serve the directory containing index.html. Do not serve the repository root.

The development environment could not reach the npm registry. It already had Three.js 0.188.0, Rapier 0.21.0, TypeScript and browser tooling. The included runner also supports a TypeScript and import-map build using these dependencies when Vite is absent or OFFLINE_BUILD=1 is set. The packaged production build uses Vite. To reproduce the browser tests after installing, set OFFLINE_BUILD=1 in the shell before building and previewing. In PowerShell use `$env:OFFLINE_BUILD='1'`. Its default URL is http://127.0.0.1:5197. This development server binds only to loopback.

## Deploy

Upload the **contents** of dist, or the contents of the static archive, to a static host under one directory. Preserve file names and case, enable HTTPS and serve JavaScript with its correct MIME type. The provided offline build uses an inline import map. If applying a restrictive Content Security Policy, allow that map by hash and permit WebAssembly compilation. Rapier includes its WASM payload in its JavaScript package. There are no runtime requests to a third-party CDN. Keep the included dependency license files. Enable gzip or Brotli, revalidate index.html and cache hashed assets long term. Retain prior hashed files during rollouts for players with an open tab. A strict CSP needs a hash for the inline startup fallback.

On a host which builds from source, use npm install and npm run build with dist as the publish directory. Test the final HTTPS origin before handing it to players. Switching origin or port gives a different local save.

## Controls

- Tap an object or use arrows, Tab and Enter. Select the profile for records and a nickname. M toggles audio and F toggles fullscreen where supported. During a game, Escape pauses and R opens restart confirmation.
- **Backbenchers** — drag up about a third of the shorter screen dimension. Adjust until the dotted trajectory confirms the shot. Aim into the open bin, watching for the teacher to turn. Avoid three catches. Trick shot requires a bounce.
- **Eraser Fight** — pull backward on your piece, release and wait for settling. Offset the pull to spin. Survive three waves in Survival. In Teams, blue and gold face red and green.
- **Notebook Wars** — deploy or auto-place tanks. Aim on your own page. A point is reflected about the vertical fold. Hidden local play uses a pass screen. Limited ink gives ten shots per side.
- **Coin Football** — pull back on your team's coin. Follow the arrow beside the score. Arcade uses the middle gold coin as the ball. Classic allows a direct goal or a pass through the other two coins to keep control. First to three wins. Penalty is sudden death.
- **Book Cricket** — call the toss, tap the book and watch the left page. Its last digit determines the score. Zero is out and the result for eight is configurable. Batting second wins upon crossing the target. The computer opens its own pages.
- **Paper Plane Challenge** — swipe up to launch. Steer by dragging from your touch point or use WASD / arrow keys. Space or Boost accelerates, then recharges for 1.3 seconds. Swipe speed and direction set the initial velocity. Collect consecutive rings and aim for centre at the finish. Blue pickups boost speed.
- **Hand Cricket** — call odd or even. Choose 1–6 or optionally zero. A match costs a wicket. The CPU chooses before the player. In local play, hand over the device between picks. Number keys work during a delivery.

The tournament has seven short rounds and a 700-point ceiling. Scores are individually clamped to 0–100 using three throws, a knockout, two tanks, one goal, three legal deliveries, a 48 m flight and three hand-cricket deliveries. Exclusive wins in Eraser Fight earn 100. Tournament cricket uses 15 runs for full points. Points in the flight round include ring streaks and landing accuracy. The next round is saved when a result opens. In-progress physics states are not persisted.

The first player owns the local profile. Stars, achievements, experience and high scores use localStorage under legends. With storage disabled, progress lasts for this session. Five stars unlock the Festival colours setting. Reset in Settings clears that origin's game save. Start a new game to see changed cosmetic options.

## Code map

- src/main.ts controls navigation, HUD, input, dynamic imports, results and tournament state. Only one game runs at once.
- src/core.ts owns the shared renderer, camera, scene, resource cleanup, Web Audio and save preferences.
- src/art.ts, finish.ts, prints.ts, classArt.ts, room.ts and menu.ts build the original mesh and canvas artwork. No remote models or fonts are required. The foreground uses projected shadows from contact.ts. vista.ts refreshes a lower-resolution classroom through the same renderer, and furniture.ts batches static meshes. crest.ts draws the title with original SVG paths.
- src/feedback.ts provides shared motion-aware callouts and impacts. src/innings.ts builds articulated hands and textbook illustrations. src/physics.ts owns each active Rapier world and runs bounded 60 Hz steps with interpolation. table.ts implements the shared flick engine. back.ts and flight.ts handle projectile and flight logic.
- src/pages.ts, cricket.ts and notebook.ts share the page animation and implement turn-based play. rules.ts contains pure rules covered by test.mjs.
- See TESTING.md for measured results and remaining work.


## Mobile controls and graphics

On wide touchscreens, Eraser Fight and Coin Football put the goals or desk ends on the left and right. Pull away from your target and release. Touch near the center of the piece for a straight shot. Rotating the screen cancels a drag. In flight, swipe up to launch and drag to steer. A second thumb can press Boost.

Auto uses the average interval between active frames. Two slow windows above 34 ms lower the resolution one step. Seven fast windows below 22 ms restore a step. Each window spans at least 900 ms and 12 frames. Lower steps disable dynamic shadows. The touch drawing buffer is capped at 1.75 million pixels, or 3.2 million on High. Idle gameplay waits for input except where time, animation or physics still matter. See TESTING.md for measured results and limitations.

See RELEASE.md for the latest production verification. Unset OFFLINE_BUILD before building the public package.

## Reuse the visual style

The [portable design guide](classroom-legends-style/README.md) includes reference images, an assistant prompt, scoped CSS and Three.js helpers. [Download the skill folder](classroom-legends-style.zip) to reuse it in another project.
