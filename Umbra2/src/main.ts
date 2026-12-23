import { OceanEngine, type BodyTint, type SharkKind, type SharkSpec, type Stage } from "./ocean";
import {
  PRESETS,
  SPECIES_INFO,
  swimmerSpec,
  type PresetName,
} from "./species-data";

/** The tank is whales and sharks only: no small fish. */
const FISH_NONE = 0;

/* ──────────────────────────────────────────────────────────────────────────
 * Helpers
 * ────────────────────────────────────────────────────────────────────────── */

function must<T extends Element>(selector: string, scope: ParentNode = document): T {
  const el = scope.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}

function mustAll<T extends Element>(selector: string, scope: ParentNode = document): T[] {
  return Array.from(scope.querySelectorAll<T>(selector));
}

function tintFromHex(hex: string): BodyTint {
  const n = parseInt(hex.replace("#", ""), 16);
  // The renderer multiplies a 0–255 skin level by the tint. Level ~126 is the body's midtone,
  // so dividing by 126 lands the chosen colour there and lets highlights run to white.
  return [((n >> 16) & 255) / 126, ((n >> 8) & 255) / 126, (n & 255) / 126];
}

type TintKey = "natural" | "blue" | "teal" | "amber" | "rose" | "iris";

const TINTS: { key: TintKey; label: string; hex: string | null }[] = [
  { key: "natural", label: "Natural tints", hex: null },
  { key: "blue", label: "Deep blue", hex: "#4d6bfe" },
  { key: "teal", label: "Tide teal", hex: "#2ec4b6" },
  { key: "amber", label: "Reef amber", hex: "#ffb27d" },
  { key: "rose", label: "Coral rose", hex: "#ff7f9f" },
  { key: "iris", label: "Iris", hex: "#b195ff" },
];

