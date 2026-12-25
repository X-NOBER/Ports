# Umbra — ASCII Sharks & Whales

A live ASCII ocean on a canvas: humpback whales and orcas cross the same water as
a golden Chinese dragon fish (龙鱼), hammerheads, tigers, makos, threshers, nurse
sharks, reef sharks and zebra sharks, every body drawn cell by cell. The dragon
has a long, flexible serpentine body, branching antlers, rippling barbels, a spiny
mane and a broad fan tail whose lobes flow as it swims. A school of small fish
bolts from the animals and from the pointer, and wakes spread out and fade.

Open `index.html` — it is one self-contained page: the simulation, the renderer and
the two fonts are inlined, so it needs no server and no network.

Open `wallpaper.html` for the sea as a transparent wallpaper: every species and
the school of small fish at 1.15× size, drawn as shaded colour blocks only on a
280 × 280 grid, with no characters, grid lines, heading, buttons, controls or
hint. It is a small page that pulls its script, style and fonts from the
`wallpaper/` folder beside it.

## Controls

- Move the pointer to part the school of fish; click to send up a splash.
- **Controls** (top right, on `index.html`): cast presets and per-species chips; ASCII, 汉字 or Kanji
  character styles; day or night; ocean colour; colourful shimmer; swimming speed,
  body size, body swing, turning agility, tail-beat, small fish, wake strength,
  grid opacity and cell size. Preferences stay in the browser.
- Systems set to reduced motion get one settled frame instead of the loop.

## Where it comes from

The movement and drawing come from [stackedlol/ascii-sharks](https://github.com/stackedlol/ascii-sharks)
and [Chael-Chael/dsh-ascii-whales](https://github.com/Chael-Chael/dsh-ascii-whales);
the humpback and orca shapes, paired tail flukes, font atlas and Kanji/Hanzi
rendering come from the whales fork. The upstream MIT licences apply to their code.
