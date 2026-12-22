/**
 * Draws the World as a high-density grid of ASCII cells:
 *   1. a fine cell grid on a black stage, or graphite on paper
 *   2. a wake field that diffuses where things swim, lighting the dots cyan
 *   3. fish as minimal ASCII dashes, one per cell, glinting on hard turns
 *   4. whales and sharks rasterised cell-by-cell with supersampled edges:
 *      grey blocks shaded by the light, dense glyphs, and shimmering accents
 *
 * Cell size adapts to the canvas: wide stages divide the width more finely than
 * the upstream demo so each animal is built from many small characters; small
 * plates keep a legible floor.
 */
import type { Life } from "./life";
import { clamp, hash3, smoothstep } from "./math";
import { SHARK_NODES, type Shark, type SharkKind, type World } from "./world";
import { humpback, orca, orcaPatch, orcaFlipper, humpbackFlipper, whaleFlukes } from "./whales";

const ALPHA_LEVELS = 6;
const FISH_ALPHAS = [0.28, 0.42, 0.58, 0.74, 0.9];

// Cell metrics, in CSS pixels. Upstream: cw = clamp(round(width / 124), 8, 13).
const CELL_MIN = 6;
const CELL_MAX = 13;
const CELL_HEIGHT = 1.45;
/** How much of a cell the glyph may fill. Whale Mono is narrow, so this can run high. */
const GLYPH_FIT = 0.92;
const GLYPH_MAX_HEIGHT = 13;

// Dot colour classes: blue, green, red, pale; the last entry is the cyan wake.
const DOT_RGB: [number, number, number][] = [
  [48, 52, 235],
  [52, 205, 60],
  [228, 50, 44],
  [190, 212, 255],
  [110, 230, 255],
];
const DOT_BASE_ALPHA = [1, 1, 1, 1, 1];
const WAKE = DOT_RGB.length - 1;

const ACCENTS = ["#e0892c", "#e03a32", "#b44ae0", "#33c8cc", "#3cb54a", "#3150e8", "#d9c14a"];

export type Theme = "dark" | "light";
/** How much of each shark to build. The blueprint pages step through these. */
export type Stage = "spine" | "silhouette" | "shaded" | "full";

interface Palette {
  bg: string;
  grid: [number, number, number, number];
  fish: [number, number, number];
  wake: [number, number, number];
  wakeAlpha: number;
  heatHot: [number, number, number];
  heatCool: [number, number, number];
  /** Glyph colour over lit skin, and over skin in shadow. */
  glyphLit: string;
  glyphShadow: string;
  eye: string;
  /** The rare bright fleck in the shimmer. */
  fleck: string;
  /** Whale shark spots and mouth line. */
  spot: string;
  mouth: string;
  /** Off-white orca patches, and the dark glyph printed on them. */
  white: string;
  onWhite: string;
  /** The rare colour fleck. Empty on paper, where colour comes from the work alone. */
  accents: string[];
  /** Fill for a 0–255 brightness under a species tint. */
  tone: (level: number, tr: number, tg: number, tb: number) => string;
  /** Hairline and markers for the spine stage. */
  line: string;
}

const PAPER = [247, 246, 243];
const INK = [35, 35, 35];

const PALETTES: Record<Theme, Palette> = {
  dark: {
    bg: "#000",
    grid: [255, 255, 255, 0.055],
    fish: [230, 238, 255],
    wake: [110, 230, 255],
    wakeAlpha: 1,
    heatHot: [255, 120, 60],
    heatCool: [220, 40, 40],
    glyphLit: "#0e0f13",
    glyphShadow: "#1b1d24",
    eye: "#c9cfda",
    fleck: "#ffffff",
    spot: "#f2f6ff",
    mouth: "#d5dcec",
    white: "#f5f5f0",
    onWhite: "#181818",
    accents: ACCENTS,
    tone: (level, tr, tg, tb) =>
      `rgb(${Math.min(255, Math.round(level * tr))},${Math.min(255, Math.round(level * tg))},${Math.min(255, Math.round(level * tb + 4))})`,
    line: "rgba(235,230,219,0.75)",
  },
  // Graphite on paper: lit skin fades toward the paper, shadow sinks toward the ink.
  // Species tints are applied at half strength so it still reads as a drawing.
  light: {
    bg: "#f7f6f3",
    grid: [35, 35, 35, 0.08],
    fish: [35, 35, 35],
    wake: [35, 35, 35],
    wakeAlpha: 0.45,
    heatHot: [35, 35, 35],
    heatCool: [35, 35, 35],
    glyphLit: "#232323",
    glyphShadow: "#161616",
    eye: "#f7f6f3",
    fleck: "#f7f6f3",
    spot: "#f7f6f3",
    mouth: "#f7f6f3",
    white: "#fffdf8",
    onWhite: "#1b1d24",
    accents: [],
    tone: (level, tr, tg, tb) => {
      const k = clamp(level / 255, 0, 1);
      const ch = (i: number, t: number) =>
        Math.max(0, Math.min(PAPER[i], Math.round((INK[i] + (PAPER[i] - INK[i]) * k) * (1 + (t - 1) * 0.5))));
      return `rgb(${ch(0, tr)},${ch(1, tg)},${ch(2, tb)})`;
    },
    line: "rgba(35,35,35,0.75)",
  },
};

// Sparse glyphs on bright skin, dense glyphs in shadow, so the texture
// reinforces the shading instead of fighting it.
const SKIN_RAMP = ":;t%SX8#@";
const FIN_GLYPHS = "%;tS:";
const RIDGE_GLYPHS = "@8%";
const EDGE_HEAVY = ":;";
const EDGE_LIGHT = ".',`";


const FLAG_BODY = 1;
const FLAG_EDGE = 2;
const FLAG_FIN = 3;
const FLAG_RIDGE = 4;
const FLAG_EYE = 5;
/** Dark skin markings: tiger bars, zebra-shark spots. */
const FLAG_MARK = 6;
const MARK_GLYPHS = "#%@";
/** Whale shark: pale spots down the body, finer flecks on the head, and the mouth across the front. */
const FLAG_SPOT = 7;
const FLAG_FLECK = 8;
const FLAG_MOUTH = 9;
/** Orca eye and flank patches: off-white blocks independent of the body tint. */
const FLAG_WHITE = 10;
const SPOT_GLYPHS = "oo°";
const FLECK_GLYPHS = "·°·";

// Sub-cell sample offsets for anti-aliased silhouettes live next to cellSize().

/** Classic top-down half-width at s ∈ [0, 1] (snout → tail), as a fraction of length. */
function classicHalfWidth(s: number) {
  if (s < 0.13) return 0.09 * Math.pow(Math.sin(((s / 0.13) * Math.PI) / 2), 0.95);
  if (s < 0.3) return 0.09 + 0.016 * smoothstep(0.13, 0.3, s);
  if (s < 0.84) return 0.019 + 0.087 * Math.pow(1 - (s - 0.3) / 0.54, 1.25);
  const k = (s - 0.84) / 0.16;
  return 0.019 * (1 - k) + 0.012 * Math.sin(k * Math.PI);
}

/**
 * Whale shark from above: a broad flat wedge, cut nearly straight across at the mouth, flaring to the
 * pectorals and tapering to a narrow tail stalk. Half-width at s ∈ [0, 1] as a fraction of length.
 */
const WHALE_OUTLINE: [number, number][] = [
  [0, 0.074], [0.025, 0.1], [0.06, 0.115], [0.12, 0.125], [0.22, 0.128], [0.35, 0.118],
  [0.5, 0.096], [0.62, 0.074], [0.74, 0.05], [0.82, 0.032], [0.88, 0.024], [1, 0.012],
];
function whaleHalfWidth(s: number) {
  for (let i = 1; i < WHALE_OUTLINE.length; i++) {
    const [s1, w1] = WHALE_OUTLINE[i];
    if (s > s1) continue;
    const [s0, w0] = WHALE_OUTLINE[i - 1];
    return w0 + (w1 - w0) * smoothstep(s0, s1, s);
  }
  return WHALE_OUTLINE[WHALE_OUTLINE.length - 1][1];
}

/** One lobe of a crescent tail: where its tip sits, how far it reaches, and its leading and trailing roots. */
interface Lobe { tipS: number; tipR: number; lead: number; trail: number }

/** Inside a tail lobe, in body fractions: s along, r out from the spine on the lobe's side. */
function inLobe(s: number, r: number, lobe: Lobe) {
  if (r < 0 || r > lobe.tipR) return false;
  const k = r / lobe.tipR;
  const lead = lobe.lead + (lobe.tipS - lobe.lead) * k;
  const trail = lobe.trail + (lobe.tipS - lobe.trail) * k * k;
  return s >= lead && s <= trail;
}

