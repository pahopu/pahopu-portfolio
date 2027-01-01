// The parts of the day scene: round clouds, sun, paper plane, balloons and paper scraps. Brush, sea and mist are the night hero's.
import { between, oval, rnd } from '../hero-night/brush.js';
import { ramp } from '../hero-night/kit.js';
import { shade } from '../hero-night/paint.js';

// A corner the painter will not round away: two points, a hair apart, either side of it.
export const corners = (pts) => pts.flatMap(([x, y], i) => [pts.at(i - 1), pts[(i + 1) % pts.length]].map(([a, b]) => { const d = Math.hypot(a - x, b - y); return [x + ((a - x) / d) * 2, y + ((b - y) / d) * 2]; }));

/* A cloud is a few round puffs of very different sizes, [x, y, r], on a soft pill [x0, x1, y, r] that closes the
   underside with round ends. One light runs over the whole of it, so the puffs melt together inside, and only the
   crowns named in `front` stand forward. `shades` run from shade to light. */
export function cloud(p, { puffs, pill, front }, shades) {
  const { g } = p, sun = [-0.5, -0.86], tone = 0.03;
  const at = ramp(shades.map((v, i) => [i / (shades.length - 1), v]));
  const x0 = Math.min(...puffs.map(([x, , r]) => x - r), pill[0] - pill[3]), x1 = Math.max(...puffs.map(([x, , r]) => x + r), pill[1] + pill[3]);
  const y0 = Math.min(...puffs.map(([, y, r]) => y - r)), y1 = Math.max(...puffs.map(([, y, r]) => y + r), pill[2] + pill[3] + (pill[1] - pill[0]) * 0.036);
  // the whole outline, drawn as one path of slightly uneven circles
  const shape = new Path2D();
  const ring = (x, y, r) => {
    const k = between(0, 6), pts = Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 6.283, q = r * (1 + 0.013 * Math.sin(a * 3 + k) + between(-0.008, 0.008)); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
    const mid = (i) => [(pts[i % 26][0] + pts[(i + 1) % 26][0]) / 2, (pts[i % 26][1] + pts[(i + 1) % 26][1]) / 2];
    shape.moveTo(...mid(25));
    pts.forEach(([a, b], i) => shape.quadraticCurveTo(a, b, ...mid(i)));
    shape.closePath();
  };
  puffs.forEach((q) => ring(...q));
  // the underside: two round caps joined by one wide arc, tangent to both
  const [a, b, y, r] = pill, half = (b - a) / 2, R = half * 7, mx = (a + b) / 2, cy = y - Math.sqrt((R - r) ** 2 - half ** 2);
  const t = Math.atan2(half, y - cy), n = 24;
  shape.moveTo(a, y - r);
  shape.lineTo(b, y - r);
  shape.arc(b, y, r, -1.571, 1.571 - t);
  for (let i = 1; i < n; i++) { const q = 1.571 - t + (2 * t * i) / n; shape.lineTo(mx + Math.cos(q) * R, cy + Math.sin(q) * R + between(-0.6, 0.6)); }
  shape.arc(a, y, r, 1.571 + t, 4.712);
  shape.closePath();
  // light at a point: the turn of the puffs it lies in, softened where they overlap, less the shade that gathers at its foot
  const value = (x, y) => {
    let sum = 0, all = 0.0001;
    for (const [px, py, r] of puffs) { const dx = (x - px) / r, dy = (y - py) / r, q = dx * dx + dy * dy; if (q > 1.05) continue; const w = (1.08 - q) ** 1.5 * r; sum += (dx * sun[0] + dy * sun[1]) * w; all += w; }
    return 0.86 + 0.34 * (sum / all) - 0.62 * Math.max(0, Math.min(1, (y - y0) / (y1 - y0))) ** 1.5;
  };
  const bend = (x, y) => { let best = null, d = 9; for (const [px, py, r] of puffs) { const q = Math.hypot(x - px, y - py) / r; if (q < d) { d = q; best = [px, py]; } } return d < 1.05 ? Math.atan2(y - best[1], x - best[0]) + 1.571 : 0; };
  g.save();
  g.fillStyle = at(0.72);
  g.fill(shape, 'nonzero');
  g.clip(shape, 'nonzero');
  const area = (x1 - x0) * (y1 - y0), unit = Math.sqrt(area) * 0.1;
  const strokes = (n, len, w, alpha) => { for (let i = 0; i < n; i++) { const x = between(x0, x1), y = between(y0, y1); p.dab(x, y, unit * between(...len), unit * between(...w), bend(x, y) + between(-0.3, 0.3), shade(at(value(x, y)), between(-tone, tone)), alpha); } };
  strokes(Math.round(area / (unit * unit * 0.16)), [0.9, 1.9], [0.34, 0.62], 0.6);
  // puffs that stand forward: shade gathered behind the crown, then the crown itself, thinning to nothing at its ends
  for (const i of front) {
    const [x, y, r] = puffs[i], s = Math.atan2(sun[1], sun[0]) * 0.55 - 1.571 * 0.45;
    const arc = (q, spread, n, w, colour, alpha) => { for (let j = 0; j < n; j++) { const t = between(-1, 1), a = s + t * spread; p.dab(x + Math.cos(a) * r * q * between(0.96, 1.03), y + Math.sin(a) * r * q * between(0.96, 1.03), r * between(0.28, 0.5), r * w * between(0.7, 1.3), a + 1.571, colour(a), alpha * (1 - Math.abs(t) * 0.75)); } };
    for (const q of [1.05, 1.14, 1.24]) arc(q, 1.15, 16, 0.16, (a) => at(value(x + Math.cos(a) * r, y + Math.sin(a) * r) - 0.2), 0.3 - (q - 1.05));
    for (let q = 0.93; q > 0.5; q -= 0.1) arc(q, 1.3, 20, 0.13, () => at(Math.min(1, value(x, y - r * 0.6) + 0.3 * q)), 0.5 * (q - 0.35));
  }
  strokes(Math.round(area / (unit * unit * 1.6)), [0.6, 1.3], [0.12, 0.24], 0.4);
  g.restore();
}

