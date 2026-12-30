# Classroom Legends · Reusable 3D style guide

**Give this folder to the next project.** The design should feel like reaching across a sunlit desk to pick up a small, well-loved object. The player should recognize the object, understand its action and see where it belongs before reading a paragraph.

![Desktop menu with seven miniature objects on warm oak, taped paper labels and the classroom behind](references/menu.png)

## How to reuse it

- **For a coding assistant**, attach the folder or put it in the new repository. Ask the assistant to read this README and inspect the screenshots. The prompt below works even without skill support.
- **For Codex**, copy the whole `classroom-legends-style` folder into the destination repository's `.agents/skills/` directory. Invoke `$classroom-legends-style` in a new session.
- **For developers**, copy the three files in [assets](assets/) together into your source tree. The TypeScript helpers use Three.js and browser Canvas 2D. The CSS works independently. No game state, Rapier, registration, external fonts or asset service is required.

### Copy this prompt

> Use the attached Classroom Legends style guide to implement the visual design of my project. Inspect the desktop and mobile references first. Keep my existing features, navigation, input and engine. Turn the primary choices into handcrafted, recognizable 3D objects with warm window light, soft contact shadows and short paper labels. Adapt the objects, lettering and surface details to my theme. Implement the lift, press, selection and reward states with reduced-motion alternatives. Check the rendered result in portrait, landscape and desktop layouts. Tell me what you verified.

## 1. Compose the scene

**Start with the surface.** Place the camera above and slightly in front of it. Let the backdrop establish the setting in the upper quarter. Reserve the rest for objects, names and bottom actions. Put the profile at top left and utilities at top right. Keep the title centered over quieter scenery.

| Reference | Layout | Object centres from the top | Label offset |
|---|---|---|---|
| Desktop | Four across, then three centered | 39.5%, 68.1% | 13% of viewport height below |
| Portrait below 0.91 width/height | Two, two, three | 31.8%, 51.9%, 69.9% | 8.8% below |
| Short landscape | Four, then three | Compress both rows toward the desk edge at 24.5% | Scale with available height |

These positions suit seven choices. For other counts, distribute each row by eye and preserve breathing room. Use the actual navigation bounds and safe insets. Cast a camera ray through each desired screen centre onto the tabletop plane. Anchor the model and contact shadow together. Position the HTML label in the same screen coordinate system.

[Portrait screenshot](references/touch-1-390.png) · [Landscape screenshot](references/touch-1-844.png)

**Keep the silhouettes distinct.** Mix one tall object, a folded or angular piece, one open spread and smaller grouped pieces. Turn adjacent objects a few degrees in opposite directions. Check that every choice is recognizable at thumbnail size. Keep secondary props around the edges.

**Change the setting freely.** In a seaside workshop, replace the desk with a painted workbench, the chalkboard with a weathered sign and the coins with brass compass parts. A folded chart can open level selection, a pocket radio can open sound settings and a logbook can show records. Use salt marks and pencil bearings instead of school initials.

## 2. Set the lighting and make the objects

The reference uses metre-scale geometry in a Y-up world, a perspective camera at 40° vertical FOV, and sRGB colour maps. For the desk view, start with camera position `(0, 1.31h, 0.59h)` looking at `(0, 0, -0.035)`. Use `h = 1.14` in portrait and `max(0.69, 1.42 / aspect)` otherwise. This assumes a desk close to 1.44 × 0.88 m, resized to frame the viewport. Adjust clipping planes to your world.

| Element | Starting recipe |
|---|---|
| Afternoon key | Directional light from (−6, 8, −3), #FFEBC9, intensity 1.72 |
| Soft fill | Hemisphere sky #FFFAFF and ground #FFD2AA, intensity 1.81 |
| Depth | #FFE4BB background and exponential fog #FFE0AC at 0.022 for room-scale scenes |
| Grounding | Bake a 256² silhouette for each rigid prop. Layer projected masks with blur 4, 8 and 2 px and alpha 0.32, 0.28 and 0.24. Fade and shift it during lift. |
| Dynamic shadows | For moving game pieces, start with PCF, a tightly fitted light camera and 1024² map. Use 2048² selectively. The menu uses baked contact masks. |

