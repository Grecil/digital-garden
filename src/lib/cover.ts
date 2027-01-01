import { halftone, smooth, spectrum } from "./halftone";

/*
 * The cover of a post, generated from its title. The same title always gives the same cover.
 *
 * A cover is a height map: every point has a height, and the four inks repeat as it rises.
 * The title decides the kind of map and all its measurements. One that would look dull or
 * crowded is thrown away, and new measurements are tried until one passes.
 *
 * Coordinates run from the centre, and every cover is 216 units tall, whatever its size.
 */

type Field = (x: number, y: number) => number;
const { bands, end } = spectrum;
const TURN = 2 * Math.PI;
const wrap = (v: number) => v - Math.floor(v);

/** Random numbers that are always the same for the same text. */
const dice = (seed: string) => {
  let s = [...seed].reduce((h, c) => Math.imul(h ^ c.codePointAt(0)!, 16777619), 2166136261);
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  return { between: (a: number, b: number) => a + next() * (b - a), one: <T>(list: T[]) => list[Math.floor(next() * list.length)] };
};
type Dice = ReturnType<typeof dice>;

// Each group is as likely as the others. The soft shapes share one, because they look alike in a list.
const kinds: ((d: Dice) => Field)[][] = [
  [
    // rings, spirals with up to three arms, and blossoms
    ({ between, one }) => {
      const arms = one([0, 1, 1, 2, 3]), petals = one([0, 0, 3, 4, 5]), deep = petals && between(0.14, 0.34), size = between(130, 190), even = one([true, false]);
      return (x, y) => {
        const a = Math.atan2(y, x), r = Math.hypot(x, y) * (1 + deep * Math.cos(petals * a));
        return (even ? r / size : Math.log2(r / 50 + 1) * (150 / size)) + (arms * a) / TURN;
      };
    },
  ],
  [
    // stripes that run straight, swing, zigzag or climb in steps
    ({ between, one }) => {
      const size = between(115, 180), length = between(110, 220), height = between(0.25, 0.55) * length;
      const line = one<(u: number) => number>([
        (u) => Math.sin(u * TURN) / 2,
        (u) => Math.abs(wrap(u) - 0.5) * 2,
        (u) => Math.floor(u) + smooth((wrap(u) - 0.5) / 0.5),
        (u) => 0.4 * u * u,
      ]);
      return (x, y) => (y + line(x / length) * height) / size;
    },
  ],
  [
    // two points: the difference, the sum or the product of the distances to them
    ({ between, one }) => {
      const gap = between(50, 90), size = between(110, 160), join = one<(a: number, b: number) => number>([(a, b) => a - b, (a, b) => (a + b) / 1.6, (a, b) => Math.sqrt(a * b) * 1.1]);
      return (x, y) => join(Math.hypot(x - gap, y), Math.hypot(x + gap, y)) / size;
    },
  ],
  [
    // nested triangles, squares, pentagons or hexagons, sometimes twisted
    ({ between, one }) => {
      const sides = one([3, 4, 4, 5, 6]), size = between(95, 140), twist = one([0, 0, between(-0.004, 0.004)]);
      return (x, y) => {
        const a = Math.atan2(y, x) + Math.hypot(x, y) * twist, step = TURN / sides;
        return (Math.hypot(x, y) * Math.cos((wrap(a / step) - 0.5) * step)) / size;
      };
    },
  ],
  [
    // three waves crossing, which make hills and hollows
    ({ between }) => {
      const waves = [0, 1, 2].map((i) => { const a = (i * TURN) / 6 + between(-0.3, 0.3), l = between(190, 330) / TURN; return [Math.cos(a) / l, Math.sin(a) / l, between(0, TURN)]; });
      const high = between(0.3, 0.42);
      return (x, y) => waves.reduce((sum, [a, b, c]) => sum + Math.sin(x * a + y * b + c), 0) * high;
    },
    // square tiles with two quarter circles each. However they are turned, they join into loops.
    ({ between }) => {
      const n = between(270, 340), size = between(98, 118), salt = between(0, 99);
      return (x, y) => {
        const i = Math.floor(x / n), j = Math.floor(y / n), u = x - i * n, v = noise(i, j, salt) < 0.5 ? y - j * n : n - (y - j * n);
        const a = Math.hypot(Math.hypot(u, v) - n / 2, 16), b = Math.hypot(Math.hypot(n - u, n - v) - n / 2, 16), near = Math.max(0, 48 - Math.abs(a - b));
        return (Math.min(a, b) - (near * near) / 192) / size; // rounded where two slopes meet
      };
    },
    // scattered points, each with the area that is closer to it than to any other
    ({ between }) => {
      const n = between(250, 330), size = between(190, 230), salt = between(0, 99);
      return (x, y) => {
        const i = Math.floor(x / n), j = Math.floor(y / n), far: number[] = [];
        for (let a = i - 2; a <= i + 2; a++) for (let b = j - 2; b <= j + 2; b++) far.push(Math.hypot(x - (a + 0.15 + 0.7 * noise(a, b, salt)) * n, y - (b + 0.15 + 0.7 * noise(b, a, salt + 7)) * n));
        far.sort((a, b) => a - b);
        return Math.hypot(far[1] - far[0], 24) / size;
      };
    },
  ],
];
/** A random number that belongs to one tile. */
const noise = (i: number, j: number, salt: number) => wrap(Math.sin(i * 127.1 + j * 311.7 + salt) * 43758.5453);

/** Any kind of map, bent a little, turned, moved and started at any ink. */
const draw = (kind: (d: Dice) => Field, d: Dice): Field => {
  const field = kind(d), bend = d.one([0, d.between(8, 26)]), wave = d.between(60, 110), a = d.between(0, TURN), c = Math.cos(a), s = Math.sin(a), start = d.between(0, 1), dx = d.between(-60, 60), dy = d.between(-45, 45);
  return (x, y) => {
    const u = (x - dx) * c - (y - dy) * s, v = (x - dx) * s + (y - dy) * c;
    return wrap(field(u + bend * Math.sin(v / wave), v + bend * Math.sin(u / wave + 2)) + start);
  };
};

/** Whether all four inks and the page show, and the bands are neither too wide nor too narrow, in the squarest and the widest cover. */
const good = (f: Field) => [124, 324].every((half) => {
  const share = [0, 0, 0, 0, 0], steep: number[] = [];
  for (let y = -104; y <= 104; y += 8) for (let x = -half; x <= half; x += 8) {
    const t = f(x, y), slope = (a: number) => Math.abs(a - Math.round(a));
    share[t < 0.17 ? 0 : t < 0.32 ? 1 : t < 0.49 ? 2 : t < 0.83 ? 3 : 4]++;
    steep.push(Math.hypot(slope(f(x + 2, y) - t), slope(f(x, y + 2) - t)) / 2);
  }
  steep.sort((a, b) => a - b);
  const n = steep.length, middle = steep[n >> 1];
  return Math.min(...share) > n * 0.07 && share[3] < n * 0.55 && middle > 1 / 260 && middle < 1 / 95 && steep[Math.floor(n * 0.95)] < 1 / 62;
});

const field = (title: string): Field => {
  const d = dice(title), kind = d.one(d.one(kinds));
  for (let i = 0; i < 200; i++) { const f = draw(kind, d); if (good(f)) return f; }
  return draw(kind, d);
};
export const cover = (title: string, w: number, h: number, p: number) => {
  const f = field(title), k = 216 / h;
  return halftone({ w, h, p, bands, end, field: (x, y) => f((x - w / 2) * k, (y - h / 2) * k) });
};
