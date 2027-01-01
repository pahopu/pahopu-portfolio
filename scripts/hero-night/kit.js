// The parts of the scene: a brushed sky lit by colour, swells, mist, the paper boat and the moon.
import { between, rnd } from './brush.js';
import { shade } from './paint.js';

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => {
  const A = rgb(a), B = rgb(b), k = Math.max(0, Math.min(1, t));
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
};
export const ramp = (stops) => (t) => {
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]));
  return stops.at(-1)[1];
};

// Broad strokes whose colour says where the light is: no gradient is laid over them.
export function brushed(p, [x0, y0, x1, y1], colorAt, { n = 1000, len = [90, 190], w = [22, 46], angle = () => 0, alpha = 0.34, tone = 0.1 } = {}) {
  for (let i = 0; i < n; i++) {
    const x = between(x0, x1), y = between(y0, y1);
    p.dab(x, y, between(...len), between(...w), angle(x, y) + between(-0.12, 0.12), shade(colorAt(x, y), between(-tone, tone)), alpha);
  }
}

export function sky(p, W, H, horizon, stops, light, opt = {}) {
  const at = ramp(stops);
  const g = p.g.createLinearGradient(0, 0, 0, horizon);
  stops.forEach(([t, c]) => g.addColorStop(t, c));
  p.g.fillStyle = g;
  p.g.fillRect(0, 0, W, H);
  const color = (x, y) => {
    let c = at(y / horizon);
    for (const [lx, ly, r, tint, k] of light) c = mix(c, tint, k * Math.max(0, 1 - Math.hypot(x - lx, y - ly) / r) ** 1.7);
    return c;
  };
  brushed(p, [-60, -30, W + 60, horizon + 30], color, { n: Math.round((W * horizon) / 950), angle: (x, y) => -0.16 + Math.sin(x / 260 + y / 130) * 0.3, ...opt });
}

// One swell of the sea: a wandering crest, a coat of long flat strokes, and light caught on the crest.
export function swell(p, W, H, y, color, { amp = 14, period = 320, phase = 0, crest, size = 46, crestAt = () => 0.5, depth = 260, tone = 0.13 } = {}) {
  const top = [];
  for (let x = -40; x <= W + 40; x += 32) top.push([x, y + Math.sin((x / period) * 6.283 + phase) * amp + Math.sin((x / period) * 2.3 + phase * 2) * amp * 0.5 + between(-3, 3)]);
  const body = [...top, [W + 40, Math.min(H + 40, y + depth)], [-40, Math.min(H + 40, y + depth)]];
  p.painted(body, color, { rough: 2, size, angle: 0.03, tone, light: false });
  if (!crest) return;
  for (let i = 0; i < top.length - 3; i += 1) {
    const k = crestAt(top[i + 1][0]);
    if (rnd() > k) continue;
    const run = top.slice(i, i + 3 + Math.floor(rnd() * 3)).map(([a, b]) => [a, b + between(3, 12)]);
    p.stroke(run, mix(color, crest, 0.35 + 0.5 * k), between(4, 9), { taper: 0.9, vary: 0.4 });
  }
}

// Mist is only strokes, thinnest at its ends.
export function mist(p, x, y, rx, ry, color, { n = 130, alpha = 0.16, len = [120, 300], w = [14, 34] } = {}) {
  for (let i = 0; i < n; i++) {
    const a = between(0, 6.283), r = Math.sqrt(rnd()) * (0.4 + 0.6 * rnd());
    const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
    p.dab(x + dx * rx, y + dy * ry, between(...len) * (1 - Math.abs(dx) * 0.6), between(...w), between(-0.06, 0.06), shade(color, between(-0.08, 0.12)), alpha * (1 - Math.hypot(dx, dy) * 0.7));
  }
}

