# Call of Duty: Black Ops Zombies (Ascension)

A web port of Call of Duty: Black Ops zombies. This folder carries the Ascension pack: the landing page, every map
page, the engine (WebGPU, with a WebGL2 fallback) and the complete pack for Ascension (zombie_cosmodrome).

## Running

The game's shared WebAssembly memory needs the page to be cross-origin isolated. On a host that sends these two headers
(Cloudflare Pages and Netlify do, through `_headers` in this folder) that is the case at once:

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

On any other HTTPS host (GitHub Pages, jsDelivr, a plain static server) the page gets the same headers from a service
worker: `coi-sw.js`, registered by `play.js` (through `coi.js`) or by `single-file.html`, answers the page's own
navigation with both, and the page reloads once into the isolated copy. Serve the folder over HTTPS or `localhost`, open
`index.html`, pick Ascension and press Play. Browsers: a 64-bit desktop Chrome (or Edge), which have service workers,
WebAssembly threads, SIMD and JSPI; Firefox works too. A browser without service workers (an app's built-in view) cannot
isolate the page, and the game asks for one of the above.

## single-file.html

One page that loads nothing from this folder: it fetches the map page, the scripts, the engine and the pack from
jsDelivr (this repository, pinned to a commit), registers `coi-sw.js` from the same address when it is hosted next to
it, and starts Ascension. Opened from a jsDelivr address (`https://cdn.jsdelivr.net/gh/X-NOBER/Ports@<commit>/bo1-zombies/single-file.html`)
in Chrome or Edge it isolates itself the same way.

## Files over 20 MB

jsDelivr serves no single file over 20 MB, so those files are stored as parts, `<path>.part1`, `<path>.part2`, ...,
and `split.json` lists them (`path -> [parts, size]`). `split.js` wraps `fetch` and puts the parts back together
byte for byte: a whole request gets one 200 response, a resume (`Range: bytes=<offset>-`) gets a 206 with the parts from
that offset on. It is imported by `download-worker.js` (the pack) and by `artifacts/KisakBlack-web.mjs` (the WebGPU
pipeline seed), so it runs in the page, in its workers and in the engine's pthread alike. Nothing else changes:
every file is still checked against its SHA-256 in `ascension/manifest.json`.

## Performance

Graphics Quality is picked on the GAME SETUP screen, or with `?quality=low|high` in the link. Low turns the shadow maps
off and draws at 75% of the pixels per axis; on a Chromebook (ChromeOS, fewer than 8 threads) or a 2-thread / 2 GB
computer it is the default. `?res=full` keeps the panel's own resolution and `?res=<0.3..1>` sets the scale by hand.
`?perf=1` shows a frame-time readout.
