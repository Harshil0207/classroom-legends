---
name: classroom-legends-style
description: Apply the Classroom Legends visual style to a new or existing game or interactive interface. Use when asked to reuse its warm miniature 3D scenes, handmade stationery UI, object selection, lighting, motion or feedback.
---

Read [README.md](README.md) and inspect [the desktop composition](references/menu.png) and [the touch layout](references/touch-1-390.png). For gameplay, inspect the linked example closest to the requested view.

Keep the destination project's mechanics, controls, framework and content unless the user requests a change. Map its main actions to recognizable physical objects. Carry over the warm side light, grounded miniatures, paper labels, short tactile motion and legible feedback. Give the scene its own lettering, wear marks and subject matter.

For Three.js projects, adapt [look.ts](assets/look.ts) together with [surfaces.ts](assets/surfaces.ts). Use [style.css](assets/style.css) under a .cl wrapper or translate the relevant tokens to the existing UI layer. Avoid mounting another renderer or animation loop. Reference images are for visual comparison only.

For implementation tasks, build the requested changes and compare rendered results against the README checklist. Report which viewports and interactions were actually tested and any differences from the reference.