// ---------- the paper boat, on a 1000 × 900 stage, its waterline at y = 690 ----------
// Folded paper: a peak standing in a hull whose two ends turn up. `c` carries the light.
export const WATER = 690;
export function boat(p, c) {
  const coat = (pts, color, o = {}) => p.painted(pts, color, { rough: 3, size: 46, angle: 1.35, tone: 0.1, edges: false, ...o });
  const crease = (pts, w = 7, color = c.line) => p.stroke(pts, color, w, { taper: 0.6, vary: 0.25 });
  // Far side of the hull, seen over the near one.
  coat([[62, 404], [60, 396], [300, 452], [500, 462], [700, 446], [938, 372], [940, 380], [800, 500], [500, 560], [200, 510]], c.inner, { size: 34, angle: 0.1 });
  // The peak: a lit face, a shaded face, one fold between them.
  coat([[497, 92], [504, 88], [506, 560], [300, 540], [292, 530]], c.sailLit, { angle: 2.05 });
  coat([[500, 88], [508, 92], [716, 520], [708, 534], [500, 560]], c.sailShade, { angle: 1.12 });
  crease([[502, 96], [505, 300], [502, 548]], 7);
  crease([[498, 98], [396, 320], [300, 516]], 6, c.edge);
  // Near side, in two faces that meet at the keel fold, and the turned-up band along the foot.
  coat([[56, 398], [64, 394], [290, 492], [502, 540], [502, 716], [276, 712], [268, 706]], c.hullLit, { angle: 0.35 });
  coat([[498, 540], [712, 486], [936, 368], [944, 374], [744, 704], [736, 712], [498, 716]], c.hullShade, { angle: -0.4 });
  coat([[176, 560], [500, 634], [500, 720], [276, 716]], c.footLit, { size: 30, angle: 0.15 });
  coat([[500, 634], [836, 540], [742, 714], [500, 720]], c.footShade, { size: 30, angle: -0.2 });
  crease([[180, 566], [340, 606], [500, 634], [670, 592], [832, 546]], 6);
  crease([[501, 544], [504, 630], [500, 700]], 6);
  crease([[66, 402], [290, 498], [500, 546], [712, 492], [932, 378]], 8, c.edge);
  const star = Array.from({ length: 10 }, (_, i) => {
    const a = -1.72 + (i * Math.PI) / 5, r = i % 2 ? 25 : 50;
    return [418 + Math.cos(a) * r, 416 + Math.sin(a) * r];
  });
  p.painted(star, c.star, { rough: 1, size: 18, tone: 0.12, light: false });
}
// Water closing over the foot of the hull, and the boat's own broken reflection under it.
export function afloat(p, sea, glint, mirror, { n = 70 } = {}) {
  for (let i = 0; i < n; i++) {
    const t = rnd(), x = 500 + (rnd() + rnd() - 1) * (330 - 120 * t);
    p.dab(x, WATER + 24 + t * 140, between(50, 130), between(8, 16), between(-0.05, 0.05), mirror[Math.floor(rnd() * mirror.length)], 0.5 * (1 - t) + 0.06);
  }
  for (let i = 0; i < 46; i++) p.dab(500 + (rnd() + rnd() - 1) * 420, WATER + between(4, 34), between(70, 170), between(12, 22), between(-0.05, 0.05), shade(sea, between(-0.14, 0.14)), 0.8);
  p.stroke([[150, WATER + 20], [230, WATER + 2], [330, WATER + 12], [440, WATER - 2], [540, WATER + 10], [650, WATER - 2], [760, WATER + 10], [850, WATER + 2], [900, WATER + 16]], glint, 10, { taper: 0.9, vary: 0.35 });
  p.stroke([[290, WATER + 52], [400, WATER + 44], [520, WATER + 54], [620, WATER + 46]], glint, 7, { taper: 0.95, vary: 0.4 });
  p.stroke([[600, WATER + 92], [700, WATER + 84], [780, WATER + 92]], mix(glint, sea, 0.35), 6, { taper: 0.95 });
}

// A crescent moon on a 400 × 400 stage.
export function crescent(p, { color = '#ffe9b4', light = '#fff8e2', dark = '#d9a955' } = {}) {
  // One circle taken out of another, tips up and to the right.
  const R = 168, r = 142, dx = 62, dy = -44, d = Math.hypot(dx, dy), t = Math.atan2(dy, dx);
  const o = Math.acos((d * d + R * R - r * r) / (2 * d * R)), i = Math.acos((d * d + r * r - R * R) / (2 * d * r));
  const arc = (x, y, q, a, b, n) => Array.from({ length: n + 1 }, (_, j) => [x + Math.cos(a + ((b - a) * j) / n) * q, y + Math.sin(a + ((b - a) * j) / n) * q]);
  const pts = [...arc(200, 200, R, t + o, t + 6.283 - o, 30), ...arc(200 + dx, 200 + dy, r, t + Math.PI + i, t + Math.PI - i, 24).slice(1, -1)];
  const edge = p.painted(pts, color, { rough: 2.5, size: 34, angle: 1.1, tone: 0.07, light: false });
  p.clip(edge, () => {
    for (let i = 0; i < 26; i++) { const a = between(1.1, 4.2); p.dab(200 + Math.cos(a) * 150, 200 + Math.sin(a) * 150, between(40, 90), between(10, 20), a + 1.57, light, 0.5); }
    for (let i = 0; i < 20; i++) { const a = between(1.3, 3.7); p.dab(262 + Math.cos(a) * 150, 156 + Math.sin(a) * 150, between(40, 80), between(8, 16), a + 1.57, dark, 0.42); }
  });
}
// The midnight cake's star.
export const star = (p, x, y, r, color = '#ffe09a') =>
  p.painted([[x, y - r], [x + r * 0.3, y - r * 0.3], [x + r, y], [x + r * 0.3, y + r * 0.3], [x, y + r], [x - r * 0.3, y + r * 0.3], [x - r, y], [x - r * 0.3, y - r * 0.3]], color, { rough: r * 0.07, size: Math.max(9, r * 0.5), tone: 0.14, light: false });