/** Body outline and fin layout per species. All values are fractions of length. */
interface SharkShape {
  halfWidth: (s: number) => number;
  /** Pectoral fin: leading root, trailing root, tip position along the body, and reach. */
  pectoral: [number, number, number, number];
  /** Notched (falcate) trailing edge on the pectorals. */
  falcate: boolean;
  /** Pelvic fins: leading root, trailing root, tip, reach. */
  pelvic: [number, number, number, number];
  /** Forked caudal fin reach, or 0 when the tail is a ribbon (zebra shark). */
  caudal: number;
  dorsal: [number, number];
  secondDorsal: [number, number];
  /**
   * Hammerheads' cephalofoil: half-span, how far its tips sweep back, its depth, and the
   * notch in the middle of the front edge. All fractions of length; absent for other sharks.
   */
  head?: { span: number; sweep: number; depth: number; notch: number };
  /** null when the eyes sit somewhere else (hammerhead: on the cephalofoil tips). */
  eye: [number, number] | null;
  gills: [number, number];
  /** Skin colour multipliers (r, g, b). */
  tint: [number, number, number];
  /** The head is cut straight across ahead of the snout instead of rounded (whale shark). */
  flatHead?: boolean;
  /** A mouth line across the front of the head, reaching this far along the body. */
  mouth?: number;
  /** A crescent tail of two lobes, instead of the forked `caudal` triangle. */
  lobes?: { upper: Lobe; lower: Lobe };
  /** How far across the back the first dorsal's blade reads (default 0.3). */
  dorsalAcross?: number;
  /** How far out across the body the eye sits (default 0.6). */
  eyeAcross?: number;
  /** Ridges down the back that catch the light. */
  ridges?: boolean;
  /** Pale spots on a lattice, sized to the raster so each is one cell. */
  spots?: boolean;
  /**
   * How far beyond the spine (and beyond the snout/tail) any part of the drawn animal can
   * reach, as a fraction of length. Used to keep a whole animal on its canvas; the tail
   * flukes trail behind the last spine node, the pectorals and flukes spread sideways.
   * Values are measured against the drawing code in sampleShark/drawSharks.
   */
  bounds?: { head: number; tail: number; side: number };
}

// Blue-leaning body tints for the two whales, matching the deep-sea palette of dsh-ascii-whales.
const HUMPBACK_TINT: [number, number, number] = [0.72, 0.84, 1.3];
const ORCA_TINT: [number, number, number] = [0.66, 0.8, 1.24];

// Whole-body reach per species for "contain" canvases (fractions of length). Head: snout
// past the first spine node. Tail: flukes past the last node (whale flukes end at s ≈ 1.03,
// a thresher's whip at s ≈ 1.4). Side: fins and flukes out from the spine, with margin for
// body swing, banking and flipper flex.
export const BOUNDS: Record<SharkKind, { head: number; tail: number; side: number }> = {
  humpback: { head: 0.1, tail: 0.07, side: 0.46 },
  orca: { head: 0.1, tail: 0.07, side: 0.4 },
  whaleshark: { head: 0.1, tail: 0.07, side: 0.5 },
  greathammer: { head: 0.14, tail: 0.07, side: 0.36 },
  hammerhead: { head: 0.12, tail: 0.07, side: 0.34 },
  mako: { head: 0.1, tail: 0.08, side: 0.34 },
  tiger: { head: 0.1, tail: 0.08, side: 0.42 },
  zebra: { head: 0.1, tail: 0.08, side: 0.36 },
  nurse: { head: 0.1, tail: 0.08, side: 0.34 },
  thresher: { head: 0.1, tail: 0.42, side: 0.32 },
  classic: { head: 0.1, tail: 0.08, side: 0.36 },
};

const SHAPES: Record<SharkKind, SharkShape> = {
  // Whale geometry adapted from Chael-Chael/dsh-ascii-whales: rounded head, broad back,
  // long curved flippers, paired flukes and no gills or pelvic fins.
  humpback: { ...humpback, tint: HUMPBACK_TINT },
  orca: { ...orca, tint: ORCA_TINT },
  classic: {
    halfWidth: classicHalfWidth,
    pectoral: [0.15, 0.43, 0.55, 0.26],
    falcate: true,
    pelvic: [0.57, 0.65, 0.69, 0.085],
    caudal: 0.085,
    dorsal: [0.33, 0.47],
    secondDorsal: [0.71, 0.76],
    eye: [0.1, 0.14],
    gills: [0.19, 0.29],
    tint: [0.92, 0.97, 1.05],
  },
  // Slim neck under a wide, swept-back cephalofoil (drawn in sampleShark),
  // tall first dorsal, long upper tail lobe. Blue-grey.
  hammerhead: {
    halfWidth: (s) => {
      if (s < 0.06) return 0.045;
      if (s < 0.3) return 0.045 + 0.061 * smoothstep(0.06, 0.3, s);
      return classicHalfWidth(s) * 0.92;
    },
    head: { span: 0.17, sweep: 0.035, depth: 0.09, notch: 0 },
    pectoral: [0.17, 0.4, 0.5, 0.22],
    falcate: true,
    pelvic: [0.56, 0.63, 0.67, 0.075],
    caudal: 0.11,
    dorsal: [0.28, 0.44],
    secondDorsal: [0.7, 0.74],
    eye: null,
    gills: [0.16, 0.26],
    tint: [0.8, 0.9, 1.16],
  },
  // Blunt, square snout on a heavy body; barred back. Warm grey-brown.
  tiger: {
    halfWidth: (s) => {
      if (s < 0.13) return 0.1 * Math.pow(Math.sin(((s / 0.13) * Math.PI) / 2), 0.45);
      if (s < 0.3) return 0.1 + 0.014 * smoothstep(0.13, 0.3, s);
      if (s < 0.84) return 0.019 + 0.095 * Math.pow(1 - (s - 0.3) / 0.54, 1.2);
      const k = (s - 0.84) / 0.16;
      return 0.019 * (1 - k) + 0.012 * Math.sin(k * Math.PI);
    },
    pectoral: [0.15, 0.42, 0.53, 0.25],
    falcate: true,
    pelvic: [0.57, 0.65, 0.69, 0.085],
    caudal: 0.095,
    dorsal: [0.33, 0.46],
    secondDorsal: [0.71, 0.75],
    eye: [0.08, 0.12],
    gills: [0.19, 0.28],
    tint: [1.02, 0.95, 0.84],
  },
  // Short rounded head, body done by half-length, then a long ribbon of a
  // tail fin. Broad rounded pectorals, spotted sandy skin.
  zebra: {
    halfWidth: (s) => {
      if (s < 0.1) return 0.075 * Math.pow(Math.sin(((s / 0.1) * Math.PI) / 2), 0.7);
      if (s < 0.28) return 0.075 + 0.025 * smoothstep(0.1, 0.28, s);
      if (s < 0.55) return 0.022 + 0.078 * Math.pow(1 - (s - 0.28) / 0.27, 1.1);
      const k = (s - 0.55) / 0.45;
      return 0.022 * (1 - k * k) + 0.012 * Math.sin(k * Math.PI);
    },
    pectoral: [0.12, 0.3, 0.36, 0.19],
    falcate: false,
    pelvic: [0.42, 0.48, 0.51, 0.065],
    caudal: 0,
    dorsal: [0.36, 0.44],
    secondDorsal: [0.49, 0.53],
    eye: [0.06, 0.09],
    gills: [0.13, 0.2],
    tint: [1.08, 0.97, 0.74],
  },
  // Great hammerhead: a broader, nearly straight-edged cephalofoil with a notch at the centre,
  // a towering sickle first dorsal (drawn long and bright from above), and a cooler slate skin.
  greathammer: {
    halfWidth: (s) => {
      if (s < 0.05) return 0.04;
      if (s < 0.3) return 0.04 + 0.07 * smoothstep(0.05, 0.3, s);
      return classicHalfWidth(s) * 0.95;
    },
    head: { span: 0.21, sweep: 0.006, depth: 0.085, notch: 0.014 },
    pectoral: [0.16, 0.38, 0.49, 0.24],
    falcate: true,
    pelvic: [0.55, 0.62, 0.67, 0.085],
    caudal: 0.13,
    dorsal: [0.24, 0.45],
    secondDorsal: [0.68, 0.74],
    eye: null,
    gills: [0.15, 0.25],
    tint: [0.86, 0.93, 1.02],
  },
  // Shortfin mako: a long conical snout, a torpedo body that narrows hard to the tail stalk,
  // and a tall crescent tail. Metallic indigo back.
  mako: {
    halfWidth: (s) => {
      if (s < 0.17) return 0.088 * Math.pow(Math.sin(((s / 0.17) * Math.PI) / 2), 1.5);
      if (s < 0.32) return 0.088 + 0.012 * smoothstep(0.17, 0.32, s);
      if (s < 0.86) return 0.014 + 0.086 * Math.pow(1 - (s - 0.32) / 0.54, 1.45);
      const k = (s - 0.86) / 0.14;
      return 0.014 * (1 - k) + 0.01 * Math.sin(k * Math.PI);
    },
    pectoral: [0.18, 0.4, 0.5, 0.21],
    falcate: true,
    pelvic: [0.58, 0.64, 0.68, 0.06],
    caudal: 0.13,
    dorsal: [0.34, 0.45],
    secondDorsal: [0.76, 0.79],
    eye: [0.11, 0.15],
    gills: [0.2, 0.3],
    tint: [0.78, 0.9, 1.2],
  },
  // Thresher: a compact body over the front half, then the upper tail lobe as a long whip
  // that's as long as the shark itself. Big eyes, long sickle pectorals, bronze-violet skin.
  thresher: {
    halfWidth: (s) => {
      if (s < 0.08) return 0.07 * Math.pow(Math.sin(((s / 0.08) * Math.PI) / 2), 0.75);
      if (s < 0.2) return 0.07 + 0.02 * smoothstep(0.08, 0.2, s);
      if (s < 0.48) return 0.012 + 0.078 * Math.pow(1 - (s - 0.2) / 0.28, 1.3);
      // The whip: thin, with a slight sickle swell before it tapers out.
      const k = (s - 0.48) / 0.52;
      return 0.012 * (1 - k) + 0.006 * Math.sin(k * Math.PI * 0.9) + 0.002;
    },
    pectoral: [0.12, 0.27, 0.36, 0.2],
    falcate: true,
    pelvic: [0.37, 0.41, 0.44, 0.045],
    caudal: 0,
    dorsal: [0.24, 0.32],
    secondDorsal: [0.45, 0.47],
    eye: [0.05, 0.1],
    gills: [0.11, 0.18],
    tint: [1.0, 0.9, 1.08],
  },
  // Nurse shark: a blunt, broad head, a heavy flattened body with both dorsals set far back,
  // rounded paddle pectorals, and a long low tail with no lower lobe. Tawny brown.
  nurse: {
    halfWidth: (s) => {
      if (s < 0.08) return 0.085 * Math.pow(Math.sin(((s / 0.08) * Math.PI) / 2), 0.4);
      if (s < 0.3) return 0.085 + 0.02 * smoothstep(0.08, 0.3, s);
      if (s < 0.72) return 0.022 + 0.083 * Math.pow(1 - (s - 0.3) / 0.42, 1.1);
      const k = (s - 0.72) / 0.28;
      return 0.022 * (1 - k * k) + 0.014 * Math.sin(k * Math.PI);
    },
    pectoral: [0.16, 0.34, 0.4, 0.17],
    falcate: false,
    pelvic: [0.45, 0.52, 0.55, 0.075],
    caudal: 0,
    dorsal: [0.5, 0.58],
    secondDorsal: [0.63, 0.69],
    eye: [0.05, 0.075],
    gills: [0.14, 0.22],
    tint: [1.1, 0.96, 0.76],
  },
  // Whale shark: a broad flat wedge cut straight across at the mouth, ridges down the back, pale spots on a
  // lattice, long swept pectorals and a crescent tail. Cool blue-grey from above. Ported from haj's whale.ts.
  whaleshark: {
    halfWidth: whaleHalfWidth,
    flatHead: true,
    mouth: 0.024,
    pectoral: [0.17, 0.36, 0.52, 0.3],
    falcate: false,
    pelvic: [0.6, 0.68, 0.74, 0.07],
    caudal: 0,
    lobes: {
      upper: { tipS: 0.99, tipR: 0.27, lead: 0.85, trail: 0.965 },
      lower: { tipS: 0.985, tipR: 0.17, lead: 0.865, trail: 0.96 },
    },
    dorsal: [0.47, 0.57],
    dorsalAcross: 0.16,
    secondDorsal: [0.74, 0.77],
    eye: [0.035, 0.062],
    eyeAcross: 0.8,
    gills: [0.11, 0.2],
    ridges: true,
    spots: true,
    tint: [0.8, 0.92, 1.12],
  },
};

