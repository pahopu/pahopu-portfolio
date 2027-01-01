// The CONGBDAY hero: the night hero's bay by day, with the sun where the moon hangs and a paper plane where the
// boat floats. The backdrop is painted three times, for wide screens, tablets and phones; the sun, the loose
// cloud, the plane and the balloons are pieces of their own, so that they can move.
import { between, rnd, seed } from '../hero-night/brush.js';
import { mist, mix, ramp, sky, swell } from '../hero-night/kit.js';
import { shade } from '../hero-night/paint.js';
import { bunch, cloud, INK, plane, scraps, sun } from './kit.js';

const WHITE = ['#86abe4', '#a8c7f3', '#cfe1fb', '#eef5ff', '#ffffff'];
// A cloud drawn by hand: the tallest puff a third of the way in, no puff the size of its neighbour.
const TALL = { puffs: [[-60, -214, 116], [66, -176, 92], [-160, -116, 88], [164, -108, 76], [-10, -94, 108], [-226, -62, 58], [232, -58, 54], [100, -76, 82], [-112, -64, 74]], pill: [-236, 240, -38, 40], front: [4, 7, 8] };
const put = ({ puffs, pill: [a, b, c, r], front }, x, y, k, mirror = 1) => ({ puffs: puffs.map(([px, py, pr]) => [x + px * k * mirror, y + py * k, pr * k]), pill: [x + (mirror > 0 ? a : -b) * k, x + (mirror > 0 ? b : -a) * k, y + c * k, r * k], front });

// An island of the bay: the night's own shape, with trees along its shoulders and bare rock lit from the left.
function island(p, x, y, w, h, color) {
  const shape = [[x - w * 0.5, y], [x - w * 0.44, y - h * 0.5], [x - w * 0.28, y - h * 0.86], [x - w * 0.06, y - h], [x + w * 0.14, y - h * 0.92], [x + w * 0.27, y - h * 0.6], [x + w * 0.42, y - h * 0.46], [x + w * 0.5, y]];
  const top = (u) => { const q = (u + 0.5) * 7, i = Math.min(6, Math.floor(q)); return shape[i][1] + (shape[i + 1][1] - shape[i][1]) * (q - i); };
  p.clip(p.painted(shape, color, { rough: 5, size: 34, angle: 1.45, tone: 0.09, light: true, edges: false }), () => {
    for (let i = 0; i < w / 2.2; i++) { const u = between(-0.48, 0.48); p.dab(x + u * w, top(u) + between(0, h * 0.24), between(16, 34), between(9, 16), between(-0.5, 0.5), mix(color, rnd() > 0.45 ? '#9ccf4a' : '#4fa35f', between(0.5, 0.85)), 0.62); }
    for (let i = 0; i < w / 9; i++) p.dab(x + between(-0.4, 0.05) * w, y - between(0.1, 0.62) * h, between(24, 52), between(6, 12), 1.5, '#cfe7e2', 0.34);
  });
}

/* `isles` are [x, width, height, colour], `banks` of mist [x, half width], `road` the sunlight on the water:
   [x, strokes, spread]. Haze, mist and crests keep to the sides: the page's text, buttons and links stand in the
   middle, `calm`, where sky and water stay deep enough for white. */
const VIEWS = {
  wide: {
    size: [1600, 1000], horizon: 690, haze: 480, road: [190, 225, 1],
    isles: [[330, 230, 120, '#4f9fae'], [160, 300, 218, '#3b8b97'], [16, 260, 300, '#2f7d86'], [1230, 230, 84, '#62acc0'], [1560, 260, 150, '#4596a6']],
    banks: [[120, 380], [1480, 380]], cloud: [1440, 700, 0.72],
    swells: [[10, 3, 520], [60, 7, 460], [140, 10, 540], [226, 12, 620]],
    calm: (x) => Math.abs(x - 800) < 240,
  },
  tablet: {
    size: [1200, 1600], horizon: 1392, haze: 360, road: [180, 170, 0.8],
    isles: [[250, 190, 92, '#4f9fae'], [60, 240, 176, '#3b8b97'], [886, 170, 80, '#62acc0'], [1160, 250, 190, '#4596a6']],
    banks: [[120, 240], [1090, 240]], cloud: [1020, 1398, 0.6],
    swells: [[6, 3, 480], [50, 6, 420], [110, 8, 500]],
    calm: (x) => Math.abs(x - 600) < 240,
  },
  phone: {
    size: [900, 1950], horizon: 1560, haze: 200, road: [126, 120, 0.42],
    // narrower than at night: the links can stand anywhere between 240 and 660
    isles: [[86, 250, 190, '#3b8b97'], [176, 124, 92, '#4f9fae'], [732, 144, 128, '#62acc0'], [866, 250, 250, '#4596a6']],
    banks: [[10, 190], [890, 190]],
    swells: [[10, 3, 480], [80, 7, 420], [180, 10, 470], [290, 12, 520]],
    calm: (x, i) => i < 3 && x > 110 && x < 720,
  },
};

