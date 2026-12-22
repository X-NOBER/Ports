# Credits and licences

Kuro Bisu is an adaptation assembled from three open-source projects. Nothing below is
relicensed by this page: each source keeps its own authorship and terms. The licence texts
are copied into [`licenses/`](licenses/) and the fonts into `assets/fonts/`.

Shallow reference clones of all three projects live in `repos/` (each clone of the default
branch at the commit below). They are not loaded by the page and can be deleted without
affecting the site.

## 1. stackedlol/ascii-sharks — simulation engine and sharks

- Repository: <https://github.com/stackedlol/ascii-sharks>
- Pinned commit: [`fff1af0`](https://github.com/stackedlol/ascii-sharks/commit/fff1af0)
  (reference clone: `repos/ascii-sharks`)
- Licence: MIT, Copyright (c) 2026 drewdi — [`licenses/ascii-sharks.LICENSE.txt`](licenses/ascii-sharks.LICENSE.txt)

What came from it:

- `src/ocean/math.ts`, `src/ocean/species.ts`, `src/ocean/life.ts` — copied unchanged.
- `src/ocean/world.ts` — the `World` class: fixed 60 Hz step, fish boids schooling with
  alignment/cohesion/milling and mouse/pointer scatter, shark hunger and prey pursuit,
  orbit behaviour, 20-node flexible spines, consumption and fish respawn, wake deposit.
  Adaptation edits: `SharkKind` union gained `humpback` / `orca` and the original
  `whale` (whale shark) key was renamed `whaleshark`; containment now uses a per-species
  keep box (`BOUNDS`: snout reach, fluke reach, sideways reach) instead of a single inset,
  so every drawn part of an animal stays in frame; `fit` scales a contained cast to the
  canvas; `baseLength` scales down to 90 px so single specimen plates fit small canvases;
  `setCast` re-seeds a tank with a new cast. The small-fish school is still in the engine
  but this page runs every tank with `fish: 0`, so only the swimmers are shown.
- `src/ocean/renderer.ts` — the character-cell rasteriser (multi-sample coverage per cell,
  glyph ramp `:;t%SX8#@`, fins, tails, markings, eyes, gills, spots, heat, fish dashes,
  wake diffusion, Game of Life overlay, `spine`/`silhouette`/`shaded`/`full` stages) and the
  original shark shapes: `classic` (reef shark), `hammerhead`, `tiger`, `zebra`,
  `greathammer`, `mako`, `thresher`, `nurse`, and the whale shark (renamed `whaleshark`,
  formerly `whale`).
- Adaptation edits to the renderer: RGBA grid colour, `white` / `onWhite` palette entries,
  `gridOpacity`, `wake`, body `tint`, `setTheme(theme, look)`, `FLAG_WHITE` cells for orca
  patches, `bodySwing` multiplier for the spine wave, and whale-aware flipper/fluke
  sampling and bounding reach. For the high-resolution edition the upstream cell rule
  (`width / 124`, 8–13 px) was replaced by a finer adaptive rule (`cellSize()`, 6–13 px,
  backed by a height term), glyphs are scaled to fill their cell, coverage uses 8 sub-samples
  plus the centre (threshold 0.7), the outline glyphs are dimmed to stay a soft edge, and
  wake radii, spot radii, block inset and wake dots scale with the cell. Engine default
  pixel-ratio cap raised to 3 for crisper backing stores. Renderer additions: `fit` mode
  (grid chosen to match a fitted cast, 5 px floor, per-resolution DPR cap), a per-species
  drawn-reach table (`BOUNDS`), batched block and glyph drawing grouped by fill style,
  whole-cell tests for interior cells and four-point probing for clipped or fin-only
  cells, and a shared fin/fluke test (`inFin`) used by the outline pass.
- Ideas kept from its demo pages: the four-stage anatomy panels, Conway's Life trail option
  (`Life` overlay), presets of mixed species and the `still` one-frame mode.

## 2. Chael-Chael/dsh-ascii-whales — humpbacks, orcas and the Whale Mono face

- Repository: <https://github.com/Chael-Chael/dsh-ascii-whales>
- Pinned commit: [`df873d4`](https://github.com/Chael-Chael/dsh-ascii-whales/commit/df873d4)
  (reference clone: `repos/dsh-ascii-whales`)
- Licence: MIT, Copyright (c) 2026 Chael-Chael, for the original integration, configuration,
  build/test scripts and documentation —
  [`licenses/dsh-ascii-whales.LICENSE.txt`](licenses/dsh-ascii-whales.LICENSE.txt). Its
  vendored copy of ascii-sharks keeps the upstream authorship above; the MIT text explicitly
  does not relicense that vendored source.
- Third-party notice: [`licenses/dsh-ascii-whales.THIRD_PARTY_NOTICES.md`](licenses/dsh-ascii-whales.THIRD_PARTY_NOTICES.md)
- Vendored lineage notice: the project's *Kanji* style adapts
  [michikusa404/ascii-kanji-sharks](https://github.com/michikusa404/ascii-kanji-sharks)
  (commit `7153916aebba0f34ce2d46904ad192188cdc6ceb`, MIT, Copyright (c) 2026 michikusa404;
  licence copied to [`licenses/ascii-kanji-sharks.LICENSE.txt`](licenses/ascii-kanji-sharks.LICENSE.txt)).
  That notice is preserved here and in the banner of `app.js`; no Kanji glyphs or Kanji
  rendering code are used by this page.
- Fonts: *Whale Mono* (`assets/fonts/whales-mono.woff`) and *Whale Hanzi*
  (`assets/fonts/whales-serif.woff`, not used on the page) are WOFF subsets produced by
  dsh-ascii-whales from **Geist Mono SemiBold** (The Geist Project Authors, commit `742b082`)
  and **Source Han Serif SC Regular** (Adobe, commit `7889f11`), both under SIL Open Font
  License 1.1. Subset names and copyright notices are retained; see
  `assets/fonts/README.md`, `assets/fonts/OFL-Geist.txt` and
  `assets/fonts/OFL-SourceHanSerif.txt`. Whale Mono keeps only ASCII U+0020–007E and U+00B7
  and is used for labels and canvas glyphs.

What came from it:

- `src/ocean/whales.ts` — copied unchanged from dsh's vendored `whales.ts`: the `humpback`
  and `orca` body profiles (rounded head, long flippers, paired flukes, orca eye/flank patch
  and flipper/body curves) with their exported helpers (`humpbackFlipper`, `orcaFlipper`,
  `orcaPatch`, `whaleFlukes`).
- `src/ocean/renderer.ts` — the `humpback` and `orca` shapes, their species tints, the
  white-patch cell class (`FLAG_WHITE`, `palette.white` / `palette.onWhite`) and the dark /
  light palette structure were merged from dsh's whale renderer into the ascii-sharks
  renderer.
- `src/ocean/engine.ts` — the `OceanEngine` loop is a smaller rewrite of ascii-sharks'
  engine; its options for light/dark theme, selected body colour, grid opacity, wake
  strength, fish population, pause/resume and reduced-motion handling follow dsh's whale
  settings. dsh's transparent-canvas / glass integration and Kanji/Hanzi features are not
  part of this page.
- Palette and product ideas — DeepSeek-blue default body tint (`#4d6bfe`), dark and paper
  themes, Whale Mono as the glyph face — come from dsh's defaults.

## 3. sapozhkov/ascii-lab-public — reference only (no longer embedded)

- Repository: <https://github.com/sapozhkov/ascii-lab-public>
- Pinned commit: [`e59f01d`](https://github.com/sapozhkov/ascii-lab-public/commit/e59f01d)
  (reference clone: `repos/ascii-lab-public`)
- Licence: code MIT, Copyright (c) 2026 Aleksandr Sapozhkov —
  [`licenses/ascii-lab-public.LICENSE.txt`](licenses/ascii-lab-public.LICENSE.txt).

This edition of the page is only the tank and its controls; the two ASCII Lab films
(*09 · Whale Breach* and *03 · Shark Intercept*, © ASCII Lab, CC BY 4.0) that an earlier
edition embedded were removed and are no longer shipped with the page. The reference clone
in `repos/` is kept for provenance only; their original interactive scenes remain at
<https://sapozhkov.github.io/ascii-lab-public/>. No ASCII Lab source code was copied into
the JavaScript engine.

## 4. This adaptation

Original to this page (no separate licence file; treat as all rights reserved by the
adaptor): the control-panel interface, the `OceanEngine` rewrite in `src/ocean/engine.ts`,
the species catalogue and presets in `src/species-data.ts`, the UI wiring in `src/main.ts`,
the build script, the smoke test and this documentation. These are provided as-is, with the
upstream licences above applying to everything derived from those projects.

Third-party runtime dependencies: none. Development only: `esbuild` (MIT) and `typescript`
(Apache-2.0) via npm; `tests/smoke.mjs` additionally expects `playwright-core` (Apache-2.0)
to be installed on demand and never ships with the site.
