import type { Day } from "./github";

/** Each shape gives every particle a home: x, y, z, brightness, and whether it is a survivor (drawn in red). */
export type Shape = Float32Array;
export const STRIDE = 5;

export function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The artwork, sampled into points by scripts/samurai-points.mjs. Centred on the samurai. */
export function samurai(raw: Uint16Array, count: number): Shape {
  const out = new Float32Array(count * STRIDE);
  const r = random(3);
  for (let i = 0; i < count; i++) {
    const u = raw[i * 3] / 65535;
    const v = raw[i * 3 + 1] / 65535;
    out[i * STRIDE] = (u - 0.777) * 10.2;
    out[i * STRIDE + 1] = (0.56 - v) * 3.41;
    // Relief: the figure bulges forward, the field stays flat
    const near = Math.max(0, 1 - Math.hypot((u - 0.765) / 0.075, (v - 0.64) / 0.2));
    out[i * STRIDE + 2] = near * 0.55 + (r() - 0.5) * 0.05;
    out[i * STRIDE + 3] = raw[i * 3 + 2] / 65535;
  }
  return out;
}

/** Many random strategies fan out from one point. Only one of them survives. */
export function walks(count: number): Shape {
  const LINES = 90;
  const STEPS = 160;
  const r = random(21);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28318 * r());
  const paths = Array.from({ length: LINES }, (_, k) => {
    const y = [0];
    for (let s = 1; s <= STEPS; s++) y.push(y[s - 1] + gauss() * 0.088 + (k === 0 ? 0.0118 : 0));
    return y;
  });
  const out = new Float32Array(count * STRIDE);
  for (let i = 0; i < count; i++) {
    const survivor = i % 14 === 0;
    const line = survivor ? 0 : 1 + Math.floor(r() * (LINES - 1));
    const t = r() * STEPS;
    const s = Math.min(Math.floor(t), STEPS - 1);
    const y = paths[line][s] + (paths[line][s + 1] - paths[line][s]) * (t - s);
    const thick = survivor ? 0.022 : 0.006;
    out[i * STRIDE] = (t / STEPS - 0.5) * 7.6;
    out[i * STRIDE + 1] = y * 0.86 - 0.25 + (r() - 0.5) * thick;
    out[i * STRIDE + 2] = survivor ? 0.25 : ((line / LINES) - 0.5) * 1.6;
    out[i * STRIDE + 3] = survivor ? 1 : 0.2 + r() * 0.35;
    out[i * STRIDE + 4] = survivor ? 1 : 0;
  }
  return out;
}

/** Bisphenol A, an endocrine disruptor: the kind of molecule the Tox21 assays screen for. */
export function molecule(count: number): Shape {
  type Atom = { p: [number, number, number]; size: number; oxygen?: boolean };
  const atoms: Atom[] = [];
  const bonds: [number, number][] = [];
  const add = (x: number, y: number, z: number, size = 0.2, oxygen = false) => atoms.push({ p: [x, y, z], size, oxygen }) - 1;
  const L = 0.72;
  const centre = add(0, 0.35, 0);
  bonds.push([centre, add(-0.34, 0.92, 0.42, 0.17)], [centre, add(0.34, 0.92, -0.42, 0.17)]);
  for (const side of [-1, 1]) {
    const cx = side * 1.32;
    const cy = -0.17;
    const start = side < 0 ? 0.39 : Math.PI - 0.39;
    const ring: number[] = [];
    for (let k = 0; k < 6; k++) {
      const a = start + (k * Math.PI) / 3;
      const lean = Math.sin(a - start) * L * 0.5 * side;
      ring.push(add(cx + Math.cos(a) * L, cy + Math.sin(a) * L * 0.9, lean));
    }
    ring.forEach((id, k) => bonds.push([id, ring[(k + 1) % 6]]));
    bonds.push([centre, ring[0]]);
    const far = atoms[ring[3]].p;
    const o = add(far[0] + side * 0.62, far[1] - 0.26, far[2], 0.24, true);
    bonds.push([ring[3], o], [o, add(far[0] + side * 1.0, far[1] + 0.08, far[2] + 0.1, 0.11)]);
  }
  const r = random(5);
  const out = new Float32Array(count * STRIDE);
  for (let i = 0; i < count; i++) {
    const j = i * STRIDE;
    if (r() < 0.66) {
      const atom = atoms[Math.floor(r() * atoms.length)];
      const th = r() * 6.28318;
      const c = r() * 2 - 1;
      const s = Math.sqrt(1 - c * c);
      const n = [s * Math.cos(th), s * Math.sin(th), c];
      for (let k = 0; k < 3; k++) out[j + k] = atom.p[k] + n[k] * atom.size;
      out[j + 3] = 0.25 + 0.75 * Math.max(0, n[0] * -0.4 + n[1] * 0.6 + n[2] * 0.7);
      out[j + 4] = atom.oxygen ? 1 : 0;
    } else {
      const [a, b] = bonds[Math.floor(r() * bonds.length)];
      const t = r();
      const th = r() * 6.28318;
      for (let k = 0; k < 3; k++) out[j + k] = atoms[a].p[k] + (atoms[b].p[k] - atoms[a].p[k]) * t;
      out[j] += Math.cos(th) * 0.035;
      out[j + 1] += Math.sin(th) * 0.035;
      out[j + 3] = 0.34;
    }
  }
  return out;
}

/** The real contribution calendar as a mountain range: weeks run left to right, weekdays run front to back. */
export function terrain(days: Day[], count: number): Shape {
  const first = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const weeks = Math.ceil((days.length + first) / 7);
  const top = Math.max(...days.map((d) => d.count));
  const height = (w: number, d: number) => {
    const day = days[Math.max(0, Math.min(days.length - 1, Math.round(w) * 7 + Math.round(d) - first))];
    return Math.sqrt(day.count / top);
  };
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const sample = (w: number, d: number) => {
    const w0 = Math.floor(w);
    const d0 = Math.floor(d);
    const fw = smooth(w - w0);
    const fd = smooth(d - d0);
    const w1 = Math.min(w0 + 1, weeks - 1);
    const d1 = Math.min(d0 + 1, 6);
    return (height(w0, d0) * (1 - fw) + height(w1, d0) * fw) * (1 - fd) + (height(w0, d1) * (1 - fw) + height(w1, d1) * fw) * fd;
  };
  const busiest = days.reduce((a, b, i) => (b.count > days[a].count ? i : a), 0) + first;
  const peak = [Math.floor(busiest / 7), busiest % 7];
  const r = random(11);
  const out = new Float32Array(count * STRIDE);
  for (let i = 0; i < count; i++) {
    // Points ride along contour-like ridges, one per half weekday, so the slopes read as lines
    const w = r() * (weeks - 1.001);
    const d = Math.min(Math.round(r() * 24) / 4, 5.999);
    const h = sample(w, d);
    const j = i * STRIDE;
    out[j] = (w / (weeks - 1) - 0.5) * 8.4;
    out[j + 1] = h * 1.5 - 0.75;
    out[j + 2] = (d / 6 - 0.5) * 3.4;
    out[j + 3] = 0.14 + h * 0.86;
    out[j + 4] = Math.hypot(w - peak[0], (d - peak[1]) * 0.8) < 0.95 && h > 0.35 ? 1 : 0;
  }
  return out;
}
