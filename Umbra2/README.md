# Kuro Bisu — ASCII whales & sharks

*Kuro Bisu (クロビス) — black bismuth.*

A single full-screen ASCII tank: whales and sharks drawn live on a character grid
(default **280 × 280**, adjustable 80²–320²), with a small control panel to choose
what is in the water. No website — just the animals and the controls.

The engine is adapted from [ascii-sharks](https://github.com/stackedlol/ascii-sharks)
(simulation and shark silhouettes) and
[dsh-ascii-whales](https://github.com/Chael-Chael/dsh-ascii-whales) (humpback and orca
geometry, Whale Mono glyph face). See `CREDITS.md` and `licenses/` for attribution.

No framework, no runtime dependencies, no network calls. Plain HTML, CSS and one
bundled IIFE script.

## Open it

- **Quickest:** double-click `index.html`. It runs from `file://` as-is.
- **Local server:** `node serve.mjs` (or `npm run serve`), then open <http://localhost:8080/>.

## Controls

- **All / Whales / Sharks** — cast presets.
- **Species chips** — toggle each of the 11 species in and out (never empties the tank).
- **Tint** — natural species tints or one of five colour overrides.
- **Speed** — simulation speed, 0.1×–3×.
- **Grid** — grid resolution, 80²–320² characters (default 280²).
- **Body wave** — how much the animals undulate, 0–2.
- **Grid lines** — brightness of the background cell grid (default off).
- **Wake** — strength of the shimmering wake field behind the animals.
- **Animal size** — how much of the frame the largest swimmer fills (default 0.70).
- **Full / Shaded / Silhouette / Spine** — how much of each animal is drawn
  (default Shaded).
- **Dark / Paper** — black stage or graphite-on-paper stage.
- **Pause** — freeze the simulation (reduced-motion users get a still frame automatically).
- Click the water for a ripple.

Cells are sized to the viewport and the animals are kept whole inside the frame at
any window size.

## Development

```
npm run build      # esbuild: src/main.ts -> app.js
npm run typecheck  # tsc --noEmit
node tests/smoke.mjs   # headless-Chrome checks (needs playwright-core + Chrome)
```