// The CONGB812 hero: a dark still bay under a thin moon, and a paper boat with a lamp inside it.
// The backdrop is painted three times, for wide screens, tablets and phones; the boat, the moon
// and the mist are pieces of their own, so that they can move.
import { between, oval, rnd, seed } from './brush.js';
import { afloat, boat, crescent, mist, sky, star, swell } from './kit.js';
import { createPainter } from './paint.js';

// An island of the bay, steep and round-shouldered, its foot lost in mist.
function island(p, x, y, w, h, color) {
  p.painted([[x - w * 0.5, y], [x - w * 0.44, y - h * 0.5], [x - w * 0.28, y - h * 0.86], [x - w * 0.06, y - h], [x + w * 0.14, y - h * 0.92], [x + w * 0.27, y - h * 0.6], [x + w * 0.42, y - h * 0.46], [x + w * 0.5, y]], color, { rough: 5, size: 34, angle: 1.45, tone: 0.1, light: true, edges: false });
}

/* `lamp` is where the boat floats, `pool` the size of its light on the water, `isles` are [x, width, height,
   colour] and `banks` of mist [x, half width]. The mist stays at the sides and no crest is drawn inside
   `calm`: the page's text, buttons and links stand in the middle. */
const VIEWS = {
  wide: {
    size: [1600, 1000], horizon: 676, moon: [160, 210], lamp: [1376, 850], pool: 1, halo: [430, 330],
    isles: [[330, 230, 120, '#235680'], [160, 300, 218, '#1c4a73'], [16, 260, 300, '#143a60'], [1230, 230, 84, '#265a85'], [1560, 260, 150, '#1d4c76']],
    banks: [[120, 380], [1480, 380]],
    swells: [[10, 3, 520], [66, 7, 460], [146, 10, 540], [232, 12, 620]],
    calm: (x) => Math.abs(x - 800) < 230,
  },
  tablet: {
    size: [1200, 1600], horizon: 1440, moon: [1050, 165], lamp: [210, 1510], pool: 0.72, halo: [430, 300],
    isles: [[250, 190, 76, '#265a85'], [60, 230, 140, '#1d4c76'], [960, 190, 104, '#235680'], [1060, 210, 168, '#1c4a73'], [1180, 190, 226, '#143a60']],
    banks: [[120, 300], [1090, 300]],
    swells: [[6, 3, 480], [46, 6, 420], [94, 8, 500]],
    calm: (x) => Math.abs(x - 600) < 150,
  },
  phone: {
    size: [900, 1950], horizon: 1560, moon: [126, 200], lamp: [693, 1840], pool: 0.62, halo: [380, 230],
    isles: [[90, 250, 190, '#1d4b74'], [250, 200, 110, '#235680'], [700, 260, 150, '#1f4f79'], [860, 260, 250, '#173f66']],
    banks: [[40, 250], [860, 250]],
    swells: [[10, 3, 480], [80, 7, 420], [180, 10, 470], [290, 12, 520]],
    calm: (x, i) => i < 3 && x > 144 && x < 702,
  },
  // the picture chat apps show: the words stand on the sky at the left, so the land keeps low there
  share: {
    size: [1600, 840], horizon: 668, moon: [1440, 176], lamp: [1262, 742], pool: 1.05, halo: [470, 400],
    isles: [[150, 220, 50, '#235680'], [20, 240, 84, '#1c4a73'], [905, 190, 62, '#265a85'], [1570, 290, 176, '#1d4c76']],
    banks: [[60, 300], [1540, 340]],
    swells: [[8, 3, 520], [52, 6, 460], [112, 9, 540]],
    calm: () => false,
  },
};
const WATER_COLORS = ['#1b4a73', '#153f66', '#103558', '#0d2e4f'];

function bay(p, { size: [W, H], horizon, moon, lamp: [lx, ly], pool, halo, isles, banks, swells, calm }) {
  seed(1208);
  sky(p, W, H, horizon, [[0, '#04111f'], [0.45, '#09223c'], [0.8, '#123b60'], [1, '#235a87']], [
    [lx, horizon - 30, halo[0], '#4a82ad', 0.5],
    [lx, ly - 130, halo[1], '#c99f68', 0.36],
    [...moon, 300, '#47749f', 0.45],
  ]);
  for (const [x, w, h, c] of isles) island(p, x, horizon + 6, w, h, c);
  for (const [x, rx] of banks) mist(p, x, horizon - 2, rx, 34, '#6d9cc4', { n: 130, alpha: 0.22, w: [10, 26] });
  const near = (x) => Math.exp(-(((x - lx) / (W * 0.16)) ** 2));
  swells.forEach(([dy, amp, period], i) =>
    swell(p, W, H, horizon + dy, WATER_COLORS[i], { amp, period, phase: i * 2.3 + 2, size: 32 + i * 7, crest: '#6fa3cf', crestAt: (x) => (calm(x, i) ? 0 : 0.26 * (1 - near(x))), tone: 0.1 }));
  // The lamp's light on the water, in loose flat strokes.
  for (let i = 0; i < 110 * pool ** 1.25; i++) {
    const a = between(0, 6.283), r = Math.sqrt(rnd());
    p.dab(lx + Math.cos(a) * r * 260 * pool, ly + 24 + Math.sin(a) * r * 62 * pool, between(30, 110) * pool, between(6, 13), between(-0.05, 0.05), ['#f0a848', '#ffcf78', '#d98f3c'][i % 3], 0.5 * (1 - r * 0.8));
  }
  p.glow(lx, ly - 60, 360 * pool, '255,170,80', 0.3);
}

