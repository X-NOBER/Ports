import { Life } from "./life";
import { AsciiRenderer, type Stage, type Theme } from "./renderer";
import { World, type SharkSpec } from "./world";

const STEP = 1 / 60;
const MAX_STEPS = 4;

/** A body colour multiplier: [r, g, b], where 1 keeps the species tint unchanged. */
export type BodyTint = [number, number, number];

export interface OceanOptions {
  /** Fish population. 0 leaves only the large swimmers. Default: scaled to the canvas area. */
  fish?: number;
  /** Black stage (default) or paper. */
  theme?: Theme;
  /** How much of each animal to draw: spine, silhouette, shaded blocks, or the full ASCII skin. */
  stage?: Stage;
  /** Fish flee the cursor and a click splashes. Default true. */
  pointer?: boolean;
  /** Settle the sim, draw one frame, and stop. Reduced-motion users get this regardless. */
  still?: boolean;
  /** Keep a soft ellipse in the middle clear for a headline. Default true. */
  clearCentre?: boolean;
  /** Keep every animal wholly inside the canvas. Default false: bodies may dip off the edges. */
  contain?: boolean;
  /** Run a Game of Life on the same cells, seeded by this function on every resize. */
  life?: (life: Life) => void;
  /** Simulation and animation speed multiplier. Default 1. */
  speed?: number;
  /** Cell grid opacity multiplier. 0 hides the grid. Default 1. */
  gridOpacity?: number;
  /** Wake field multiplier. 0 hides the wake. Default 1. */
  wake?: number;
  /** Global body-colour override, or null/undefined for each species' own tint. */
  tint?: BodyTint | null;
  /** Body swing amplitude multiplier. 0 removes body waves. Default 1. */
  bodySwing?: number;
  /** Backing-store pixel ratio. Default: min(devicePixelRatio, 2). Pass a higher cap for very crisp glyphs. */
  dpr?: number;
  /**
   * Show-whole target for a contained cast, as a fraction of the canvas's short side that
   * the largest animal's snout-to-fluke length may fill (and half that for its sideways
   * reach). 0.68 means "about two thirds of the frame height". Only applies with `contain`.
   * Default 0.45: the upstream single-reach rule, where only the spine is kept in frame.
   */
  fit?: number;
  /** Force an exact character grid of [columns, rows] instead of the density-based sizing. */
  grid?: [number, number];
}

/** Default pixel-ratio cap; sharp on regular screens, still bounded on phones. */
const MAX_DPR = 3;

/**
 * Wires World + AsciiRenderer to a canvas: fixed-timestep loop, resize,
 * pointer input, pausing off-screen, pause/resume and prefers-reduced-motion.
 */
export class OceanEngine {
  readonly world: World;
  readonly renderer: AsciiRenderer;
  private contain: boolean;
  private raf = 0;
  private last = 0;
  private acc = 0;
  private visible = true;
  private still: boolean;
  private pointer: boolean;
  private paused = false;
  private speed: number;
  private theme: Theme;
  private reducedMotion: MediaQueryList;
  private resizeObserver: ResizeObserver;
  private intersectionObserver: IntersectionObserver;
  private disposed = false;

  private dprCap: number;
  private fit: number;