function tintFor(key: TintKey): BodyTint | null {
  const found = TINTS.find((t) => t.key === key);
  return found?.hex ? tintFromHex(found.hex) : null;
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ──────────────────────────────────────────────────────────────────────────
 * State
 * ────────────────────────────────────────────────────────────────────────── */

let globalPaused = false;
let currentPreset: PresetName = "all";
let selected = new Set<SharkKind>(PRESETS.all.swimmers.map((s) => s.kind));
let activeCast: SharkSpec[] = PRESETS.all.swimmers.map((s) => ({ ...s }));
let tintKey: TintKey = "blue";
let rebuildRaf = 0;

// Tunable look/motion settings, applied live to the engine.
const settings = {
  speed: 0.9,
  grid: 280,
  swing: 1,
  gridOpacity: 0,
  wake: 0.9,
  fit: 0.7,
  stage: "shaded" as Stage,
};

function buildCustomCast(): void {
  const kinds = SPECIES_INFO.filter((s) => selected.has(s.kind)).map((s) => s.kind);
  // Species keep their canonical sizes no matter how many are in the tank; the world fits
  // the largest animal to the frame and the rest keep their relative scale.
  activeCast = kinds.map((kind) => swimmerSpec(kind));
}

/* ──────────────────────────────────────────────────────────────────────────
 * The tank
 * ────────────────────────────────────────────────────────────────────────── */

let engine: OceanEngine | null = null;

function mount() {
  const canvas = must<HTMLCanvasElement>("#ocean-canvas");
  if (engine) {
    engine.destroy();
  }
  engine = new OceanEngine(canvas, activeCast, {
    fish: FISH_NONE,
    theme: "dark",
    pointer: true,
    clearCentre: false,
    contain: true,
    fit: settings.fit,
    speed: settings.speed,
    dpr: 3,
    grid: [settings.grid, settings.grid],
    gridOpacity: settings.gridOpacity,
    wake: settings.wake,
    tint: tintFor(tintKey),
  });
  engine.setBodySwing(settings.swing);
  engine.setStage(settings.stage);
  syncPausedUI();
}

/** Cast changes re-stage the existing tank on the next frame (rapid clicks collapse into one). */
function queueRebuild() {
  if (rebuildRaf) cancelAnimationFrame(rebuildRaf);
  rebuildRaf = requestAnimationFrame(() => {
    rebuildRaf = 0;
    if (engine) {
      engine.setCast(activeCast, settings.fit);
      syncPausedUI();
    } else {
      mount();
    }
  });
}

function applyPreset(name: Exclude<PresetName, "custom">) {
  currentPreset = name;
  activeCast = PRESETS[name].swimmers.map((s) => ({ ...s }));
  selected = new Set(activeCast.map((s) => s.kind));
  queueRebuild();
  syncUI();
}

function toggleKind(kind: SharkKind) {
  const next = new Set(selected);
  if (next.has(kind)) {
    if (next.size === 1) return; // never empty the tank
    next.delete(kind);
  } else {
    next.add(kind);
  }
  selected = next;
  currentPreset = "custom";
  buildCustomCast();
  queueRebuild();
  syncUI();
}

/* ──────────────────────────────────────────────────────────────────────────
 * Controls
 * ────────────────────────────────────────────────────────────────────────── */

function renderControls() {
  must<HTMLElement>("#cast-chips").innerHTML = SPECIES_INFO.map(
    (info) =>
      `<button class="chip" type="button" data-kind="${info.kind}" aria-pressed="false" title="${info.name}">` +
      `<span class="chip__dot" style="background:${info.accent}"></span><span>${info.short}</span></button>`,
  ).join("");

  must<HTMLElement>("#tint-swatches").innerHTML = TINTS.map((t) => {
    const background = t.hex
      ? `background:${t.hex}`
      : "background:conic-gradient(from 210deg,#7f97ff,#5ed7c8,#ffb27d,#ff7f9f,#b89cff,#7f97ff)";
    return (
      `<button class="swatch-btn" type="button" data-tint="${t.key}" aria-pressed="false" aria-label="${t.label}" title="${t.label}">` +
      `<span class="swatch" style="${background}"></span></button>`
    );
  }).join("");
}

function syncUI() {
  mustAll<HTMLButtonElement>(".seg button[data-preset]").forEach((btn) =>
    btn.setAttribute("aria-pressed", String(btn.dataset.preset === currentPreset)),
  );
  mustAll<HTMLButtonElement>(".seg button[data-stage]").forEach((btn) =>
    btn.setAttribute("aria-pressed", String(btn.dataset.stage === settings.stage)),
  );
  mustAll<HTMLButtonElement>(".chip").forEach((btn) =>
    btn.setAttribute("aria-pressed", String(selected.has(btn.dataset.kind as SharkKind))),
  );
  mustAll<HTMLButtonElement>(".swatch-btn").forEach((btn) =>
    btn.setAttribute("aria-pressed", String(btn.dataset.tint === tintKey)),
  );
}

function syncPausedUI() {
  const frozenByPref = reducedMotion.matches;
  const button = must<HTMLButtonElement>("#motion-toggle");
  button.disabled = frozenByPref;
  button.setAttribute("aria-pressed", String(globalPaused || frozenByPref));
  button.textContent = frozenByPref ? "Reduced motion" : globalPaused ? "Resume" : "Pause";
}

/* ──────────────────────────────────────────────────────────────────────────
 * Wiring + boot
 * ────────────────────────────────────────────────────────────────────────── */

/* ──────────────────────────────────────────────────────────────────────
 * RAM meter
 * ────────────────────────────────────────────────────────────────────── */

interface MemoryInfo {
  usedJSHeapSize: number;
  totalJSHeapSize: number;
  jsHeapSizeLimit: number;
}

function startRamMeter() {
  const value = must<HTMLElement>("#ram-value");
  const fill = must<HTMLElement>("#ram-fill");
  const track = must<HTMLElement>("#ram-track");
  const memory = (performance as unknown as { memory?: MemoryInfo }).memory;
  if (!memory) {
    // Firefox/Safari don't expose performance.memory; say so instead of guessing.
    value.textContent = "n/a";
    track.title = "This browser does not report memory usage";
    return;
  }
  const tick = () => {
    const m = (performance as unknown as { memory: MemoryInfo }).memory;
    const usedMb = m.usedJSHeapSize / 1048576;
    const limitMb = m.jsHeapSizeLimit / 1048576;
    const pct = Math.min(100, (m.usedJSHeapSize / m.jsHeapSizeLimit) * 100);
    value.textContent = `${usedMb.toFixed(1)} / ${limitMb.toFixed(0)} MB`;
    fill.style.width = `${pct.toFixed(1)}%`;
    fill.classList.toggle("is-high", pct > 75);
    track.setAttribute("aria-valuenow", pct.toFixed(0));
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
  };
  tick();
  setInterval(tick, 1000);
}

function wireEvents() {
  must<HTMLButtonElement>("#motion-toggle").addEventListener("click", () => {
    if (reducedMotion.matches) return;
    globalPaused = !globalPaused;
    engine?.setPaused(globalPaused);
    syncPausedUI();
  });

  for (const btn of mustAll<HTMLButtonElement>(".seg button[data-preset]")) {
    btn.addEventListener("click", () => {
      applyPreset(btn.dataset.preset as Exclude<PresetName, "custom">);
    });
  }

  for (const btn of mustAll<HTMLButtonElement>(".seg button[data-stage]")) {
    btn.addEventListener("click", () => {
      settings.stage = btn.dataset.stage as Stage;
      engine?.setStage(settings.stage);
      syncUI();
    });
  }

  for (const btn of mustAll<HTMLButtonElement>(".seg button[data-theme]")) {
    btn.addEventListener("click", () => {
      const theme = btn.dataset.theme as "dark" | "light";
      document.documentElement.dataset.theme = theme;
      engine?.setLook({ theme });
      mustAll<HTMLButtonElement>(".seg button[data-theme]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.theme === theme)),
      );
    });
  }

  must<HTMLElement>("#cast-chips").addEventListener("click", (event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>("button[data-kind]");
    if (!btn) return;
    toggleKind(btn.dataset.kind as SharkKind);
  });

  must<HTMLElement>("#tint-swatches").addEventListener("click", (event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>("button[data-tint]");
    if (!btn) return;
    tintKey = btn.dataset.tint as TintKey;
    engine?.setLook({ tint: tintFor(tintKey) });
    syncUI();
  });

  // Sliders: each writes its setting, applies it live and shows the value.
  function bindSlider(
    id: string,
    outId: string,
    apply: (value: number) => void,
    format: (value: number) => string,
  ) {
    const input = must<HTMLInputElement>(`#${id}`);
    const out = must<HTMLOutputElement>(`#${outId}`);
    const onInput = () => {
      const value = Number(input.value);
      out.textContent = format(value);
      apply(value);
    };
    input.addEventListener("input", onInput);
    onInput();
  }

  bindSlider("ctl-speed", "out-speed", (v) => {
    settings.speed = v;
    engine?.setSpeed(v);
  }, (v) => `${v.toFixed(1)}×`);

  bindSlider("ctl-grid", "out-grid", (v) => {
    settings.grid = v;
    engine?.setGrid([v, v]);
    must<HTMLElement>("#grid-label").textContent = `${v} × ${v}`;
  }, (v) => `${v}²`);

  bindSlider("ctl-swing", "out-swing", (v) => {
    settings.swing = v;
    engine?.setBodySwing(v);
  }, (v) => v.toFixed(1));

  bindSlider("ctl-gridopacity", "out-gridopacity", (v) => {
    settings.gridOpacity = v;
    engine?.setLook({ gridOpacity: v });
  }, (v) => v.toFixed(2));

  bindSlider("ctl-wake", "out-wake", (v) => {
    settings.wake = v;
    engine?.setLook({ wake: v });
  }, (v) => v.toFixed(2));

  bindSlider("ctl-fit", "out-fit", (v) => {
    settings.fit = v;
    engine?.setCast(activeCast, v);
  }, (v) => v.toFixed(2));

  reducedMotion.addEventListener("change", syncPausedUI);
}

renderControls();
mount();
wireEvents();
syncUI();
syncPausedUI();
startRamMeter();