const PAPER = { inner: '#ffc65c', sailLit: '#ffd98a', sailShade: '#f4b558', hullLit: '#e7c58c', hullShade: '#c59a62', footLit: '#b98f62', footShade: '#8d6e58', line: '#b5793a', edge: '#fff0c4', star: '#c26f2c' };

function lanternBoat(p) {
  seed(47);
  boat(p, PAPER);
  // The lamp burns inside the fold: the paper is brightest low in the peak and dims outward.
  const light = (r0, r1, stops) => {
    const g = p.g.createRadialGradient(500, 475, r0, 500, 475, r1);
    stops.forEach(([t, c]) => g.addColorStop(t, c));
    p.g.fillStyle = g;
    p.g.fillRect(0, 0, 1000, 900);
  };
  p.g.globalCompositeOperation = 'source-atop';
  light(0, 330, [[0, 'rgba(255,240,186,0.9)'], [0.5, 'rgba(255,214,120,0.42)'], [1, 'rgba(255,200,100,0)']]);
  light(190, 560, [[0, 'rgba(40,40,80,0)'], [1, 'rgba(30,44,84,0.42)']]);
  p.g.globalCompositeOperation = 'source-over';
  afloat(p, '#143a5f', '#ffd890', ['#f0a848', '#ffcf78', '#d98f3c']);
}

const MOON = { size: [400, 400], out: 240, kb: 8, tooth: true, paint(p) { seed(6); crescent(p); } };
const BOAT = { size: [1000, 900], out: 600, kb: 25, tooth: true, paint: lanternBoat };

/* The same bay, moon and boat in one still picture. src/app/[locale]/opengraph-image writes the words on it. */
function sharePicture(p) {
  bay(p, VIEWS.share);
  const place = ({ size: [w, h], paint }, x, y, width, turn = 0) => {
    const canvas = document.createElement('canvas');
    paint(createPainter(canvas, w, h));
    p.g.save();
    p.g.translate(x, y);
    p.g.rotate(turn);
    p.g.imageSmoothingQuality = 'high';
    p.g.drawImage(canvas, -width / 2, (-width * h) / w / 2, width, (width * h) / w);
    p.g.restore();
  };
  place(MOON, 1440, 176, 170);
  seed(5);
  for (const [x, y, r, color] of [[1236, 118, 17, '#cfe2f8'], [1046, 262, 12], [1530, 352, 12], [874, 92, 11], [420, 66, 9, '#cfe2f8']]) star(p, x, y, r, color);
  for (const [x, y] of [[90, 72], [250, 108], [610, 84], [742, 50], [980, 158], [1120, 60], [1330, 66], [1386, 300], [1562, 66], [1092, 372], [1500, 440]]) p.painted(oval(x, y, 3.6, 3.4, 10, 0.08), '#e6f0fb', { rough: 0.4, size: 8, light: false });
  place(BOAT, 1262, 604, 620, -0.025);
}

// size painted, width saved, most KB. Backdrops get no tooth of their own: grain.webp lies over them.
const backdrop = (view, out, kb) => ({ size: VIEWS[view].size, out, kb, tooth: false, paint: (p) => bay(p, VIEWS[view]) });
export const pictures = {
  wide: backdrop('wide', 1600, 69),
  tablet: backdrop('tablet', 1200, 69),
  phone: backdrop('phone', 780, 44),
  boat: BOAT,
  moon: MOON,
  mist: { size: [1200, 260], out: 560, kb: 7.7, paint(p) { seed(10); mist(p, 600, 130, 520, 76, '#7fabd2', { n: 170, alpha: 0.13 }); } },
  stars: { size: [300, 100], out: 150, kb: 4, tooth: true, paint(p) { seed(3); star(p, 50, 50, 42); star(p, 150, 50, 42, '#cfe2f8'); p.painted(oval(250, 50, 26, 25, 12, 0.08), '#e6f0fb', { rough: 1, size: 12, light: false }); } },
  share: { size: VIEWS.share.size, out: 1200, kb: 180, tooth: true, paint: sharePicture },
};
