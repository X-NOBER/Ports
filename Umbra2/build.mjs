import { build, context } from "esbuild";

const watch = process.argv.includes("--watch");

/** @type {import("esbuild").BuildOptions} */
const options = {
  entryPoints: ["src/main.ts"],
  outfile: "app.js",
  bundle: true,
  format: "iife",
  target: ["es2020"],
  minify: !watch,
  sourcemap: false,
  // "none" strips ordinary comments; esbuild still keeps the /*! … */ attribution banner.
  legalComments: "none",
  logLevel: "info",
  banner: {
    js:
      "/*! ASCII whales & sharks — an ASCII tank.\n" +
      " *  Engine adapted from stackedlol/ascii-sharks (MIT), Chael-Chael/dsh-ascii-whales (MIT integration)\n" +
      " *  and its vendored ascii-kanji-sharks lineage (MIT, (c) 2026 michikusa404).\n" +
      " *  Whale geometry and bundled Whale Mono subset from dsh-ascii-whales; font under SIL OFL 1.1.\n" +
      " *  See CREDITS.md and licenses/. */",
  },
};

if (watch) {
  const ctx = await context(options);
  await ctx.watch();
  console.log("Kuro Bisu: watching src/ for changes…");
} else {
  await build(options);
}