function bay(p, { size: [W, H], horizon, haze, road: [rx, strokes, spread], isles, banks, cloud: heap, swells, calm }) {
  seed(1208);
  sky(p, W, H, horizon, [[0, '#1c4db0'], [0.45, '#2760c6'], [0.9, '#2c67cd'], [1, '#2f6dd2']], [[0, horizon, haze, '#a9d4fb', 0.85], [W, horizon, haze, '#a9d4fb', 0.85]], { tone: 0.07 });
  if (heap) cloud(p, put(TALL, ...heap, -1), WHITE);
  for (const [x, w, h, c] of isles) island(p, x, horizon + 6, w, h, c);
  for (const [x, r] of banks) mist(p, x, horizon - 2, r, 24, '#dff0ff', { n: 110, alpha: 0.2, w: [10, 22], len: [80, 200] });
  swells.forEach(([dy, amp, period], i) =>
    swell(p, W, H, horizon + dy, ['#2a73ce', '#226ac5', '#2a7ed2', '#3f9fe2'][i], { amp, period, phase: i * 2.3 + 2, size: 32 + i * 7, crest: '#ffffff', crestAt: (x) => (calm(x, i) ? 0 : 0.32), tone: 0.07 }));
  for (let i = 0; i < strokes; i++) {
    const t = rnd(), x = rx + (rnd() + rnd() - 1) * (70 + t * 190) * spread;
    p.dab(x, horizon + 16 + t * (H - horizon - 60), between(24, 90) * (0.4 + spread * 0.6), between(5, 11), between(-0.05, 0.05), ['#fff3b8', '#ffe566', '#ffffff'][i % 3], 0.6 * (1 - t * 0.55));
  }
}

const PAPER = { wing: '#f6faff', near: '#dbe8fb', fold: '#b9cdf0', foldDark: '#8fabdd', light: '#ffffff', tint: '#c3d6f5', line: '#87a3d6', edge: '#ffffff', star: '#ffd83d', shadow: '#14509c' };

// Brushed from the middle out, so its edge is the ends of the strokes.
function patch(p) {
  seed(17);
  const at = ramp([[0, '#2760c6'], [0.45, '#3f86dd'], [0.7, '#a9d4fb'], [0.71, '#2a73ce'], [1, '#3f9fe2']]);
  for (let i = 0; i < 700; i++) {
    const a = between(0, 6.283), r = Math.sqrt(rnd()), x = 500 + Math.cos(a) * r * 370, y = 400 + Math.sin(a) * r * 330;
    p.dab(x, y, between(90, 200), between(22, 44), (y < 540 ? -0.16 : 0) + between(-0.1, 0.1), shade(at((y - 70) / 660), between(-0.06, 0.06)), 0.7);
  }
}

// size painted, width saved, most KB. Backdrops get no tooth of their own: day-grain.webp lies over them.
const backdrop = (view, out, kb) => ({ size: VIEWS[view].size, out, kb, tooth: false, paint: (p) => bay(p, VIEWS[view]) });
/* Named apart from the night's pictures, so that a request shows which hero it is for. */
export const pictures = {
  'day-wide': backdrop('wide', 1600, 56),
  'day-tablet': backdrop('tablet', 1200, 54),
  'day-phone': backdrop('phone', 780, 40),
  'day-plane': { size: [1000, 860], out: 560, kb: 14, tooth: true, paint(p) { seed(21); p.g.translate(1000, 0); p.g.scale(-1, 1); plane(p, PAPER); p.g.setTransform(1, 0, 0, 1, 0, 0); } },
  'day-balloons': { size: [420, 760], out: 260, kb: 10, tooth: true, paint(p) { seed(31); bunch(p, [[120, 200, 92, INK.pink, -0.16], [306, 176, 88, INK.orange, 0.16], [212, 120, 96, INK.yellow, 0], [214, 300, 84, INK.lime, 0.03]], [212, 620], 120); } },
  // a loose patch of the same sky and sea, for the plane where there is no hero behind it: the 404 page
  'day-patch': { size: [1000, 800], out: 520, kb: 20, tooth: true, paint: patch },
  'day-cloud': { size: [900, 460], out: 420, kb: 7, tooth: true, paint(p) { seed(41); cloud(p, put(TALL, 450, 420, 1.08), WHITE); } },
  'day-sun': { size: [500, 500], out: 260, kb: 7, tooth: true, paint(p) { seed(6); sun(p); } },
  'day-scraps': { size: [600, 100], out: 240, kb: 3, tooth: true, paint(p) { seed(3); scraps(p); } },
};