  constructor(private canvas: HTMLCanvasElement, sharks?: SharkSpec[], options: OceanOptions = {}) {
    this.dprCap = options.dpr ?? MAX_DPR;
    this.contain = options.contain ?? false;
    this.fit = options.fit ?? 0.45;
    this.world = new World(sharks, options.fish, options.clearCentre ?? true, this.contain, this.fit);
    this.renderer = new AsciiRenderer(canvas);
    this.renderer.setFontFamily(getComputedStyle(canvas).fontFamily);
    this.theme = options.theme ?? "dark";
    this.renderer.setTheme(this.theme, {
      gridOpacity: options.gridOpacity ?? 1,
      wake: options.wake ?? 1,
      tint: options.tint ?? null,
    });
    if (options.grid) this.renderer.fixedGrid = options.grid;
    this.renderer.stage = options.stage ?? "full";
    this.renderer.bodySwing = options.bodySwing ?? 1;
    if (options.life) this.renderer.life = new Life(options.life);
    this.still = options.still ?? false;
    this.pointer = options.pointer ?? true;
    this.speed = Math.max(0.05, options.speed ?? 1);
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.intersectionObserver = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.schedule();
    });
    this.intersectionObserver.observe(canvas);

    this.reducedMotion.addEventListener("change", this.onMotionPreference);
    if (this.pointer) {
      window.addEventListener("pointermove", this.onPointerMove, { passive: true });
      window.addEventListener("pointerdown", this.onPointerDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", this.onPointerLeave);
      window.addEventListener("blur", this.onPointerLeave);
    }

    this.resize();
    // Canvas text can't trigger a webfont load; once the mono face is in, redraw.
    document.fonts?.load(`600 16px ${getComputedStyle(canvas).fontFamily}`).then(() => {
      if (!this.disposed && this.frozen) this.drawStill();
    }).catch(() => { /* Canvas keeps the system fallback if font loading is blocked. */ });
    this.schedule();
  }

  destroy() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    this.reducedMotion.removeEventListener("change", this.onMotionPreference);
    if (this.pointer) {
      window.removeEventListener("pointermove", this.onPointerMove);
      window.removeEventListener("pointerdown", this.onPointerDown);
      document.documentElement.removeEventListener("pointerleave", this.onPointerLeave);
      window.removeEventListener("blur", this.onPointerLeave);
    }
  }

  /** A single frame instead of a loop: asked for, or the user's motion preference. */
  private get frozen() {
    return this.still || this.reducedMotion.matches;
  }

  /** True while the automatic loop is running (not paused, not reduced-motion, not still). */
  get running() {
    return !this.disposed && this.visible && !this.paused && !this.frozen;
  }

  get isPaused() {
    return this.paused;
  }

  get reduced() {
    return this.reducedMotion.matches;
  }

  /** Pause or resume the simulation without tearing down the canvas. */
  setPaused(paused: boolean) {
    if (this.paused === paused) return;
    this.paused = paused;
    if (paused) {
      cancelAnimationFrame(this.raf);
    } else {
      if (!this.frozen) this.schedule();
    }
  }

  /** Update theme, grid/wake strength and body tint live. */
  setLook(look: { theme?: Theme; gridOpacity?: number; wake?: number; tint?: BodyTint | null }) {
    if (look.theme) this.theme = look.theme;
    this.renderer.setTheme(this.theme, {
      gridOpacity: look.gridOpacity,
      wake: look.wake,
      tint: look.tint,
    });
    if (this.frozen) this.drawStill();
    else if (this.paused || !this.visible) this.redraw();
  }

  setSpeed(speed: number) {
    this.speed = Math.max(0.05, speed);
  }

  /** Switch the fixed character grid, e.g. to [120, 120] or [300, 300]. */
  setGrid(grid: [number, number]) {
    this.renderer.fixedGrid = grid;
    this.resize();
  }

  /** Change how much of each animal is drawn: spine, silhouette, shaded or full ASCII. */
  setStage(stage: Stage) {
    this.renderer.stage = stage;
    if (this.frozen) this.drawStill();
    else if (this.paused || !this.visible) this.redraw();
  }

  /** Change the body-wave amplitude multiplier (0 removes the body waves). */
  setBodySwing(swing: number) {
    this.renderer.bodySwing = swing;
    if (this.frozen) this.drawStill();
    else if (this.paused || !this.visible) this.redraw();
  }

  /** Draw the current state once without advancing the simulation. */
  redraw() {
    if (this.renderer.cellWidth > 0 && this.world.width > 0) this.renderer.render(this.world, STEP);
  }

  /**
   * Re-stage the tank with a different cast: new animals, same canvas, same engine.
   * The cast is re-fitted to the canvas (as at mount), the simulation is reseeded, and
   * the world keeps the fish population it was created with.
   */
  setCast(specs: SharkSpec[], fit = this.fit) {
    this.fit = fit;
    this.renderer.fit = fit;
    this.world.setCast(specs, this.contain, fit);
    this.acc = 0;
    if (this.frozen) this.drawStill();
    else if (this.paused || !this.visible) this.redraw();
  }

  private resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const dpr = Math.min(window.devicePixelRatio || 1, this.dprCap);
    this.renderer.resize(rect.width, rect.height, dpr);
    this.world.resize(rect.width, rect.height, this.renderer.cellWidth, this.renderer.cellHeight);
    if (this.frozen) this.drawStill();
    else if (this.paused) this.redraw();
  }

  private schedule() {
    cancelAnimationFrame(this.raf);
    if (this.disposed || !this.visible || this.paused || this.frozen) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    this.acc += dt * this.speed;
    const maxSteps = Math.ceil(MAX_STEPS * Math.max(1, this.speed));
    let steps = 0;
    while (this.acc >= STEP && steps < maxSteps) {
      this.world.step(STEP);
      this.acc -= STEP;
      steps++;
    }
    if (steps === maxSteps) this.acc = 0;
    this.renderer.render(this.world, dt * this.speed);
    this.raf = requestAnimationFrame(this.frame);
  };

  /** Let the ecosystem settle, then show a single frame. */
  private drawStill() {
    if (this.world.time < 4) {
      for (let i = 0; i < 240; i++) this.world.step(STEP);
    }
    this.renderer.render(this.world, STEP);
  }

  private onMotionPreference = () => {
    if (this.frozen) {
      cancelAnimationFrame(this.raf);
      this.drawStill();
    } else {
      this.schedule();
    }
  };

  private toLocal(e: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
    return { x, y, inside };
  }

  private onPointerMove = (e: PointerEvent) => {
    const { x, y, inside } = this.toLocal(e);
    const p = this.world.pointer;
    p.x = x;
    p.y = y;
    p.active = inside && e.pointerType !== "touch";
  };

  private onPointerDown = (e: PointerEvent) => {
    // Buttons, links and other controls layered over the tank keep their own click.
    const target = e.target instanceof Element ? e.target : null;
    if (target?.closest("button, a, input, select, textarea, label, video")) return;
    const { x, y, inside } = this.toLocal(e);
    if (inside && !this.frozen && !this.paused) this.world.splash(x, y);
  };

  private onPointerLeave = () => {
    this.world.pointer.active = false;
  };
}
