export const INK = "#07080F", RED = "#E8382C", ORANGE = "#FF8F2B", BLUE = "#1F4BFF", CREAM = "#FFF0DC";

/** One colour. Its dots start at `at` and have merged into a solid by `at + blend`. */
export type Band = { color: string; at: number; blend: number };

type Options = {
  w: number;
  h: number;
  /** Distance between grid lines the dots sit on. A divisor of 24 keeps them on the page grid. */
  p: number;
  bands: Band[];
  /** Where the last colour thins out again. Leave it out to end in a solid. */
  end?: { at: number; blend: number };
  /** How far along the bands a point is. */
  field: (x: number, y: number) => number;
  /** 0 to 1, shrinks every dot at a point. */
  mask?: (x: number, y: number) => number;
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };

/** A 45 degree halftone screen as an SVG: each colour is a set of dots that grow until they join. */
export function halftone({ w, h, p, bands, end, field, mask }: Options) {
  const cols = Math.floor(w / p) + 3, rows = Math.floor(h / p) + 3, full = p * 1.12;
  const ramp = (t: number, at: number, blend: number) => clamp((t - at) / blend) ** 0.85;

  // radius of every colour at every point of the screen, with a margin of one point around the edges
  const radius = bands.map(() => new Float32Array(cols * rows));
  for (let j = 0; j < rows; j++) for (let i = (j % 2); i < cols; i += 2) {
    const x = (i - 1) * p, y = (j - 1) * p, t = field(x, y), m = mask ? clamp(mask(x, y)) : 1;
    if (!(m > 0) || Number.isNaN(t)) continue;
    bands.forEach((b, k) => {
      const next = bands[k + 1];
      if (next && t > next.at + next.blend) return; // covered by the next colour from here on
      const tail = end && k === bands.length - 1 ? 1 - clamp((t - end.at) / end.blend) ** (1 / 0.85) : 1;
      radius[k][j * cols + i] = full * Math.min(ramp(t, b.at, b.blend), tail) * m;
    });
  }
  // a dot is hidden under a dot of the next colour that is as large or fills its square of the screen, or when that colour is solid all around it
  const hidden = (k: number, i: number, j: number) => {
    const next = radius[k + 1];
    if (!next) return false;
    if (next[j * cols + i] >= Math.min(p, radius[k][j * cols + i])) return true;
    for (const [a, b] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) {
      const c = i + a, r = j + b;
      if (c >= 0 && r >= 0 && c < cols && r < rows && next[r * cols + c] < p) return false;
    }
    return true;
  };

  const groups = bands.map((b, k) => {
    const sizes = new Map<number, string[]>();
    for (let j = 0; j < rows; j++) {
      let last: Record<number, number> = {};
      for (let i = j % 2; i < cols; i += 2) {
        const d = Math.round(radius[k][j * cols + i] * 10) / 5;
        if (d < 0.8 || hidden(k, i, j)) continue;
        const list = sizes.get(d) ?? sizes.set(d, []).get(d)!, x = (i - 1) * p, y = (j - 1) * p;
        list.push(last[d] === undefined ? `M${x} ${y}h0` : `m${x - last[d]} 0h0`);
        last[d] = x;
      }
    }
    const paths = [...sizes].sort((a, z) => a[0] - z[0]).map(([d, m]) => `<path stroke-width="${d}" d="${m.join("")}"/>`);
    return `<g stroke="${b.color}">${paths.join("")}</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round">${groups.join("")}</svg>`;
}

/** The four colours in the order they always appear, over a length of 1. */
export const spectrum: { bands: Band[]; end: { at: number; blend: number } } = {
  bands: [
    { color: BLUE, at: 0, blend: 0.16 },
    { color: INK, at: 0.17, blend: 0.14 },
    { color: RED, at: 0.32, blend: 0.16 },
    { color: ORANGE, at: 0.49, blend: 0.18 },
  ],
  end: { at: 0.66, blend: 0.34 },
};
