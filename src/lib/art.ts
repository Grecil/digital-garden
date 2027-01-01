import { BLUE, INK, ORANGE, RED, clamp, halftone, smooth, spectrum, type Band } from "./halftone";
import { box, cylinder, shade } from "./solid";

/*
 * Every halftone on the site, except the covers of posts, which are in cover.ts. Each one is drawn at build time and served from /art/<name>.svg.
 * Dots sit 6px apart in most of them, so they line up with the 24px page grid.
 */

type Field = (x: number, y: number) => number;
const { bands, end } = spectrum;
const wrap = (v: number) => v - Math.floor(v);

/** The cover of the 404 page: a sheet of paper with a cut corner is missing at x, y, and the bands echo its outline. */
export const missing = (w: number, h: number, x: number, y: number) => {
  const sheet = [[x, y], [x + 96, y], [x + 144, y + 48], [x + 144, y + 192], [x, y + 192]];
  const distance = (px: number, py: number) => Math.min(...sheet.map(([ax, ay], i) => {
    const [bx, by] = sheet[(i + 1) % sheet.length], dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy));
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }));
  const svg = halftone({ w, h, p: 6, bands, end, field: (px, py) => wrap(0.66 - distance(px, py) / 130) });
  const hole = `M0 0h${w}v${h}H0zM${sheet.map((p) => p.join(" ")).join("L")}z`;
  return svg.replace(">", `><clipPath id="c"><path clip-rule="evenodd" d="${hole}"/></clipPath><g clip-path="url(#c)">`).replace("</svg>", "</g></svg>");
};

// ---------------------------------------------------------------- Home page
/** A band that bends along y = f(x), as wide as `size`. */
const along = (f: (x: number) => number, slope: (x: number) => number, size: number): Field => (x, y) => (y - f(x)) / Math.hypot(1, slope(x)) / size;
const arc = (cx: number, cy: number, r: number, size: number): Field => (x, y) => (Math.hypot(x - cx, y - cy) - r) / size;

/** The home page on a wide window. `flat` is how steep the band still is at the right end. */
const wide = (w: number, h: number, flat: number) => {
  // steeper up to 740, then flatter again, so the band leaves through the right edge on wide screens too
  const top = 740, slope = (x: number) => (x < top ? 0.25 + 0.00126 * x : Math.max(flat, 1.1824 - 0.0011 * (x - top)));
  const heights = [-372];
  for (let x = 1; x <= w + 12; x++) heights[x] = heights[x - 1] + slope(x - 0.5);
  const f = (x: number) => (x < 0 ? -372 + 0.25 * x : heights[x]);
  return halftone({ w, h, p: 6, bands, end, field: along(f, slope, 330), mask: (x) => (w - x) / 90 });
};

// The page ends in solid ink. Both files repeat sideways without a seam, so they fit any width.
const horizon = (w: number, h: number, s: number) => {
  const b: Band[] = [{ color: ORANGE, at: 0, blend: 120 * s }, { color: RED, at: 118 * s, blend: 84 * s }, { color: INK, at: 206 * s, blend: 84 * s }], turn = (2 * Math.PI) / w;
  return halftone({ w, h, p: 6, bands: b, field: (x, y) => y - (41 + 26 * Math.sin(x * turn) + 13 * Math.sin(3 * x * turn + 1)) * s });
};

// blue starts early, so it stays a full band in the dark theme, where the ink one is the colour of the page
const strip = (w: number) => halftone({ w, h: 12, p: 3, bands: [{ ...bands[0], at: -0.3 }, ...bands.slice(1)], end, field: (x) => (w - x) / (w - 6) });