Use the destination renderer's existing colour pipeline. Match the brightness of cream paper and the distinction between dark green and ink before adding post-processing. The original menu caches the distant room separately and disables the sun's live shadow pass.

### Material recipes

- **Oak** — Stack a darker rounded lower plank and a warm top skin. Add a flush grain map, four screw heads with slots and a few scratches. The supplied oak painter uses five boards, flowing grain around knots, deterministic seed 712 and a 1728 × 1056 canvas, reduced to 1024 × 640 on Low. Change the two inscriptions in [surfaces.ts](assets/surfaces.ts) for a different setting.
- **Paper and books** — Separate cover, page block, page edges and printed top layer. Use cream stock, faint fibre noise, faded blue rules and one red margin. Add a bookmark or binding and a slight curl along the spine. Draw type and diagrams into CanvasTexture at their final proportions.
- **Rubber and plastic** — Round the ends of a matte body, inset a contrasting sleeve, then add a narrow stripe, small original lettering and a worn corner. Let the broad faces carry the colour.
- **Coins** — Use a shallow 48-sided cylinder, a raised torus rim, fine radial ticks and a separate transparent face print. The brass helper uses metalness 0.56 and roughness 0.31. A pair of analytic reflected light bands suggests a barred window as the coin spins.
- **Folded and crumpled paper** — Give the plane separate triangular wings, a central valley and actual folds. Disturb the vertices of a small faceted sphere for a paper ball. Keep gameplay collision proxies simple.
- **Room** — Repeat benches and grilled windows with instancing. Spend detail on a few clues to time and place, such as a dated chalkboard, uniform sleeves, a lunch box and a steel bottle. Animate fans and a sparse drift of dust away from the objects.

[First-person example](references/action-0.png) · [Overhead pitch](references/action-3.png) · [Notebook fold](references/action-2.png)

## 3. Build the interface

| Role | Colour | Use |
|---|---|---|
| Classroom green | #214C3B | Surround and loading screen |
| Deep green | #16483D | Raised controls and dark outlines |
| Notebook cream | #FFF7E5 | Paper panels and text on dark controls |
| School yellow | #FFC543 | Primary action and selected details |
| Ink | #202A32 | Body text |
| Ballpoint blue | #28599B | Rules, pen drawings and secondary markings |
| Pencil red | #CE4833 | Number circles and small emphasis |
| Focus blue | #56CAFB | Visible keyboard outline |

**Logo.** Draw a chunky, tightly spaced wordmark with cream and yellow fills, a deep green keyline and a small offset shadow. Tilt the lockup about −1.3°. Add one theme-specific sketch and a short ribbon for the tagline. The original uses custom SVG paths. Draw new lettering for a new name.

**Type.** Use bold Trebuchet MS with Arial fallback for instructions and numbers. Use Comic Sans MS, Chalkboard SE or a locally licensed handwritten face for short labels. Measure wrapping on devices where the fallback changes. Use 14–20 px for gameplay copy and larger numbers when space permits.

**Interaction.** Use deep green raised buttons, one yellow primary action, a 4 px solid underside and a warm diffuse shadow. Paper labels rotate between −3° and +3° and have a strip of translucent tape. A modal resembles a ruled page with a yellow binding and layered paper edge. The score sits on an opaque dark lozenge. Keep gameplay visible through the centre.

```html
<div class="cl">
  <button class="tag" style="--tilt:2deg">Map room</button>
  <span class="score">Round 2 of 5</span>
  <button class="primary">Play</button>
</div>
```

[Scoped CSS](assets/style.css) also provides `.sheet` and `.stamp`. Use a real button for each clickable label, connect the model and label to the same action, and remove transient stamps after 820 ms even with motion disabled.

## 4. Give interactions weight