// The sun on a 500 x 500 stage: a brushed disc and a ring of short loose strokes.
export function sun(p) {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283 + between(-0.05, 0.05), from = between(176, 182), to = i % 2 ? between(206, 214) : between(226, 238);
    p.stroke([from, (from + to) / 2, to].map((d) => [250 + Math.cos(a) * d, 250 + Math.sin(a) * d]), '#ffeb94', i % 2 ? 15 : 19, { taper: 0.35, vary: 0.2 });
  }
  const edge = p.painted(oval(250, 250, 146, 146, 22, 0.012), '#ffe566', { rough: 2, size: 40, angle: 0.6, tone: 0.06, light: false });
  p.clip(edge, () => {
    for (let i = 0; i < 46; i++) { const a = between(0, 6.283), q = rnd() * 92; p.dab(222 + Math.cos(a) * q, 216 + Math.sin(a) * q, between(40, 90), between(12, 24), a + 1.57, '#fff6c9', 0.42 * (1 - q / 130)); }
    for (let i = 0; i < 34; i++) { const a = between(-0.7, 1.9); p.dab(250 + Math.cos(a) * between(108, 142), 250 + Math.sin(a) * between(108, 142), between(50, 100), between(10, 20), a + 1.57, '#ffc94d', 0.42); }
  });
}

/* A paper dart seen from above and behind, on a 1000 x 860 stage: two wings and the fold between them,
   its looping trail behind it and its shadow on the water below. `c` carries the light. */
export function plane(p, c) {
  const N = [948, 120], FT = [150, 176], CL = [396, 312], K = [440, 470], CR = [516, 352], NT = [640, 622];
  for (let i = 0; i < 46; i++) { const t = between(-1, 1); p.dab(560 + t * 250, 776 + t * -12 + between(-20, 20), between(90, 200), between(12, 24), -0.04, c.shadow, 0.3 * (1 - Math.abs(t) * 0.7)); }
  const path = [[30, 600], [70, 560], [124, 536], [182, 540], [226, 566], [236, 606], [204, 630], [164, 614], [168, 566], [214, 520], [282, 480], [350, 440]];
  path.slice(1).forEach(([bx, by], i) => {
    const [ax, ay] = path[i];
    p.stroke([[ax, ay], [(ax * 2 + bx) / 3, (ay * 2 + by) / 3], [(ax + bx * 1.6) / 2.6, (ay + by * 1.6) / 2.6]], '#ffffff', 8, { taper: 0.5, vary: 0.2 });
  });
  const coat = (pts, color, o = {}) => p.painted(pts, color, { rough: 2.5, size: 42, tone: 0.055, edges: false, light: false, ...o });
  const crease = (pts, w = 6, color = c.line) => p.stroke(pts, color, w, { taper: 0.6, vary: 0.25 });
  coat(corners([N, CL, K]), c.foldDark, { angle: 2.7, size: 30 });
  coat(corners([N, K, CR]), c.fold, { angle: 2.55, size: 30 });
  const far = coat(corners([N, FT, CL]), c.wing, { angle: 0.05 });
  const near = coat(corners([N, CR, NT]), c.near, { angle: 2.25 });
  p.clip(far, () => { for (let i = 0; i < 16; i++) p.dab(between(200, 560), between(150, 210), between(90, 200), between(12, 22), -0.06, c.light, 0.5); for (let i = 0; i < 12; i++) p.dab(between(360, 640), between(250, 310), between(80, 170), between(10, 18), 2.78, c.tint, 0.4); });
  p.clip(near, () => { for (let i = 0; i < 14; i++) p.dab(between(600, 720), between(430, 600), between(60, 130), between(10, 18), 1.15, c.tint, 0.4); for (let i = 0; i < 12; i++) p.dab(between(640, 860), between(190, 380), between(80, 160), between(8, 16), 2.45, c.light, 0.4); });
  crease([N, [680, 212], CL], 6);
  crease([N, [738, 232], CR], 6, c.edge);
  crease([N, [560, 146], FT], 6, c.edge);
  crease([N, [800, 360], NT], 6);
  crease([CL, [418, 392], K], 5);
  const star = Array.from({ length: 10 }, (_, i) => { const a = -1.5 + (i * Math.PI) / 5, r = i % 2 ? 17 : 36; return [448 + Math.cos(a) * r * 1.15, 226 + Math.sin(a) * r * 0.8]; });
  p.painted(star, c.star, { rough: 1, size: 16, tone: 0.06, light: false });
}

