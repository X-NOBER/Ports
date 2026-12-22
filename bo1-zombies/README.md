# Call of Duty: Black Ops Zombies (Ascension)

A web port of Call of Duty: Black Ops zombies. This folder carries the Ascension pack: the landing page, every map
page, the engine (WebGPU, with a WebGL2 fallback) and the complete pack for Ascension (zombie_cosmodrome).

## Running

The game needs cross-origin isolation (its shared WebAssembly memory), so the host must send these two headers:

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

`_headers` in this folder does that on Cloudflare Pages, Netlify and hosts that read it. Serve the folder over HTTPS
(or `http://localhost`), open `index.html`, pick Ascension and press Play. Browsers: a 64-bit desktop Chrome, Edge or
Firefox with WebAssembly threads, SIMD and JSPI.

## single-file.html

One page that needs nothing hosted here: it fetches the map page, the scripts, the engine and the pack from jsDelivr
(this repository, pinned to a commit) and starts Ascension. Host it where the two headers above can be sent, as it needs
the same cross-origin isolation.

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
