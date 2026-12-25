(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../../../../../../../Downloads/Umbra/whales/vendor/ascii-sharks/cells.ts
  function cellSize(scale, square) {
    const cw = Math.max(1, Math.round(8 * scale));
    const ch = Math.round(cw * 1.45);
    const side = Math.max(4, Math.round(Math.sqrt(cw * ch)));
    return square ? [side, side] : [cw, ch];
  }
  var init_cells = __esm({
    "../../../../../../../Downloads/Umbra/whales/vendor/ascii-sharks/cells.ts"() {
      "use strict";
    }
  });

  // ../../../../../../../Downloads/Umbra/whales/vendor/ascii-sharks/math.ts
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function angleDiff(a, b) {
    let d = (b - a) % TAU;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    return d;
  }
  function hash3(x, y, z) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1442695041);
    h = Math.imul(h ^ h >>> 13, 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function current(x, y, t, out) {
    const a = x * K1 + t * 0.07;
    const b = y * K2 - t * 0.05;
    const c = (x + y) * K3 + t * 0.11;
    out.x = (-K2 * Math.sin(a) * Math.sin(b) + 0.5 * K3 * Math.cos(c)) * CURRENT_SCALE;
    out.y = (-K1 * Math.cos(a) * Math.cos(b) - 0.5 * K3 * Math.cos(c)) * CURRENT_SCALE;
    return out;
  }
  var TAU, clamp, rand, randInt, K1, K2, K3, CURRENT_SCALE;
  var init_math = __esm({
    "../../../../../../../Downloads/Umbra/whales/vendor/ascii-sharks/math.ts"() {
      "use strict";
      TAU = Math.PI * 2;
      clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
      rand = (lo, hi) => lo + Math.random() * (hi - lo);
      randInt = (lo, hi) => Math.floor(rand(lo, hi + 1));
      K1 = 1 / 260;
      K2 = 1 / 310;
      K3 = 1 / 190;
      CURRENT_SCALE = 3400;
    }
  });

  // ../../../../../../../Downloads/Umbra/whales/vendor/ascii-sharks/species.ts
  function pickSpecies() {
    let r = Math.random() * TOTAL_WEIGHT;
    for (let i = 0; i < SPECIES.length; i++) {
      r -= SPECIES[i].weight;
      if (r <= 0) return i;
    }
    return 0;
  }
  var SPECIES, TOTAL_WEIGHT;
  var init_species = __esm({
    "../../../../../../../Downloads/Umbra/whales/vendor/ascii-sharks/species.ts"() {
      "use strict";
      SPECIES = [
        {
          name: "sardine",
          cruise: 36,
          maxSpeed: 64,
          minSpeed: 18,
          weight: 3,
          schoolSize: [18, 28],
          spacing: [1.8, 1.1],
          align: 1.6,
          cohesion: 1.6,
          jitter: 40,
          mill: 70,
          verticalDrag: 0.5
        },
        {
          name: "anchovy",
          cruise: 46,
          maxSpeed: 78,
          minSpeed: 22,
          weight: 3,
          schoolSize: [20, 32],
          spacing: [1.5, 1],
          align: 3.2,
          cohesion: 0.45,
          jitter: 30,
          mill: 0,
          verticalDrag: 1.4
        },
        {
          name: "silverside",
          cruise: 40,
          maxSpeed: 70,
          minSpeed: 20,
          weight: 3,
          schoolSize: [12, 20],
          spacing: [2, 1.1],
          align: 2.4,
          cohesion: 1.1,
          jitter: 35,
          mill: 0,
          verticalDrag: 1.6
        },
        {
          name: "mackerel",
          cruise: 32,
          maxSpeed: 60,
          minSpeed: 16,
          weight: 2,
          schoolSize: [5, 9],
          spacing: [2.6, 1.3],
          align: 2,
          cohesion: 0.9,
          jitter: 25,
          mill: 0,
          verticalDrag: 2
        },
        {
          name: "goby",
          cruise: 26,
          maxSpeed: 56,
          minSpeed: 10,
          weight: 1,
          schoolSize: [8, 12],
          spacing: [1.4, 1.1],
          align: 0.35,
          cohesion: 1.4,
          jitter: 110,
          mill: 0,
          verticalDrag: 0.3
        }
      ];
      TOTAL_WEIGHT = SPECIES.reduce((sum, s) => sum + s.weight, 0);
    }
  });

  // ../../../../../../../Downloads/Umbra/whales/vendor/ascii-sharks/world.ts
  var SHARK_NODES, DEFAULT_SHARKS, FISH_SEPARATION_K, FISH_ALIGN_K, FISH_COHESION_K, FISH_FLEE_K, BLIND_COS, World;
  var init_world = __esm({
    "../../../../../../../Downloads/Umbra/whales/vendor/ascii-sharks/world.ts"() {
      "use strict";
      init_math();
      init_species();
      SHARK_NODES = 20;
      DEFAULT_SHARKS = [
        { kind: "classic", size: 1 },
        { kind: "classic", size: 0.7 },
        { kind: "classic", size: 0.84 },
        { kind: "classic", size: 0.77 }
      ];
      FISH_SEPARATION_K = 420;
      FISH_ALIGN_K = 1.4;
      FISH_COHESION_K = 1;
      FISH_FLEE_K = 1100;
      BLIND_COS = -0.6;
      World = class {
        /** fishCount overrides the area-based population (the sidebar wants a single small school). */
        constructor(sharkSpecs = DEFAULT_SHARKS, fishCount) {
          this.sharkSpecs = sharkSpecs;
          this.fishCount = fishCount;
        }
        turnAgility = 1;
        tailFrequency = 1;
        width = 0;
        height = 0;
        time = 0;
        fish = [];
        sharks = [];
        events = [];
        pointer = { x: 0, y: 0, active: false };
        /** Fish neighbourhood radius; the spatial hash bucket size matches it. */
        perception = 60;
        /** Per-species personal space in px (x, y). */
        sepX = [];
        sepY = [];
        foreignSep = 40;
        bucketCols = 0;
        bucketRows = 0;
        bucketHead = new Int32Array(0);
        bucketCount = new Uint16Array(0);
        bucketNext = new Int32Array(0);
        lastSpawn = 0;
        tmp = { x: 0, y: 0 };
        resize(width, height, cellW, cellH) {
          const first = this.width === 0;
          this.width = width;
          this.height = height;
          this.sepX = SPECIES.map((sp) => sp.spacing[0] * cellW);
          this.sepY = SPECIES.map((sp) => sp.spacing[1] * cellH);
          this.perception = Math.max(cellH * 3, cellW * 5.5);
          this.foreignSep = cellW * 3;
          if (first || this.fish.length === 0) {
            this.seed();
            return;
          }
          for (const f of this.fish) {
            f.x = clamp(f.x, 0, width);
            f.y = clamp(f.y, 0, height);
          }
        }
        seed() {
          const { width: W, height: H } = this;
          const minSide = Math.min(W, H);
          const baseLength = clamp(minSide * 0.44, 170, 430);
          const sharkCount = this.sharkSpecs.length;
          this.sharks = [];
          for (let i = 0; i < sharkCount; i++) {
            const { kind, size } = this.sharkSpecs[i];
            const length = baseLength * size;
            const orbitRadius = minSide * rand(0.28, 0.4);
            const a = i / sharkCount * TAU + rand(-0.4, 0.4);
            const orbitDir = i % 2 === 0 ? 1 : -1;
            const x = W / 2 + Math.cos(a) * orbitRadius * (W / minSide) * 0.9;
            const y = H / 2 + Math.sin(a) * orbitRadius;
            const heading = a + orbitDir * Math.PI / 2;
            const nodes = new Float32Array(SHARK_NODES * 2);
            const seg = length / (SHARK_NODES - 1);
            for (let n = 0; n < SHARK_NODES; n++) {
              nodes[n * 2] = x - Math.cos(heading) * seg * n;
              nodes[n * 2 + 1] = y - Math.sin(heading) * seg * n;
            }
            this.sharks.push({
              id: i + 1,
              kind,
              length,
              nodes,
              heading,
              speed: 30,
              phase: rand(0, TAU),
              turn: 0,
              hunger: rand(0.25, 0.75),
              wander: 0,
              orbitDir,
              orbitRadius,
              target: null,
              retargetAt: 0,
              depth: size
            });
          }
          this.sharks.sort((a, b) => a.length - b.length);
          const total = this.fishCount ?? clamp(Math.round(W * H / 4400), 85, 340);
          this.fish = [];
          while (this.fish.length < total) {
            const species = pickSpecies();
            const sp = SPECIES[species];
            const size = Math.min(randInt(sp.schoolSize[0], sp.schoolSize[1]), total - this.fish.length);
            const millDir = Math.random() < 0.5 ? 1 : -1;
            const cx = rand(W * 0.06, W * 0.94);
            const cy = rand(H * 0.08, H * 0.92);
            const dir = (Math.random() < 0.5 ? 0 : Math.PI) + rand(-0.5, 0.5);
            for (let k = 0; k < size; k++) {
              this.fish.push({
                x: cx + rand(-1, 1) * this.sepX[species] * Math.sqrt(size),
                y: cy + rand(-1, 1) * this.sepY[species] * Math.sqrt(size) * 0.6,
                vx: Math.cos(dir) * sp.cruise,
                vy: Math.sin(dir) * sp.cruise,
                species,
                alarm: 0,
                alive: true,
                respawnAt: 0,
                phase: rand(0, TAU),
                turn: 0,
                depth: rand(0.55, 1),
                millDir
              });
            }
          }
          this.bucketNext = new Int32Array(this.fish.length);
        }
        splash(x, y) {
          this.events.push({ kind: "splash", x, y });
          const r = 240;
          for (const f of this.fish) {
            if (!f.alive) continue;
            const dx = f.x - x;
            const dy = f.y - y;
            const d = Math.hypot(dx, dy);
            if (d > r || d < 1e-3) continue;
            const k = (1 - d / r) * 260;
            f.vx += dx / d * k;
            f.vy += dy / d * k;
            f.alarm = 1;
          }
        }
        step(dt, beatDt = dt) {
          this.time += dt;
          this.rebuildHash();
          this.stepFish(dt);
          this.stepSharks(dt, beatDt);
          this.respawn();
        }
        rebuildHash() {
          const size = this.perception;
          const pad = 2;
          this.bucketCols = Math.ceil(this.width / size) + pad * 2;
          this.bucketRows = Math.ceil(this.height / size) + pad * 2;
          const n = this.bucketCols * this.bucketRows;
          if (this.bucketHead.length !== n) {
            this.bucketHead = new Int32Array(n);
            this.bucketCount = new Uint16Array(n);
          }
          this.bucketHead.fill(-1);
          this.bucketCount.fill(0);
          if (this.bucketNext.length !== this.fish.length) {
            this.bucketNext = new Int32Array(this.fish.length);
          }
          for (let i = 0; i < this.fish.length; i++) {
            const f = this.fish[i];
            if (!f.alive) continue;
            const b = this.bucketOf(f.x, f.y);
            this.bucketNext[i] = this.bucketHead[b];
            this.bucketHead[b] = i;
            this.bucketCount[b]++;
          }
        }
        bucketOf(x, y) {
          const size = this.perception;
          const c = clamp(Math.floor(x / size) + 2, 0, this.bucketCols - 1);
          const r = clamp(Math.floor(y / size) + 2, 0, this.bucketRows - 1);
          return r * this.bucketCols + c;
        }
        stepFish(dt) {
          const { fish, sharks, pointer, width: W, height: H, time } = this;
          const R = this.perception;
          const R2 = R * R;
          const foreignSep = this.foreignSep;
          const size = this.perception;
          const cols = this.bucketCols;
          const rows = this.bucketRows;
          const head = this.bucketHead;
          const next = this.bucketNext;
          const cur = this.tmp;
          const calmDecay = Math.exp(-dt * 0.7);
          const contagion = Math.min(1, dt * 6);
          for (let i = 0; i < fish.length; i++) {
            const f = fish[i];
            if (!f.alive) continue;
            const sp = SPECIES[f.species];
            const spread = 1 + 1.8 * f.alarm;
            const sepX = this.sepX[f.species] * spread;
            const sepY = this.sepY[f.species] * spread;
            const speed = Math.hypot(f.vx, f.vy) || 1;
            const hx = f.vx / speed;
            const hy = f.vy / speed;
            let ax = 0;
            let ay = 0;
            let sx = 0;
            let sy = 0;
            let avx = 0;
            let avy = 0;
            let cx = 0;
            let cy = 0;
            let n = 0;
            let neighbourAlarm = 0;
            const bc = clamp(Math.floor(f.x / size) + 2, 0, cols - 1);
            const br = clamp(Math.floor(f.y / size) + 2, 0, rows - 1);
            for (let r = Math.max(0, br - 1); r <= Math.min(rows - 1, br + 1); r++) {
              for (let c = Math.max(0, bc - 1); c <= Math.min(cols - 1, bc + 1); c++) {
                let j = head[r * cols + c];
                while (j !== -1) {
                  if (j !== i) {
                    const o = fish[j];
                    const dx = o.x - f.x;
                    const dy = o.y - f.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < R2 && d2 > 1e-6) {
                      const d = Math.sqrt(d2);
                      if ((dx * hx + dy * hy) / d > BLIND_COS) {
                        const qx = dx / sepX;
                        const qy = dy / sepY;
                        const q2 = qx * qx + qy * qy;
                        if (q2 < 1) {
                          const q = Math.sqrt(q2) || 1e-3;
                          const k = (1 - q) / q;
                          sx -= qx * k;
                          sy -= qy * k;
                        }
                        if (o.species === f.species) {
                          avx += o.vx;
                          avy += o.vy;
                          cx += dx;
                          cy += dy;
                          n++;
                        } else if (d < foreignSep) {
                          const k = (1 - d / foreignSep) / d * 0.6;
                          sx -= dx * k;
                          sy -= dy * k;
                        }
                        if (o.alarm > neighbourAlarm) neighbourAlarm = o.alarm;
                      }
                    }
                  }
                  j = next[j];
                }
              }
            }
            ax += sx * FISH_SEPARATION_K;
            ay += sy * FISH_SEPARATION_K;
            if (n > 0) {
              const alignK = FISH_ALIGN_K * sp.align;
              const cohesionK = FISH_COHESION_K * sp.cohesion * (1 - 0.8 * f.alarm);
              ax += (avx / n - f.vx) * alignK + cx / n * cohesionK;
              ay += (avy / n - f.vy) * alignK + cy / n * cohesionK;
              if (sp.mill > 0) {
                const cl = Math.hypot(cx, cy) || 1;
                ax += -cy / cl * f.millDir * sp.mill * (1 - f.alarm);
                ay += cx / cl * f.millDir * sp.mill * (1 - f.alarm);
              }
            }
            let fear = 0;
            for (const sh of sharks) {
              const fearR = sh.length * 0.6 + 60;
              let best = Infinity;
              let bx = 0;
              let by = 0;
              for (let k = 0; k <= 12; k += 3) {
                const nx = sh.nodes[k * 2];
                const ny = sh.nodes[k * 2 + 1];
                const d2 = (f.x - nx) ** 2 + (f.y - ny) ** 2;
                if (d2 < best) {
                  best = d2;
                  bx = nx;
                  by = ny;
                }
              }
              const d = Math.sqrt(best);
              if (d >= fearR || d < 1e-3) continue;
              let w = 1 - d / fearR;
              w *= w;
              const awayX = (f.x - bx) / d;
              const awayY = (f.y - by) / d;
              const shx = Math.cos(sh.heading);
              const shy = Math.sin(sh.heading);
              const side = shx * (f.y - sh.nodes[1]) - shy * (f.x - sh.nodes[0]) >= 0 ? 1 : -1;
              ax += (awayX * 0.7 - shy * side * 0.9) * FISH_FLEE_K * w;
              ay += (awayY * 0.7 + shx * side * 0.9) * FISH_FLEE_K * w;
              fear = Math.max(fear, Math.sqrt(w));
            }
            if (pointer.active) {
              const pr = 130;
              const dx = f.x - pointer.x;
              const dy = f.y - pointer.y;
              const d = Math.hypot(dx, dy);
              if (d < pr && d > 1e-3) {
                const w = (1 - d / pr) ** 2;
                ax += dx / d * FISH_FLEE_K * w;
                ay += dy / d * FISH_FLEE_K * w;
                fear = Math.max(fear, Math.sqrt(w) * 0.8);
              }
            }
            let alarm = Math.max(f.alarm * calmDecay, fear);
            const relayed = neighbourAlarm * 0.86;
            if (relayed > alarm) alarm += (relayed - alarm) * contagion;
            f.alarm = alarm;
            const m = 36;
            if (f.x < m) ax += (m - f.x) * 7;
            else if (f.x > W - m) ax -= (f.x - (W - m)) * 7;
            if (f.y < m) ay += (m - f.y) * 7;
            else if (f.y > H - m) ay -= (f.y - (H - m)) * 7;
            current(f.x, f.y, time, cur);
            ax += cur.x * 0.5 + (Math.random() - 0.5) * sp.jitter;
            ay += cur.y * 0.5 + (Math.random() - 0.5) * sp.jitter;
            ay -= f.vy * sp.verticalDrag * (1 - 0.7 * f.alarm);
            const preferred = sp.cruise * (1 + 1.3 * f.alarm);
            ax += (preferred - speed) * hx * 1.6;
            ay += (preferred - speed) * hy * 1.6;
            const before = Math.atan2(f.vy, f.vx);
            f.vx += ax * dt;
            f.vy += ay * dt;
            const maxSpeed = sp.maxSpeed * (1 + 1.8 * f.alarm);
            const s = Math.hypot(f.vx, f.vy);
            if (s > maxSpeed) {
              f.vx *= maxSpeed / s;
              f.vy *= maxSpeed / s;
            } else if (s < sp.minSpeed && s > 1e-3) {
              f.vx *= sp.minSpeed / s;
              f.vy *= sp.minSpeed / s;
            }
            f.turn += (angleDiff(before, Math.atan2(f.vy, f.vx)) / dt - f.turn) * Math.min(1, dt * 8);
            f.phase += dt * (7 + Math.hypot(f.vx, f.vy) * 0.12);
            f.x = clamp(f.x + f.vx * dt, -60, W + 60);
            f.y = clamp(f.y + f.vy * dt, -60, H + 60);
          }
        }
        stepSharks(dt, beatDt) {
          const { sharks, width: W, height: H, time } = this;
          const minSide = Math.min(W, H);
          const cxW = W / 2;
          const cyW = H / 2;
          for (const sh of sharks) {
            const L = sh.length;
            const nodes = sh.nodes;
            const hx = nodes[0];
            const hy = nodes[1];
            sh.hunger = Math.min(1, sh.hunger + dt * 0.03);
            let dx = Math.cos(sh.heading);
            let dy = Math.sin(sh.heading);
            sh.wander = clamp(sh.wander + (Math.random() - 0.5) * dt * 3.2, -1.1, 1.1);
            dx += Math.cos(sh.heading + sh.wander) * 0.45;
            dy += Math.sin(sh.heading + sh.wander) * 0.45;
            if (time >= sh.retargetAt) {
              sh.target = this.findPrey(sh);
              sh.retargetAt = time + 0.45;
            }
            const t = sh.target;
            let hunting = false;
            let closing = 0;
            if (t && t.alive && sh.hunger > 0.3) {
              const tx = t.x + t.vx * 0.35 - hx;
              const ty = t.y + t.vy * 0.35 - hy;
              const d = Math.hypot(tx, ty) || 1;
              const w = 1.4 + 2.6 * sh.hunger;
              dx += tx / d * w;
              dy += ty / d * w;
              hunting = true;
              closing = clamp(1 - d / (L * 0.9), 0, 1);
            } else {
              const rx = (hx - cxW) / (W / minSide);
              const ry = hy - cyW;
              const r = Math.hypot(rx, ry) || 1;
              const radius = sh.orbitRadius * (1 + 0.15 * Math.sin(time * 0.05 + sh.id));
              const radial = clamp((radius - r) / radius, -1, 1);
              dx += (-ry / r * sh.orbitDir + rx / r * radial * 0.9) * 0.55;
              dy += (rx / r * sh.orbitDir + ry / r * radial * 0.9) * 0.55;
            }
            for (const other of sharks) {
              if (other === sh) continue;
              for (let k = 0; k < SHARK_NODES; k += 4) {
                const ox = hx - other.nodes[k * 2];
                const oy = hy - other.nodes[k * 2 + 1];
                const d = Math.hypot(ox, oy);
                const range = (L + other.length) * 0.45;
                if (d < range && d > 1e-3) {
                  const w = (1 - d / range) * 3;
                  dx += ox / d * w;
                  dy += oy / d * w;
                }
              }
            }
            const ex = (hx - cxW) / (W * 0.3);
            const ey = (hy - cyW) / (H * 0.16);
            const e2 = ex * ex + ey * ey;
            if (e2 < 1) {
              const e = Math.sqrt(e2) || 1e-3;
              const w = (1 - e) * (hunting ? 1 : 2.5);
              dx += ex / e * w;
              dy += ey / e * w;
            }
            const over = Math.max(-hx, hx - W, -hy, hy - H);
            if (over > -L * 0.05) {
              const w = clamp((over + L * 0.05) / (L * 0.35), 0, 1) * 3.5;
              const toX = cxW - hx;
              const toY = cyW - hy;
              const d = Math.hypot(toX, toY) || 1;
              dx += toX / d * w;
              dy += toY / d * w;
            }
            const desired = Math.atan2(dy, dx);
            const agility = Math.min(hunting ? 1.7 + closing : 0.8, sh.speed / (L * 0.22)) * (sh.kind === "dragon" ? 2.6 : 1);
            const maxTurn = agility * this.turnAgility * dt;
            const turned = clamp(angleDiff(sh.heading, desired), -maxTurn, maxTurn);
            sh.heading += turned;
            sh.turn += (turned / dt - sh.turn) * Math.min(1, dt * 3);
            const cruise = 30 + L * 0.04;
            const targetSpeed = hunting ? cruise * (1.45 + closing * 1.5) : cruise;
            sh.speed += (targetSpeed - sh.speed) * Math.min(1, dt * 1.1);
            sh.phase += beatDt * this.tailFrequency * (2 + (30 + L * 0.04) / 24);
            nodes[0] += Math.cos(sh.heading) * sh.speed * dt;
            nodes[1] += Math.sin(sh.heading) * sh.speed * dt;
            const seg = L / (SHARK_NODES - 1);
            const maxBend = 0.16 * this.turnAgility;
            let prevAngle = sh.heading + Math.PI;
            for (let k = 1; k < SHARK_NODES; k++) {
              const px = nodes[(k - 1) * 2];
              const py = nodes[(k - 1) * 2 + 1];
              let angle = Math.atan2(nodes[k * 2 + 1] - py, nodes[k * 2] - px);
              angle = prevAngle + clamp(angleDiff(prevAngle, angle), -maxBend, maxBend);
              nodes[k * 2] = px + Math.cos(angle) * seg;
              nodes[k * 2 + 1] = py + Math.sin(angle) * seg;
              prevAngle = angle;
            }
            if (sh.hunger > 0.15) {
              const mouthR = L * 0.05 + 8;
              const mx = nodes[0];
              const my = nodes[1];
              for (const f of this.fish) {
                if (!f.alive) continue;
                if ((f.x - mx) ** 2 + (f.y - my) ** 2 < mouthR * mouthR) {
                  f.alive = false;
                  f.respawnAt = time + rand(3, 8);
                  sh.hunger = Math.max(0, sh.hunger - 0.16);
                  this.events.push({ kind: "eat", x: f.x, y: f.y });
                }
              }
            }
          }
        }
        /**
         * Pick prey in the shark's forward cone, preferring close fish in sparse
         * buckets (stragglers) over fish buried in a dense school.
         */
        findPrey(sh) {
          const range = sh.length * 0.9 + 160;
          const hx = sh.nodes[0];
          const hy = sh.nodes[1];
          const fx = Math.cos(sh.heading);
          const fy = Math.sin(sh.heading);
          let best = null;
          let bestScore = Infinity;
          let currentScore = Infinity;
          for (const f of this.fish) {
            if (!f.alive) continue;
            const dx = f.x - hx;
            const dy = f.y - hy;
            const d = Math.hypot(dx, dy);
            if (d > range || d < 1e-3) continue;
            const cos = (dx * fx + dy * fy) / d;
            if (cos < 0.2) continue;
            const crowd = this.bucketCount[this.bucketOf(f.x, f.y)];
            const score = d * (1 + (1 - cos) * 0.8) * (1 + crowd * 0.07);
            if (score < bestScore) {
              bestScore = score;
              best = f;
            }
            if (f === sh.target) currentScore = score;
          }
          if (sh.target && currentScore < bestScore * 1.3) return sh.target;
          return best;
        }
        respawn() {
          const { time, width: W, height: H } = this;
          const due = [];
          for (const f of this.fish) if (!f.alive && f.respawnAt <= time) due.push(f);
          if (due.length === 0) return;
          if (due.length < 6 && time - this.lastSpawn < 9) return;
          this.lastSpawn = time;
          const side = randInt(0, 3);
          const along = rand(0.15, 0.85);
          const x = side === 0 ? -20 : side === 1 ? W + 20 : along * W;
          const y = side === 2 ? -20 : side === 3 ? H + 20 : along * H;
          const inward = Math.atan2(H / 2 - y, W / 2 - x) + rand(-0.5, 0.5);
          const species = pickSpecies();
          const sp = SPECIES[species];
          const millDir = Math.random() < 0.5 ? 1 : -1;
          for (const f of due.slice(0, sp.schoolSize[1])) {
            f.alive = true;
            f.species = species;
            f.alarm = 0;
            f.turn = 0;
            f.millDir = millDir;
            f.x = x + rand(-1, 1) * this.perception;
            f.y = y + rand(-1, 1) * this.perception;
            f.vx = Math.cos(inward) * sp.cruise * 1.4;
            f.vy = Math.sin(inward) * sp.cruise * 1.4;
          }
        }
      };
    }
  });

  // ../../../../../../../Downloads/Umbra/whales/vendor/ascii-sharks/whales.ts
  function orcaPatch(s, across) {
    return ((s - 0.205) / 0.067) ** 2 + ((across - 0.75) / 0.22) ** 2 < 1 || ((s - 0.68) / 0.12) ** 2 + ((across - 0.88) / 0.26) ** 2 < 1;
  }
  function orcaFlipper(s, distance, reach) {
    const t = distance / reach;
    return t >= 0 && t <= 1 && ((s - (0.31 + 0.1 * t)) / 0.085) ** 2 + ((t - 0.48) / 0.52) ** 2 <= 1;
  }
  function humpbackFlipper(s, distance, reach) {
    const t = distance / reach;
    if (t < 0 || t > 1) return false;
    const center = 0.29 + 0.12 * t - 0.04 * Math.sin(Math.PI * t);
    const root = 1 - 0.2 * Math.exp(-(((t - 0.43) / 0.14) ** 2));
    const width = 0.05 * (1 - 0.5 * t) * Math.sqrt(1 - t ** 6) * root;
    return Math.abs(s - center) <= width;
  }
  function whaleFlukes(s, across) {
    const t = across / 0.22;
    if (t < 0 || t > 1) return false;
    const front = 0.86 + 0.12 * t ** 1.7;
    const back = 0.945 + 0.035 * t + 0.028 * Math.sin(Math.PI * t);
    return s >= front && s <= back;
  }
  function dragonWhisker(s, distance, L) {
    const t = distance / (L * DRAGON_SLIM) / 0.295;
    if (t > 1) return false;
    const center = 0.02 + 0.22 * t ** 1.2;
    const width = (0.022 * (1 - 0.75 * t) + 5e-3) * DRAGON_SLIM;
    return Math.abs(s - center) <= width;
  }
  function dragonAntler(s, distance, L) {
    const t = (distance / (L * DRAGON_SLIM) - 0.035) / 0.165;
    if (t >= 0 && t <= 1) {
      const center = 0.05 - 0.04 * t;
      const width = (0.02 * (1 - 0.8 * t) + 4e-3) * DRAGON_SLIM;
      if (Math.abs(s - center) <= width) return true;
    }
    const u = (distance / (L * DRAGON_SLIM) - 0.12) / 0.085;
    if (u >= 0 && u <= 1) {
      const center = 0.03 + 0.065 * u;
      const width = (0.01 * (1 - 0.7 * u) + 3e-3) * DRAGON_SLIM;
      if (Math.abs(s - center) <= width) return true;
    }
    return false;
  }
  function dragonTail(s, across) {
    const t = across / (0.3 * DRAGON_SLIM);
    if (t < 0 || t > 1) return false;
    const front = 0.8 + 0.16 * t ** 1.6;
    const back = 0.96 + 0.03 * t + 0.05 * Math.sin(Math.PI * t);
    return s >= front && s <= back;
  }
  var humpback, orca, DRAGON_SLIM;
  var init_whales = __esm({
    "../../../../../../../Downloads/Umbra/whales/vendor/ascii-sharks/whales.ts"() {
      "use strict";
      humpback = {
        halfWidth: (s) => {
          if (s < 0.12) return 0.115 * Math.pow(Math.sin(s / 0.12 * Math.PI / 2), 0.45);
          if (s < 0.35) return 0.115 + 0.02 * Math.sin((s - 0.12) / 0.23 * Math.PI);
          if (s < 0.87) return 0.018 + 0.097 * Math.pow(1 - (s - 0.35) / 0.52, 1.1);
          return 0.018 * (1 - (s - 0.87) / 0.13);
        },
        pectoral: [0.25, 0.36, 0.41, 0.32],
        falcate: false,
        pelvic: [0, 0, 0, 0],
        caudal: 0.22,
        dorsal: [0.6, 0.65],
        secondDorsal: [0, 0],
        eye: [0.1, 0.13],
        gills: [0, 0],
        tint: [0.45, 0.65, 1.3]
      };
      orca = {
        ...humpback,
        halfWidth: (s) => {
          if (s < 0.14) return 0.15 * Math.pow(Math.sin(s / 0.14 * Math.PI / 2), 0.35);
          if (s < 0.38) return 0.15 + 0.012 * Math.sin((s - 0.14) / 0.24 * Math.PI);
          if (s < 0.88) return 0.018 + 0.132 * Math.pow(1 - (s - 0.38) / 0.5, 1.3);
          return 0.018 * (1 - (s - 0.88) / 0.12);
        },
        pectoral: [0.25, 0.47, 0.43, 0.23],
        dorsal: [0.43, 0.55]
      };
      DRAGON_SLIM = 0.365385;
    }
  });

  // ../../../../../../../Downloads/Umbra/whales/vendor/ascii-sharks/renderer.ts
  function classicHalfWidth(s) {
    if (s < 0.13) return 0.09 * Math.pow(Math.sin(s / 0.13 * Math.PI / 2), 0.95);
    if (s < 0.3) return 0.09 + 0.016 * smoothstep(0.13, 0.3, s);
    if (s < 0.84) return 0.019 + 0.087 * Math.pow(1 - (s - 0.3) / 0.54, 1.25);
    const k = (s - 0.84) / 0.16;
    return 0.019 * (1 - k) + 0.012 * Math.sin(k * Math.PI);
  }
  function inTriangle(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const neg = d1 < 0 || d2 < 0 || d3 < 0;
    const pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }
  function paintGrid(g, W, H, cw, ch, dpr, dark = true, opacity = 0.05) {
    if (opacity === 0) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.strokeStyle = dark ? `rgba(140,165,255,${opacity})` : `rgba(77,107,254,${opacity})`;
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
  var ALPHA_LEVELS, FISH_ALPHAS, DOT_RGB, DOT_BASE_ALPHA, WAKE, COLORFUL_ACCENTS, GLYPHS, FLAG_BODY, FLAG_EDGE, FLAG_FIN, FLAG_RIDGE, FLAG_EYE, FLAG_MARK, FLAG_WHITE, FLAG_HORN, FLAG_WHISKER, SUBSAMPLES, SHAPES, KINDS, AsciiRenderer;
  var init_renderer = __esm({
    "../../../../../../../Downloads/Umbra/whales/vendor/ascii-sharks/renderer.ts"() {
      "use strict";
      init_cells();
      init_math();
      init_world();
      init_whales();
      ALPHA_LEVELS = 6;
      FISH_ALPHAS = [0.28, 0.42, 0.58, 0.74, 0.9];
      DOT_RGB = [
        [77, 107, 254],
        [65, 91, 218],
        [110, 148, 255],
        [160, 186, 255],
        [88, 141, 255]
      ];
      DOT_BASE_ALPHA = [1, 1, 1, 1, 1];
      WAKE = DOT_RGB.length - 1;
      COLORFUL_ACCENTS = ["#e0892c", "#e03a32", "#b44ae0", "#33c8cc", "#3cb54a", "#3150e8", "#d9c14a"];
      GLYPHS = {
        ascii: { skin: ":;t%SX8#@", fin: "%;tS:", ridge: "@8%", edgeHeavy: ":;", edgeLight: ".',`", mark: "#%@", eye: "o", fish: "-", horn: "@8%", whisker: ".',`" },
        hanzi: { skin: "\u6C34\u5DDD\u6C50\u6C99\u6D6A\u6D77\u6F6E\u9CB8\u6DF1", fin: "\u9CCD", ridge: "\u9CCD", edgeHeavy: "\u4E3F\u4E28", edgeLight: "\u4E36\u4E00", mark: "\u9CB8\u6D77\u6F6E", eye: "\u76EE", fish: "\u9C7C\u9CA4\u9CAD\u9CB1", horn: "\u4E3F\u4E28", whisker: "\u4E36\u4E00" }
      };
      FLAG_BODY = 1;
      FLAG_EDGE = 2;
      FLAG_FIN = 3;
      FLAG_RIDGE = 4;
      FLAG_EYE = 5;
      FLAG_MARK = 6;
      FLAG_WHITE = 7;
      FLAG_HORN = 8;
      FLAG_WHISKER = 9;
      SUBSAMPLES = [0.25, 0.3, 0.75, 0.3, 0.25, 0.72, 0.75, 0.72];
      SHAPES = {
        // DSH adaptation: rounded whale head, broad back, long flippers and paired tail flukes.
        whale: humpback,
        orca,
        // Chinese dragon fish: broad horned head, long serpentine body, barbels,
        // branching antlers, a spiny mane and a broad fan tail. Jade-gold.
        dragon: {
          // Long and slender: a tapered snout, broad cheeks, a bare neck, a long body,
          // two pairs of fins and a flowing tail. Its girth stays as it was.
          halfWidth: (s) => {
            if (s < 0.03) return 738e-5 + 0.01723 * Math.pow(Math.sin(s / 0.03 * Math.PI / 2), 0.7);
            if (s < 0.11) return 0.02461 + 8614e-6 * Math.pow(Math.sin((s - 0.03) / 0.08 * Math.PI), 0.8);
            if (s < 0.86) return 0.01108 + 0.01354 * Math.pow(1 - (s - 0.11) / 0.75, 1.1);
            const k = (s - 0.86) / 0.14;
            return 0.01108 * (1 - k) + 4922e-6 * Math.sin(k * Math.PI);
          },
          pectoral: [0.21, 0.27, 0.46, 0.1315],
          falcate: true,
          pelvic: [0.58, 0.63, 0.72, 0.0585],
          caudal: 0,
          dorsal: [0.12, 0.84],
          secondDorsal: [0, 0],
          eye: [0.049, 0.075],
          gills: [0, 0],
          tint: [1.18, 1.06, 0.62]
        },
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
          tint: [0.92, 0.97, 1.05]
        },
        // Slim neck under a wide, swept-back cephalofoil (drawn in sampleShark),
        // tall first dorsal, long upper tail lobe. Bronze-olive grey.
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
          tint: [0.96, 0.98, 0.9]
        },
        // Blunt, square snout on a heavy body; barred back. Warm grey-brown.
        tiger: {
          halfWidth: (s) => {
            if (s < 0.13) return 0.1 * Math.pow(Math.sin(s / 0.13 * Math.PI / 2), 0.45);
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
          tint: [1.02, 0.95, 0.84]
        },
        // Short rounded head, body done by half-length, then a long ribbon of a
        // tail fin. Broad rounded pectorals, spotted sandy skin.
        zebra: {
          halfWidth: (s) => {
            if (s < 0.1) return 0.075 * Math.pow(Math.sin(s / 0.1 * Math.PI / 2), 0.7);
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
          tint: [1.08, 0.97, 0.74]
        },
        // Great hammerhead: a broader, nearly straight-edged cephalofoil with a notch at the centre,
        // a towering sickle first dorsal (drawn long and bright from above), and a cooler slate skin.
        greathammer: {
          halfWidth: (s) => {
            if (s < 0.05) return 0.04;
            if (s < 0.3) return 0.04 + 0.07 * smoothstep(0.05, 0.3, s);
            return classicHalfWidth(s) * 0.95;
          },
          head: { span: 0.21, sweep: 6e-3, depth: 0.085, notch: 0.014 },
          pectoral: [0.16, 0.38, 0.49, 0.24],
          falcate: true,
          pelvic: [0.55, 0.62, 0.67, 0.085],
          caudal: 0.13,
          dorsal: [0.24, 0.45],
          secondDorsal: [0.68, 0.74],
          eye: null,
          gills: [0.15, 0.25],
          tint: [0.86, 0.93, 1.02]
        },
        // Shortfin mako: a long conical snout, a torpedo body that narrows hard to the tail stalk,
        // and a tall crescent tail. Metallic indigo back.
        mako: {
          halfWidth: (s) => {
            if (s < 0.17) return 0.088 * Math.pow(Math.sin(s / 0.17 * Math.PI / 2), 1.5);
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
          tint: [0.78, 0.9, 1.2]
        },
        // Thresher: a compact body over the front half, then the upper tail lobe as a long whip
        // that's as long as the shark itself. Big eyes, long sickle pectorals, bronze-violet skin.
        thresher: {
          halfWidth: (s) => {
            if (s < 0.08) return 0.07 * Math.pow(Math.sin(s / 0.08 * Math.PI / 2), 0.75);
            if (s < 0.2) return 0.07 + 0.02 * smoothstep(0.08, 0.2, s);
            if (s < 0.48) return 0.012 + 0.078 * Math.pow(1 - (s - 0.2) / 0.28, 1.3);
            const k = (s - 0.48) / 0.52;
            return 0.012 * (1 - k) + 6e-3 * Math.sin(k * Math.PI * 0.9) + 2e-3;
          },
          pectoral: [0.12, 0.27, 0.36, 0.2],
          falcate: true,
          pelvic: [0.37, 0.41, 0.44, 0.045],
          caudal: 0,
          dorsal: [0.24, 0.32],
          secondDorsal: [0.45, 0.47],
          eye: [0.05, 0.1],
          gills: [0.11, 0.18],
          tint: [1, 0.9, 1.08]
        },
        // Nurse shark: a blunt, broad head, a heavy flattened body with both dorsals set far back,
        // rounded paddle pectorals, and a long low tail with no lower lobe. Tawny brown.
        nurse: {
          halfWidth: (s) => {
            if (s < 0.08) return 0.085 * Math.pow(Math.sin(s / 0.08 * Math.PI / 2), 0.4);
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
          tint: [1.1, 0.96, 0.76]
        }
      };
      KINDS = Object.keys(SHAPES);
      AsciiRenderer = class {
        constructor(canvas, dark = false, gridScale = 1, gridOpacity = 0.05, wake = 1, glyphMode = "ascii") {
          this.canvas = canvas;
          this.dark = dark;
          this.gridScale = gridScale;
          this.gridOpacity = gridOpacity;
          this.wake = wake;
          this.glyphMode = glyphMode;
          const ctx = canvas.getContext("2d", { alpha: true });
          if (!ctx) throw new Error("2D canvas unavailable");
          this.ctx = ctx;
          this.bg = document.createElement("canvas");
          this.setTheme(dark);
        }
        bodySwing = 1;
        ctx;
        bg;
        dpr = 1;
        width = 0;
        height = 0;
        cw = 12;
        ch = 18;
        cols = 0;
        rows = 0;
        fontFamily = "ui-monospace, Menlo, monospace";
        rgb = [77, 107, 254];
        eyeColor = "";
        accents = [];
        dotKind = new Uint8Array(0);
        // 0 none, 1 blue, 2 green, 3 red, 4 pale
        dotPhase = new Float32Array(0);
        dotFreq = new Float32Array(0);
        energy = new Float32Array(0);
        energyTmp = new Float32Array(0);
        heat = new Float32Array(0);
        bucketOf = new Uint8Array(0);
        bucketOrder = new Int32Array(0);
        bucketCounts = new Int32Array(DOT_RGB.length * ALPHA_LEVELS + 1);
        dotStyles = [];
        sharkFlag = new Uint8Array(0);
        sharkShade = new Float32Array(0);
        sharkKey = new Uint32Array(0);
        sharkDepth = new Float32Array(0);
        sharkKind = new Uint8Array(0);
        sharkGlyph = new Uint16Array(0);
        /** Cells darkened by a shark's shadow on the seabed. */
        sharkShadow = new Uint8Array(0);
        spine = new Float32Array(SHARK_NODES * 2);
        arc = new Float32Array(SHARK_NODES);
        arcTotal = 1;
        /** Cells near an animal this frame (body discs and fins), stamped per shark. */
        candStamp = new Uint32Array(0);
        candFrame = 0;
        tmpPt = { x: 0, y: 0 };
        /** Cells written this frame in blocks mode, so drawing skips the empty sea. */
        drawn = new Int32Array(0);
        drawnCount = 0;
        cellStamp = new Uint32Array(0);
        cellFrame = 0;
        /** Cached body colour strings by integer level. */
        bodyStyles = [];
        /** Blocks mode: one filled path per colour instead of a rect per cell. */
        blockPaths = /* @__PURE__ */ new Map();
        shape = SHAPES.classic;
        sharkId = 0;
        finTipLeft = 0;
        finTipRight = 0;
        // Scratch outputs of sampleShark(), to avoid allocating per sample.
        hitFlag = 0;
        hitShade = 0;
        hitS = 0;
        hitV = 0;
        hitDist = 0;
        /** Cells holding a fish this frame (frame stamp); dots skip them. */
        fishStamp = new Uint32Array(0);
        frameId = 0;
        /** Fish cells bucketed by brightness, so each bucket is one fillStyle. */
        fishBuckets = FISH_ALPHAS.map(() => []);
        fishStyles = FISH_ALPHAS.map((a) => `rgba(230,238,255,${a})`);
        get cellWidth() {
          return this.cw;
        }
        get cellHeight() {
          return this.ch;
        }
        setFontFamily(family) {
          if (family) this.fontFamily = family;
        }
        setTheme(dark, gridOpacity = this.gridOpacity, wake = this.wake, color, colorfulShimmer = false, eyeColor = "primary") {
          this.dark = dark;
          this.gridOpacity = gridOpacity;
          this.wake = wake;
          if (color) this.rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
          this.eyeColor = eyeColor === "primary" ? "" : eyeColor === "black" ? "#000000" : "#ffffff";
          const fish = this.rgb.map((c) => Math.round(dark ? c * 0.6 + 102 : c * 0.7));
          this.fishStyles = FISH_ALPHAS.map((a) => `rgba(${fish.join(",")},${a})`);
          this.accents = colorfulShimmer ? COLORFUL_ACCENTS : [0, 0.2, 0.6, -0.1, 0.35, -0.2, 0.5].map((lift) => `rgb(${this.rgb.map((c) => Math.round(lift >= 0 ? c + (255 - c) * lift : c * (1 + lift))).join(",")})`);
          this.dotStyles = [];
          for (let c = 0; c < DOT_RGB.length; c++) for (let l = 0; l < ALPHA_LEVELS; l++) {
            const a = DOT_BASE_ALPHA[c] * (l + 1) / ALPHA_LEVELS;
            this.dotStyles.push(`rgba(${fish.join(",")},${a.toFixed(3)})`);
          }
          this.bodyStyles = Array.from({ length: 256 }, (_, level) => this.bodyColor(level));
          this.paintBackground();
        }
        bodyColor(level) {
          const light = clamp((level - 120) / (level < 120 ? 120 : 135), -1, 1);
          return `rgb(${this.rgb.map((c) => Math.round(light < 0 ? c * (1 + light) : c + (255 - c) * light)).join(",")})`;
        }
        resize(width, height, dpr) {
          this.width = width;
          this.height = height;
          this.dpr = dpr;
          if (this.glyphMode === "blocks") {
            this.cols = 280;
            this.rows = 280;
            this.cw = width / this.cols;
            this.ch = height / this.rows;
          } else {
            [this.cw, this.ch] = cellSize(this.gridScale, this.glyphMode === "hanzi");
            this.cols = Math.ceil(width / this.cw);
            this.rows = Math.ceil(height / this.ch);
          }
          this.canvas.width = Math.round(width * dpr);
          this.canvas.height = Math.round(height * dpr);
          this.bg.width = this.canvas.width;
          this.bg.height = this.canvas.height;
          const n = this.cols * this.rows;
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
          this.sharkGlyph = new Uint16Array(n);
          this.sharkShadow = new Uint8Array(n);
          this.fishStamp = new Uint32Array(n);
          this.candStamp = new Uint32Array(n);
          this.drawn = new Int32Array(n);
          this.cellStamp = new Uint32Array(n);
          for (let i = 0; i < n; i++) {
            const col = i % this.cols;
            const row = i / this.cols | 0;
            this.dotKind[i] = 0;
            this.dotPhase[i] = hash3(col, row, 23) * Math.PI * 2;
            this.dotFreq[i] = 0.3 + hash3(col, row, 37) * 1.1;
          }
          this.paintBackground();
        }
        paintBackground() {
          const g = this.bg.getContext("2d");
          if (!g) return;
          const { width: W, height: H, dpr, cw, ch } = this;
          g.setTransform(dpr, 0, 0, dpr, 0, 0);
          g.clearRect(0, 0, W, H);
          if (this.glyphMode !== "blocks") paintGrid(g, W, H, cw, ch, dpr, this.dark, this.gridOpacity);
        }
        render(world, dt) {
          const { ctx, dpr, cols, ch } = this;
          if (cols === 0) return;
          const t = world.time;
          this.consumeEvents(world);
          this.rasterizeSharks(world.sharks, t);
          this.depositWake(world);
          this.diffuse(dt);
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
          ctx.drawImage(this.bg, 0, 0);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          this.markFish(world);
          this.drawDots(t);
          if (this.glyphMode !== "blocks") {
            ctx.font = `${this.glyphMode === "hanzi" ? 400 : 600} ${Math.round(ch * 0.74)}px ${this.fontFamily}`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
          }
          this.drawHeat();
          this.drawFish();
          this.drawSharks(t);
        }
        // ── simulation → field ──────────────────────────────────────────────
        cellIndex(x, y) {
          const c = Math.floor(x / this.cw);
          const r = Math.floor(y / this.ch);
          if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return -1;
          return r * this.cols + c;
        }
        stamp(field, x, y, radius, amount) {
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
        consumeEvents(world) {
          for (const e of world.events) {
            if (e.kind === "eat") {
              this.stamp(this.heat, e.x, e.y, 2, 1);
              this.stamp(this.energy, e.x, e.y, 3, 0.9);
            } else {
              this.stamp(this.energy, e.x, e.y, 6, 1.4);
            }
          }
          world.events.length = 0;
        }
        depositWake(world) {
          const { energy } = this;
          for (const f of world.fish) {
            if (!f.alive) continue;
            const i = this.cellIndex(f.x, f.y);
            if (i >= 0) energy[i] = Math.min(1.6, energy[i] + 0.012 + f.alarm * 0.03);
          }
          for (const sh of world.sharks) {
            for (let k = SHARK_NODES - 6; k < SHARK_NODES; k++) {
              const i = this.cellIndex(sh.nodes[k * 2], sh.nodes[k * 2 + 1]);
              if (i >= 0) energy[i] = Math.min(1.6, energy[i] + 0.05 + sh.speed * 12e-4);
            }
          }
          if (world.pointer.active) {
            this.stamp(energy, world.pointer.x, world.pointer.y, 1, 0.08);
          }
        }
        /** Blur + decay so wakes spread out like ripples and fade. */
        diffuse(dt) {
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
        /** World point at spine fraction s, offset v to the + side of the spine. */
        bodyPoint(s, v) {
          const { spine, arc } = this;
          const N = SHARK_NODES;
          const target = clamp(s, 0, 1) * this.arcTotal;
          let k = 0;
          while (k < N - 2 && arc[k + 1] < target) k++;
          const seg = arc[k + 1] - arc[k] || 1;
          const t = clamp((target - arc[k]) / seg, 0, 1);
          const ax = spine[k * 2];
          const ay = spine[k * 2 + 1];
          const sx = spine[(k + 1) * 2] - ax;
          const sy = spine[(k + 1) * 2 + 1] - ay;
          const len = Math.hypot(sx, sy) || 1;
          this.tmpPt.x = ax + sx * t - sy / len * v;
          this.tmpPt.y = ay + sy * t + sx / len * v;
        }
        /** Mark every cell whose centre lies within a disc as near this animal. */
        stampCandidate(cx, cy, rad, stamp) {
          const { candStamp, cols, rows, cw, ch } = this;
          if (rad <= 0) return;
          const c0 = Math.max(0, Math.floor((cx - rad) / cw));
          const c1 = Math.min(cols - 1, Math.floor((cx + rad) / cw));
          const r0 = Math.max(0, Math.floor((cy - rad) / ch));
          const r1 = Math.min(rows - 1, Math.floor((cy + rad) / ch));
          const rad2 = rad * rad;
          for (let r = r0; r <= r1; r++) {
            const dy = (r + 0.5) * ch - cy;
            const dy2 = dy * dy;
            for (let c = c0; c <= c1; c++) {
              const dx = (c + 0.5) * cw - cx;
              if (dx * dx + dy2 <= rad2) candStamp[r * cols + c] = stamp;
            }
          }
        }
        sampleShark(px, py, L) {
          const { spine, arc } = this;
          const N = SHARK_NODES;
          let best = Infinity;
          let bestS = 0;
          let bestSign = 1;
          let bestNx = 0;
          let bestNy = 0;
          let bestLen = 1;
          for (let k = 0; k < N - 1; k++) {
            const ax = spine[k * 2];
            const ay = spine[k * 2 + 1];
            const sx = spine[(k + 1) * 2] - ax;
            const sy = spine[(k + 1) * 2 + 1] - ay;
            const len2 = sx * sx + sy * sy || 1;
            const u2 = clamp(((px - ax) * sx + (py - ay) * sy) / len2, 0, 1);
            const qx = ax + sx * u2;
            const qy = ay + sy * u2;
            const d2 = (px - qx) * (px - qx) + (py - qy) * (py - qy);
            if (d2 < best) {
              best = d2;
              const len = Math.sqrt(len2);
              bestS = (arc[k] + u2 * len) / this.arcTotal;
              bestSign = sx * (py - ay) - sy * (px - ax) >= 0 ? 1 : -1;
              bestLen = len;
              bestNx = -sy;
              bestNy = sx;
            }
          }
          const a = Math.sqrt(best);
          const s = bestS;
          const u = s * L;
          const shape = this.shape;
          const w = shape.halfWidth(s) * L;
          this.hitDist = a;
          this.hitS = s;
          this.hitV = a * bestSign;
          bestNx *= bestSign / bestLen;
          bestNy *= bestSign / bestLen;
          const head = this.shape.head;
          if (head && u < L * (head.sweep + head.depth + head.notch)) {
            const span = L * head.span;
            const r = a / span;
            const front = L * head.sweep * r * r + L * head.notch * Math.max(0, 1 - r / 0.14);
            const depth = L * head.depth * (1 - 0.2 * r * r * r * r);
            if (r <= 1 && u >= front && u <= front + depth) {
              this.hitFlag = r > 0.84 ? FLAG_EYE : FLAG_BODY;
              this.hitShade = r > 0.84 ? 0 : 0.62 - 0.2 * r + (u < front + L * 0.012 ? 0.1 : 0);
              return true;
            }
          }
          if (a <= w && (shape !== humpback && shape !== orca || s <= 0.945)) {
            const across = a / (w || 1);
            const facing = (bestNx * -0.6 + bestNy * -0.8) * across;
            let shade = 0.58 - across * across * 0.42 + facing * 0.26;
            let flag = FLAG_BODY;
            const dragon = shape === SHAPES.dragon;
            const crest = dragon ? 0.22 + 0.34 * Math.abs(Math.sin(s * Math.PI * 9)) : 0.3;
            if (s > shape.dorsal[0] && s < shape.dorsal[1] && across < crest) {
              flag = FLAG_RIDGE;
              shade = 1;
            } else if (s > shape.secondDorsal[0] && s < shape.secondDorsal[1] && across < 0.4) {
              shade = Math.max(shade, 0.82);
            } else if (shape.eye && s > shape.eye[0] && s < shape.eye[1] && across > (dragon ? 0.5 : 0.6)) {
              flag = FLAG_EYE;
              shade = 0;
            } else if (shape === orca && orcaPatch(s, across)) {
              flag = FLAG_WHITE;
            } else if (s > shape.gills[0] && s < shape.gills[1] && across > 0.58) {
              if (Math.floor((s - shape.gills[0]) / (shape.gills[1] - shape.gills[0]) * 5) % 2 === 0) shade *= 0.45;
            } else if (s < 0.05) {
              shade = Math.max(shade, 0.7);
            } else if (shape === SHAPES.zebra && s > 0.08 && s < 0.55 && (across < 0.1 || Math.abs(across - 0.6) < 0.08)) {
              shade = Math.max(shade, 0.8);
            } else if (this.marked(s, a * bestSign, L, across)) {
              flag = FLAG_MARK;
            }
            this.hitFlag = flag;
            this.hitShade = shade;
            return true;
          }
          if (shape === SHAPES.dragon) {
            if (dragonWhisker(s, a, L)) {
              this.hitFlag = FLAG_WHISKER;
              this.hitShade = 0.82;
              return true;
            }
            if (dragonAntler(s, a, L)) {
              this.hitFlag = FLAG_HORN;
              this.hitShade = 0.92;
              return true;
            }
            const tip2 = bestSign > 0 ? this.finTipRight : this.finTipLeft;
            const [p02, p12, p22] = shape.pectoral;
            if (inTriangle(u, a, L * p02, 0, L * p12, 0, L * p22, tip2)) {
              this.hitFlag = FLAG_FIN;
              this.hitShade = 0.38 + 0.22 * (1 - clamp(a / tip2, 0, 1));
              return true;
            }
            const [v02, v12, v22, vr2] = shape.pelvic;
            if (vr2 > 0 && inTriangle(u, a, L * v02, 0, L * v12, 0, L * v22, L * vr2)) {
              this.hitFlag = FLAG_FIN;
              this.hitShade = 0.36;
              return true;
            }
            if (dragonTail(s, a / L)) {
              this.hitFlag = FLAG_FIN;
              this.hitShade = 0.36;
              return true;
            }
            return false;
          }
          const tip = bestSign > 0 ? this.finTipRight : this.finTipLeft;
          const [p0, p1, p2] = shape.pectoral;
          if ((shape === humpback ? humpbackFlipper(s, a, tip) : shape === orca ? orcaFlipper(s, a, tip) : inTriangle(u, a, L * p0, 0, L * p1, 0, L * p2, tip)) && // Falcate (sickle) fins get a concave trailing edge.
          !(shape.falcate && inTriangle(u, a, L * p1, 0, L * (p1 + (p2 - p1) * 0.33), tip * 0.55, L * p2, tip))) {
            this.hitFlag = this.marked(s, a * bestSign, L, 0) ? FLAG_MARK : FLAG_FIN;
            this.hitShade = 0.38 + 0.22 * (1 - clamp(a / tip, 0, 1));
            return true;
          }
          const [v0, v1, v2, vr] = shape.pelvic;
          if (vr > 0 && inTriangle(u, a, L * v0, 0, L * v1, 0, L * v2, L * vr) || // Forked caudal fin.
          (shape === humpback || shape === orca ? whaleFlukes(s, a / L) : shape === SHAPES.dragon ? dragonTail(s, a / L) : shape.caudal > 0 && inTriangle(u, a, L * 0.86, 0, L * 0.95, 0, L, L * shape.caudal))) {
            this.hitFlag = FLAG_FIN;
            this.hitShade = 0.36;
            return true;
          }
          return false;
        }
        /** Whether a body point (s along, v across) falls on a dark marking. */
        marked(s, v, L, across) {
          if (this.shape === SHAPES.tiger) {
            if (s < 0.2 || s > 0.9 || across > 0.85) return false;
            const wobble = 0.35 * Math.sin(v / L * 25 + s * 5);
            const bar = Math.sin(s * Math.PI * 2 * 9 + wobble);
            return bar > 0.65 - 0.5 * smoothstep(0.2, 0.42, s) + 0.4 * smoothstep(0.8, 0.9, s);
          }
          if (this.shape === SHAPES.dragon) {
            if (s < 0.16 || s > 0.84 || across > 0.9) return false;
            const gs = s / 0.05;
            const row = Math.floor(gs);
            const gv = v / (L * 0.05) + (row % 2 ? 0.5 : 0);
            const fs = gs - row - 0.5;
            const fv = gv - Math.floor(gv) - 0.5;
            const r2 = fs * fs + fv * fv;
            return r2 > 0.1 && r2 < 0.22;
          }
          if (this.shape === SHAPES.zebra) {
            if (s < 0.07) return false;
            const gu = s * L / (L * 0.06);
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
        rasterizeSharks(sharks, t) {
          const { sharkFlag, sharkShade, sharkKey, sharkDepth, sharkKind, sharkShadow, spine, arc, cw, ch, cols, rows } = this;
          sharkFlag.fill(0);
          sharkShadow.fill(0);
          const blocks = this.glyphMode === "blocks";
          if (blocks) {
            this.drawnCount = 0;
            this.cellFrame++;
            this.sharkGlyph.fill(0);
          }
          for (const sh of sharks) {
            const L = sh.length;
            const N = SHARK_NODES;
            const n = sh.nodes;
            const swim = clamp(sh.speed / 60, 0.4, 1.4);
            this.shape = SHAPES[sh.kind];
            this.sharkId = sh.id;
            const kindIndex = KINDS.indexOf(sh.kind);
            const secretCells = this.glyphMode === "hanzi" && (sh.kind === "whale" || sh.kind === "orca") && sh.id === 1 ? [-1, -1, -1, -1] : null;
            const secretDistances = [Infinity, Infinity, Infinity, Infinity];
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
              arc[k] = arc[k - 1] + Math.hypot(spine[k * 2] - spine[(k - 1) * 2], spine[k * 2 + 1] - spine[(k - 1) * 2 + 1]);
            }
            this.arcTotal = arc[N - 1] || 1;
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
            const c0 = Math.max(0, Math.floor((minX - reach) / cw));
            const c1 = Math.min(cols - 1, Math.floor((maxX + reach) / cw));
            const r0 = Math.max(0, Math.floor((minY - reach) / ch));
            const r1 = Math.min(rows - 1, Math.floor((maxY + reach) / ch));
            if (c0 > c1 || r0 > r1) continue;
            const halfDiag = Math.hypot(cw, ch) * 0.5;
            const skipBeyond = reach + Math.hypot(cw, ch);
            const shadowDc = Math.round(L * 0.035 / cw) + 1;
            const shadowDr = Math.round(L * 0.02 / ch) + 1;
            const fine = this.glyphMode === "blocks";
            let stamp = 0;
            if (fine) {
              stamp = ++this.candFrame;
              for (let k = 0; k < N; k++) {
                const rad = this.shape.halfWidth(k / (N - 1)) * L + halfDiag + 1;
                this.stampCandidate(spine[k * 2], spine[k * 2 + 1], rad, stamp);
              }
              const [p0, p1, p2] = this.shape.pectoral;
              for (const sgn of [-1, 1]) {
                const tip = sgn > 0 ? this.finTipRight : this.finTipLeft;
                if (tip <= 0) continue;
                const steps = this.shape === humpback ? 6 : this.shape === orca ? 8 : 5;
                for (let i = 0; i <= steps; i++) {
                  const t2 = i / steps;
                  let sc;
                  let width;
                  if (this.shape === humpback) {
                    sc = 0.29 + 0.12 * t2 - 0.04 * Math.sin(Math.PI * t2);
                    width = 0.05 * (1 - 0.5 * t2) * Math.sqrt(Math.max(0, 1 - t2 ** 6)) * L;
                  } else if (this.shape === orca) {
                    sc = 0.31 + 0.1 * t2;
                    const q = (t2 - 0.48) / 0.52;
                    width = 0.085 * Math.sqrt(Math.max(0, 1 - q * q)) * L;
                  } else {
                    sc = (p0 + p1) / 2 * (1 - t2) + p2 * t2;
                    width = (p1 - p0) / 2 * (1 - t2) * L;
                  }
                  this.bodyPoint(sc, sgn * tip * t2);
                  this.stampCandidate(this.tmpPt.x, this.tmpPt.y, width + tip / steps * 0.5 + halfDiag + 1, stamp);
                }
              }
              const [v0, v1, v2, vr] = this.shape.pelvic;
              if (vr > 0) {
                const tip = L * vr;
                for (const sgn of [-1, 1]) {
                  for (let i = 0; i <= 2; i++) {
                    const t2 = i / 2;
                    const sc = (v0 + v1) / 2 * (1 - t2) + v2 * t2;
                    const width = (v1 - v0) / 2 * (1 - t2) * L;
                    this.bodyPoint(sc, sgn * tip * t2);
                    this.stampCandidate(this.tmpPt.x, this.tmpPt.y, width + tip / 2 * 0.5 + halfDiag + 1, stamp);
                  }
                }
              }
              if (this.shape === SHAPES.dragon) {
                for (const sgn of [-1, 1]) {
                  for (let i = 0; i <= 10; i++) {
                    const t2 = i / 10;
                    const sc = 0.02 + 0.22 * t2 ** 1.2;
                    const along = 0.295 * t2 * DRAGON_SLIM * L;
                    const width = (0.022 * (1 - 0.75 * t2) + 5e-3) * DRAGON_SLIM * L;
                    this.bodyPoint(sc, sgn * along);
                    this.stampCandidate(this.tmpPt.x, this.tmpPt.y, width + halfDiag + 0.24 * DRAGON_SLIM * L / 10 * 0.4 + 1, stamp);
                  }
                  for (let i = 0; i <= 10; i++) {
                    const t2 = i / 10;
                    const sc = 0.05 - 0.04 * t2;
                    const along = (0.035 + 0.165 * t2) * DRAGON_SLIM * L;
                    const width = (0.02 * (1 - 0.8 * t2) + 4e-3) * DRAGON_SLIM * L;
                    this.bodyPoint(sc, sgn * along);
                    this.stampCandidate(this.tmpPt.x, this.tmpPt.y, width + halfDiag + 0.165 * DRAGON_SLIM * L / 10 * 0.4 + 1, stamp);
                  }
                  for (let i = 0; i <= 5; i++) {
                    const u = i / 5;
                    const sc = 0.03 + 0.065 * u;
                    const along = (0.12 + 0.085 * u) * DRAGON_SLIM * L;
                    const width = (0.01 * (1 - 0.7 * u) + 3e-3) * DRAGON_SLIM * L;
                    this.bodyPoint(sc, sgn * along);
                    this.stampCandidate(this.tmpPt.x, this.tmpPt.y, width + halfDiag + 0.085 * DRAGON_SLIM * L / 5 * 0.4 + 1, stamp);
                  }
                }
              }
              if (this.shape === humpback || this.shape === orca) {
                for (const sgn of [-1, 1]) {
                  for (let i = 0; i <= 8; i++) {
                    const t2 = 0.03 + i / 8 * 0.94;
                    const front = 0.86 + 0.12 * t2 ** 1.7;
                    const back = 0.945 + 0.035 * t2 + 0.028 * Math.sin(Math.PI * t2);
                    const sc = (front + back) / 2;
                    const width = (back - front) / 2 * L;
                    this.bodyPoint(sc, sgn * 0.22 * L * t2);
                    this.stampCandidate(this.tmpPt.x, this.tmpPt.y, width + 0.22 * L / 8 * 0.4 + halfDiag + 1, stamp);
                  }
                }
              } else if (this.shape === SHAPES.dragon) {
                for (const sgn of [-1, 1]) {
                  for (let i = 0; i <= 9; i++) {
                    const t2 = 0.05 + i / 9 * 0.9;
                    const front = 0.8 + 0.16 * t2 ** 1.6;
                    const back = 0.96 + 0.03 * t2 + 0.05 * Math.sin(Math.PI * t2);
                    const sc = Math.min(1, (front + back) / 2);
                    const width = (Math.min(1, back) - front) / 2 * L;
                    const tailReach = 0.3 * DRAGON_SLIM * 0.7 * L;
                    this.bodyPoint(sc, sgn * tailReach * t2);
                    this.stampCandidate(this.tmpPt.x, this.tmpPt.y, width + tailReach / 9 * 0.4 + halfDiag + 1, stamp);
                  }
                }
              } else if (this.shape.caudal > 0) {
                const tip = this.shape.caudal * L;
                for (const sgn of [-1, 1]) {
                  for (let i = 0; i <= 2; i++) {
                    const t2 = i / 2;
                    const sc = (0.86 + 0.95) / 2 * (1 - t2) + t2;
                    const width = (0.95 - 0.86) / 2 * (1 - t2) * L;
                    this.bodyPoint(sc, sgn * tip * t2);
                    this.stampCandidate(this.tmpPt.x, this.tmpPt.y, width + tip / 2 * 0.5 + halfDiag + 1, stamp);
                  }
                }
              }
              const head = this.shape.head;
              if (head) {
                const span = L * head.span;
                for (const sgn of [-1, 1]) {
                  for (let i = 0; i < 8; i++) {
                    const rr = (i + 0.5) / 8;
                    const front = L * head.sweep * rr * rr + L * head.notch * Math.max(0, 1 - rr / 0.14);
                    const depth = L * head.depth * (1 - 0.2 * rr ** 4);
                    const sc = (front + depth / 2) / L;
                    this.bodyPoint(sc, sgn * span * rr);
                    this.stampCandidate(this.tmpPt.x, this.tmpPt.y, depth / 2 + span / 8 * 0.4 + halfDiag + 1, stamp);
                  }
                }
              }
            }
            for (let r = r0; r <= r1; r++) {
              for (let c = c0; c <= c1; c++) {
                const i0 = r * cols + c;
                if (fine && this.candStamp[i0] !== stamp) continue;
                const x = c * cw;
                const y = r * ch;
                const centerHit = this.sampleShark(x + cw / 2, y + ch / 2, L);
                if (!centerHit && this.hitDist > skipBeyond) continue;
                const flag = this.hitFlag;
                const shade = this.hitShade;
                const s = this.hitS;
                const v = this.hitV;
                let hits = centerHit ? 1 : 0;
                let settled = false;
                if (fine) {
                  const wb = this.shape.halfWidth(s) * L;
                  if (centerHit) {
                    if (this.hitDist < wb && wb - this.hitDist > halfDiag) {
                      hits = 5;
                      settled = true;
                    }
                  } else if (this.hitDist - wb > halfDiag) {
                    hits = 0;
                    settled = true;
                  }
                }
                if (!settled) {
                  for (let k = 0; k < SUBSAMPLES.length; k += 2) {
                    if (this.sampleShark(x + SUBSAMPLES[k] * cw, y + SUBSAMPLES[k + 1] * ch, L)) hits++;
                  }
                }
                if (hits === 0) continue;
                const coverage = hits / 5;
                const i = r * cols + c;
                const key = hash3(Math.round(s * 52), Math.round(v / (cw * 0.9)), sh.id) * 4294967295 >>> 0;
                sharkKey[i] = key;
                sharkDepth[i] = sh.depth;
                sharkKind[i] = kindIndex;
                if (centerHit && coverage >= 0.6) {
                  sharkFlag[i] = flag;
                  if (blocks) {
                    this.sharkGlyph[i] = 0;
                    if (this.cellStamp[i] !== this.cellFrame) {
                      this.cellStamp[i] = this.cellFrame;
                      this.drawn[this.drawnCount++] = i;
                    }
                  } else if (this.glyphMode === "hanzi" && (sh.kind === "whale" || sh.kind === "orca")) {
                    const glyph = flag === FLAG_EYE ? "\u76EE" : flag === FLAG_FIN ? s >= 0.84 ? "\u5C3E" : "\u9CCD" : flag === FLAG_RIDGE ? "\u9CCD" : s < 0.1 ? "\u543B" : s < 0.6 && Math.abs(v) < this.shape.halfWidth(s) * L * 0.32 ? "\u80CC" : "";
                    this.sharkGlyph[i] = glyph ? glyph.charCodeAt(0) : 0;
                    if (secretCells && !glyph && flag === FLAG_BODY && v > 0 && s >= 0.28 && s < 0.64) {
                      const slot = Math.min(3, Math.floor((s - 0.28) / 0.09));
                      const distance = ((s - (0.325 + slot * 0.09)) * L) ** 2 + (v - this.shape.halfWidth(s) * L * 0.6) ** 2;
                      if (distance < secretDistances[slot]) {
                        secretDistances[slot] = distance;
                        secretCells[slot] = i;
                      }
                    }
                  } else this.sharkGlyph[i] = 0;
                  const flicker = (hash3(c, r, Math.floor(t * 6)) - 0.5) * 0.06;
                  sharkShade[i] = clamp(shade + flicker, 0, 1);
                  const sc = c + shadowDc;
                  const sr = r + shadowDr;
                  if (sc < cols && sr < rows) sharkShadow[sr * cols + sc] = 1;
                } else {
                  sharkFlag[i] = FLAG_EDGE;
                  this.sharkGlyph[i] = 0;
                  sharkShade[i] = coverage;
                  if (blocks && this.cellStamp[i] !== this.cellFrame) {
                    this.cellStamp[i] = this.cellFrame;
                    this.drawn[this.drawnCount++] = i;
                  }
                }
              }
            }
            if (secretCells?.every((i) => i >= 0)) {
              for (let k = 0; k < 4; k++) this.sharkGlyph[secretCells[k]] = "\u6DF1\u5EA6\u6C42\u7D22".charCodeAt(k);
            }
          }
        }
        drawSharks(t) {
          const { ctx, cols, rows, cw, ch, sharkFlag, sharkShade, sharkKey, sharkDepth, sharkKind } = this;
          if (this.glyphMode === "blocks") {
            const paths = this.blockPaths;
            paths.clear();
            const styles = this.bodyStyles;
            const accents = this.accents;
            const eyeColor = this.eyeColor;
            const dpr = this.dpr;
            const stepX = cw * dpr;
            const stepY = ch * dpr;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            for (let q = 0; q < this.drawnCount; q++) {
              const i = this.drawn[q];
              const flag = sharkFlag[i];
              if (!flag) continue;
              const col = i % cols;
              const row = i / cols | 0;
              const x0 = Math.round(col * stepX);
              const x1 = Math.round((col + 1) * stepX);
              const y0 = Math.round(row * stepY);
              const y1 = Math.round((row + 1) * stepY);
              const shade = sharkShade[i];
              const dim = 0.7 + 0.3 * sharkDepth[i];
              let color;
              if (flag === FLAG_EDGE) {
                const key = sharkKey[i];
                const tick = Math.floor(t * 2.4 + key % 997 / 97);
                const roll = hash3(key, tick, 7);
                color = roll < 0.07 ? accents[key % accents.length] : styles[clamp(Math.round((70 + shade * 80) * dim), 0, 255)];
              } else if (flag === FLAG_HORN) {
                color = "#f0c56a";
              } else if (flag === FLAG_WHISKER) {
                color = "#f6e4b4";
              } else if (flag === FLAG_EYE && SHAPES[KINDS[sharkKind[i]]] === SHAPES.dragon) {
                color = "#f7ecb5";
              } else if (flag === FLAG_RIDGE && SHAPES[KINDS[sharkKind[i]]] === SHAPES.dragon) {
                color = "#e9bb63";
              } else {
                let lvl;
                if (flag === FLAG_RIDGE) lvl = 226;
                else if (flag === FLAG_EYE) lvl = 46 + shade * 160;
                else if (flag === FLAG_MARK) lvl = 24 + shade * 22;
                else if (flag === FLAG_FIN) lvl = 40 + shade * 120;
                else lvl = 46 + shade * 160;
                lvl *= dim;
                color = flag === FLAG_WHITE ? "#f5f5f0" : flag === FLAG_EYE && eyeColor ? eyeColor : styles[clamp(Math.round(lvl), 0, 255)];
              }
              let path = paths.get(color);
              if (!path) {
                path = new Path2D();
                paths.set(color, path);
              }
              path.rect(x0, y0, x1 - x0, y1 - y0);
            }
            for (const [color, path] of paths) {
              ctx.fillStyle = color;
              ctx.fill(path);
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            return;
          }
          const glyphs = GLYPHS[this.glyphMode === "hanzi" ? "hanzi" : "ascii"];
          for (let q = 0; q < cols * rows; q++) {
            const i = q;
            const flag = sharkFlag[i];
            if (!flag) continue;
            const col = i % cols;
            const row = i / cols | 0;
            const x = col * cw;
            const y = row * ch;
            const key = sharkKey[i];
            const shade = sharkShade[i];
            const dim = 0.7 + 0.3 * sharkDepth[i];
            const [tr, tg, tb] = SHAPES[KINDS[sharkKind[i]]].tint;
            const tick = Math.floor(t * 2.4 + key % 997 / 97);
            const roll = hash3(key, tick, 7);
            if (flag === FLAG_EDGE) {
              const g = (70 + shade * 80) * dim;
              ctx.fillStyle = roll < 0.07 ? this.accents[key % this.accents.length] : this.bodyColor(g);
              const set = shade >= 0.5 ? glyphs.edgeHeavy : glyphs.edgeLight;
              ctx.fillText(set[(key >>> 8) % set.length], x + cw / 2, y + ch / 2 + 1, Math.max(1, cw - 1));
              continue;
            }
            let level;
            let glyph;
            if (flag === FLAG_HORN) {
              level = 90;
              glyph = glyphs.horn[(key >>> 8) % glyphs.horn.length];
            } else if (flag === FLAG_WHISKER) {
              level = 70;
              glyph = glyphs.whisker[(key >>> 8) % glyphs.whisker.length];
            } else if (flag === FLAG_RIDGE && this.shape === SHAPES.dragon) {
              level = 90;
              glyph = glyphs.ridge[(key >>> 8) % glyphs.ridge.length];
            } else if (flag === FLAG_RIDGE) {
              level = 226;
              glyph = glyphs.ridge[(key >>> 8) % glyphs.ridge.length];
            } else if (flag === FLAG_EYE) {
              level = 46 + shade * 160;
              glyph = glyphs.eye;
            } else if (flag === FLAG_MARK) {
              level = 24 + shade * 22;
              glyph = glyphs.mark[(key >>> 8) % glyphs.mark.length];
            } else if (flag === FLAG_FIN) {
              level = 40 + shade * 120;
              glyph = glyphs.fin[(key >>> 8) % glyphs.fin.length];
            } else {
              level = 46 + shade * 160;
              const jitter = (key >>> 4) % 3 - 1;
              glyph = glyphs.skin[clamp(Math.floor((1 - shade) * (glyphs.skin.length - 0.01)) + jitter, 0, glyphs.skin.length - 1)];
            }
            level *= dim;
            if (this.sharkGlyph[i]) glyph = String.fromCharCode(this.sharkGlyph[i]);
            ctx.fillStyle = flag === FLAG_WHITE ? "#f5f5f0" : flag === FLAG_EYE && this.eyeColor ? this.eyeColor : this.bodyColor(level);
            ctx.fillRect(x + 1, y + 1, cw - 1, ch - 1);
            let color;
            if (flag === FLAG_HORN) color = "#f0c56a";
            else if (flag === FLAG_WHISKER) color = "#f6e4b4";
            else if (flag === FLAG_EYE && this.shape === SHAPES.dragon) color = "#f7ecb5";
            else if (flag === FLAG_RIDGE && this.shape === SHAPES.dragon) color = "#f0c56a";
            else if (flag === FLAG_WHITE) color = "#181818";
            else if (flag === FLAG_EYE && this.eyeColor) color = this.eyeColor === "#000000" ? "#ffffff" : "#181818";
            else if (flag === FLAG_EYE) color = shade > 0.55 ? "#181818" : "#eeeeee";
            else if (flag === FLAG_MARK) color = `rgb(${Math.round(70 * tr)},${Math.round(70 * tg)},${Math.round(70 * tb)})`;
            else if (roll < 0.09) color = this.accents[key % this.accents.length];
            else if (roll < 0.13) color = "#ffffff";
            else color = shade > 0.55 ? "#181818" : "#eeeeee";
            ctx.fillStyle = color;
            ctx.fillText(glyph, x + cw / 2, y + ch / 2 + 1, Math.max(1, cw - 1));
          }
        }
        // ── fish, dots, heat ────────────────────────────────────────────────
        /**
         * Snap each fish to a cell and bucket it by brightness: far fish are dim,
         * near fish brighter, and turning or panicking fish glint. Nearer fish
         * claim a cell first when two land in the same one.
         */
        markFish(world) {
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
              const v = 0.3 + 0.4 * (f.depth - 0.55) / 0.45 + 0.3 * Math.max(glint, f.alarm);
              fishBuckets[clamp(Math.floor(v * FISH_ALPHAS.length), 0, FISH_ALPHAS.length - 1)].push(i);
            }
          }
        }
        drawFish() {
          const { ctx, cw, ch, cols, fishBuckets } = this;
          const blocks = this.glyphMode === "blocks";
          const glyphs = GLYPHS[this.glyphMode === "hanzi" ? "hanzi" : "ascii"].fish;
          for (let b = 0; b < fishBuckets.length; b++) {
            const bucket = fishBuckets[b];
            if (!bucket.length) continue;
            ctx.fillStyle = this.fishStyles[b];
            for (const i of bucket) {
              const col = i % cols;
              const row = i / cols | 0;
              if (blocks) {
                const w = Math.max(2, Math.round(cw * 0.3));
                const h = Math.max(2, Math.round(ch * 0.22));
                ctx.fillRect(col * cw + (cw - w) / 2, row * ch + (ch - h) / 2, w, h);
              } else {
                ctx.fillText(glyphs[i % glyphs.length], col * cw + cw / 2, row * ch + ch / 2 + 1, Math.max(1, cw - 1));
              }
            }
          }
        }
        drawHeat() {
          const { ctx, heat, cols, cw, ch } = this;
          const blocks = this.glyphMode === "blocks";
          for (let i = 0; i < heat.length; i++) {
            const h = heat[i];
            if (h < 0.08) continue;
            const col = i % cols;
            const row = i / cols | 0;
            ctx.fillStyle = `rgba(${this.rgb.join(",")},${Math.min(1, h * 1.6).toFixed(2)})`;
            if (blocks) {
              const size = Math.max(2, Math.round(cw * (h > 0.6 ? 0.45 : 0.28)));
              ctx.fillRect(col * cw + (cw - size) / 2, row * ch + (ch - size) / 2, size, size);
            } else {
              ctx.fillText(h > 0.6 ? "*" : "\xB7", col * cw + cw / 2, row * ch + ch / 2 + 1, Math.max(1, cw - 1));
            }
          }
        }
        /**
         * Every cell's dot twinkles on its own clock, is modulated by slow
         * caustic light bands, and flares cyan where the wake field is strong.
         * Dots are bucketed by colour/alpha so each bucket is one fillStyle.
         */
        drawDots(t) {
          const { ctx, cols, rows, cw, ch, dotKind, dotPhase, dotFreq, energy, sharkFlag, sharkShadow, fishStamp, frameId } = this;
          const { bucketOf, bucketOrder, bucketCounts } = this;
          const n = cols * rows;
          const SKIP = bucketCounts.length - 1;
          bucketCounts.fill(0);
          for (let i = 0; i < n; i++) {
            const e = energy[i] * this.wake;
            const kind = dotKind[i];
            if (sharkFlag[i] || fishStamp[i] === frameId || kind === 0 && e < 0.45) {
              bucketOf[i] = SKIP;
              continue;
            }
            let bucket;
            if (e > 0.45) {
              const level = clamp(Math.floor((e - 0.45) * 5), 0, ALPHA_LEVELS - 1);
              bucket = WAKE * ALPHA_LEVELS + level;
            } else {
              const col = i % cols;
              const row = i / cols | 0;
              const twinkle = 0.5 + 0.5 * Math.sin(t * dotFreq[i] + dotPhase[i]);
              const caustic = 0.85 + 0.15 * Math.sin(col * 0.11 + t * 0.35) * Math.sin(row * 0.17 - t * 0.27);
              let v = clamp((0.55 + 0.45 * twinkle) * caustic + e * 2, 0, 1);
              if (sharkShadow[i]) v *= 0.2;
              bucket = (kind - 1) * ALPHA_LEVELS + clamp(Math.floor(v * ALPHA_LEVELS), 0, ALPHA_LEVELS - 1);
            }
            bucketOf[i] = bucket;
            bucketCounts[bucket]++;
          }
          const starts = new Int32Array(bucketCounts.length);
          for (let b = 1; b < bucketCounts.length; b++) starts[b] = starts[b - 1] + bucketCounts[b - 1];
          const cursor = starts.slice();
          for (let i = 0; i < n; i++) {
            const b = bucketOf[i];
            if (b !== SKIP) bucketOrder[cursor[b]++] = i;
          }
          const small = Math.max(2, Math.round(cw * 0.19));
          const large = small + 1;
          for (let b = 0; b < SKIP; b++) {
            const count = bucketCounts[b];
            if (!count) continue;
            ctx.fillStyle = this.dotStyles[b];
            const size = b >= WAKE * ALPHA_LEVELS ? large : small;
            const start = starts[b];
            for (let k = start; k < start + count; k++) {
              const i = bucketOrder[k];
              const col = i % cols;
              const row = i / cols | 0;
              ctx.fillRect(Math.round(col * cw + cw * 0.66 - size / 2), Math.round(row * ch + ch * 0.64 - size / 2), size, size);
            }
          }
        }
      };
    }
  });

  // ../../../../../../../Downloads/Umbra/whales/vendor/ascii-kanji-sharks/glyphs.js
  function measureInk(chars, family) {
    const size = 64;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.font = fontCss(size * 0.9, family);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#fff";
    return [...chars].map((ch) => {
      g.clearRect(0, 0, size, size);
      g.fillText(ch, size / 2, size / 2);
      const data = g.getImageData(0, 0, size, size).data;
      let sum = 0;
      for (let i = 3; i < data.length; i += 4) sum += data[i];
      return { ch, ink: sum / (255 * size * size) };
    });
  }
  var SKIN_POOL, PART, STROKE, WAKE2, EAT, SPARK, SFX, fontCss, InkRamp, GlyphAtlas;
  var init_glyphs = __esm({
    "../../../../../../../Downloads/Umbra/whales/vendor/ascii-kanji-sharks/glyphs.js"() {
      "use strict";
      SKIN_POOL = "\u4E36\u30CE\u4E00\u4E8C\u5C0F\u5DDD\u6C34\u6C37\u6C38\u6C50\u6CF3\u6CE2\u6D77\u6D6A\u6F6E\u6FE4\u9BE8";
      PART = {
        eye: "\u76EE",
        fin: "\u9C2D",
        tail: "\u5C3E",
        scale: "\u9C57",
        name: "\u9BE8"
      };
      STROKE = { flat: "\u4E00", upright: "\u4E28", down: "\u4E36", up: "\u30CE" };
      WAKE2 = ["\u3001", "\u301C", "\u6C35"];
      EAT = "\u55B0";
      SPARK = "\u4E36";
      SFX = { chomp: "\u30AC\u30D6\u30C3", splash: "\u30B6\u30D0\u30C3" };
      fontCss = (px, family) => `400 ${px}px ${family}`;
      InkRamp = class {
        constructor(family, chars = SKIN_POOL) {
          const measured = measureInk(chars, family).sort((a, b) => a.ink - b.ink);
          const lo = measured[0].ink;
          const hi = measured[measured.length - 1].ink || 1;
          this.entries = measured.map((m) => ({ ch: m.ch, tone: (m.ink - lo) / (hi - lo || 1) }));
          this.table = [];
          const steps = 64;
          for (let i = 0; i < steps; i++) {
            const tone = i / (steps - 1);
            let best = this.entries[0];
            for (const e of this.entries) if (Math.abs(e.tone - tone) < Math.abs(best.tone - tone)) best = e;
            this.table.push(best.ch);
          }
        }
        pick(tone) {
          const i = Math.round(Math.min(1, Math.max(0, tone)) * (this.table.length - 1));
          return this.table[i];
        }
      };
      GlyphAtlas = class {
        constructor(family) {
          this.family = family;
          this.tiles = /* @__PURE__ */ new Map();
          this.px = 0;
        }
        setCell(cellPx) {
          if (cellPx === this.px) return;
          this.px = cellPx;
          this.tiles.clear();
          const g = document.createElement("canvas").getContext("2d");
          g.font = fontCss(Math.round(cellPx * 0.86), this.family);
          const m = g.measureText("\u56FD");
          this.baseline = cellPx / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
        }
        get(glyph, color) {
          const key = glyph + color;
          let tile = this.tiles.get(key);
          if (tile) return tile;
          if (this.tiles.size > 6e3) this.tiles.clear();
          const px = this.px;
          tile = document.createElement("canvas");
          tile.width = tile.height = px;
          const g = tile.getContext("2d");
          g.font = fontCss(Math.round(px * 0.86), this.family);
          g.textAlign = "center";
          g.textBaseline = "alphabetic";
          g.fillStyle = color;
          g.fillText(glyph, px / 2, this.baseline);
          this.tiles.set(key, tile);
          return tile;
        }
      };
    }
  });

  // ../../../../../../../Downloads/Umbra/whales/vendor/ascii-kanji-sharks/util.js
  function hash(x, y, z) {
    let h = Math.imul(x | 0, 668265261) ^ Math.imul(y | 0, 374761393) ^ Math.imul(z | 0, 2654435761);
    h = Math.imul(h ^ h >>> 15, 2246822507);
    h = Math.imul(h ^ h >>> 13, 3266489909);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  }
  var TAU2, clamp2;
  var init_util = __esm({
    "../../../../../../../Downloads/Umbra/whales/vendor/ascii-kanji-sharks/util.js"() {
      "use strict";
      TAU2 = Math.PI * 2;
      clamp2 = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
    }
  });

  // ../../../../../../../Downloads/Umbra/whales/vendor/ascii-kanji-sharks/painter.js
  function palette(from, to, steps) {
    const out = [];
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const c = from.map((v, k) => Math.round(v + (to[k] - v) * t));
      out.push(`rgb(${c[0]},${c[1]},${c[2]})`);
    }
    return out;
  }
  function inTriangle2(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const neg = d1 < 0 || d2 < 0 || d3 < 0;
    const pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }
  var FISH_GLYPHS, THEMES, NONE, BODY, DORSAL, PECTORAL, TAIL, HORN, WHISKER, DRAGON, LAYER_WAKE, LAYER_FISH, LAYER_SHARK, SUBSAMPLES2, LIGHT_X, LIGHT_Y, at, Painter;
  var init_painter = __esm({
    "../../../../../../../Downloads/Umbra/whales/vendor/ascii-kanji-sharks/painter.js"() {
      "use strict";
      init_cells();
      init_glyphs();
      init_world();
      init_whales();
      init_renderer();
      init_util();
      FISH_GLYPHS = ["\u9C2F", "\u9C0A", "\u9BF5", "\u9BD6", "\u9C2F"];
      THEMES = {
        night: {
          bg: "#03070d",
          vignette: "rgba(0,0,0,0.6)",
          grid: "rgba(120,160,220,0.05)",
          skin: palette([34, 48, 70], [230, 240, 252], 16),
          fill: palette([12, 20, 33], [40, 56, 80], 8),
          fish: palette([48, 64, 88], [176, 196, 222], 8),
          wake: palette([16, 52, 78], [110, 216, 250], 8),
          red: "#ff5b3a",
          eye: "#ffc861",
          glint: "#ffffff"
        },
        paper: {
          bg: "#f1e9d6",
          vignette: "rgba(110,80,40,0.2)",
          grid: "rgba(196,72,52,0.14)",
          skin: palette([196, 188, 172], [16, 15, 14], 16),
          fill: palette([228, 219, 200], [200, 189, 169], 8),
          fish: palette([176, 168, 152], [48, 45, 42], 8),
          wake: palette([206, 206, 196], [64, 100, 140], 8),
          red: "#c4302a",
          eye: "#c4302a",
          glint: "#2f4a8a"
        }
      };
      NONE = 0;
      BODY = 1;
      DORSAL = 4;
      PECTORAL = 5;
      TAIL = 7;
      HORN = 8;
      WHISKER = 9;
      DRAGON = SHAPES.dragon;
      LAYER_WAKE = 1;
      LAYER_FISH = 2;
      LAYER_SHARK = 3;
      SUBSAMPLES2 = [-0.28, -0.28, 0.28, -0.28, -0.28, 0.28, 0.28, 0.28];
      LIGHT_X = -0.6;
      LIGHT_Y = -0.8;
      at = (list, tone) => list[Math.round(clamp2(tone, 0, 1) * (list.length - 1))];
      Painter = class {
        constructor(canvas, gridScale = 1) {
          this.shape = humpback;
          this.gridScale = gridScale;
          this.bodySwing = 1;
          this.cell = cellSize(gridScale, true)[0];
          this.wake = 1;
          this.canvas = canvas;
          this.ctx = canvas.getContext("2d", { alpha: true });
          this.bg = document.createElement("canvas");
          this.setFontFamily(getComputedStyle(canvas).fontFamily);
          this.theme = THEMES.paper;
          this.cols = 0;
          this.rows = 0;
          this.frame = 0;
          this.touched = [];
          this.fx = [];
          this.spine = new Float32Array(SHARK_NODES * 2);
          this.arc = new Float32Array(SHARK_NODES);
          this.arcTotal = 1;
          this.finLeft = 0;
          this.finRight = 0;
          this.hitS = 0;
          this.hitD = 0;
          this.hitSide = 1;
          this.hitTx = 1;
          this.hitTy = 0;
        }
        setFontFamily(family) {
          this.atlas = new GlyphAtlas(family);
          this.ramp = new InkRamp(family);
          if (this.dpr) this.atlas.setCell(Math.round(this.cell * this.dpr));
        }
        get cellWidth() {
          return this.cell;
        }
        get cellHeight() {
          return this.cell;
        }
        setTheme(dark, gridOpacity = 0.05, wake = 1, color = "#4d6bfe", eyeColor = "primary") {
          this.wake = wake;
          const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
          this.theme = {
            ...THEMES[dark ? "night" : "paper"],
            grid: `rgba(128,128,128,${gridOpacity})`,
            eye: eyeColor === "primary" ? color : eyeColor === "black" ? "#ffffff" : "#181818",
            eyeFill: eyeColor === "primary" ? null : eyeColor === "black" ? "#000000" : "#ffffff",
            skin: palette(rgb.map((v) => v * 0.45), rgb.map((v) => v + (255 - v) * 0.35), 16),
            fill: Array(8).fill(null),
            fish: palette(rgb.map((v) => v * 0.6), rgb, 8),
            wake: palette(rgb.map((v) => v * 0.6), rgb, 8)
          };
          this.paintBackground();
        }
        resize(width, height, dpr) {
          const cell = cellSize(this.gridScale, true)[0];
          this.width = width;
          this.height = height;
          this.cell = cell;
          this.dpr = dpr;
          this.cols = Math.ceil(width / cell);
          this.rows = Math.ceil(height / cell);
          this.canvas.width = Math.round(width * dpr);
          this.canvas.height = Math.round(height * dpr);
          this.bg.width = this.canvas.width;
          this.bg.height = this.canvas.height;
          this.atlas.setCell(Math.round(cell * dpr));
          const n = this.cols * this.rows;
          this.layer = new Uint8Array(n);
          this.depth = new Float32Array(n);
          this.stamp = new Uint32Array(n);
          this.glyph = new Array(n).fill("");
          this.color = new Array(n).fill("");
          this.fill = new Array(n).fill(null);
          this.alpha = new Float32Array(n);
          this.energy = new Float32Array(n);
          this.energyNext = new Float32Array(n);
          this.touched.length = 0;
          this.fx.length = 0;
          this.paintBackground();
        }
        paintBackground() {
          const g = this.bg.getContext("2d");
          if (!g || !this.cols) return;
          const { theme, cell, dpr } = this;
          const W = this.bg.width;
          const H = this.bg.height;
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.clearRect(0, 0, W, H);
          g.strokeStyle = theme.grid;
          g.lineWidth = 1;
          g.beginPath();
          for (let c = 0; c <= this.cols; c++) {
            const x = Math.round(c * cell * dpr) + 0.5;
            g.moveTo(x, 0);
            g.lineTo(x, H);
          }
          for (let r = 0; r <= this.rows; r++) {
            const y = Math.round(r * cell * dpr) + 0.5;
            g.moveTo(0, y);
            g.lineTo(W, y);
          }
          g.stroke();
        }
        render(ocean, dt) {
          if (!this.cols) return;
          this.frame++;
          this.touched.length = 0;
          this.consumeEvents(ocean);
          this.depositWake(ocean, dt);
          for (const sh of ocean.sharks) this.rasterShark(sh, ocean.time);
          this.placeFish(ocean);
          this.placeWake();
          this.draw(ocean.time, dt);
        }
        // ── cells ───────────────────────────────────────────────────────────
        cellAt(x, y) {
          const c = Math.floor(x / this.cell);
          const r = Math.floor(y / this.cell);
          if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return -1;
          return r * this.cols + c;
        }
        /** Claim a cell; higher layers win, and within a layer the nearer thing wins. */
        put(i, layer, depth, glyph, color, fill = null) {
          if (this.stamp[i] !== this.frame) {
            this.stamp[i] = this.frame;
            this.layer[i] = 0;
            this.touched.push(i);
          } else if (layer < this.layer[i] || layer === this.layer[i] && depth < this.depth[i]) {
            return;
          }
          this.layer[i] = layer;
          this.depth[i] = depth;
          this.glyph[i] = glyph;
          this.color[i] = color;
          this.fill[i] = fill;
        }
        // ── sharks ──────────────────────────────────────────────────────────
        /** Which part of the current shark (if any) the point lands on. */
        classify(px, py, L) {
          const { spine, arc } = this;
          let best = Infinity;
          let bestS = 0;
          for (let k = 0; k < SHARK_NODES - 1; k++) {
            const ax = spine[k * 2];
            const ay = spine[k * 2 + 1];
            const sx = spine[k * 2 + 2] - ax;
            const sy = spine[k * 2 + 3] - ay;
            const len2 = sx * sx + sy * sy || 1;
            const t = clamp2(((px - ax) * sx + (py - ay) * sy) / len2, 0, 1);
            const d2 = (px - ax - sx * t) ** 2 + (py - ay - sy * t) ** 2;
            if (d2 < best) {
              best = d2;
              const len = Math.sqrt(len2);
              bestS = (arc[k] + t * len) / this.arcTotal;
              this.hitSide = sx * (py - ay) - sy * (px - ax) >= 0 ? 1 : -1;
              this.hitTx = sx / len;
              this.hitTy = sy / len;
            }
          }
          const d = Math.sqrt(best);
          const s = bestS;
          const shape = this.shape;
          const w = shape.halfWidth(s) * L;
          this.hitS = s;
          this.hitD = d;
          const dragon = shape === DRAGON;
          if (d <= w && (dragon || s <= 0.945)) {
            const across = d / (w || 1);
            const crest = dragon ? 0.22 + 0.34 * Math.abs(Math.sin(s * Math.PI * 9)) : 0.3;
            if (s > shape.dorsal[0] && s < shape.dorsal[1] && across < crest) return DORSAL;
            return BODY;
          }
          if (dragon) {
            if (dragonWhisker(s, d, L)) return WHISKER;
            if (dragonAntler(s, d, L)) return HORN;
          }
          const reach = this.hitSide > 0 ? this.finRight : this.finLeft;
          const [p0, p1, p2] = shape.pectoral;
          if (dragon) {
            if (inTriangle2(s * L, d, L * p0, 0, L * p1, 0, L * p2, reach)) return PECTORAL;
          } else if (shape === orca ? orcaFlipper(s, d, reach) : humpbackFlipper(s, d, reach)) return PECTORAL;
          const [v0, v1, v2, vr] = shape.pelvic;
          if (vr > 0 && inTriangle2(s * L, d, L * v0, 0, L * v1, 0, L * v2, L * vr) || (dragon ? dragonTail(s, d / L) : whaleFlukes(s, d / L))) return TAIL;
          return NONE;
        }
        /** The render spine: the sim spine plus a travelling wave that grows toward the tail. */
        buildSpine(sh) {
          this.shape = sh.kind === "dragon" ? DRAGON : sh.kind === "orca" ? orca : humpback;
          const { spine, arc } = this;
          const n = sh.nodes;
          const L = sh.length;
          const beat = clamp2(sh.speed / 60, 0.4, 1.4);
          for (let k = 0; k < SHARK_NODES; k++) {
            const s = k / (SHARK_NODES - 1);
            const a = Math.max(0, k - 1);
            const b = Math.min(SHARK_NODES - 1, k + 1);
            let tx = n[a * 2] - n[b * 2];
            let ty = n[a * 2 + 1] - n[b * 2 + 1];
            const tl = Math.hypot(tx, ty) || 1;
            tx /= tl;
            ty /= tl;
            const off = L * 0.05 * (0.1 + 0.9 * Math.pow(s, 1.8)) * beat * this.bodySwing * Math.sin(sh.phase - s * 5.2);
            spine[k * 2] = n[k * 2] - ty * off;
            spine[k * 2 + 1] = n[k * 2 + 1] + tx * off;
          }
          arc[0] = 0;
          for (let k = 1; k < SHARK_NODES; k++) {
            arc[k] = arc[k - 1] + Math.hypot(spine[k * 2] - spine[k * 2 - 2], spine[k * 2 + 1] - spine[k * 2 - 1]);
          }
          this.arcTotal = arc[SHARK_NODES - 1] || 1;
          const bank = clamp2(sh.turn * 0.45, -0.35, 0.35);
          const flex = 1 + 0.06 * Math.sin(sh.phase * 0.5);
          this.finRight = L * this.shape.pectoral[3] * flex * (1 - bank);
          this.finLeft = L * this.shape.pectoral[3] * flex * (1 + bank);
        }
        /** One eye per side, each exactly one cell, set on the head after the body is drawn. */
        placeEyes(sh) {
          const { spine, arc } = this;
          const s = this.shape.eye ? (this.shape.eye[0] + this.shape.eye[1]) / 2 : 0.1;
          const target = s * this.arcTotal;
          let k = 0;
          while (k < SHARK_NODES - 2 && arc[k + 1] < target) k++;
          const seg = arc[k + 1] - arc[k] || 1;
          const t = (target - arc[k]) / seg;
          const tx = (spine[k * 2 + 2] - spine[k * 2]) / seg;
          const ty = (spine[k * 2 + 3] - spine[k * 2 + 1]) / seg;
          const x = spine[k * 2] + (spine[k * 2 + 2] - spine[k * 2]) * t;
          const y = spine[k * 2 + 1] + (spine[k * 2 + 3] - spine[k * 2 + 1]) * t;
          const off = this.shape.halfWidth(s) * sh.length * 0.62;
          for (const side of [-1, 1]) {
            const i = this.cellAt(x - ty * off * side, y + tx * off * side);
            if (i >= 0 && this.stamp[i] === this.frame && this.layer[i] === LAYER_SHARK) {
              this.put(i, LAYER_SHARK, sh.depth, PART.eye, this.theme.eye, this.theme.eyeFill ?? this.fill[i]);
            }
          }
        }
        rasterShark(sh, time) {
          const { cell, cols, rows, spine, theme, ramp } = this;
          const L = sh.length;
          this.buildSpine(sh);
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
          for (let k = 0; k < SHARK_NODES; k++) {
            minX = Math.min(minX, spine[k * 2]);
            maxX = Math.max(maxX, spine[k * 2]);
            minY = Math.min(minY, spine[k * 2 + 1]);
            maxY = Math.max(maxY, spine[k * 2 + 1]);
          }
          const reach = Math.max(L * 0.3, this.finLeft, this.finRight);
          const c0 = Math.max(0, Math.floor((minX - reach) / cell));
          const c1 = Math.min(cols - 1, Math.floor((maxX + reach) / cell));
          const r0 = Math.max(0, Math.floor((minY - reach) / cell));
          const r1 = Math.min(rows - 1, Math.floor((maxY + reach) / cell));
          const skip = reach + cell;
          const dim = 0.6 + 0.4 * sh.depth;
          for (let r = r0; r <= r1; r++) {
            for (let c = c0; c <= c1; c++) {
              const x = (c + 0.5) * cell;
              const y = (r + 0.5) * cell;
              const part = this.classify(x, y, L);
              if (part === NONE && this.hitD > skip) continue;
              const s = this.hitS;
              const d = this.hitD;
              const side = this.hitSide;
              const tx = this.hitTx;
              const ty = this.hitTy;
              let hits = part === NONE ? 0 : 1;
              for (let k = 0; k < SUBSAMPLES2.length; k += 2) {
                if (this.classify(x + SUBSAMPLES2[k] * cell, y + SUBSAMPLES2[k + 1] * cell, L) !== NONE) hits++;
              }
              if (hits === 0) continue;
              const coverage = hits / 5;
              const i = r * cols + c;
              const key = Math.floor(hash(Math.round(s * L / cell), Math.round(side * d / cell), sh.id) * 1e9);
              if (part === NONE || coverage < 0.6) {
                this.put(i, LAYER_SHARK, sh.depth, this.stroke(tx, ty), at(theme.skin, (0.2 + 0.3 * coverage) * dim));
                continue;
              }
              let glyph;
              let tone;
              let color = null;
              if (part === BODY) {
                const across = d / (this.shape.halfWidth(s) * L || 1);
                const facing = (-ty * side * LIGHT_X + tx * side * LIGHT_Y) * across;
                tone = 1 - 0.95 * Math.pow(across, 1.6) + 0.18 * facing + (key % 7 - 3) * 0.02;
                glyph = ramp.pick(tone);
                if (tone > 0.55 && key % 23 === 0) glyph = PART.name;
                if (tone > 0.45 && hash(key, Math.floor(time * 2.5), 3) < 0.025) color = theme.glint;
              } else if (part === DORSAL) {
                glyph = PART.fin;
                tone = 1;
                if (this.shape === DRAGON) color = "#c9a24a";
              } else if (part === PECTORAL) {
                glyph = PART.fin;
                const finReach = side > 0 ? this.finRight : this.finLeft;
                tone = 0.42 + 0.25 * (1 - clamp2(d / finReach, 0, 1));
              } else if (part === HORN) {
                glyph = STROKE.up;
                tone = 1;
                color = "#c9a24a";
              } else if (part === WHISKER) {
                glyph = STROKE.flat;
                tone = 0.8;
                color = "#d9b45c";
              } else {
                glyph = PART.tail;
                tone = 0.55;
              }
              color ??= at(theme.skin, tone * dim);
              const patch = this.shape === orca && part === BODY && orcaPatch(s, d / (this.shape.halfWidth(s) * L || 1));
              this.put(i, LAYER_SHARK, sh.depth, glyph, patch ? "#181818" : color, patch ? "#f5f5f0" : at(theme.fill, tone * dim));
            }
          }
          this.placeEyes(sh);
        }
        /** One brush stroke along the outline's on-screen direction. */
        stroke(tx, ty) {
          let a = Math.atan2(ty, tx);
          if (a < 0) a += Math.PI;
          const deg = a * 180 / Math.PI;
          if (deg < 22.5 || deg >= 157.5) return STROKE.flat;
          if (deg < 67.5) return STROKE.down;
          if (deg < 112.5) return STROKE.upright;
          return STROKE.up;
        }
        // ── fish & water ────────────────────────────────────────────────────
        placeFish(ocean) {
          const { theme } = this;
          for (const f of ocean.fish) {
            if (!f.alive) continue;
            const i = this.cellAt(f.x, f.y);
            if (i < 0) continue;
            const tone = 0.2 + 0.6 * ((f.depth - 0.5) / 0.5) + 0.35 * f.alarm;
            this.put(i, LAYER_FISH, f.depth, FISH_GLYPHS[f.species], at(theme.fish, tone));
          }
        }
        depositWake(ocean, dt) {
          const { energy } = this;
          const u = this.cell;
          for (const f of ocean.fish) {
            if (!f.alive) continue;
            const i = this.cellAt(f.x, f.y);
            if (i >= 0) energy[i] = Math.min(1.5, energy[i] + 8e-3 + f.alarm * 0.025);
          }
          for (const sh of ocean.sharks) {
            for (let k = SHARK_NODES - 5; k < SHARK_NODES; k++) {
              const i = this.cellAt(sh.nodes[k * 2], sh.nodes[k * 2 + 1]);
              if (i >= 0) energy[i] = Math.min(1.5, energy[i] + 0.05 + sh.speed / u * 4e-3);
            }
          }
          if (ocean.pointer.active) this.splashEnergy(ocean.pointer.x, ocean.pointer.y, 1, 0.06);
          const { cols, rows, energyNext: next } = this;
          const fade = Math.exp(-dt * 1.4);
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const i = r * cols + c;
              const e = energy[i];
              const l = c > 0 ? energy[i - 1] : e;
              const rt = c < cols - 1 ? energy[i + 1] : e;
              const up = r > 0 ? energy[i - cols] : e;
              const dn = r < rows - 1 ? energy[i + cols] : e;
              next[i] = (e * 4 + l + rt + up + dn) * 0.125 * fade;
            }
          }
          this.energyNext = energy;
          this.energy = next;
        }
        splashEnergy(x, y, radius, amount) {
          const c0 = Math.floor(x / this.cell);
          const r0 = Math.floor(y / this.cell);
          for (let r = r0 - radius; r <= r0 + radius; r++) {
            for (let c = c0 - radius; c <= c0 + radius; c++) {
              if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) continue;
              const d = Math.hypot(c - c0, r - r0);
              if (d > radius + 0.5) continue;
              const i = r * this.cols + c;
              this.energy[i] = Math.min(1.5, this.energy[i] + amount * (1 - d / (radius + 1)));
            }
          }
        }
        placeWake() {
          const { energy, theme } = this;
          for (let i = 0; i < energy.length; i++) {
            const e = energy[i] * this.wake;
            if (e < 0.3) continue;
            if (this.stamp[i] === this.frame) continue;
            const glyph = e > 0.95 ? WAKE2[2] : e > 0.6 ? WAKE2[1] : WAKE2[0];
            this.put(i, LAYER_WAKE, 0, glyph, at(theme.wake, (e - 0.3) / 0.9));
          }
        }
        // ── effects ─────────────────────────────────────────────────────────
        consumeEvents(ocean) {
          const { cell } = this;
          const cols = Math.floor(this.width / cell);
          const rows = Math.floor(this.height / cell);
          for (const e of ocean.events) {
            const col = Math.floor(e.x / cell);
            const row = Math.floor(e.y / cell);
            if (e.kind === "eat") {
              this.addFx(col, row, EAT, 0, 0.9);
              for (const [dc, dr] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) this.addFx(col + dc, row + dr, SPARK, 0.04, 0.45);
              this.splashEnergy(e.x, e.y, 2, 0.8);
              const text = [...SFX.chomp];
              const start = clamp2(col + 1, 0, cols - text.length);
              const r = clamp2(row - 1, 0, rows - 1);
              text.forEach((ch, k) => this.addFx(start + k, r, ch, k * 0.06, 1.2));
            } else if (e.kind === "splash") {
              const text = [...SFX.splash];
              const start = clamp2(col - 1, 0, cols - text.length);
              const r = clamp2(row - 2, 0, rows - 1);
              text.forEach((ch, k) => this.addFx(start + k, r, ch, k * 0.06, 1));
              this.splashEnergy(e.x, e.y, 5, 1.4);
            }
          }
          ocean.events.length = 0;
        }
        addFx(col, row, glyph, delay, life) {
          if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return;
          this.fx.push({ col, row, glyph, age: -delay, life });
        }
        // ── output ──────────────────────────────────────────────────────────
        draw(time, dt) {
          const { ctx, atlas, cell, dpr, cols, touched } = this;
          const px = atlas.px;
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.globalAlpha = 1;
          ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
          ctx.drawImage(this.bg, 0, 0);
          for (const i of touched) {
            const x = Math.round(i % cols * cell * dpr);
            const y = Math.round((i / cols | 0) * cell * dpr);
            const fill = this.fill[i];
            if (fill) {
              ctx.fillStyle = fill;
              ctx.fillRect(x + 1, y + 1, px - 1, px - 1);
            }
            ctx.drawImage(atlas.get(this.glyph[i], this.color[i]), x, y);
          }
          const red = this.theme.red;
          let live = 0;
          for (const f of this.fx) {
            f.age += dt;
            if (f.age >= f.life) continue;
            this.fx[live++] = f;
            if (f.age < 0) continue;
            const x = Math.round(f.col * cell * dpr);
            const y = Math.round(f.row * cell * dpr);
            ctx.globalAlpha = 1 - (f.age / f.life) ** 2;
            ctx.clearRect(x, y, px, px);
            ctx.drawImage(atlas.get(f.glyph, red), x, y);
          }
          this.fx.length = live;
          ctx.globalAlpha = 1;
        }
      };
    }
  });

  // ../../../../../../../Downloads/Umbra/whales/vendor/ascii-sharks/engine.ts
  var STEP, MAX_STEPS, OceanEngine;
  var init_engine = __esm({
    "../../../../../../../Downloads/Umbra/whales/vendor/ascii-sharks/engine.ts"() {
      "use strict";
      init_renderer();
      init_world();
      init_painter();
      STEP = 1 / 60;
      MAX_STEPS = 4;
      OceanEngine = class {
        constructor(canvas, sharks, speed = 1, dark = false, gridScale = 1, gridOpacity = 0.05, fishCount, wake = 1, color = "#4d6bfe", glyphMode = "ascii", colorfulShimmer = false, eyeColor = "primary", bodySwing = 1, turnAgility = 1, tailFrequency = 1) {
          this.canvas = canvas;
          this.speed = speed;
          this.world = new World(sharks, fishCount);
          this.renderer = glyphMode === "kanji" ? new Painter(canvas, gridScale) : new AsciiRenderer(canvas, dark, gridScale, gridOpacity, wake, glyphMode);
          if (this.renderer instanceof AsciiRenderer) this.renderer.setTheme(dark, gridOpacity, wake, color, colorfulShimmer, eyeColor);
          else this.renderer.setTheme(dark, gridOpacity, wake, color, eyeColor);
          this.renderer.bodySwing = bodySwing;
          this.world.turnAgility = turnAgility;
          this.world.tailFrequency = tailFrequency;
          this.renderer.setFontFamily(getComputedStyle(canvas).fontFamily);
          this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
          this.resizeObserver = new ResizeObserver(() => this.resize());
          this.resizeObserver.observe(canvas);
          this.intersectionObserver = new IntersectionObserver(([entry]) => {
            this.visible = entry.isIntersecting;
            this.schedule();
          });
          this.intersectionObserver.observe(canvas);
          this.reducedMotion.addEventListener("change", this.onMotionPreference);
          window.addEventListener("pointermove", this.onPointerMove, { passive: true });
          window.addEventListener("pointerdown", this.onPointerDown, { passive: true });
          document.documentElement.addEventListener("pointerleave", this.onPointerLeave);
          window.addEventListener("blur", this.onPointerLeave);
          document.addEventListener("visibilitychange", this.scheduleVisibility);
          this.resize();
          document.fonts?.load(`${glyphMode !== "ascii" ? 400 : 600} 16px ${getComputedStyle(canvas).fontFamily}`, glyphMode !== "ascii" ? "\u9CB8\u76EE\u9CCD\u5C3E\u9BAB\u9C13\u9C2D\u9C2F\u9C0A\u9BF5\u9BD6" : "S8@").then(() => {
            if (this.disposed) return;
            this.renderer.setFontFamily(getComputedStyle(canvas).fontFamily);
            if (this.reducedMotion.matches) this.drawStill();
          }).catch(() => {
          });
          this.schedule();
        }
        world;
        renderer;
        raf = 0;
        last = 0;
        acc = 0;
        visible = true;
        reducedMotion;
        resizeObserver;
        intersectionObserver;
        disposed = false;
        destroy() {
          this.disposed = true;
          cancelAnimationFrame(this.raf);
          this.resizeObserver.disconnect();
          this.intersectionObserver.disconnect();
          this.reducedMotion.removeEventListener("change", this.onMotionPreference);
          window.removeEventListener("pointermove", this.onPointerMove);
          window.removeEventListener("pointerdown", this.onPointerDown);
          document.documentElement.removeEventListener("pointerleave", this.onPointerLeave);
          window.removeEventListener("blur", this.onPointerLeave);
          document.removeEventListener("visibilitychange", this.scheduleVisibility);
        }
        setAppearance(speed, dark, gridOpacity = 0.05, wake = 1, color = "#4d6bfe", colorfulShimmer = false, eyeColor = "primary", bodySwing = 1, turnAgility = 1, tailFrequency = 1) {
          this.speed = speed;
          this.renderer.bodySwing = bodySwing;
          this.world.turnAgility = turnAgility;
          this.world.tailFrequency = tailFrequency;
          if (this.renderer instanceof AsciiRenderer) this.renderer.setTheme(dark, gridOpacity, wake, color, colorfulShimmer, eyeColor);
          else this.renderer.setTheme(dark, gridOpacity, wake, color, eyeColor);
          if (this.reducedMotion.matches) this.drawStill();
        }
        scheduleVisibility = () => this.schedule();
        resize() {
          const rect = this.canvas.getBoundingClientRect();
          if (rect.width < 1 || rect.height < 1) return;
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          this.renderer.resize(rect.width, rect.height, dpr);
          this.world.resize(rect.width, rect.height, this.renderer.cellWidth, this.renderer.cellHeight);
          if (this.reducedMotion.matches) this.drawStill();
        }
        schedule() {
          cancelAnimationFrame(this.raf);
          if (this.disposed || !this.visible || document.hidden || this.reducedMotion.matches) return;
          this.last = performance.now();
          this.raf = requestAnimationFrame(this.frame);
        }
        frame = (now) => {
          const dt = Math.min(0.1, (now - this.last) / 1e3);
          this.last = now;
          this.acc += dt * this.speed;
          let steps = 0;
          const maxSteps = Math.ceil(MAX_STEPS * Math.max(1, this.speed));
          while (this.acc >= STEP && steps < maxSteps) {
            this.world.step(STEP, STEP * 0.65 / this.speed);
            this.acc -= STEP;
            steps++;
          }
          if (steps === maxSteps) this.acc = 0;
          this.render(dt * this.speed);
          this.raf = requestAnimationFrame(this.frame);
        };
        render(dt) {
          this.renderer.render(this.world, dt);
        }
        /** Reduced motion: let the ecosystem settle, then show a single frame. */
        drawStill() {
          if (this.world.time < 4) {
            for (let i = 0; i < 240; i++) this.world.step(STEP, STEP * 0.65 / this.speed);
          }
          this.render(STEP);
        }
        onMotionPreference = () => {
          if (this.reducedMotion.matches) {
            cancelAnimationFrame(this.raf);
            this.drawStill();
          } else {
            this.schedule();
          }
        };
        toLocal(e) {
          const rect = this.canvas.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
          return { x, y, inside };
        }
        onPointerMove = (e) => {
          const { x, y, inside } = this.toLocal(e);
          const p = this.world.pointer;
          p.x = x;
          p.y = y;
          p.active = inside && e.pointerType !== "touch";
        };
        onPointerDown = (e) => {
          const { x, y, inside } = this.toLocal(e);
          if (inside && !this.reducedMotion.matches) this.world.splash(x, y);
        };
        onPointerLeave = () => {
          this.world.pointer.active = false;
        };
      };
    }
  });

  // ../../../../../../../Downloads/Umbra/whales/src/dragon.ts
  function girth(s) {
    if (s < 0.014) return 0.021 * Math.sqrt(Math.max(0, 1 - (1 - s / 0.014) ** 2));
    if (s < 0.035) return 0.021 - 5e-3 * smoothstep(0.014, 0.035, s);
    if (s < 0.074) return 0.016 + 0.022 * smoothstep(0.035, 0.074, s);
    if (s < 0.145) return 0.038 - 0.014 * smoothstep(0.074, 0.145, s);
    if (s < 0.245) return 0.024 + 3e-3 * smoothstep(0.145, 0.245, s);
    return 0.027 - 0.017 * smoothstep(0.245, 0.9, s);
  }
  function pose(sh, swing) {
    const { nodes, length: L, phase } = sh;
    const last = nodes.length / 2 - 1;
    const bones = new Float64Array(nodes.length);
    const strength = Math.min(1.34, swing * (1.08 + 0.24 * clamp(sh.speed / 90, 0, 1)));
    const link = L / last;
    bones[0] = nodes[0];
    bones[1] = nodes[1];
    for (let i = 1; i <= last; i++) {
      const k = i * 2, s = (i - 0.5) / last;
      const heading = Math.atan2(nodes[k + 1] - nodes[k - 1], nodes[k] - nodes[k - 2]);
      const envelope = smoothstep(0.07, 0.27, s) * (1 - 0.28 * smoothstep(0.66, 0.84, s));
      const angle = heading - strength * envelope * Math.cos(phase - waveNumber * s);
      bones[k] = bones[k - 2] + link * Math.cos(angle);
      bones[k + 1] = bones[k - 1] + link * sin(angle);
    }
    return (s) => {
      const i = Math.min(last - 1, Math.floor(s * last)), u = s * last - i;
      const a = Math.max(0, i - 1) * 2, b = i * 2, c = b + 2, d = Math.min(last, i + 2) * 2;
      function axis(j) {
        const p = bones[b + j], q = bones[c + j];
        const m = i === 0 ? q - p : (q - bones[a + j]) * 0.5;
        const n = i === last - 1 ? q - p : (bones[d + j] - p) * 0.5;
        const h = 3 * (q - p) - 2 * m - n, k = 2 * (p - q) + m + n;
        return [p + u * (m + u * (h + u * k)), m + u * (2 * h + 3 * u * k)];
      }
      const [x, dx] = axis(0), [y, dy] = axis(1), unit = 1 / (Math.hypot(dx, dy) || 1);
      return { x, y, tx: dx * unit, ty: dy * unit };
    };
  }
  function drawDragon(sh, swing, cols, rows, cw, ch, paint) {
    const L = sh.length, phase = sh.phase, at2 = pose(sh, swing);
    const grain = Math.min(cw, ch) / L;
    function line(x, y, dx, dy, sample) {
      x /= cw;
      y /= ch;
      dx /= cw;
      dy /= ch;
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
      let prev = -1;
      for (let k = 0; k <= steps; k++) {
        const t = k / steps, c = Math.floor(x + dx * t), r = Math.floor(y + dy * t);
        const i = r * cols + c;
        if (c >= 0 && r >= 0 && c < cols && r < rows && i !== prev) {
          sample(i, t);
          prev = i;
        }
      }
    }
    function stroke(f, side, part, start, a, b, end, radius, tip = 0, light = 0.8) {
      const size = Math.hypot(a[0] - start[0], a[1] - start[1]) + Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(end[0] - b[0], end[1] - b[1]);
      const steps = Math.max(3, Math.ceil(size * 2 / grain));
      for (let k = 0; k <= steps; k++) {
        const t = k / steps, u = 1 - t;
        const x = u * u * u * start[0] + 3 * t * u * u * a[0] + 3 * t * t * u * b[0] + t * t * t * end[0];
        const y = (u * u * u * start[1] + 3 * t * u * u * a[1] + 3 * t * t * u * b[1] + t * t * t * end[1]) * side;
        const dx = u * u * (a[0] - start[0]) + 2 * t * u * (b[0] - a[0]) + t * t * (end[0] - b[0]);
        const dy = (u * u * (a[1] - start[1]) + 2 * t * u * (b[1] - a[1]) + t * t * (end[1] - b[1])) * side;
        const w = (radius * u + tip * t) / (Math.hypot(dx, dy) || 1) * L;
        const wx = -(dy * f.tx + dx * f.ty) * w, wy = (dx * f.tx - dy * f.ty) * w;
        line(
          f.x + (f.tx * x - f.ty * y) * L - wx,
          f.y + (f.ty * x + f.tx * y) * L - wy,
          2 * wx,
          2 * wy,
          (i, v) => paint(i, part, light + 0.12 * t - 0.2 * Math.abs(v - 0.5))
        );
      }
    }
    const head = at2(0.065), tail = at2(0.814);
    const bank = clamp(sh.turn * 0.28, -0.25, 0.25);
    const flex = Math.min(swing, 1.2);
    const beat = phase - waveNumber * 0.814;
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const lag = beat - (2 - j) * 0.16;
        const spread = (0.079 - j * 0.033) * (1 + 0.25 * flex * sin(2 * lag - 0.6));
        const flick = 0.048 * flex * sin(lag - 0.45);
        const length = 0.17 - j * 0.016 - 2.5 * flick * flick;
        const root = [0, 3e-3];
        const a = [0.055, 4e-3 + spread * 0.22];
        const b = [0.099, spread * 1.18 - side * 0.019 * flex * sin(lag + 0.5)];
        const tip = [length, spread * 0.84 - side * flick];
        stroke(tail, side, Fin, root, a, b, tip, 0.024, 1e-3, 0.38 + j * 0.11);
        stroke(tail, side, j === 0 ? Gold : Skin, root, a, b, tip, 4e-3, 4e-4, 0.79);
      }
      for (const s of [0.205, 0.58]) {
        const f = at2(s), size = s < 0.3 ? 1 : 0.65;
        const span = size * (0.097 * (1 - side * bank) + 9e-3 * sin(phase - 8 * s) * swing);
        for (let j = 0; j < 3; j++) {
          const y = span * (1 - 0.21 * j);
          const root = [0.011 * j, 8e-3];
          const a = [size * (0.026 + 0.016 * j), y * 0.72];
          const b = [size * (0.068 + 0.013 * j), y * 0.86];
          const tip = [size * (0.167 - 0.017 * j), y];
          stroke(f, side, Fin, root, a, b, tip, size * 0.019, 6e-4, 0.36 + 0.11 * j);
          stroke(f, side, j === 0 ? Gold : Skin, root, a, b, tip, 3e-3 * size, 0, 0.74);
        }
      }
      for (let j = 0; j < 3; j++) {
        const f = at2(0.079 + j * 0.026), h = 0.062 - 9e-3 * j;
        stroke(f, side, Gold, [0, 0.018], [0.018, h], [0.042, h - 0.012], [0.072, h], 0.012, 0, 0.38 + 0.13 * j);
        stroke(f, side, Silk, [0, 0.019], [0.021, h - 9e-3], [0.049, h - 0.016], [0.069, h - 1e-3], 4e-3);
      }
    }
    const count = Math.ceil(2.6 / grain);
    for (let k = Math.ceil(0.857 * count); k >= 0; k--) {
      const s = k / count, f = at2(s), w = girth(s);
      const nx = -f.ty * w * L, ny = f.tx * w * L;
      const light = f.ty * 0.6 - f.tx * 0.8;
      const crest = 0.13 + 0.21 * (1 - s * 29 % 1) ** 2;
      line(f.x - nx, f.y - ny, nx * 2, ny * 2, (i, t) => {
        const v = 2 * t - 1, d = Math.abs(v);
        let part = Skin, tone = 0.68 - 0.52 * d * d + 0.22 * light * v;
        if (s > 0.093) {
          const row = d * 2.5, scallop = row % 1 - 0.5;
          const scale = (s * 46 + 0.5 * Math.floor(row) + scallop * scallop * 1.6) % 1;
          tone += 0.23 * (scale - 0.5);
          if (scale < 0.19) tone -= 0.14;
          if (d < crest || d > 0.83 && d < 0.93) {
            part = Gold;
            tone = d < crest ? 0.94 - 0.44 * d / crest : 0.42;
          }
        } else if (s < 0.025 && Math.abs(d - 0.48) < 0.16 && Math.abs(s - 0.013) < 5e-3) {
          part = Ink;
        } else if (s < 9e-3 || s > 0.032 && d < 0.27 && Math.abs(s - 0.067) + d * 0.048 < 0.017) {
          part = Gold;
        }
        paint(i, part, tone);
      });
    }
    for (const side of [-1, 1]) {
      stroke(head, side, Horn, [8e-3, 0.022], [0.038, 0.063], [0.074, 0.066], [0.119, 0.088], 8e-3, 6e-4);
      stroke(head, side, Horn, [0.031, 0.044], [0.038, 0.059], [0.034, 0.074], [0.048, 0.086], 5e-3, 6e-4);
      stroke(head, side, Horn, [0.067, 0.067], [0.076, 0.077], [0.071, 0.089], [0.084, 0.097], 4e-3, 4e-4);
      const ripple = phase * 0.84 + side * 0.65;
      const bow = flex * sin(ripple);
      const join = [0.049 + 9e-3 * bow, 0.115 + 0.017 * flex * sin(ripple - 1.4)];
      const slope = -7e-3 + 0.018 * flex * sin(ripple - 2.8);
      const curl = flex * sin(ripple - 4.4);
      stroke(
        head,
        side,
        Silk,
        [-0.051, 0.013],
        [-0.11 + 0.016 * bow, 0.078 + 9e-3 * bow],
        [join[0] - 0.073, join[1] - slope],
        join,
        4e-3,
        2e-3
      );
      stroke(
        head,
        side,
        Silk,
        join,
        [join[0] + 0.068, join[1] + slope * 0.068 / 0.073],
        [0.112, 0.152 + 0.033 * flex * sin(ripple - 3.4)],
        [0.165 - 0.016 * curl, 0.129 + 0.042 * curl],
        2e-3,
        2e-4
      );
      stroke(head, side, Gold, [-0.023, 0.011], [-9e-3, 0.01], [9e-3, 0.018], [0.021, 0.039], 5e-3, 2e-3);
      for (const [part, r] of [[Ink, 0.011], [Eye, 75e-4], [Ink, 3e-3]]) {
        if (r < grain * 0.8 && part === Ink) continue;
        const steps = Math.max(1, Math.ceil(2 * r / (grain * 0.5)));
        for (let k = 0; k <= steps; k++) {
          const off = -r + 2 * r * k / steps, h = r * Math.sqrt(Math.max(0, 1 - (off / r) ** 2));
          const x = -2e-3 - h, y = side * 0.024 + off;
          line(
            head.x + (x * head.tx - y * head.ty) * L,
            head.y + (x * head.ty + y * head.tx) * L,
            2 * h * head.tx * L,
            2 * h * head.ty * L,
            (i) => paint(i, part, 0.9)
          );
        }
      }
    }
  }
  var Skin, Fin, Gold, Eye, Ink, Horn, Silk, sin, waveNumber;
  var init_dragon = __esm({
    "../../../../../../../Downloads/Umbra/whales/src/dragon.ts"() {
      "use strict";
      init_math();
      Skin = 1;
      Fin = 3;
      Gold = 4;
      Eye = 5;
      Ink = 6;
      Horn = 8;
      Silk = 9;
      ({ sin } = Math);
      waveNumber = 12.5;
    }
  });

  // ../../../../../../../Downloads/Umbra/whales/src/dragon-ocean.mjs
  var ramps, ascii, hanzi, kanji, DragonOcean;
  var init_dragon_ocean = __esm({
    "../../../../../../../Downloads/Umbra/whales/src/dragon-ocean.mjs"() {
      "use strict";
      init_engine();
      init_dragon();
      ramps = {
        [Skin]: ["#112650", "#1c407f", "#27569b", "#3475b1", "#4394bf", "#58b5cb", "#7bd1d5", "#b0e8df"],
        [Fin]: ["#192e61", "#1f487a", "#206491", "#2887a9", "#40a5b8", "#6dbdbc", "#97d7ca", "#d5f0da"],
        [Gold]: ["#764025", "#9f562d", "#c17436", "#d89541", "#eda84a", "#f9c563", "#ffdb86", "#ffebaf"],
        [Horn]: ["#ba7939", "#c68943", "#d49651", "#e7ad57", "#efba66", "#f6ca75", "#ffda8e", "#ffe8b2"],
        [Silk]: ["#f9e2af", "#ffeabe", "#fff0c9"],
        [Eye]: ["#fff3b5"],
        [Ink]: ["#081631"]
      };
      ascii = { [Skin]: ":;t%SX8#@", [Fin]: "%;tS:", [Gold]: "@8%", [Eye]: "o", [Ink]: "#", [Horn]: "/|", [Silk]: "~'" };
      hanzi = { [Skin]: "\u6C34\u5DDD\u6C50\u6C99\u6D6A\u6D77\u6F6E\u6DF1", [Fin]: "\u9CCD", [Gold]: "\u80CC", [Eye]: "\u76EE", [Ink]: "\u9C57", [Horn]: "\u4E3F\u4E28", [Silk]: "\u4E36\u4E00" };
      kanji = { ...hanzi, [Skin]: "\u5C0F\u5DDD\u6C37\u6C38\u6CF3\u6D77\u6D6A\u6F6E\u6FE4", [Fin]: "\u9C2D", [Gold]: "\u9C57" };
      DragonOcean = class extends OceanEngine {
        constructor(canvas, ...args) {
          super(canvas, ...args);
          const renderer = this.renderer, ocean = this.world;
          const dragon = ocean.sharks.find((sh) => sh.kind === "dragon");
          if (!dragon) return;
          const mode = renderer.glyphMode ?? "kanji";
          const glyphs = mode === "kanji" ? kanji : mode === "hanzi" ? hanzi : ascii;
          const ctx = canvas.getContext("2d");
          const renderSea = renderer.render.bind(renderer);
          const otherAnimals = Object.create(ocean);
          const tiles = /* @__PURE__ */ new Map();
          const paths = /* @__PURE__ */ new Map();
          renderer.render = (world, dt) => {
            otherAnimals.sharks = world.sharks.filter((sh) => sh.kind !== "dragon");
            renderSea(otherAnimals, dt);
            const { cols, rows, cellWidth: cw, cellHeight: ch, dpr } = renderer;
            if (!cols || !rows) return;
            tiles.clear();
            paths.clear();
            for (const sh of world.sharks) {
              if (sh.kind !== "dragon") continue;
              drawDragon(sh, renderer.bodySwing, cols, rows, cw, ch, (i, part, level) => {
                tiles.set(i, part << 8 | Math.round(Math.min(1, Math.max(0, level)) * 255));
              });
            }
            ctx.save();
            if (mode === "blocks") ctx.setTransform(1, 0, 0, 1, 0, 0);
            else {
              ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
              ctx.font = `${mode === "ascii" ? 600 : 400} ${Math.round(ch * 0.76)}px ${getComputedStyle(canvas).fontFamily}`;
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
            }
            for (const [i, code] of tiles) {
              const part = code >> 8, light = (code & 255) / 255;
              const c = i % cols, r = Math.floor(i / cols);
              const ramp = ramps[part], color = ramp[Math.round(light * (ramp.length - 1))];
              if (mode === "blocks") {
                let path = paths.get(color);
                if (!path) paths.set(color, path = new Path2D());
                const x = Math.round(c * cw * dpr), y = Math.round(r * ch * dpr);
                path.rect(x, y, Math.round((c + 1) * cw * dpr) - x, Math.round((r + 1) * ch * dpr) - y);
              } else {
                const chars = glyphs[part];
                const glyph = chars[Math.round((1 - light) * (chars.length - 1))];
                const hide = part === Skin || part === Fin;
                if (mode !== "kanji") {
                  ctx.fillStyle = hide ? renderer.bodyColor(35 + light * 145) : "#182543";
                  ctx.fillRect(c * cw + 1, r * ch + 1, cw - 1, ch - 1);
                }
                ctx.fillStyle = !hide ? color : mode === "kanji" ? renderer.theme.skin[Math.round(light * 15)] : light > 0.6 ? "#15213a" : "#edf6ff";
                ctx.fillText(glyph, (c + 0.5) * cw, (r + 0.5) * ch + 1, cw - 1);
              }
            }
            for (const [color, path] of paths) {
              ctx.fillStyle = color;
              ctx.fill(path);
            }
            ctx.restore();
          };
          if (this.reducedMotion.matches) renderer.render(ocean, 0);
        }
      };
    }
  });

  // app-core.js
  var require_app_core = __commonJS({
    "app-core.js"() {
      init_dragon_ocean();
      var ALL_PAGE = document.documentElement.hasAttribute("data-all");
      var BLOCKS_PAGE = document.documentElement.hasAttribute("data-blocks");
      var STORAGE_KEY = ALL_PAGE ? "umbra:sharks-whales-all:v1" : "umbra:sharks-whales:v1";
      var SPECIES2 = [
        { kind: "whale", name: "Humpback", group: "whale", size: 1.05, zh: "\u5EA7\u5934\u9CB8" },
        { kind: "orca", name: "Orca", group: "whale", size: 0.92, zh: "\u864E\u9CB8" },
        { kind: "dragon", name: "Dragon", group: "shark", size: 2.6, zh: "\u9F99\u9C7C" },
        { kind: "greathammer", name: "Great hammerhead", group: "shark", size: 0.88, zh: "\u65E0\u6C9F\u53CC\u9AFB\u9CA8" },
        { kind: "tiger", name: "Tiger", group: "shark", size: 0.84, zh: "\u9F2C\u9CA8" },
        { kind: "hammerhead", name: "Hammerhead", group: "shark", size: 0.8, zh: "\u53CC\u9AFB\u9CA8" },
        { kind: "thresher", name: "Thresher", group: "shark", size: 0.8, zh: "\u957F\u5C3E\u9CA8" },
        { kind: "classic", name: "Reef", group: "shark", size: 0.78, zh: "\u771F\u9CA8" },
        { kind: "nurse", name: "Nurse", group: "shark", size: 0.76, zh: "\u94F0\u53E3\u9CA8" },
        { kind: "mako", name: "Mako", group: "shark", size: 0.72, zh: "\u5C16\u543B\u9CAD\u9CA8" },
        { kind: "zebra", name: "Zebra", group: "shark", size: 0.7, zh: "\u8C79\u7EB9\u9CA8" }
      ];
      var SPECIES_BY_KIND = new Map(SPECIES2.map((s) => [s.kind, s]));
      var ALL_KINDS = SPECIES2.map((s) => s.kind);
      var PRESETS = {
        all: ALL_KINDS,
        both: ["whale", "orca", "dragon", "greathammer", "tiger", "hammerhead", "thresher", "nurse", "mako"],
        whales: ["whale", "orca"],
        sharks: ["dragon", "greathammer", "tiger", "hammerhead", "thresher", "classic", "nurse", "mako", "zebra"]
      };
      var PRESET_LABELS = { all: "All animals", both: "All together", whales: "Whales", sharks: "Sharks" };
      var PRESET_ORDER = ALL_PAGE ? ["all", "whales", "sharks"] : ["both", "whales", "sharks"];
      var COLORS = [
        { name: "DeepSeek blue", value: "#4d6bfe" },
        { name: "Cyan", value: "#33c8cc" },
        { name: "Violet", value: "#8b5cf6" },
        { name: "Rose", value: "#e0608e" },
        { name: "Amber", value: "#e0892c" },
        { name: "Mint", value: "#3cb54a" }
      ];
      var SLIDERS = {
        motion: [
          { key: "speed", label: "Swimming speed", min: 0.1, max: 3, step: 0.05, fmt: (v) => v.toFixed(2) + "\xD7" },
          { key: "size", label: "Body size", min: 0.3, max: 2.5, step: 0.05, fmt: (v) => v.toFixed(2) + "\xD7" },
          { key: "bodySwing", label: "Body swing", min: 0, max: 3, step: 0.05, fmt: (v) => v.toFixed(2) },
          { key: "turnAgility", label: "Turning agility", min: 0.1, max: 3, step: 0.05, fmt: (v) => v.toFixed(2) },
          { key: "tailFrequency", label: "Tail-beat", min: 0.1, max: 5, step: 0.05, fmt: (v) => v.toFixed(2) }
        ],
        water: [
          { key: "fishCount", label: "Small fish", min: 0, max: 600, step: 10, fmt: (v) => String(Math.round(v)) },
          { key: "wake", label: "Wake strength", min: 0, max: 5, step: 0.05, fmt: (v) => v.toFixed(2) },
          { key: "gridOpacity", label: "Grid opacity", min: 0, max: 0.4, step: 0.01, fmt: (v) => v.toFixed(2) },
          { key: "gridScale", label: "Cell size", min: 0.6, max: 3, step: 0.1, fmt: (v) => v.toFixed(1) + "\xD7" }
        ]
      };
      var SLIDER_DEFS = [...SLIDERS.motion, ...SLIDERS.water];
      var SLIDER_BY_KEY = new Map(SLIDER_DEFS.map((d) => [d.key, d]));
      var REBUILD_KEYS = /* @__PURE__ */ new Set(["size", "fishCount", "gridScale"]);
      var GLYPH_CLASS = { ascii: "glyph-ascii", hanzi: "glyph-hanzi", kanji: "glyph-kanji", blocks: "glyph-ascii" };
      var clamp3 = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
      var narrow = window.matchMedia("(max-width: 700px)").matches;
      var prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
      function defaults() {
        return {
          version: 2,
          theme: prefersLight ? "light" : "dark",
          glyphMode: "ascii",
          color: "#4d6bfe",
          shimmer: false,
          opacity: 1,
          speed: 0.65,
          size: ALL_PAGE ? 1.15 : 1,
          bodySwing: 0.8,
          turnAgility: 0.7,
          tailFrequency: 0.8,
          fishCount: 170,
          wake: 1,
          gridOpacity: 0.05,
          gridScale: 1,
          species: [
            ...ALL_PAGE ? ALL_KINDS : narrow ? ["whale", "orca", "tiger", "mako"] : PRESETS.both
          ]
        };
      }
      function orderSpecies(kinds) {
        const want = new Set(kinds);
        return SPECIES2.filter((s) => want.has(s.kind)).map((s) => s.kind);
      }
      function load() {
        const base = defaults();
        try {
          const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
          if (!raw || typeof raw !== "object") return base;
          if (raw.theme === "dark" || raw.theme === "light") base.theme = raw.theme;
          if (raw.glyphMode === "ascii" || raw.glyphMode === "hanzi" || raw.glyphMode === "kanji") base.glyphMode = raw.glyphMode;
          if (typeof raw.color === "string" && /^#[0-9a-f]{6}$/i.test(raw.color)) base.color = raw.color.toLowerCase();
          if (typeof raw.shimmer === "boolean") base.shimmer = raw.shimmer;
          if (Array.isArray(raw.species)) {
            let kinds = orderSpecies(raw.species.filter((k) => typeof k === "string" && SPECIES_BY_KIND.has(k)));
            if (raw.version !== 2 && kinds.length && !kinds.includes("dragon")) {
              const oldBoth = ["whale", "orca", "greathammer", "tiger", "hammerhead", "thresher", "nurse", "mako"];
              const oldSharks = ["greathammer", "tiger", "hammerhead", "thresher", "classic", "nurse", "mako", "zebra"];
              const oldAll = [...oldBoth, "classic", "zebra"];
              const same = (old) => old.length === kinds.length && old.every((k) => kinds.includes(k));
              if (same(oldBoth)) kinds = orderSpecies(PRESETS.both);
              else if (same(oldSharks) || same(oldAll)) kinds = orderSpecies([...kinds, "dragon"]);
            }
            if (kinds.length) base.species = kinds;
          }
          for (const def of SLIDER_DEFS) {
            const v = raw[def.key];
            if (typeof v === "number" && Number.isFinite(v)) base[def.key] = clamp3(v, def.min, def.max);
          }
        } catch {
        }
        if (ALL_PAGE) base.species = [...ALL_KINDS];
        return base;
      }
      function save() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
        }
      }
      var state = load();
      var canvas = document.getElementById("ocean");
      var engine = null;
      var rebuildTimer = 0;
      function cast() {
        return state.species.map((kind) => ({
          kind,
          size: SPECIES_BY_KIND.get(kind).size * state.size
        }));
      }
      function createEngine() {
        rebuildTimer = 0;
        if (engine) {
          engine.destroy();
          engine = null;
        }
        const glyphMode = BLOCKS_PAGE ? "blocks" : state.glyphMode;
        canvas.className = GLYPH_CLASS[glyphMode];
        canvas.style.opacity = String(state.opacity);
        engine = new DragonOcean(
          canvas,
          cast(),
          state.speed,
          state.theme === "dark",
          state.gridScale,
          state.gridOpacity,
          state.fishCount,
          state.wake,
          state.color,
          glyphMode,
          state.shimmer,
          "primary",
          state.bodySwing,
          state.turnAgility,
          state.tailFrequency
        );
      }
      function rebuildSoon() {
        clearTimeout(rebuildTimer);
        rebuildTimer = window.setTimeout(createEngine, 90);
      }
      function applyLive() {
        document.documentElement.dataset.theme = state.theme;
        if (!engine) return;
        canvas.style.opacity = String(state.opacity);
        engine.setAppearance(
          state.speed,
          state.theme === "dark",
          state.gridOpacity,
          state.wake,
          state.color,
          state.shimmer,
          "primary",
          state.bodySwing,
          state.turnAgility,
          state.tailFrequency
        );
      }
      var panel = document.getElementById("panel");
      var panelBtn = document.getElementById("panelBtn");
      var themeBtn = document.getElementById("themeBtn");
      var castCount = document.getElementById("castCount");
      var speciesChips = document.getElementById("speciesChips");
      var presetsHost = document.getElementById("presets");
      var swatchesHost = document.getElementById("swatches");
      var motionRows = document.getElementById("motionRows");
      var waterRows = document.getElementById("waterRows");
      function buildSliderRow(def) {
        const row = document.createElement("div");
        row.className = "row";
        const label = document.createElement("label");
        label.className = "row-label";
        label.htmlFor = "ctl-" + def.key;
        label.textContent = def.label;
        const out = document.createElement("output");
        out.className = "row-value";
        out.htmlFor = "ctl-" + def.key;
        const input = document.createElement("input");
        input.type = "range";
        input.id = "ctl-" + def.key;
        input.dataset.key = def.key;
        input.min = String(def.min);
        input.max = String(def.max);
        input.step = String(def.step);
        input.addEventListener("input", () => set(def.key, Number(input.value)));
        row.append(label, out, input);
        return row;
      }
      for (const def of SLIDERS.motion) motionRows.append(buildSliderRow(def));
      for (const def of SLIDERS.water) waterRows.append(buildSliderRow(def));
      var chipButtons = /* @__PURE__ */ new Map();
      for (const sp of SPECIES2) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip species";
        chip.dataset.kind = sp.kind;
        chip.textContent = sp.name;
        chip.title = sp.name + " \xB7 " + sp.zh;
        chip.setAttribute("aria-pressed", "false");
        chip.addEventListener("click", () => toggleSpecies(sp.kind));
        speciesChips.append(chip);
        chipButtons.set(sp.kind, chip);
      }
      function toggleSpecies(kind) {
        const next = new Set(state.species);
        if (next.has(kind)) next.delete(kind);
        else next.add(kind);
        if (next.size === 0) return;
        set("species", orderSpecies([...next]));
      }
      var presetButtons = /* @__PURE__ */ new Map();
      for (const name of PRESET_ORDER) {
        const kinds = PRESETS[name];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip";
        btn.dataset.preset = name;
        btn.textContent = PRESET_LABELS[name];
        btn.setAttribute("aria-pressed", "false");
        btn.addEventListener("click", () => {
          set("species", orderSpecies([...narrow && name === "both" ? ["whale", "orca", "tiger", "mako"] : kinds]));
        });
        presetsHost.append(btn);
        presetButtons.set(name, btn);
      }
      var swatchButtons = [];
      for (const c of COLORS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "swatch";
        btn.style.background = c.value;
        btn.dataset.color = c.value;
        btn.title = c.name;
        btn.setAttribute("aria-label", c.name);
        btn.setAttribute("aria-pressed", "false");
        btn.addEventListener("click", () => set("color", c.value));
        swatchesHost.append(btn);
        swatchButtons.push(btn);
      }
      var customColor = document.createElement("input");
      customColor.type = "color";
      customColor.className = "swatch swatch--custom";
      customColor.title = "Custom colour";
      customColor.setAttribute("aria-label", "Custom colour");
      customColor.setAttribute("aria-pressed", "false");
      customColor.addEventListener("input", () => set("color", customColor.value.toLowerCase()));
      swatchesHost.append(customColor);
      for (const seg of document.querySelectorAll("[data-seg]")) {
        seg.addEventListener("click", (e) => {
          const btn = e.target.closest("button");
          if (btn) set(seg.dataset.seg, btn.dataset.value);
        });
      }
      document.querySelectorAll("[data-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.dataset.toggle;
          set(key, !state[key]);
        });
      });
      function set(key, value) {
        if (key === "species") {
          if (value.length === state.species.length && value.every((k, i) => k === state.species[i])) return;
          state.species = value;
        } else if (key === "glyphMode") {
          if (state.glyphMode === value) return;
          state.glyphMode = value;
          save();
          syncControls();
          rebuildSoon();
          return;
        } else {
          const def = SLIDER_BY_KEY.get(key);
          if (def) value = clamp3(value, def.min, def.max);
          if (state[key] === value) return;
          state[key] = value;
        }
        save();
        syncControls();
        if (key === "species" || REBUILD_KEYS.has(key)) rebuildSoon();
        else applyLive();
      }
      function syncControls() {
        document.documentElement.dataset.theme = state.theme;
        for (const def of SLIDER_DEFS) {
          const input = document.getElementById("ctl-" + def.key);
          input.value = String(state[def.key]);
          input.closest(".row").querySelector("output").textContent = def.fmt(state[def.key]);
        }
        for (const seg of document.querySelectorAll("[data-seg]")) {
          const current3 = state[seg.dataset.seg];
          seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === current3)));
        }
        for (const [key, btn] of chipButtons) {
          btn.setAttribute("aria-pressed", String(state.species.includes(key)));
        }
        const current2 = new Set(state.species);
        for (const [name, btn] of presetButtons) {
          const kinds = narrow && name === "both" ? ["whale", "orca", "tiger", "mako"] : PRESETS[name];
          const on = kinds.length === current2.size && kinds.every((k) => current2.has(k));
          btn.setAttribute("aria-pressed", String(on));
        }
        for (const btn of swatchButtons) {
          btn.setAttribute("aria-pressed", String(btn.dataset.color === state.color));
        }
        const custom = COLORS.every((c) => c.value !== state.color);
        customColor.value = state.color;
        customColor.setAttribute("aria-pressed", String(custom));
        customColor.style.background = custom ? state.color : "conic-gradient(#e0608e,#e0892c,#3cb54a,#33c8cc,#4d6bfe,#8b5cf6,#e0608e)";
        const toggle = document.querySelector('[data-toggle="shimmer"]');
        toggle.setAttribute("aria-checked", String(state.shimmer));
        const whales = state.species.filter((k) => SPECIES_BY_KIND.get(k).group === "whale").length;
        const sharks = state.species.length - whales;
        const parts = [];
        if (whales) parts.push(whales + (whales === 1 ? " whale" : " whales"));
        if (sharks) parts.push(sharks + (sharks === 1 ? " shark" : " sharks"));
        castCount.textContent = parts.join(" \xB7 ") + " in the water";
        themeBtn.textContent = state.theme === "dark" ? "Day mode" : "Night mode";
      }
      function setPanel(open) {
        panel.dataset.open = String(open);
        panel.inert = !open;
        panelBtn.setAttribute("aria-expanded", String(open));
      }
      panelBtn.addEventListener("click", () => setPanel(panel.dataset.open !== "true"));
      document.getElementById("panelClose").addEventListener("click", () => setPanel(false));
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setPanel(false);
      });
      panel.addEventListener("pointerdown", (e) => e.stopPropagation());
      themeBtn.addEventListener("click", () => set("theme", state.theme === "dark" ? "light" : "dark"));
      document.getElementById("resetBtn").addEventListener("click", () => {
        const fresh = defaults();
        const keepTheme = state.theme;
        Object.assign(state, fresh, { theme: keepTheme });
        save();
        syncControls();
        applyLive();
        createEngine();
      });
      syncControls();
      createEngine();
    }
  });

  // app-wallpaper.js
  var require_app_wallpaper = __commonJS({
    "app-wallpaper.js"() {
      var import_app_core = __toESM(require_app_core());
    }
  });
  require_app_wallpaper();
})();