const KINDS = Object.keys(SHAPES) as SharkKind[];

function inTriangle(
  px: number, py: number,
  ax: number, ay: number, bx: number, by: number, cx: number, cy: number,
) {
  const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
  const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
  const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
  const neg = d1 < 0 || d2 < 0 || d3 < 0;
  const pos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(neg && pos);
}

/**
 * Cell size for a canvas. Width and height each contribute a density target; the
 * finer of the two wins, capped by the upstream width / 124 rule, floored at 5 px
 * so the 1440 px tank and 1440 px stage panels both reach ~5 px cells.
 */
function cellSize(width: number, height: number) {
  // Upstream divided by 124; this edition uses 160 on the width (or height / 70 when the
  // canvas is short and wide, so the grid is never coarser than that).
  const natural = Math.min(width / 144, height / 70, width / 124);
  const cw = clamp(Math.round(natural), CELL_MIN, CELL_MAX);
  return { cw, ch: Math.round(cw * CELL_HEIGHT) };
}

/** Glyph font size for a cell: fill the cell width inside Whale Mono's narrow advance. */
function glyphFontSize(cw: number, ch: number) {
  return Math.min(Math.round((cw * GLYPH_FIT) / 0.6), GLYPH_MAX_HEIGHT, Math.round(ch * 0.9));
}

/** Effective backing-store pixel ratio for a fitted canvas: small cells get a higher cap. */
function fitDpr(cw: number, dpr: number) {
  return Math.min(dpr, cw <= 5 ? 3 : cw <= 7 ? 2 : 1);
}

/** Fin/fluke reach out from the spine (fractions of length) implied by a species shape. */
function finReachOf(shape: SharkShape) {
  let reach = shape.pectoral[3] * 1.06 * 1.35; // banking widens one side by up to 35%
  if (shape.caudal > 0) reach = Math.max(reach, shape.caudal);
  if (shape.lobes) reach = Math.max(reach, shape.lobes.upper.tipR, shape.lobes.lower.tipR);
  if (shape === SHAPES.humpback || shape === SHAPES.orca) reach = Math.max(reach, 0.22);
  return Math.max(reach, 0.3);
}

/** Sub-cell sample offsets for the coverage estimate (the cell center is sampled separately). */
const SUBSAMPLES: [number, number][] = [
  [0.2, 0.2], [0.5, 0.2], [0.8, 0.2],
  [0.2, 0.5], [0.8, 0.5],
  [0.2, 0.8], [0.5, 0.8], [0.8, 0.8],
];
const SUBSAMPLE_TOTAL = SUBSAMPLES.length + 1;
/** Fraction of coverage needed for a full body cell (the rest become edge glyphs). */
const EDGE_THRESHOLD = 0.7;

/** Visible dark-grey cell grid, snapped to device pixels. Shared with the sidebar backdrop. */
export function paintGrid(
  g: CanvasRenderingContext2D, W: number, H: number, cw: number, ch: number, dpr: number,
  stroke = "rgba(255,255,255,0.055)",
) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.strokeStyle = stroke;
  g.lineWidth = 1;
  g.beginPath();
  for (let c = 0; c <= Math.ceil(W / cw); c++) {
    const x = Math.round(c * cw * dpr) + 0.5;
    g.moveTo(x, 0);
    g.lineTo(x, H * dpr);
  }
  for (let r = 0; r <= Math.ceil(H / ch); r++) {
    const y = Math.round(r * ch * dpr) + 0.5;
    g.moveTo(0, y);
    g.lineTo(W * dpr, y);
  }
  g.stroke();
}

export class AsciiRenderer {
  private ctx: CanvasRenderingContext2D;
  private bg: HTMLCanvasElement;
  private dpr = 1;
  private width = 0;
  private height = 0;
  private cw = 12;
  private ch = 18;
  private cols = 0;
  private rows = 0;
  private fontFamily = "ui-monospace, Menlo, monospace";
  private palette: Palette = PALETTES.dark;
  /** How much of each shark to draw. */
  stage: Stage = "full";
  /** Multiplier for the cell grid and the wake field (adapted from dsh-ascii-whales). */
  gridOpacity = 1;
  wake = 1;
  /** Global body-colour override, or null to keep each species' own tint. */
  private tint: [number, number, number] | null = null;
  /** Body swing amplitude multiplier; 0 leaves the spine to follow turns alone. */
  bodySwing = 1;
  /** Fade for the sharks; at 0 they are neither drawn nor rasterised. */
  sharkOpacity = 1;
  /** A Game of Life on the same cells, drawn under the fish. Set before the first resize. */
  life: Life | null = null;
  lifeOpacity = 1;
  /** Canvas-to-cell scale for a contained cast (see OceanOptions.fit). 0 = free. */
  fit = 0;
  /** Force an exact column × row grid (e.g. [200, 200]); overrides cellSize(). */
  fixedGrid: [number, number] | null = null;

  private dotKind = new Uint8Array(0); // 0 none, 1 blue, 2 green, 3 red, 4 pale
  private dotPhase = new Float32Array(0);
  private dotFreq = new Float32Array(0);
  private energy = new Float32Array(0);
  private energyTmp = new Float32Array(0);
  private heat = new Float32Array(0);
  private bucketOf = new Uint8Array(0);
  private bucketOrder = new Int32Array(0);
  private bucketCounts = new Int32Array(DOT_RGB.length * ALPHA_LEVELS + 1);
  private dotStyles: string[] = [];

  private sharkFlag = new Uint8Array(0);
  private sharkShade = new Float32Array(0);
  private sharkKey = new Uint32Array(0);
  private sharkDepth = new Float32Array(0);
  private sharkKind = new Uint8Array(0);
  /** Cells darkened by a shark's shadow on the seabed. */
  private sharkShadow = new Uint8Array(0);
  private spine = new Float32Array(SHARK_NODES * 2);
  private arc = new Float32Array(SHARK_NODES);
  private arcTotal = 1;
  // Per-segment spine geometry, filled once per shark per frame so the per-cell
  // sample passes only read precomputed values instead of redoing the maths.
  private segAx = new Float64Array(SHARK_NODES);
  private segAy = new Float64Array(SHARK_NODES);
  private segSx = new Float64Array(SHARK_NODES);
  private segSy = new Float64Array(SHARK_NODES);
  private segLen2 = new Float64Array(SHARK_NODES);
  private segLen = new Float64Array(SHARK_NODES);
  private shape = SHAPES.classic;
  private sharkId = 0;
  private finTipLeft = 0;
  private finTipRight = 0;
  /** Farthest fin/fluke reach of the current animal from its spine, in body lengths. */
  private finReach = 0.36;
  // Pixel bound on fin reach from the spine for the current shark (early-out in inFin).
  private finMaxA = 0;
  // Scratch outputs of sampleShark(), to avoid allocating per sample.
  private hitFlag = 0;
  private hitShade = 0;
  private hitS = 0;
  private hitV = 0;
  // Scratch outputs of locateSpine().
  private locS = 0;
  private locA = 0;
  private locSign = 1;
  private locAhead = false;
  // Reusable scratch for the per-frame draw passes (avoids GC churn on low-RAM machines).
  private glyphBatchMap = new Map<string, (string | number)[]>();
  private blockBatchMap = new Map<string, number[]>();
  private sortStarts = new Int32Array(0);
  private sortCursor = new Int32Array(0);