// One balloon, lit from the upper left, with its knot.
function balloon(p, x, y, r, color, tilt) {
  const turn = ([a, b]) => [x + (a * Math.cos(tilt) - b * Math.sin(tilt)) * r, y + (a * Math.sin(tilt) + b * Math.cos(tilt)) * r];
  const body = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.283, s = Math.sin(a); return turn([Math.cos(a) * 0.92 * (s > 0 ? 1 - 0.16 * s * s : 1), s * (s > 0 ? 1.18 : 1.02)]); });
  p.painted([[-0.03, 1.12], [0.03, 1.12], [0.13, 1.33], [0, 1.29], [-0.13, 1.33]].map(turn), shade(color, -0.14), { rough: 1, size: r * 0.2, tone: 0.06, light: false });
  const edge = p.painted(body, color, { rough: r * 0.018, size: r * 0.42, angle: 1.2, tone: 0.05, light: false });
  p.clip(edge, () => {
    const at = (a, q) => turn([Math.cos(a) * q, Math.sin(a) * q * 1.1]);
    const L = 3.9;
    for (let i = 0; i < 34; i++) { const a = L + 3.14 + between(-1.15, 1.15), q = between(0.62, 0.98); p.dab(...at(a, q), r * between(0.4, 0.8), r * between(0.1, 0.2), a + 1.57 + tilt, shade(color, -0.2), 0.34); }
    for (let i = 0; i < 26; i++) { const a = L + between(-0.9, 0.9), q = between(0.4, 0.92); p.dab(...at(a, q), r * between(0.35, 0.7), r * between(0.09, 0.18), a + 1.57 + tilt, shade(color, 0.32), 0.4); }
    for (let i = 0; i < 4; i++) p.dab(...at(L + between(-0.18, 0.18), 0.62 + i * 0.045), r * 0.36, r * 0.09, L + 1.57 + tilt, '#ffffff', 0.5);
  });
}
// Strings first, tied at `tie` with a tail below, then the balloons from back to front: [x, y, r, colour, tilt].
export function bunch(p, list, [tx, ty], tail) {
  const string = (pts) => p.stroke(pts, '#ffffff', 4, { taper: 0.25, vary: 0.2 });
  for (const [x, y, r, , tilt] of list) {
    const fx = x - Math.sin(tilt) * r * 1.28, fy = y + Math.cos(tilt) * r * 1.28;
    string(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [fx + (tx - fx) * t ** 1.5 + Math.sin(t * 6.28 + x) * 5, fy + (ty - fy) * t]; }));
  }
  string([[tx, ty - 4], [tx + 8, ty + tail * 0.35], [tx - 7, ty + tail * 0.7], [tx + 4, ty + tail]]);
  for (const one of list) balloon(p, ...one);
}

export const INK = { lime: '#c8e645', yellow: '#ffe04f', pink: '#f7a8c4', orange: '#ff914a' };
// Paper scraps, one sprite of six 100 x 100 cells: star, bar, dot, star, triangle, bar.
export function scraps(p) {
  const star = (x, r, c) => p.painted(Array.from({ length: 10 }, (_, i) => { const a = -1.57 + (i * Math.PI) / 5, q = i % 2 ? r * 0.55 : r; return [x + Math.cos(a) * q, 50 + Math.sin(a) * q]; }), c, { rough: 1.5, size: 20, tone: 0.07, light: false });
  const o = { rough: 2, size: 18, tone: 0.07, light: false };
  star(50, 42, INK.yellow);
  p.painted(corners([[132, 22], [158, 16], [168, 78], [142, 84]]), INK.lime, o);
  p.painted(oval(250, 50, 27, 27, 12, 0.05), INK.pink, o);
  star(350, 42, INK.pink);
  p.painted(corners([[450, 18], [484, 76], [416, 76]]), INK.orange, o);
  p.painted(corners([[528, 82], [552, 16], [574, 24], [550, 90]]), INK.yellow, o);
}
