# Credits and asset provenance

## 3D models

All nine station models are **built in code** from primitives, beveled geometry and
PBR materials in `src/three/stations/`. No downloaded GLB assets are used, so the
3D asset payload is 0 bytes and there is no third-party model licence to honour.

Reason for not using Poly Pizza / Quaternius / Kenney GLBs: the nine stations must
share one palette, one lighting rig and one material language, and each needs
bespoke animation (book pages, CNC door, growing crops, cart physics). Rigged
downloads cannot do that consistently, and mixing sources would show.

## Typeface used for the extruded hero name

`src/assets/helvetiker_bold.typeface.json` — bundled with **three.js**
(`three/examples/fonts/`), MIT licensed, © three.js authors.

It is used only for the 3D extruded "JEEL PATEL" letterforms. Space Grotesk has no
extrudable 3D face available offline, so the nearest bold grotesk bundled with the
engine is used for geometry. All HTML text uses Space Grotesk as intended.

## Fonts (web)

- Space Grotesk — SIL Open Font License 1.1
- Inter — SIL Open Font License 1.1
- JetBrains Mono — SIL Open Font License 1.1

Loaded from Google Fonts.

## Images

- `public/og.jpg` — generated for this site (abstract particle field). No stock
  photography, no third-party imagery.
- `public/favicon.svg` — hand-authored SVG.

## Libraries

React, three.js, @react-three/fiber, @react-three/drei,
@react-three/postprocessing, postprocessing, GSAP + ScrollTrigger, Lenis,
Zustand, Tailwind CSS, Vite. All MIT / Apache-2.0 licences.
