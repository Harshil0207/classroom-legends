# Classroom Legends release review

**Verdict** — Ready for a static-host staging release. Complete real-device checks on the target HTTPS origin before a broad mobile launch.

## Player and competition review

The strongest first impression comes from choosing a real desk object. The 2003 chalkboard, classroom decorations and worn paper make Backbenchers the most evocative scene. Notebook Wars stands out for making the paper fold part of the aiming mechanic. Hand Cricket and Book Cricket share the same scoring language while rewarding different skills. Book Cricket relies heavily on chance. A straight first shot can decide an Eraser Fight duel, so best-of-three makes a better competitive format. The short tournament keeps longer games manageable and survives a refresh between rounds. Hands and classroom figures remain stylized, and flight scenery repeats.

## Changes

- Shorter camera opening and a tap or click prompt. Mode-specific setup and pause instructions. Landscape guidance follows the actual goal arrow.
- Resolved contradictory flight results, clarified cricket targets and team winners, and replayed tied best-of-three knockout rounds. Personal achievements use the profile player's performance.
- Removed the initial flick lockout. Shared aiming-dot assets. Added accessible control names, safer saved-data restoration and loading recovery.
- Seeded the match harness before module initialization so the game captures the intended random source. Two consecutive runs returned identical results.

## Completed matches

Chrome ran the game modules with a 60 Hz simulation clock and scripted inputs via node rounds.mjs. All 28 normal and short solo and local cases ended. Standard solo results from rounds-results.json follow.

| Game | Result |
|---|---|
| Backbenchers | 300 points, target reached |
| Eraser Fight | P1 won |
| Notebook Wars | P1 won 5–1 |
| Coin Football | P1 won 3–2 |
| Book Cricket | P1 won 24–14 |
| Paper Plane Challenge | 180 m course completed, 270 points |
| Hand Cricket | CPU won 5–3 |

The UI tournament completed with 412/700, including a reload after round one. The full-length matches used direct module control. Production UI tests separately exercised actual mouse and keyboard actions in every game.

## Verification

- TypeScript and all 12 automated rule groups passed. Prediction and flick checks exercised simulated 30, 60 and 120 Hz updates. The touch suite covered cancellation, rotation and simultaneous steering and Boost.
- The desktop smoke test reported 100 geometries and 35 textures on each of seven returns. These counters cannot exclude long-session heap growth.
- Run npm run build and npm run preview. Set URL to the preview origin for node release.mjs, node mobile-check.mjs and node playtest.mjs. The release test opened all seven games and checked help, pause, resume, confirmed restart, home, a single canvas and a malformed save. No browser errors, warnings or failed requests were recorded in that run. All 80 mobile menu and HUD checks passed across ten sizes.
- Chrome at 1366 × 768 on localhost submitted the first classroom frame in 1191, 685 and 576 ms with network cache disabled. Play to HUD plus one animation frame ranged from 73 to 999 ms, with Backbenchers first to load physics. These measurements do not include public network latency.
- Desktop Intel UHD 730 with Chrome mobile emulation at 390 × 844 and DPR 2 averaged 60.2 main renders/s in a three-second flight sample, 8.3 at the resting desk and zero while waiting for an eraser flick. See TESTING.md for the benchmark method.
- Vite completed with a chunk-size warning. The main JS is about 177 kB gzip. Rapier loads on demand at about 1.65 MB gzip. Serve compressed files. No public upload was performed.

## Remaining checks

Verify physical iOS Safari and Android Chrome, real safe areas, touch comfort, device audio, sustained thermal performance and battery use. Test the deployed host on a slow connection. AI history and rules received automated checks, but match balance needs human playtesting. No claim of exhaustive mode, hardware or browser coverage.