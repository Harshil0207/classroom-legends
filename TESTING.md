# Verification record

Tested on Windows with installed desktop Chrome driven by Playwright Core, using the local static build. The browser was launched headless with SwiftShader support. These checks do not establish physical mobile compatibility or real-device frame rates.

## Reproduce

Run npm test. For browser checks, start the offline preview described in README, with Chrome installed. Run these separately from the project root.

| Command | Coverage | Observed |
| --- | --- | --- |
| npm test | Even pages 2–400, configurable eight, gesture pairs 0–6, segment crossings, fold reflection, surviving erasers, descending basket detection, flight scoring and normalized points | Passed |
| node check.mjs | Render menu at 1100 × 680 and 375 × 667 | Inspected |
| node smoke.mjs | Open, pause, resume and leave all seven games, save screenshots and check menu control bounds and overlap | Passed |
| node rounds.mjs | Drive game modules directly with a seeded generator, reduced motion and a fixed clock in the browser. Both short and normal core rules, solo and local. Checks that a result is reached, not whether every possible score is correct | 28 of 28 reached results |
| node journey.mjs | Chrome touch emulation, touch cancellation and swipe, synthetic game inputs, saved mute, settings, seven-round solo tournament, reload and resume after first result, ceremony, all-rounder badge, Hand Cricket last-ball replay | Passed |

Menu button and logo bounds were checked at 360 × 800, 375 × 667, 390 × 844, 412 × 915, 430 × 932, 667 × 375, 844 × 390, 915 × 412, 768 × 1024, 1024 × 768, 1366 × 768 and 1920 × 1080. The script measures DOM rectangles. It does not inspect every game at every size.

The renderer reported 100 geometries and 35 textures after returning from each of seven games in sequence. A previous extra texture per return was tracked to a shadow pass and corrected. This is a short-run GPU counter check, not a long-duration heap profile.

## Gameplay pass

- **Backbenchers** — The earlier preview advanced a free projectile without solving contacts. A Rapier snapshot now predicts the rim, desk and backboard using the same launch and wind functions. The guide is bounded to 78 physics steps. Very late rebounds can continue beyond that preview.
- **Eraser Fight** — An off-centre pull now shows the spin direction. Angular speed and a quiet period count toward settling. Strength, attack lanes and edge distance influence CPU choices. A clear, powerful centre shot can still end a duel immediately.
- **Notebook Wars** — The raised sheet previously duplicated the original ink below it. The underside now reveals ruled paper, the ink transfers at contact and the sheet opens before control changes. Hidden targeting uses prior strike marks.
- **Coin Football** — Fixed-step crossing tests interpolate the actual crossing point and account for post clearance. Slow replays include rotation. The CPU considers the contact point behind the ball and checks obstructed lanes.
- **Book Cricket** — Replaced repeated placeholder lines with illustrated science spreads. The even page sets the result. The scoreboard distinguishes a wicket from a legal defensive zero in the shared engine.
- **Paper Plane Challenge** — Swipe speed and direction affect release. Airspeed, lift, drag, pitch and bank shape flight. Assistance steers around approaching upright obstacles when the player is not steering sideways. Boost has a 1.3 s cooldown.
- **Hand Cricket** — The CPU commits before input, using separate, bounded histories for batting and bowling. Finger joints close before the simultaneous reveal. Tested a private 6 vs 6 resulting in a wicket.
- **Additional tests** — npm test covers twelve rule groups, including interpolated goals, legal deliveries and history-based choices. Run node feel.mjs against the offline preview for 12 shot predictions and nine table shots across simulated render steps of 30, 60 and 120 Hz. This does not measure device FPS. Run node playtest.mjs to exercise the desktop controls and save action screenshots for all seven games.

## Mobile rendering and input

Use the offline preview on port 5197 for the following scripts. Run the benchmark alone.

- **node mobile-check.mjs** taps all seven 3D object locations and enters each game. It checks menu and gameplay rectangles over ten phone and tablet viewports, including synthetic safe-area margins at 390 × 844 and 844 × 390. The test covers initial HUD states and the hand number panel. It does not cover every transient message or dialog.
- **node touch-play.mjs** exercises browser touch events with CDP. It checks cancelled flicks, rotation during dragging, landscape release, flight swipe and a second finger on Boost. It feeds synthetic 50 ms then 16 ms intervals to the adaptive controller and checks the sequence 3 → 2 → 1 → 0 → 1 → 2 → 3.
- **node mobile-bench.mjs** samples the main render pass for three seconds per scene after 2.4 seconds of warmup. Chrome emulated 390 × 844 at DPR 2 with Auto selected. ANGLE reported Intel UHD Graphics 730 via D3D11. The drawing buffer measured 643 × 1392. Frame counts reflect main render submissions, excluding the cached room pass. Calls and triangles are from the last sampled main frame. Resource counts come from Three.js renderer.info.memory.

| Scene | Main renders/s before → after | Geometries before → after | Textures before → after |
| --- | --- | --- | --- |
| Resting classroom | 60.3 → 8.3 | 152 → 102 | 34 → 32 |
| Eraser Fight waiting for a flick | 60.3 → 0 | 33 → 22 | 8 → 7 |
| Flying after Space launch | 60.0 → 60.2 | 287 → 33 | 4 → 3 |

Flight draw calls fell from 273 to 90. Submitted triangles changed from 8,248 to 8,392. The resting classroom still used 83 calls per main frame. These short samples show reduced work, with no measured flight frame rate increase. They do not establish battery savings, sustained mobile frame rates or total memory use.

## Scope and open checks

- The Pen Fight reference was unavailable through the research tool. Art and rules were implemented from the supplied brief.
- The Vite production build was verified with installed dependencies. The module-level regression scripts use the unbundled offline build. The production checks are listed in RELEASE.md. A clean registry installation was not tested here. No external deployment was made.
- No physical iPhone, iPad, Android or tablet runs. No Safari, Firefox or Edge runs. Real-device touch ergonomics, rotation mid-gesture, extended sessions, all mode combinations, simultaneous touches, GPU context restoration and frame-rate targets need more coverage.
- The scenes are stylized procedural models. Classroom variants share a room and change signage and obstacles. Flight locations are recycled course segments. Detail, character animation, flight aerodynamics, hand poses and AI strategy are simplified. Some requested refinements such as animated rules demonstrations, a virtual joystick, extensive cosmetic collections, advanced post-processing, separate medals per round and dedicated level art are absent.
- Web Audio provides synthesized effects, a fan and occasional bird calls. No recorded chatter or music is packaged. Sound generated music but the environment denied the file download. Audio mix and mobile speaker quality were not evaluated.

