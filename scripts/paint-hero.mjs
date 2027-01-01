// Paints a hero into src/assets/hero-<name>, from scripts/hero-<name>/scene.js. Run: node scripts/paint-hero.mjs night|day [picture ...]
// Needs the Playwright Chromium the e2e suite already uses.
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

// sharp comes with Next. Canvas can only save WebP with lossless alpha, which doubles the boat.
const sharp = createRequire(createRequire(import.meta.url).resolve("next/package.json"))("sharp");
const here = new URL("./", import.meta.url);
const [hero, ...only] = process.argv.slice(2);
if (!["night", "day"].includes(hero)) throw new Error("Which hero? node scripts/paint-hero.mjs night|day [picture ...]");
const out = new URL(`../src/assets/hero-${hero}/`, here);

const browser = await chromium.launch();
const page = await browser.newPage();
await page.route("http://art.test/**", (route) => {
  const path = new URL(route.request().url()).pathname.slice(1);
  return route.fulfill(path ? { contentType: "text/javascript", body: readFileSync(new URL(path, here)) } : { contentType: "text/html", body: "<meta charset=utf-8>" });
});
await page.goto("http://art.test/");
const files = await page.evaluate(async ([hero, only]) => {
  const { createPainter } = await import("http://art.test/hero-night/paint.js");
  const { rnd, seed } = await import("http://art.test/hero-night/brush.js");
  const { pictures } = await import(`http://art.test/hero-${hero}/scene.js`);
  const png = (canvas) => canvas.toDataURL("image/png").split(",")[1];
  const files = {}, grain = hero === "day" ? "day-grain" : "grain";
  for (const [name, { size: [w, h], out, kb, tooth, paint }] of Object.entries(pictures)) {
    if (only.length && !only.includes(name)) continue;
    const canvas = document.createElement("canvas");
    const painter = createPainter(canvas, w, h);
    paint(painter);
    if (tooth) painter.finish();
    const small = document.createElement("canvas");
    small.width = out;
    small.height = Math.round((h / w) * out);
    const g = small.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(canvas, 0, 0, small.width, small.height);
    files[name] = [png(small), kb];
  }
  if (!only.length || only.includes(grain)) {
    // Paper tooth, kept apart from the backdrops: laid over them at screen size it stays sharp and costs little.
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d"), img = g.createImageData(128, 128);
    seed(11);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = rnd(), v = n > 0.5 ? 255 : 0;
      img.data.set([v, v, v, Math.round(Math.abs(n - 0.5) * 15)], i);
    }
    g.putImageData(img, 0, 0);
    files[grain] = [png(c), 0];
  }
  return files;
}, [hero, only]);
await browser.close();

await Promise.all(Object.entries(files).map(async ([name, [data, kb]]) => {
  const source = sharp(Buffer.from(data, "base64"));
  let bytes, quality = kb ? 90 : 100;
  do bytes = await source.clone().webp(kb ? { quality, alphaQuality: 60, effort: 6, smartSubsample: true } : { lossless: true }).toBuffer();
  while (kb && bytes.length > kb * 1024 && (quality -= 2) > 40);
  writeFileSync(new URL(`${name}.webp`, out), bytes);
  console.log(name.padEnd(13), `${(bytes.length / 1024).toFixed(1)} KB`.padStart(9), `q${quality}`);
}));
