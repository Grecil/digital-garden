import { clamp, smooth } from "./halftone";

type V = [number, number, number];
const len = Math.hypot;
const norm = (v: V): V => { const l = len(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Upright cylinder with rounded edges, around the y axis. */
export const cylinder = ([x, y, z]: V, r: number, half: number, round: number) => {
  const dx = len(x, z) - r + round, dy = Math.abs(y) - half + round;
  return Math.min(Math.max(dx, dy), 0) + len(Math.max(dx, 0), Math.max(dy, 0)) - round;
};
export const box = ([x, y, z]: V, a: number, b: number, c: number, round: number) => {
  const dx = Math.abs(x) - a + round, dy = Math.abs(y) - b + round, dz = Math.abs(z) - c + round;
  return Math.min(Math.max(dx, dy, dz), 0) + len(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) - round;
};

/**
 * Lights a shape standing on the floor (y = 0) and returns how dark each point is, from 0 to 1.
 * A flat side gets one even tone, and two sides meet in a hard edge. `swell` lights it as if it were bent outwards, so the tones run into each other.
 */
export function shade(shape: (p: V) => number, o: { w: number; h: number; eye: V; at: V; zoom: number; light: V; swell?: (p: V) => V }) {
  const f = norm([o.at[0] - o.eye[0], o.at[1] - o.eye[1], o.at[2] - o.eye[2]]), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), L = norm(o.light);
  const march = (from: V, d: V, far: number) => { let t = 0.02; for (let i = 0; i < 160 && t < far; i++) { const s = shape([from[0] + d[0] * t, from[1] + d[1] * t, from[2] + d[2] * t]); if (s < 0.002) return t; t += s * 0.9; } return Infinity; };
  const shadow = (p: V) => { let t = 0.05, k = 1; for (let i = 0; i < 60 && t < 9; i++) { const s = shape([p[0] + L[0] * t, p[1] + L[1] * t, p[2] + L[2] * t]); k = Math.min(k, (6 * s) / t); if (k < 0.01) return 0; t += clamp(s, 0.03, 0.3); } return smooth(k); };
  return (x: number, y: number) => {
    const a = (x - o.w / 2) / o.h / o.zoom, b = (o.h / 2 - y) / o.h / o.zoom;
    const d = norm([f[0] + r[0] * a + u[0] * b, f[1] + r[1] * a + u[1] * b, f[2] + r[2] * a + u[2] * b]);
    const t = march(o.eye, d, 40), floor = d[1] < 0 ? -o.eye[1] / d[1] : Infinity;
    if (t < floor) {
      const p: V = [o.eye[0] + d[0] * t, o.eye[1] + d[1] * t, o.eye[2] + d[2] * t], e = 0.004;
      const n = norm([shape([p[0] + e, p[1], p[2]]) - shape([p[0] - e, p[1], p[2]]), shape([p[0], p[1] + e, p[2]]) - shape([p[0], p[1] - e, p[2]]), shape([p[0], p[1], p[2] + e]) - shape([p[0], p[1], p[2] - e])]);
      const facing = dot(n, L), open = shadow([p[0] + n[0] * 0.02, p[1] + n[1] * 0.02, p[2] + n[2] * 0.02]), top = 0.1 * Math.max(0, n[1]);
      if (o.swell) {
        const s = o.swell(p), lit = Math.max(0, (dot(norm([n[0] + s[0], n[1] + s[1], n[2] + s[2]]), L) + 0.3) / 1.3);
        return { dark: 1 - 0.86 * clamp(0.02 + 1.05 * lit * (facing > 0.05 ? 0.25 + 0.75 * open : 1) + 2.5 * top), hit: true };
      }
      return { dark: 1 - clamp(0.1 + 0.95 * Math.max(0, facing) * open + top), hit: true };
    }
    if (floor < 40) { const p: V = [o.eye[0] + d[0] * floor, 0, o.eye[2] + d[2] * floor]; return { dark: 1 - shadow(p), hit: false }; }
    return { dark: 0, hit: false };
  };
}