// ---------------------------------------------------------------- Projects
type V = [number, number, number];
// both reach below the floor, so their bottom edge is cut clean
const stack = (p: V) => Math.min(cylinder(p, 1.12, 0.6, 0.012), ...[0.99, 1.67].map((y) => cylinder([p[0], p[1] - y, p[2]], 1.12, 0.29, 0.012)));
const safe = (p: V) => {
  const c = Math.cos(0.5), n = Math.sin(0.5), q: V = [p[0] * c + p[2] * n, p[1] - 1, p[2] * c - p[0] * n]; // turned a little to the left
  const front = q[2] - 0.92, r = Math.hypot(q[0] + 0.22, q[1]);
  // carved into the front: the gap around the door, and a ring for the dial
  const door = Math.abs(Math.max(Math.abs(q[0]) - 0.95, Math.abs(q[1]) - 0.79)) - 0.04, ring = Math.abs(r - 0.5) - 0.045;
  const body = Math.max(box([q[0], q[1] + 0.5, q[2]], 1.16, 1.5, 0.92, 0.03), -Math.max(Math.min(door, ring), -front - 0.14));
  const knob = cylinder([q[0] + 0.22, front, q[1]], 0.24, 0.2, 0.03);
  const handle = box([q[0] - 0.62, q[1], front], 0.09, 0.42, 0.2, 0.04);
  return Math.min(body, knob, handle);
};
/** An object and the shadow it throws to the right, which has faded out 120px after `from`. */
const project = (shape: (p: V) => number, from: number, view: { eye: V; at: V; zoom: number; light: V; swell?: (p: V) => V }) => {
  const w = 480, h = 216, p = 3, look = shade(shape, { w, h, ...view }), seen = new Map<number, { dark: number; hit: boolean }>();
  const at = (x: number, y: number) => {
    const key = y * 9999 + x;
    let v = seen.get(key);
    if (!v) {
      // average the light over the area of the dot
      const own = look(x, y), near = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b]) => look(x + (a * p) / 2, y + (b * p) / 2)).filter((n) => n.hit === own.hit);
      seen.set(key, (v = { hit: own.hit, dark: (own.dark * 2 + near.reduce((s, n) => s + n.dark, 0)) / (2 + near.length) }));
    }
    return v;
  };
  // a softer orange behind the lit side. Around the edge it shows only where the light falls.
  const edge = (x: number, y: number) => [[-p, -p], [p, -p], [-p, p], [p, p]].some(([a, b]) => !at(x + a, y + b).hit);
  const fill = halftone({ w, h, p, bands: [{ color: "#FFC68C", at: 0, blend: 0.1 }], field: (x, y) => (at(x, y).hit && at(x, y).dark < 0.45 ? 1 : -1), mask: (x, y) => { const dot = clamp(at(x, y).dark / 0.34) ** 0.85; return edge(x, y) ? Math.min(0.9, 1 + (dot - 1) * smooth((dot - 0.35) / 0.3)) : 1; } });
  const object = halftone({ w, h, p, bands: [{ color: ORANGE, at: 0, blend: 0.34 }, { color: RED, at: 0.35, blend: 0.29 }, { color: INK, at: 0.64, blend: 0.32 }], field: (x, y) => (at(x, y).hit ? at(x, y).dark : -1) });
  const shadow = halftone({ w, h, p, bands: [{ color: BLUE, at: 0.05, blend: 0.9 }], field: (x, y) => (at(x, y).hit ? -1 : at(x, y).dark * (1 - smooth((x - from) / 120))) });
  const inside = (svg: string) => svg.slice(svg.indexOf(">") + 1).replace("</svg>", "");
  return shadow.replace("</svg>", `${inside(fill)}${inside(object)}</svg>`);
};

export const art: Record<string, () => string> = {
  "hero-wide": () => wide(1920, 1320, 0.5),
  "hero-ultrawide": () => wide(2808, 1440, 0.25), // up to 5120px
  "hero-tablet": () => halftone({ w: 624, h: 672, p: 6, bands, end, field: along((x) => -430 + 0.6 * x + 0.0004 * x * x, (x) => 0.6 + 0.0008 * x, 330) }),
  "hero-tablet-small": () => halftone({ w: 480, h: 528, p: 6, bands, end, field: along((x) => -372 + 0.7 * x + 0.0005 * x * x, (x) => 0.7 + 0.001 * x, 258) }),
  "hero-large": () => halftone({ w: 720, h: 432, p: 6, bands, end, field: arc(-150, -600, 780, 262) }),
  "hero-phone": () => halftone({ w: 480, h: 408, p: 6, bands, end, field: arc(-70, -330, 486, 262) }),
  horizon: () => horizon(1536, 312, 0.8),
  "horizon-phone": () => horizon(768, 240, 0.62),
  card: () => halftone({ w: 1200, h: 630, p: 7.5, bands, end, field: along((x) => -560 + 0.25 * x + 0.00063 * x * x, (x) => 0.25 + 0.00126 * x, 330) }),
  divider: () => halftone({ w: 240, h: 24, p: 6, bands: [{ color: ORANGE, at: 0, blend: 1 }], field: (x, y) => (y < 3 || y > 21 ? -1 : 0.5 * smooth(1 - Math.abs(x - 120) / 122) * (1 - Math.abs(y - 12) / 26)) }),
  // beside each section of a post
  strip: () => strip(144),
  "strip-phone": () => strip(96),
  pgpuzzles: () => project(stack, 150, { eye: [0.3, 8.4, 15], at: [2.1225, 0.83, 0], zoom: 5.444, light: [-0.85, 0.72, 0.42] }),
  vault: () => project(safe, 200, { eye: [-0.044, 7, 15], at: [1.716, 0.83, 0], zoom: 5.444, light: [-0.8, 0.72, 0.8], swell: ([x, y, z]) => [0.6 * x + 0.5, 0.24 * (y - 1), 1.3 * z] }),
};