  /** Cells holding a fish this frame (frame stamp); dots skip them. */
  private fishStamp = new Uint32Array(0);
  private frameId = 0;
  /** Fish cells bucketed by brightness, so each bucket is one fillStyle. */
  private fishBuckets: number[][] = FISH_ALPHAS.map(() => []);
  private fishStyles: string[] = [];

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("2D canvas unavailable");
    this.ctx = ctx;
    this.bg = document.createElement("canvas");
    this.setTheme("dark");
  }

  /** Black stage (the original) or paper (graphite on off-white). */
  setTheme(theme: Theme, look: { gridOpacity?: number; wake?: number; tint?: [number, number, number] | null } = {}) {
    const p = (this.palette = PALETTES[theme]);
    if (look.gridOpacity !== undefined) this.gridOpacity = look.gridOpacity;
    if (look.wake !== undefined) this.wake = look.wake;
    if (look.tint !== undefined) this.tint = look.tint;
    this.dotStyles = [];
    for (let c = 0; c < DOT_RGB.length; c++) {
      const [r, g, b] = c === WAKE ? p.wake : DOT_RGB[c];
      const base = c === WAKE ? p.wakeAlpha : DOT_BASE_ALPHA[c];
      for (let l = 0; l < ALPHA_LEVELS; l++) {
        const a = (base * (l + 1)) / ALPHA_LEVELS;
        this.dotStyles.push(`rgba(${r},${g},${b},${a.toFixed(3)})`);
      }
    }
    const [fr, fg, fb] = p.fish;
    this.fishStyles = FISH_ALPHAS.map((a) => `rgba(${fr},${fg},${fb},${a})`);
    if (this.cols > 0) this.paintBackground();
  }

  get cellWidth() {
    return this.cw;
  }

  get cellHeight() {
    return this.ch;
  }

  setFontFamily(family: string) {
    if (family) this.fontFamily = family;
  }

  resize(width: number, height: number, dpr: number) {
    const prevCols = this.cols;
    const prevRows = this.rows;
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    if (this.fixedGrid) {
      this.cw = width / this.fixedGrid[0];
      this.ch = height / this.fixedGrid[1];
      this.dpr = fitDpr(Math.max(1, Math.round(this.cw)), dpr);
    } else {
    const cell = cellSize(width, height);
    this.cw = cell.cw;
    this.ch = cell.ch;
    // A contained cast that fills the canvas gets a grid fine enough to draw its animals at
    // the scale the world simulates them, without shrinking the cells below a readable
    // floor. (The world keeps every drawn part in frame, so coarser cells never clip.)
    // The upstream width rule already reaches 5–6 px cells on a desktop, so only shorter or
    // narrower canvases need the density target; it never makes cells coarser than upstream.
    if (this.fit > 0) {
      const target = clamp(Math.floor((Math.min(width, height) * this.fit) / 144), 5, cell.cw);
      if (target < this.cw) {
        this.cw = target;
        this.ch = Math.max(5, Math.round(this.cw * CELL_HEIGHT));
      }
      this.dpr = fitDpr(this.cw, dpr);
    }
    }
    this.cols = this.fixedGrid ? this.fixedGrid[0] : Math.ceil(width / this.cw);
    this.rows = this.fixedGrid ? this.fixedGrid[1] : Math.ceil(height / this.ch);

    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);
    this.bg.width = this.canvas.width;
    this.bg.height = this.canvas.height;

    const n = this.cols * this.rows;
    if (this.cols !== prevCols || this.rows !== prevRows) {
      this.dotKind = new Uint8Array(n);
      this.dotPhase = new Float32Array(n);
      this.dotFreq = new Float32Array(n);
      this.energy = new Float32Array(n);
      this.energyTmp = new Float32Array(n);
      this.heat = new Float32Array(n);
      this.bucketOf = new Uint8Array(n);
      this.bucketOrder = new Int32Array(n);
      this.sharkFlag = new Uint8Array(n);
      this.sharkShade = new Float32Array(n);
      this.sharkKey = new Uint32Array(n);
      this.sharkDepth = new Float32Array(n);
      this.sharkKind = new Uint8Array(n);
      this.sharkShadow = new Uint8Array(n);
      this.fishStamp = new Uint32Array(n);
    }

    if (this.life && (this.cols !== prevCols || this.rows !== prevRows)) this.life.resize(this.cols, this.rows);

    for (let i = 0; i < n; i++) {
      const col = i % this.cols;
      const row = (i / this.cols) | 0;
      // No ambient dots: the grid stays black. Only the cyan wake lights cells.
      this.dotKind[i] = 0;
      this.dotPhase[i] = hash3(col, row, 23) * Math.PI * 2;
      this.dotFreq[i] = 0.3 + hash3(col, row, 37) * 1.1;
    }
    this.paintBackground();
  }

  private paintBackground() {
    const g = this.bg.getContext("2d");
    if (!g) return;
    const { width: W, height: H, dpr, cw, ch } = this;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = this.palette.bg;
    g.fillRect(0, 0, W, H);
    const [gr, gg, gb, ga] = this.palette.grid;
    paintGrid(g, W, H, cw, ch, dpr, `rgba(${gr},${gg},${gb},${(ga * this.gridOpacity).toFixed(4)})`);
  }

  render(world: World, dt: number) {
    const { ctx, dpr, cols, cw, ch } = this;
    if (cols === 0) return;
    const t = world.time;

    this.consumeEvents(world);
    if (this.stage === "spine" || this.sharkOpacity <= 0) {
      this.sharkFlag.fill(0);
      this.sharkShadow.fill(0);
    } else {
      this.rasterizeSharks(world.sharks, t);
    }
    this.depositWake(world);
    this.diffuse(dt);
    // Sharks only clear Life cells once they have mostly faded in.
    this.life?.step(dt, this.sharkOpacity > 0.5 ? this.sharkFlag : null, this.energy);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.bg, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.markFish(world);
    this.drawDots(t);

    ctx.font = `600 ${glyphFontSize(cw, ch)}px ${this.fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    this.drawLife();
    this.drawHeat();
    this.drawFish();
    if (this.sharkOpacity > 0) {
      ctx.globalAlpha = this.sharkOpacity;
      if (this.stage === "spine") this.drawSpines(world);
      else this.drawSharks(t);
      ctx.globalAlpha = 1;
    }
  }

  /** Live cells as plain blocks. Movers and oscillators stay bright; still lifes fade to ash. */
  private drawLife() {
    const { ctx, life, cols, cw, ch, palette } = this;
    if (!life || this.lifeOpacity <= 0) return;
    const { cells, age } = life;
    ctx.globalAlpha = this.lifeOpacity;
    for (let i = 0; i < cells.length; i++) {
      if (!cells[i]) continue;
      const a = age[i];
      const level = a < 2 ? 228 : 228 - 128 * Math.min(1, (a - 2) / 36);
      ctx.fillStyle = palette.tone(level, 1, 1, 1);
      ctx.fillRect((i % cols) * cw + 1, ((i / cols) | 0) * ch + 1, cw - 1, ch - 1);
    }
    ctx.globalAlpha = 1;
  }

  // ── simulation → field ──────────────────────────────────────────────

  private cellIndex(x: number, y: number) {
    const c = Math.floor(x / this.cw);
    const r = Math.floor(y / this.ch);
    if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return -1;
    return r * this.cols + c;
  }

  private stamp(field: Float32Array, x: number, y: number, radius: number, amount: number) {
    const c0 = Math.floor(x / this.cw);
    const r0 = Math.floor(y / this.ch);
    for (let r = r0 - radius; r <= r0 + radius; r++) {
      for (let c = c0 - radius; c <= c0 + radius; c++) {
        if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) continue;
        const d = Math.hypot(c - c0, (r - r0) * 1.4);
        if (d > radius + 0.5) continue;
        const i = r * this.cols + c;
        field[i] = Math.min(1.6, field[i] + amount * (1 - d / (radius + 1)));
      }
    }
  }

  /** Radius, in cells, for a physical distance in CSS pixels. */
  private rippleCells(px: number) {
    return Math.max(1, Math.round(px / this.cw));
  }

  private consumeEvents(world: World) {
    const heatR = this.rippleCells(14);
    const energyR = this.rippleCells(40);
    for (const e of world.events) {
      if (e.kind === "eat") {
        this.stamp(this.heat, e.x, e.y, heatR, 1);
        this.stamp(this.energy, e.x, e.y, energyR + 1, 0.9);
      } else {
        this.stamp(this.energy, e.x, e.y, energyR, 1.4);
      }
    }
    world.events.length = 0;
  }

  private depositWake(world: World) {
    const { energy } = this;
    for (const f of world.fish) {
      if (!f.alive) continue;
      const i = this.cellIndex(f.x, f.y);
      if (i >= 0) energy[i] = Math.min(1.6, energy[i] + 0.012 + f.alarm * 0.03);
    }
    // Finer cells get smaller deposits, so the wake density stays the same at any resolution.
    const perCell = 0.05 * (this.cw / 10);
    for (const sh of world.sharks) {
      // The tail sweeps the most water.
      for (let k = SHARK_NODES - 6; k < SHARK_NODES; k++) {
        const i = this.cellIndex(sh.nodes[k * 2], sh.nodes[k * 2 + 1]);
        if (i >= 0) energy[i] = Math.min(1.6, energy[i] + perCell + sh.speed * 0.0012);
      }
    }
    if (world.pointer.active) {
      this.stamp(energy, world.pointer.x, world.pointer.y, this.rippleCells(8), 0.08);
    }
  }

  /** Blur + decay so wakes spread out like ripples and fade. */
  private diffuse(dt: number) {
    const { cols, rows, energy, energyTmp: tmp, heat } = this;
    const decay = Math.exp(-dt * 1.5);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const l = c > 0 ? energy[i - 1] : energy[i];
        const rt = c < cols - 1 ? energy[i + 1] : energy[i];
        const u = r > 0 ? energy[i - cols] : energy[i];
        const d = r < rows - 1 ? energy[i + cols] : energy[i];
        tmp[i] = (energy[i] * 4 + l + rt + u + d) * 0.125 * decay;
      }
    }
    this.energy = tmp;
    this.energyTmp = energy;
    const heatDecay = Math.exp(-dt * 2.2);
    for (let i = 0; i < heat.length; i++) heat[i] *= heatDecay;
  }

  // ── sharks ──────────────────────────────────────────────────────────

  /**
   * Classify one point against the current shark (spine/arc already built).
   * Body coordinates: s along the spine (0 snout → 1 tail), v across it.
   * Writes hit* fields and returns whether the point is on the shark.
   */
  /**
   * Distance from a point to the current shark's body, in px (0 inside), computed as the
   * spine distance minus the body's half-width there. Used to skip cells that cannot
   * possibly touch the outline. The closest spine sample is refined by the segment
   * projection, as in sampleShark.
   */
  private bodyGap(px: number, py: number, L: number) {
    const { spine, arc } = this;
    const N = SHARK_NODES;
    let best = Infinity;
    let bestS = 0;
    for (let k = 0; k < N - 1; k++) {
      const ax = spine[k * 2];
      const ay = spine[k * 2 + 1];
      const sx = spine[(k + 1) * 2] - ax;
      const sy = spine[(k + 1) * 2 + 1] - ay;
      const len2 = sx * sx + sy * sy || 1;
      const raw = ((px - ax) * sx + (py - ay) * sy) / len2;
      const u = raw < 0 ? 0 : raw > 1 ? 1 : raw;
      const d2 = (px - ax - sx * u) ** 2 + (py - ay - sy * u) ** 2;
      if (d2 < best) {
        best = d2;
        bestS = (arc[k] + u * Math.sqrt(len2)) / this.arcTotal;
      }
    }
    return Math.sqrt(best) - this.shape.halfWidth(clamp(bestS, 0, 1)) * L;
  }

  /**
   * Fin/fluke test for a point already located in spine coordinates: s along the body,
   * a out across it, sign the side. True when the point lies on a pectoral or pelvic fin,
   * the caudal fin, the flukes, or a tail lobe; leaves hitFlag/hitShade for the renderer.
   * Body cells are not handled here (the center test already classified them).
   */
  private inFin(s: number, a: number, bestSign: number, L: number) {
    // Fins never reach further from the spine than this shark's largest fin extent,
    // so anything beyond that bound misses every fin test below.
    if (a > this.finMaxA) return false;
    const u = s * L;
    const shape = this.shape;
    const isHumpback = shape === SHAPES.humpback;
    const isOrca = shape === SHAPES.orca;
    const isWhale = isHumpback || isOrca;
    const tip = bestSign > 0 ? this.finTipRight : this.finTipLeft;
    const [p0, p1, p2] = shape.pectoral;
    // Whales have curved, rounded flippers (humpback: very long; orca: short and paddle-like).
    const finHit = isHumpback
      ? humpbackFlipper(s, a, tip)
      : isOrca
        ? orcaFlipper(s, a, tip)
        : inTriangle(u, a, L * p0, 0, L * p1, 0, L * p2, tip) &&
          // Falcate (sickle) fins get a concave trailing edge.
          !(shape.falcate && inTriangle(u, a, L * p1, 0, L * (p1 + (p2 - p1) * 0.33), tip * 0.55, L * p2, tip));
    if (finHit) {
      this.hitFlag = isWhale
        ? FLAG_FIN
        : shape.spots
          ? this.spotted(s, a * bestSign, L) || FLAG_FIN
          : this.marked(s, a * bestSign, L, 0) ? FLAG_MARK : FLAG_FIN;
      this.hitShade = 0.38 + 0.22 * (1 - clamp(a / tip, 0, 1));
      return true;
    }
    const [v0, v1, v2, vr] = shape.pelvic;
    const pelvicHit = vr > 0 && inTriangle(u, a, L * v0, 0, L * v1, 0, L * v2, L * vr);
    // Paired whale flukes, or a forked shark caudal fin.
    const tailHit = isWhale
      ? whaleFlukes(s, a / L)
      : shape.caudal > 0 && inTriangle(u, a, L * 0.86, 0, L * 0.95, 0, L, L * shape.caudal);
    if (pelvicHit || tailHit) {
      this.hitFlag = FLAG_FIN;
      this.hitShade = isWhale ? 0.3 + 0.2 * (1 - clamp(a / (L * 0.22), 0, 1)) : 0.36;
      return true;
    }
    if (shape.lobes) {
      const lobe = bestSign > 0 ? shape.lobes.upper : shape.lobes.lower;
      if (inLobe(s, a / L, lobe)) {
        this.hitFlag = FLAG_FIN;
        this.hitShade = 0.3 + 0.2 * (1 - a / (L * lobe.tipR));
        return true;
      }
    }
    return false;
  }

  /**
   * Location of a point in spine coordinates (s along, a across, side) without the shape
   * work. Returns the distance in `dist`.
   */
  private locateSpine(px: number, py: number) {
    const { arc, segAx, segAy, segSx, segSy, segLen2, segLen } = this;
    const N = SHARK_NODES;
    let best = Infinity;
    let bestS = 0;
    let bestSign = 1;
    let ahead = false;
    for (let k = 0; k < N - 1; k++) {
      const ax = segAx[k];
      const ay = segAy[k];
      const sx = segSx[k];
      const sy = segSy[k];
      const len2 = segLen2[k];
      const raw = ((px - ax) * sx + (py - ay) * sy) / len2;
      const u = raw < 0 ? 0 : raw > 1 ? 1 : raw;
      const d2 = (px - ax - sx * u) ** 2 + (py - ay - sy * u) ** 2;
      if (d2 < best) {
        best = d2;
        bestS = (arc[k] + u * segLen[k]) / this.arcTotal;
        bestSign = sx * (py - ay) - sy * (px - ax) >= 0 ? 1 : -1;
        ahead = k === 0 && raw < 0;
      }
    }
    this.locS = bestS;
    this.locA = Math.sqrt(best);
    this.locSign = bestSign;
    this.locAhead = ahead;
    return this.locS;
  }

  private sampleShark(px: number, py: number, L: number) {
    const { arc, segAx, segAy, segSx, segSy, segLen2, segLen } = this;
    const N = SHARK_NODES;
    let best = Infinity;
    let bestS = 0;
    let bestSign = 1;
    let bestNx = 0;
    let bestNy = 0;
    let ahead = false;
    for (let k = 0; k < N - 1; k++) {
      const ax = segAx[k];
      const ay = segAy[k];
      const sx = segSx[k];
      const sy = segSy[k];
      const len2 = segLen2[k];
      const raw = ((px - ax) * sx + (py - ay) * sy) / len2;
      const u = clamp(raw, 0, 1);
      const qx = ax + sx * u;
      const qy = ay + sy * u;
      const d2 = (px - qx) ** 2 + (py - qy) ** 2;
      if (d2 < best) {
        best = d2;
        const len = segLen[k];
        bestS = (arc[k] + u * len) / this.arcTotal;
        bestSign = sx * (py - ay) - sy * (px - ax) >= 0 ? 1 : -1;
        bestNx = (-sy / len) * bestSign;
        bestNy = (sx / len) * bestSign;
        ahead = k === 0 && raw < 0;
      }
    }

    const a = Math.sqrt(best);
    const s = bestS;
    const u = s * L;
    const shape = this.shape;
    const isHumpback = shape === SHAPES.humpback;
    const isOrca = shape === SHAPES.orca;
    const isWhale = isHumpback || isOrca;
    const w = shape.halfWidth(s) * L;
    this.hitS = s;
    this.hitV = a * bestSign;
    // A flat head is cut straight across: nothing lands ahead of the snout.
    if (shape.flatHead && ahead) {
      this.hitFlag = 0;
      this.hitShade = 0;
      return false;
    }

    const head = this.shape.head;
    if (head && u < L * (head.sweep + head.depth + head.notch)) {
      // Cephalofoil: a wide wing across the snout, its tips swept back toward the eyes,
      // and on a great hammerhead a shallow notch in the middle of the front edge.
      const span = L * head.span;
      const r = a / span;
      const front = L * head.sweep * r * r + L * head.notch * Math.max(0, 1 - r / 0.14);
      // Full depth almost to the tips, so the wing reads as a solid bar rather than a thin line.
      const depth = L * head.depth * (1 - 0.2 * r * r * r * r);
      if (r <= 1 && u >= front && u <= front + depth) {
        this.hitFlag = r > 0.84 ? FLAG_EYE : FLAG_BODY;
        this.hitShade = r > 0.84 ? 0 : 0.62 - 0.2 * r + (u < front + L * 0.012 ? 0.1 : 0);
        return true;
      }
    }

    // Whales stop at s = .945: the flukes take over from there.
    if (a <= w && (!isWhale || s <= 0.945)) {
      const across = a / (w || 1);
      // Rounded back lit from the top-left; flanks fall off into shadow.
      const facing = (bestNx * -0.6 + bestNy * -0.8) * across;
      let shade = 0.58 - across * across * 0.42 + facing * 0.26;
      let flag = FLAG_BODY;
      const spot = shape.spots ? this.spotted(s, a * bestSign, L) : 0;
      if (shape.mouth && s < shape.mouth && across < 0.86) {
        // The mouth: a pale line across the front of the head.
        flag = FLAG_MOUTH;
        shade = 0;
      } else if (s > shape.dorsal[0] && s < shape.dorsal[1] && across < (shape.dorsalAcross ?? 0.3)) {
        // First dorsal fin, catching the light.
        flag = FLAG_RIDGE;
        shade = 1;
      } else if (s > shape.secondDorsal[0] && s < shape.secondDorsal[1] && across < 0.4) {
        shade = Math.max(shade, 0.82);
      } else if (shape.eye && s > shape.eye[0] && s < shape.eye[1] && across > (shape.eyeAcross ?? 0.6)) {
        flag = FLAG_EYE;
        shade = 0;
      } else if (isOrca && orcaPatch(s, across)) {
        // Off-white eye and flank patches, independent of the body tint.
        flag = FLAG_WHITE;
        shade = 0.82;
      } else if (s > shape.gills[0] && s < shape.gills[1] && across > 0.58) {
        // Five gill slits.
        if (Math.floor(((s - shape.gills[0]) / (shape.gills[1] - shape.gills[0])) * 5) % 2 === 0) shade *= 0.45;
      } else if (spot) {
        flag = spot;
      } else if (!shape.flatHead && s < 0.05) {
        // Pale snout tip.
        shade = Math.max(shade, 0.7);
      } else if (shape === SHAPES.zebra && s > 0.08 && s < 0.55 && (across < 0.1 || Math.abs(across - 0.6) < 0.08)) {
        // Zebra sharks carry pale ridges down the back.
        shade = Math.max(shade, 0.8);
      } else if (shape.ridges && s > 0.2 && s < 0.8 && (across < 0.09 || Math.abs(across - 0.5) < 0.07)) {
        // Ridges down the back catch the light.
        shade = Math.min(1, shade + 0.14);
      } else if (this.marked(s, a * bestSign, L, across)) {
        flag = FLAG_MARK;
      }
      this.hitFlag = flag;
      this.hitShade = shade;
      return true;
    }

    if (this.inFin(s, a, bestSign, L)) return true;
    this.hitFlag = 0;
    this.hitShade = 0;
    return false;
  }

  /**
   * The whale shark's pale spots: rows of them down the body and over the pectorals, finer and denser on
   * the head. The lattice is sized to the raster so each spot takes one cell and reads as a dot.
   */
  private spotted(s: number, v: number, L: number) {
    if (s < 0.03 || s > 0.84) return 0;
    const head = s < 0.2;
    const pu = this.cw * (head ? 1.5 : 1.9);
    const pv = this.ch * (head ? 1.15 : 1.45);
    const gu = (s * L) / pu;
    const gv = v / pv;
    const cu = Math.floor(gu);
    const cv = Math.floor(gv);
    // The odd gap keeps the rows from reading as a grid.
    if (hash3(cu, cv, 29) < 0.14) return 0;
    const du = (gu - cu - 0.25 - 0.5 * hash3(cu, cv, 5)) * pu;
    const dv = (gv - cv - 0.25 - 0.5 * hash3(cu, cv, 17)) * pv;
    // Spot radius in pixels, so spots stay the same physical size in a finer raster.
    const r = head ? 3.2 : 4.1;
    if (du * du + dv * dv >= r * r) return 0;
    return head ? FLAG_FLECK : FLAG_SPOT;
  }

  /** Whether a body point (s along, v across) falls on a dark marking. */
  private marked(s: number, v: number, L: number, across: number) {
    if (this.shape === SHAPES.tiger) {
      // Wavy vertical bars over the back half, fading out toward the head.
      if (s < 0.2 || s > 0.9 || across > 0.85) return false;
      const wobble = 0.35 * Math.sin((v / L) * 25 + s * 5);
      const bar = Math.sin(s * Math.PI * 2 * 9 + wobble);
      return bar > 0.65 - 0.5 * smoothstep(0.2, 0.42, s) + 0.4 * smoothstep(0.8, 0.9, s);
    }
    if (this.shape === SHAPES.zebra) {
      // Leopard spots on a jittered grid, so they ride along with the skin.
      if (s < 0.07) return false;
      const gu = (s * L) / (L * 0.06);
      const gv = v / (L * 0.045);
      const cu = Math.floor(gu);
      const cv = Math.floor(gv);
      const jx = hash3(cu, cv, this.sharkId) * 0.5 + 0.25;
      const jy = hash3(cu, cv, this.sharkId + 11) * 0.5 + 0.25;
      return (gu - cu - jx) ** 2 + (gv - cv - jy) ** 2 < 0.08;
    }
    return false;
  }

  /**
   * Build a smooth, undulating render spine from the sim spine, then
   * supersample every cell in the shark's bounding box against the shape.
   * Fully covered cells become solid skin; partial cells become edge glyphs.
   */
  private rasterizeSharks(sharks: Shark[], t: number) {
    const { sharkFlag, sharkShade, sharkKey, sharkDepth, sharkKind, sharkShadow, spine, arc, cw, ch, cols, rows } = this;
    sharkFlag.fill(0);
    sharkShadow.fill(0);

    for (const sh of sharks) {
      const L = sh.length;
      const N = SHARK_NODES;
      const n = sh.nodes;
      const swim = clamp(sh.speed / 60, 0.4, 1.4);
      this.shape = SHAPES[sh.kind];
      this.sharkId = sh.id;
      const kindIndex = KINDS.indexOf(sh.kind);

      // Travelling body wave, growing toward the tail.
      for (let k = 0; k < N; k++) {
        const s = k / (N - 1);
        const a = Math.max(0, k - 1);
        const b = Math.min(N - 1, k + 1);
        let tx = n[a * 2] - n[b * 2];
        let ty = n[a * 2 + 1] - n[b * 2 + 1];
        const tl = Math.hypot(tx, ty) || 1;
        tx /= tl;
        ty /= tl;
        const amp = L * 0.05 * (0.1 + 0.9 * Math.pow(s, 1.8)) * swim * this.bodySwing;
        const off = amp * Math.sin(sh.phase - s * 5.2);
        spine[k * 2] = n[k * 2] - ty * off;
        spine[k * 2 + 1] = n[k * 2 + 1] + tx * off;
      }
      arc[0] = 0;
      for (let k = 1; k < N; k++) {
        arc[k] =
          arc[k - 1] +
          Math.hypot(spine[k * 2] - spine[(k - 1) * 2], spine[k * 2 + 1] - spine[(k - 1) * 2 + 1]);
      }
      this.arcTotal = arc[N - 1] || 1;
      // Cache the segment geometry for the per-cell passes (same values they computed
      // before, just done once per shark instead of once per sample).
      for (let k = 0; k < N - 1; k++) {
        const ax = spine[k * 2];
        const ay = spine[k * 2 + 1];
        const sx = spine[(k + 1) * 2] - ax;
        const sy = spine[(k + 1) * 2 + 1] - ay;
        this.segAx[k] = ax;
        this.segAy[k] = ay;
        this.segSx[k] = sx;
        this.segSy[k] = sy;
        const len2 = sx * sx + sy * sy || 1;
        this.segLen2[k] = len2;
        this.segLen[k] = Math.sqrt(len2);
      }

      // Bank into turns: the inside fin foreshortens, the outside one spreads.
      const bank = clamp(sh.turn * 0.45, -0.35, 0.35);
      const flex = 1 + 0.06 * Math.sin(sh.phase * 0.5);
      const reachFin = this.shape.pectoral[3];
      this.finTipRight = L * reachFin * flex * (1 - bank);
      this.finTipLeft = L * reachFin * flex * (1 + bank);

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (let k = 0; k < N; k++) {
        minX = Math.min(minX, spine[k * 2]);
        maxX = Math.max(maxX, spine[k * 2]);
        minY = Math.min(minY, spine[k * 2 + 1]);
        maxY = Math.max(maxY, spine[k * 2 + 1]);
      }
      const reach = Math.max(L * 0.36, this.finTipLeft, this.finTipRight);
      // Whales bank wide flippers further than a shark's pectorals.
      // Farthest any fin or fluke of this species reaches out from the spine, in lengths:
      // pectoral reach (banked), flukes/lobes/caudal across, tail position + reach.
      this.finReach = Math.max(reach / L, finReachOf(this.shape));
      // Absolute pixel bound on how far any fin point can sit from the nearest spine
      // point, used as an early-out in inFin.
      const shape = this.shape;
      let finMaxA = Math.max(this.finTipLeft, this.finTipRight);
      if (shape.pelvic[3] > 0) finMaxA = Math.max(finMaxA, L * shape.pelvic[3]);
      if (shape.caudal > 0) finMaxA = Math.max(finMaxA, L * shape.caudal);
      if (shape.lobes) finMaxA = Math.max(finMaxA, L * shape.lobes.upper.tipR, L * shape.lobes.lower.tipR);
      if (shape === SHAPES.humpback || shape === SHAPES.orca) finMaxA = Math.max(finMaxA, L * 0.22);
      this.finMaxA = finMaxA;
      // Bound the cell loop by where the animal can actually draw: body reach sideways
      // and out to the fluke tips (the spine may be shorter than the drawn animal).
      const tail = SHARK_NODES - 1;
      const tailX = spine[tail * 2];
      const tailY = spine[tail * 2 + 1];
      const tx = tailX - spine[(tail - 1) * 2];
      const ty = tailY - spine[(tail - 1) * 2 + 1];
      const tl = Math.hypot(tx, ty) || 1;
      const finReach = this.finReach * L;
      const ext = L * 0.06;
      const headX = spine[0];
      const headY = spine[1];
      minX = Math.min(minX, headX - ext, tailX - (tx / tl) * ext);
      maxX = Math.max(maxX, headX + ext, tailX + (tx / tl) * ext);
      minY = Math.min(minY, headY - ext, tailY - (ty / tl) * ext);
      maxY = Math.max(maxY, headY + ext, tailY + (ty / tl) * ext);
      const c0 = Math.max(0, Math.floor((minX - finReach) / cw));
      const c1 = Math.min(cols - 1, Math.floor((maxX + finReach) / cw));
      const r0 = Math.max(0, Math.floor((minY - finReach) / ch));
      const r1 = Math.min(rows - 1, Math.floor((maxY + finReach) / ch));
      if (c0 > c1 || r0 > r1) continue;

      const skipBeyond = finReach + Math.hypot(cw, ch);
      const shadowDc = Math.round((L * 0.035) / cw) + 1;
      const shadowDr = Math.round((L * 0.02) / ch) + 1;
      // Exact whole-cell rejection: every sample a cell takes (centre, corners, probes)
      // lies within half a cell diagonal of the cell centre, and no drawn part of the
      // animal sits further than maxReach from the spine. So a cell whose centre is
      // further than maxReach + halfDiagonal from the spine's bounds can only miss —
      // skip it without running the spine scan at all. Most of a bounding box is empty
      // water, so this removes the bulk of the per-cell work.
      let bodyReach = 0;
      const halfWidth = this.shape.halfWidth;
      for (let k = 0; k <= 128; k++) {
        const w = halfWidth(k / 128) * L;
        if (w > bodyReach) bodyReach = w;
      }
      if (this.shape.head) {
        const span = this.shape.head.span * L;
        if (span > bodyReach) bodyReach = span;
      }
      // A whole cell of slack so the bound can never clip a real hit.
      const maxR = Math.max(bodyReach, finReach) + Math.hypot(cw, ch) * 0.5 + cw;
      const maxR2 = maxR * maxR;
      // Hoisted per-shark references for the cell loops (identical values, fewer loads).
      const spineX0 = spine[0];
      const spineY0 = spine[1];
      const finReachL = this.finReach * L;

      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const x = c * cw;
          const y = r * ch;
          const pcx = x + cw / 2;
          const pcy = y + ch / 2;
          const ox = pcx < minX ? minX - pcx : pcx > maxX ? pcx - maxX : 0;
          const oy = pcy < minY ? minY - pcy : pcy > maxY ? pcy - maxY : 0;
          if (ox * ox + oy * oy > maxR2) continue;
          const centerHit = this.sampleShark(pcx, pcy, L);
          if (!centerHit) {
            // The center missed (sampleShark left s, a, side of that center in hitS/hitV
            // and hitFlag = 0 when the point is on no part at all). A cell whose center is
            // far from the spine can only carry a fin or fluke. If the center is on no
            // part, the cell can be skipped unless its nearest corner is close enough to
            // the spine to reach one.
            const cs = this.hitS;
            const ca = Math.abs(this.hitV);
            if (this.hitFlag === 0 && ca > skipBeyond) {
              const nearX = x + (pcx < spineX0 ? cw : 0);
              const nearY = y + (pcy < spineY0 ? ch : 0);
              const sC = this.locateSpine(nearX, nearY);
              const aC = this.locA;
              if (aC > finReachL + skipBeyond && !this.inFin(sC, aC, this.locSign, L)) continue;
            }
            // Probe four points just inside the cell; enough to catch thin fins and edges
            // at a quarter of the samples a full nine-point pass would take.
            let hits = 0;
            for (let k = 0; k < 4; k++) {
              const px = x + (k & 1 ? 0.78 : 0.22) * cw;
              const py = y + (k & 2 ? 0.78 : 0.22) * ch;
              const s2 = this.locateSpine(px, py);
              const a2 = this.locA;
              if (a2 <= halfWidth(s2) * L || this.inFin(s2, a2, this.locSign, L)) hits++;
            }
            if (hits === 0) continue;
            const i = r * cols + c;
            sharkKey[i] = (hash3(Math.round(cs * 52), Math.round(this.hitV / (cw * 0.9)), sh.id) * 4294967295) >>> 0;
            sharkDepth[i] = sh.depth;
            sharkKind[i] = kindIndex;
            sharkFlag[i] = FLAG_EDGE;
            sharkShade[i] = (hits / 4) * 0.5;
            continue;
          }
          const flag = this.hitFlag;
          const shade = this.hitShade;
          const s = this.hitS;
          const v = this.hitV;

          const i = r * cols + c;
          // Body-anchored key so each glyph rides along with the skin.
          const key = (hash3(Math.round(s * 52), Math.round(v / (cw * 0.9)), sh.id) * 4294967295) >>> 0;
          sharkKey[i] = key;
          sharkDepth[i] = sh.depth;
          sharkKind[i] = kindIndex;

          // Cells whose four corners all fall inside the body are wholly covered. Cells
          // the outline clips are measured for how much they hold and become edge glyphs.
          // (A corner on a fin or fluke counts as covered: the cell is then solidly part
          // of the animal even though its center was on a fin.)
          let full = true;
          for (let k = 0; k < 4; k++) {
            const cx = k & 1 ? x + cw * 0.94 : x + cw * 0.06;
            const cy = k & 2 ? y + ch * 0.94 : y + ch * 0.06;
            const sC = this.locateSpine(cx, cy);
            if (this.locA > halfWidth(sC) * L && !this.inFin(sC, this.locA, this.locSign, L)) {
              full = false;
              break;
            }
          }
          let edgeShade = 0;
          if (full) {
            sharkFlag[i] = flag;
            const flicker = (hash3(c, r, Math.floor(t * 6)) - 0.5) * 0.06;
            sharkShade[i] = clamp(shade + flicker, 0, 1);
            const sc = c + shadowDc;
            const sr = r + shadowDr;
            if (sc < cols && sr < rows) sharkShadow[sr * cols + sc] = 1;
            continue;
          }
          {
            let hits = 1;
            for (let k = 0; k < SUBSAMPLES.length; k++) {
              if (this.sampleShark(x + SUBSAMPLES[k][0] * cw, y + SUBSAMPLES[k][1] * ch, L)) hits++;
            }
            const coverage = hits / SUBSAMPLE_TOTAL;
            if (coverage >= EDGE_THRESHOLD) {
              sharkFlag[i] = flag;
              const flicker = (hash3(c, r, Math.floor(t * 6)) - 0.5) * 0.06;
              sharkShade[i] = clamp(shade + flicker, 0, 1);
              const sc = c + shadowDc;
              const sr = r + shadowDr;
              if (sc < cols && sr < rows) sharkShadow[sr * cols + sc] = 1;
              continue;
            }
            edgeShade = coverage;
          }
          sharkFlag[i] = FLAG_EDGE;
          sharkShade[i] = edgeShade;
        }
      }
    }
  }

  private drawSharks(t: number) {
    const { ctx, cols, rows, cw, ch, sharkFlag, sharkShade, sharkKey, sharkDepth, sharkKind, palette, stage } = this;
    const n = cols * rows;
    // Thin skin blocks when cells are tiny, so the glyph stays the dominant mark.
    const inset = cw >= 8 ? 1 : 0;
    // Batch the glyphs by fill style: every colour's glyphs are drawn in one pass per frame,
    // which is much cheaper than one style switch per cell. Styles are bucketed by a coarse
    // quantisation so the passes stay few even with eleven animals on screen. The batch maps
    // and their arrays are reused between frames to keep the per-frame allocation at zero.
    const glyphBatches = this.glyphBatchMap;
    const blockBatches = this.blockBatchMap;
    // Reset the reused arrays in place (kept across frames) instead of reallocating.
    for (const list of glyphBatches.values()) list.length = 0;
    for (const list of blockBatches.values()) list.length = 0;
    const addGlyph = (style: string, glyph: string, gx: number, gy: number) => {
      const list = glyphBatches.get(style);
      if (list) list.push(glyph, gx, gy);
      else glyphBatches.set(style, [glyph, gx, gy]);
    };
    // The cell blocks under the glyphs, batched as rectangles per tone.


    for (let i = 0; i < n; i++) {
      const flag = sharkFlag[i];
      if (!flag) continue;
      const col = i % cols;
      const row = (i / cols) | 0;
      const x = col * cw;
      const y = row * ch;
      const key = sharkKey[i];
      const shade = sharkShade[i];
      const dim = 0.7 + 0.3 * sharkDepth[i];
      const [tr, tg, tb] = this.tint ?? SHAPES[KINDS[sharkKind[i]]].tint;

      // Colours re-roll on a slow staggered clock so the hide breathes rather than flickers.
      const tick = Math.floor(t * 0.7 + (key % 997) / 97);
      const roll = hash3(key, tick, 7);

      if (flag === FLAG_EDGE) {
        // Soft, anti-aliased silhouette: no block, just a quiet outline glyph in the
        // animal's own tint. With small cells the outline carries a lot of the edge, so
        // it stays a faint shade of the body rather than bright white specks.
        const set = shade >= 0.5 ? EDGE_HEAVY : EDGE_LIGHT;
        const g = (38 + shade * 46) * dim;
        const style =
          stage === "full" && palette.accents.length && roll < 0.04
            ? palette.accents[key % palette.accents.length]
            : palette.tone(g, tr, tg, tb);
        addGlyph(style, set[(key >>> 8) % set.length], x + cw / 2, y + ch / 2 + 1);
        continue;
      }

      let level: number;
      let glyph: string;
      if (flag === FLAG_RIDGE) {
        level = 226;
        glyph = RIDGE_GLYPHS[(key >>> 8) % RIDGE_GLYPHS.length];
      } else if (flag === FLAG_EYE) {
        level = 12;
        glyph = "o";
      } else if (flag === FLAG_MARK) {
        level = 24 + shade * 22;
        glyph = MARK_GLYPHS[(key >>> 8) % MARK_GLYPHS.length];
      } else if (flag === FLAG_SPOT || flag === FLAG_FLECK) {
        // A pale dot on the skin.
        level = 40 + shade * 130;
        glyph = flag === FLAG_SPOT ? SPOT_GLYPHS[(key >>> 8) % SPOT_GLYPHS.length] : FLECK_GLYPHS[(key >>> 8) % FLECK_GLYPHS.length];
      } else if (flag === FLAG_MOUTH) {
        level = 72;
        glyph = "=";
      } else if (flag === FLAG_FIN) {
        level = 40 + shade * 120;
        glyph = FIN_GLYPHS[(key >>> 8) % FIN_GLYPHS.length];
      } else {
        level = 46 + shade * 160;
        const jitter = ((key >>> 4) % 3) - 1;
        glyph = SKIN_RAMP[clamp(Math.floor((1 - shade) * 8.99) + jitter, 0, SKIN_RAMP.length - 1)];
      }
      // Silhouette stage: one flat tone, so only the coverage shows.
      if (stage === "silhouette") level = 150;
      level *= dim;
      // Orca patches stay off-white, independent of the body tint.
      const whiteCell = flag === FLAG_WHITE && stage !== "silhouette";
      // Tinted per species, or by the selected body colour through `this.tint`.
      // Backing cells are bucketed to a coarse tone so whole blocks can be drawn in one
      // fill (the fine glyphs on top are batched by their own exact styles).
      const blockStyle = whiteCell
        ? palette.white
        : palette.tone(Math.round(level / 8) * 8, tr, tg, tb);
      const bx = x + inset;
      const by = y + inset;
      const bw = cw - inset;
      const bh = ch - inset;
      const list = blockBatches.get(blockStyle);
      if (list) list.push(bx, by, bw, bh);
      else blockBatches.set(blockStyle, [bx, by, bw, bh]);
      if (stage !== "full") continue;

      let style: string;
      if (whiteCell) style = palette.onWhite;
      else if (flag === FLAG_EYE) style = palette.eye;
      else if (flag === FLAG_MARK) style = palette.tone(70, tr, tg, tb);
      else if (flag === FLAG_SPOT || flag === FLAG_FLECK) style = palette.spot;
      else if (flag === FLAG_MOUTH) style = palette.mouth;
      else if (palette.accents.length && roll < 0.09) style = palette.accents[key % palette.accents.length];
      else if (roll < 0.13) style = palette.fleck;
      else style = shade > 0.55 ? palette.glyphLit : palette.glyphShadow;
      addGlyph(style, glyph, x + cw / 2, y + ch / 2 + 1);
    }

    // Blocks first (under the glyphs), then the glyphs, one style at a time.
    for (const [style, rects] of blockBatches) {
      ctx.fillStyle = style;
      const path = new Path2D();
      for (let k = 0; k < rects.length; k += 4) path.rect(rects[k], rects[k + 1], rects[k + 2], rects[k + 3]);
      ctx.fill(path);
    }
    for (const [style, glyphs] of glyphBatches) {
      ctx.fillStyle = style;
      for (let k = 0; k < glyphs.length; k += 3) {
        ctx.fillText(glyphs[k] as string, glyphs[k + 1] as number, glyphs[k + 2] as number);
      }
    }
  }

  /** Spine stage: the simulation skeleton alone, twenty points following the snout. */
  private drawSpines(world: World) {
    const { ctx, palette } = this;
    ctx.strokeStyle = palette.line;
    ctx.fillStyle = palette.line;
    ctx.lineWidth = 1;
    for (const sh of world.sharks) {
      const n = sh.nodes;
      ctx.beginPath();
      ctx.moveTo(n[0], n[1]);
      for (let k = 1; k < SHARK_NODES; k++) ctx.lineTo(n[k * 2], n[k * 2 + 1]);
      ctx.stroke();
      for (let k = 0; k < SHARK_NODES; k++) ctx.fillText(k === 0 ? "o" : "+", n[k * 2], n[k * 2 + 1]);
    }
  }

  // ── fish, dots, heat ────────────────────────────────────────────────

  /**
   * Snap each fish to a cell and bucket it by brightness: far fish are dim,
   * near fish brighter, and turning or panicking fish glint. Nearer fish
   * claim a cell first when two land in the same one.
   */
  private markFish(world: World) {
    const { fishStamp, fishBuckets, sharkFlag } = this;
    const frame = ++this.frameId;
    for (const bucket of fishBuckets) bucket.length = 0;
    for (let pass = 0; pass < 2; pass++) {
      for (const f of world.fish) {
        if (!f.alive || (f.depth > 0.78 ? 0 : 1) !== pass) continue;
        const i = this.cellIndex(f.x, f.y);
        if (i < 0 || fishStamp[i] === frame || sharkFlag[i]) continue;
        fishStamp[i] = frame;
        const glint = clamp(Math.abs(f.turn) / 3.5, 0, 1);
        const v = 0.3 + (0.4 * (f.depth - 0.55)) / 0.45 + 0.3 * Math.max(glint, f.alarm);
        fishBuckets[clamp(Math.floor(v * FISH_ALPHAS.length), 0, FISH_ALPHAS.length - 1)].push(i);
      }
    }
  }

  private drawFish() {
    const { ctx, cw, ch, cols, fishBuckets } = this;
    for (let b = 0; b < fishBuckets.length; b++) {
      const bucket = fishBuckets[b];
      if (!bucket.length) continue;
      ctx.fillStyle = this.fishStyles[b];
      for (const i of bucket) {
        ctx.fillText("-", (i % cols) * cw + cw / 2, ((i / cols) | 0) * ch + ch / 2 + 1);
      }
    }
  }

  private drawHeat() {
    const { ctx, heat, cols, cw, ch, palette } = this;
    for (let i = 0; i < heat.length; i++) {
      const h = heat[i];
      if (h < 0.08) continue;
      const col = i % cols;
      const row = (i / cols) | 0;
      const [r, g, b] = h > 0.5 ? palette.heatHot : palette.heatCool;
      ctx.fillStyle = `rgba(${r},${g},${b},${(h > 0.5 ? h : h * 1.6).toFixed(2)})`;
      ctx.fillText(h > 0.6 ? "*" : "·", col * cw + cw / 2, row * ch + ch / 2 + 1);
    }
  }

  /**
   * Every cell's dot twinkles on its own clock, is modulated by slow
   * caustic light bands, and flares cyan where the wake field is strong.
   * Dots are bucketed by colour/alpha so each bucket is one fillStyle.
   */
  private drawDots(t: number) {
    const { ctx, cols, rows, cw, ch, dotKind, dotPhase, dotFreq, energy, sharkFlag, sharkShadow, fishStamp, frameId } = this;
    const { bucketOf, bucketOrder, bucketCounts } = this;
    const n = cols * rows;
    const SKIP = bucketCounts.length - 1;
    bucketCounts.fill(0);

    for (let i = 0; i < n; i++) {
      const e = energy[i] * this.wake;
      const kind = dotKind[i];
      if (sharkFlag[i] || fishStamp[i] === frameId || (kind === 0 && e < 0.45)) {
        bucketOf[i] = SKIP;
        continue;
      }
      let bucket: number;
      if (e > 0.45) {
        const level = clamp(Math.floor((e - 0.45) * 5), 0, ALPHA_LEVELS - 1);
        bucket = WAKE * ALPHA_LEVELS + level;
      } else {
        const col = i % cols;
        const row = (i / cols) | 0;
        // Dots stay bright and crisp; the twinkle is a gentle breathe, not a fade.
        const twinkle = 0.5 + 0.5 * Math.sin(t * dotFreq[i] + dotPhase[i]);
        const caustic = 0.85 + 0.15 * Math.sin(col * 0.11 + t * 0.35) * Math.sin(row * 0.17 - t * 0.27);
        let v = clamp((0.55 + 0.45 * twinkle) * caustic + e * 2, 0, 1);
        if (sharkShadow[i]) v *= 0.2;
        bucket = (kind - 1) * ALPHA_LEVELS + clamp(Math.floor(v * ALPHA_LEVELS), 0, ALPHA_LEVELS - 1);
      }
      bucketOf[i] = bucket;
      bucketCounts[bucket]++;
    }

    // Counting sort cells by bucket (the starts/cursor buffers are reused between frames).
    const nb = bucketCounts.length;
    if (this.sortStarts.length !== nb) {
      this.sortStarts = new Int32Array(nb);
      this.sortCursor = new Int32Array(nb);
    }
    const starts = this.sortStarts;
    const cursor = this.sortCursor;
    starts.fill(0);
    for (let b = 1; b < nb; b++) starts[b] = starts[b - 1] + bucketCounts[b - 1];
    cursor.set(starts);
    for (let i = 0; i < n; i++) {
      const b = bucketOf[i];
      if (b !== SKIP) bucketOrder[cursor[b]++] = i;
    }

    // Dots scale with the cell so the wake reads at any resolution.
    const small = Math.max(1.4, cw * 0.18);
    const large = Math.max(2, cw * 0.27);
    for (let b = 0; b < SKIP; b++) {
      const count = bucketCounts[b];
      if (!count) continue;
      ctx.fillStyle = this.dotStyles[b];
      const size = b >= WAKE * ALPHA_LEVELS ? large : small;
      const start = starts[b];
      for (let k = start; k < start + count; k++) {
        const i = bucketOrder[k];
        const col = i % cols;
        const row = (i / cols) | 0;
        // Sit the dot low-right in its cell, as in the reference.
        ctx.fillRect(Math.round(col * cw + cw * 0.66 - size / 2), Math.round(row * ch + ch * 0.64 - size / 2), size, size);
      }
    }
  }
}
