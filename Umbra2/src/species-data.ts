import type { SharkKind, SharkSpec } from "./ocean";

export type Group = "whale" | "shark";

export interface SpeciesInfo {
  kind: SharkKind;
  /** Short label used on tank chips. */
  short: string;
  name: string;
  latin: string;
  group: Group;
  description: string;
  traits: [string, string, string];
  accent: string;
}

/** Bestiary order: the two whales first, then the sharks. */
export const SPECIES_INFO: SpeciesInfo[] = [
  {
    kind: "humpback",
    short: "Humpback",
    name: "Humpback whale",
    latin: "Megaptera novaeangliae",
    group: "whale",
    description:
      "Long, wing-like flippers and a broad paired fluke. It patrols the tank with a slow, deliberate body wave.",
    traits: ["Baleen", "14 m", "Long flippers"],
    accent: "#7f97ff",
  },
  {
    kind: "orca",
    short: "Orca",
    name: "Orca",
    latin: "Orcinus orca",
    group: "whale",
    description:
      "A compact, bold silhouette with off-white eye and flank patches that stay pale whatever the body tint.",
    traits: ["Apex hunter", "8 m", "White patches"],
    accent: "#9bb0ff",
  },
  {
    kind: "whaleshark",
    short: "Whale shark",
    name: "Whale shark",
    latin: "Rhincodon typus",
    group: "shark",
    description:
      "A broad, flat wedge of a fish, cut straight across the mouth and scattered with pale constellations.",
    traits: ["Largest fish", "12 m", "Pale spots"],
    accent: "#6ec8ff",
  },
  {
    kind: "greathammer",
    short: "Great hammerhead",
    name: "Great hammerhead",
    latin: "Sphyrna mokarran",
    group: "shark",
    description:
      "A wide, nearly straight cephalofoil with a centre notch and a towering sickle-shaped first dorsal.",
    traits: ["T-shaped head", "6 m", "Tall dorsal"],
    accent: "#ffc27d",
  },
  {
    kind: "hammerhead",
    short: "Hammerhead",
    name: "Hammerhead shark",
    latin: "Sphyrna spp.",
    group: "shark",
    description:
      "A slim neck under a swept-back, wing-like head; the eyes ride at the tips of the cephalofoil.",
    traits: ["Cephalofoil", "4 m", "Sickle fins"],
    accent: "#ffd08f",
  },
  {
    kind: "tiger",
    short: "Tiger",
    name: "Tiger shark",
    latin: "Galeocerdo cuvier",
    group: "shark",
    description:
      "Heavy through the shoulders, with wavy dark bars that fade in along the back half.",
    traits: ["Wavy bars", "5 m", "Blunt snout"],
    accent: "#e6a56b",
  },
  {
    kind: "mako",
    short: "Mako",
    name: "Shortfin mako",
    latin: "Isurus oxyrinchus",
    group: "shark",
    description:
      "A torpedo body behind a long conical snout and a tall crescent tail built for speed.",
    traits: ["Fastest shark", "4 m", "Crescent tail"],
    accent: "#8eb4ff",
  },
  {
    kind: "thresher",
    short: "Thresher",
    name: "Thresher shark",
    latin: "Alopias spp.",
    group: "shark",
    description:
      "The upper tail lobe stretches into a whip almost as long as the body in front of it.",
    traits: ["Whip tail", "6 m", "Big eyes"],
    accent: "#c3a0ff",
  },
  {
    kind: "nurse",
    short: "Nurse",
    name: "Nurse shark",
    latin: "Ginglymostoma cirratum",
    group: "shark",
    description:
      "A blunt, heavy body that hugs the bottom, with rounded paddle fins and two low dorsals set far back.",
    traits: ["Bottom dweller", "3 m", "Paddle fins"],
    accent: "#e8bf8f",
  },
  {
    kind: "zebra",
    short: "Zebra",
    name: "Zebra shark",
    latin: "Stegostoma tigrinum",
    group: "shark",
    description:
      "Leopard spots ride a long ribbon tail; broad rounded pectorals make it a gentle cruiser.",
    traits: ["Leopard spots", "2.5 m", "Ribbon tail"],
    accent: "#f0ca7a",
  },
  {
    kind: "classic",
    short: "Reef shark",
    name: "Reef shark",
    latin: "Carcharhinus spp.",
    group: "shark",
    description:
      "The clean, familiar shark profile: cool blue-grey back, sickle pectorals and a forked tail.",
    traits: ["Reef patroller", "2.5 m", "Classic profile"],
    accent: "#a8c8e8",
  },
];

export const SPECIES_BY_KIND = new Map(SPECIES_INFO.map((s) => [s.kind, s]));

/** Relative sizes used for the three tank presets. */
const SIZES: Partial<Record<SharkKind, number>> = {
  humpback: 1.05,
  orca: 0.84,
  whaleshark: 0.94,
  greathammer: 0.84,
  hammerhead: 0.72,
  tiger: 0.74,
  mako: 0.7,
  thresher: 0.8,
  nurse: 0.72,
  zebra: 0.7,
  classic: 0.76,
};

export type PresetName = "all" | "whales" | "sharks" | "custom";

export interface Preset {
  name: PresetName;
  label: string;
  fish: number;
  swimmers: SharkSpec[];
}

const spec = (kind: SharkKind, size = SIZES[kind] ?? 0.8): SharkSpec => ({ kind, size });

/** Build one swimmer at its canonical relative size, optionally scaled. */
export function swimmerSpec(kind: SharkKind, boost = 1): SharkSpec {
  return { kind, size: (SIZES[kind] ?? 0.8) * boost };
}

export const PRESETS: Record<Exclude<PresetName, "custom">, Preset> = {
  all: {
    name: "all",
    label: "All",
    fish: 150,
    swimmers: [
      spec("humpback", 1.04),
      spec("orca", 0.82),
      spec("whaleshark", 0.94),
      spec("greathammer", 0.82),
      spec("thresher", 0.8),
      spec("tiger", 0.72),
    ],
  },
  whales: {
    name: "whales",
    label: "Whales",
    fish: 170,
    swimmers: [spec("humpback", 1.08), spec("orca", 0.86), spec("humpback", 0.72)],
  },
  sharks: {
    name: "sharks",
    label: "Sharks",
    fish: 140,
    swimmers: [
      spec("whaleshark", 1.06),
      spec("greathammer", 0.9),
      spec("thresher", 0.84),
      spec("tiger", 0.78),
      spec("mako", 0.74),
      spec("hammerhead", 0.68),
    ],
  },
};

export const CUSTOM_PRESET: Preset = {
  name: "custom",
  label: "Custom cast",
  fish: 140,
  swimmers: [],
};
