# Gamer's Mod

A web port of Gamer's Mod, built with Unity WebGL.

## Running

Serve this folder over HTTP or HTTPS (for example `python3 -m http.server`) and open `index.html`.

## Asset bundles

The asset bundles live in `StreamingAssets/aa/WebGL`. If any are missing, run `python3 download_bundles.py` from this folder to download them.

## Performance

The page caps the render resolution at about 1366x768 pixels (never more than the screen's own pixel ratio) and lowers it automatically if the frame rate drops. This keeps the game smooth on Chromebooks and other low-power machines.