| Event | Reference movement |
|---|---|
| Arrival | Ease from the room to the desk over 580 ms. Return in 220 ms. Let input skip the move. |
| Hover or focus | Lift 0.027 m using interpolation factor min(1, 12 × delta seconds). Shift the shadow by (0.68y, 0.36y) on X/Z and reduce opacity from 0.82 by 13y. |
| Press | Brighten to 116% and rise 2 px on hover. Sink 3 px on press. Use 150 ms transitions. |
| Select | Aim at the chosen object and approach over 400 ms. Fade the new view from 30% opacity and scale 1.04 to its resting pose over 320 ms. |
| Page turn | Use a 44 × 8 subdivided half-sheet with separate front and reverse prints. Integrate each column's tangent from the spine. Peak curvature and crease shadow at mid-turn, then flatten. |
| Impact | On a significant hit, translate the canvas by at most 2.6 px using multipliers 0, 1, −0.68, 0.33, 0 over 142 ms. Leave the HUD steady. |
| Reward | Emit 6–13 paper fragments, 5 × 10 px, travelling 24–48 px over 340–460 ms. Show one stamp at −4°, scaling 0.75 → 1.12 → 1, then fading upward 12 px over 820 ms. |

Use quiet paper sounds for selection, a short low thump for rubber and paired bright taps for metal. Start audio on a user gesture. Pair every sound or colour cue with text, position or shape. Honour reduced motion by skipping zoom, shake and bursts while keeping the status readable.

## 5. Use the optional Three.js helpers

The helpers target Three.js 0.188.0 and a browser TypeScript bundler. They do not create a renderer, camera or frame loop. In an existing scene, add the lights only if you need this lighting setup.

```ts
import * as THREE from "three";
import { lightRig, oakMap, brass, contact, lift } from "./assets/look.js";

const rig = lightRig();
scene.add(rig);
const grain = oakMap(false);
const tabletop = new THREE.Mesh(
  new THREE.PlaneGeometry(1.44, 0.88).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ map: grain, roughness: 0.78 })
);
scene.add(tabletop);
const slot = new THREE.Group();
scene.add(slot);
const piece = new THREE.Group();
slot.add(piece);
const disk = new THREE.Mesh(
  new THREE.CylinderGeometry(0.04, 0.04, 0.008, 48),
  brass(0xd69932)
);
disk.position.y = 0.004;
piece.add(disk);
const shade = contact(piece, 0.16);
slot.add(shade);
// Call this from the host frame loop, with delta time in seconds.
function updateSelection(selected: boolean, dt: number) {
  lift(piece, shade, selected, dt);
}
```

Place or rotate the entire slot. Bake the shadow once with the piece at rest. The span must contain the projected silhouette plus blur. The helper targets static, ordinary triangle meshes. For animated or instanced objects use a simple footprint or dynamic shadows. Reuse the oak map and dispose textures, geometries and materials when their last owner exits. The brass shader hook uses Three.js's WebGL shader chunks. On another renderer, reproduce the two light bands using its native material system.

## 6. Acceptance checklist

- At 1366 × 768, 390 × 844 and 844 × 390, can a newcomer identify the main action in under three seconds? Compare a screenshot with the reference at the same orientation.
- Can a player use every object by touch or keyboard? Aim for 44–48 CSS px controls, a generous invisible pick area and a list alternative. Ignore swipes that cross a menu item.
- Do the model, label, shadow and hit area still align after resizing? Check the longest name, safe areas, pause, lost pointer capture and rotation during a drag.
- Are paper edges legible, metallic glints directional and contact shadows attached? Check that the foreground remains clearer than the room.
- Use one renderer. Cache textures, instance repeated props, pause hidden scenes and stop idle rendering where possible. Measure active frames separately from idle. The original Auto preset steps through pixel ratios 1.65, 1.3, 1 and 0.8.
- Repeat scene changes and verify GPU resource counts stabilize. Record actual device tests separately from desktop emulation.

### Original project map

For deeper changes in a copy of Classroom Legends, see `src/menu.ts` and `src/vista.ts` for composition, `src/art.ts`, `src/finish.ts` and `src/prints.ts` for objects, `src/room.ts` and `src/classArt.ts` for scenery, `src/pages.ts` for deformation, `src/feedback.ts` for effects, and `src/crest.ts` plus `style.css` for lettering and controls. The portable files in this folder work independently of those paths.