// Regenerates the favicon / app-icon assets from one hand-drawn paper-boat definition.
// Run: node scripts/build-icons.mjs   (needs the Playwright Chromium the e2e suite already uses)
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), "..", "public");

// CONGBDAY (light) and CONGB812 (dark) palettes, straight from globals.css.
const LIGHT = { sailL: "#3260C0", sailR: "#2A4FA8", hullL: "#5B8FE8", hullR: "#3866C8", star: "#C8E645" };
const DARK = { sailL: "#E3EDF7", sailR: "#BFCDE0", hullL: "#E3EDF7", hullR: "#BFCDE0", star: "#F2C14E", bg: "#0E3458" };

const star = (cx, cy, r, cls) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    return `${(cx + rad * Math.cos(a)).toFixed(2)} ${(cy + rad * Math.sin(a)).toFixed(2)}`;
  });
  return `<path d="M${pts.join(" L")} Z" ${cls} stroke-width="0.8" stroke-linejoin="round"/>`;
};

// Boat drawn in a 32x32 box (x 3..29, y 3..27): two-tone sail, two-tone hull, one star.
const boat = (c) => {
  return `
  <path d="M16 3 L6 18 L16 18 Z" fill="${c.sailL}"/>
  <path d="M16 3 L26 18 L16 18 Z" fill="${c.sailR}"/>
  <path d="M3 19.8 L16 19.8 L16 27 L8 27 Z" fill="${c.hullL}"/>
  <path d="M16 19.8 L29 19.8 L24 27 L16 27 Z" fill="${c.hullR}"/>
  ${star(12.6, 13.6, 3.2, `fill="${c.star}" stroke="${c.star}"`)}`;
};

const place = (scale) => `transform="translate(16 16) scale(${scale}) translate(-16 -15)"`;
const svg = (inner, size = 32) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${size}" height="${size}">${inner}\n</svg>\n`;

const lightGroup = `<g ${place(1.1)}>${boat(LIGHT)}</g>`;
const darkGroup = `<rect width="32" height="32" rx="7" fill="${DARK.bg}"/><g ${place(0.86)}>${boat(DARK)}</g>`;

// favicon.svg: light-tab artwork by default, dark-tab artwork inside the OS dark-scheme media query.
const faviconAuto = svg(`
  <style>.d{display:none}@media (prefers-color-scheme:dark){.l{display:none}.d{display:inline}}</style>
  <g class="l">${lightGroup}</g>
  <g class="d">${darkGroup}</g>`);
const faviconLight = svg(lightGroup);
const faviconDark = svg(darkGroup);

writeFileSync(join(PUBLIC, "favicon.svg"), faviconAuto);
writeFileSync(join(PUBLIC, "favicon-light.svg"), faviconLight);
writeFileSync(join(PUBLIC, "favicon-dark.svg"), faviconDark);

const raster = (size, { rx, scale, bg = true }) =>
  svg(`${bg ? `<rect width="32" height="32" rx="${rx}" fill="${DARK.bg}"/>` : ""}<g ${place(scale)}>${boat(DARK)}</g>`, size);

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
const png = async (markup, size) => {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0;background:transparent">${markup}</body>`);
  return page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
};

const out = (name, buf) => writeFileSync(join(PUBLIC, name), buf);
out("apple-touch-icon.png", await png(raster(180, { rx: 0, scale: 0.78 }), 180));
out("icon-192.png", await png(raster(192, { rx: 7, scale: 0.78 }), 192));
out("icon-512.png", await png(raster(512, { rx: 7, scale: 0.78 }), 512));
out("icon-maskable-512.png", await png(raster(512, { rx: 0, scale: 0.6 }), 512));

// favicon.ico: 16 + 32 px PNG frames (hand-built ICO container).
const frames = [
  [16, await png(raster(16, { rx: 4, scale: 0.84 }), 16)],
  [32, await png(raster(32, { rx: 7, scale: 0.8 }), 32)],
];
const head = Buffer.alloc(6);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(frames.length, 4);
let offset = 6 + 16 * frames.length;
const dir = frames.map(([size, buf]) => {
  const e = Buffer.alloc(16);
  e[0] = size;
  e[1] = size;
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(buf.length, 8);
  e.writeUInt32LE(offset, 12);
  offset += buf.length;
  return e;
});
out("favicon.ico", Buffer.concat([head, ...dir, ...frames.map(([, b]) => b)]));
await browser.close();
