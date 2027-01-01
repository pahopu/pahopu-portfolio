import { prefersReducedMotion } from "@/lib/utils";
import type confetti from "canvas-confetti";

/* Theme-aware easter-egg effects. Light = CONGBDAY (album palette), dark = CONGB812 (sunflower,
   pale blue and paper). Callers pass the theme read at trigger time, so switching theme is
   respected. Every DOM node created here is decorative: aria-hidden and removed after its TTL. */

export type EffectTheme = "light" | "dark";

export const PALETTES: Record<EffectTheme, readonly string[]> = {
  light: ["#C8E645", "#FFE566", "#5B8FE8", "#F5B8CC", "#FF8C42"],
  dark: ["#F2C14E", "#B4D0F5", "#D2E4F9", "#E3EDF7", "#5797CF"],
};

/** Dark idle fireflies: sunflower yellow and pale blue only. */
export const FIREFLY_COLORS: readonly string[] = ["#F2C14E", "#B4D0F5", "#D2E4F9"];

export const IDLE_FX_ATTR = "data-idle-fx";
export const MAX_IDLE_PARTICLES = 10;

export const toEffectTheme = (resolvedTheme: string | undefined): EffectTheme =>
  resolvedTheme === "dark" ? "dark" : "light";

/** Loads and decodes a picture, so that it appears whole. Rejects if it can't be had; the next call tries again. */
const pictures = new Map<string, Promise<void>>();
export function loadPicture(src: string): Promise<void> {
  let loading = pictures.get(src);
  if (!loading) {
    const img = new Image();
    img.src = src;
    loading = img.decode();
    loading.catch(() => pictures.delete(src));
    pictures.set(src, loading);
  }
  return loading;
}

const pick = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

/* ───── Confetti ───── */

/** One layer for every burst. It draws on the page: by default the library draws in a worker made from a blob,
    which our Content Security Policy blocks, and then the layer stays blank. */
let cannon: confetti.CreateTypes | undefined;

/** The library loads here, the first time it is wanted, and not with the page. */
export async function fireConfetti(theme: EffectTheme) {
  if (prefersReducedMotion()) return;
  const library = await import("canvas-confetti").then((m) => m.default, () => null);
  if (!library) return;
  const confetti = (cannon ??= library.create(undefined, { resize: true, useWorker: false }));
  if (theme === "dark") {
    fireSparkles(confetti);
    return;
  }
  const colors = [...PALETTES.light];
  const base = { colors, disableForReducedMotion: true };
  confetti({ ...base, particleCount: 120, spread: 80, origin: { y: 0.6 } });
  setTimeout(() => {
    confetti({ ...base, particleCount: 80, angle: 60, spread: 55, origin: { x: 0, y: 0.65 } });
    confetti({ ...base, particleCount: 80, angle: 120, spread: 55, origin: { x: 1, y: 0.65 } });
  }, 300);
}

/** CONGB812: small, slow, floaty stardust instead of big falling paper. */
function fireSparkles(fire: confetti.CreateTypes) {
  const base = {
    colors: [...PALETTES.dark],
    shapes: ["star", "circle"] as confetti.Shape[],
    scalar: 0.7,
    gravity: 0.45,
    decay: 0.92,
    ticks: 260,
    startVelocity: 22,
    disableForReducedMotion: true,
  };
  fire({ ...base, particleCount: 70, spread: 360, origin: { x: 0.5, y: 0.45 } });
  setTimeout(() => {
    fire({ ...base, particleCount: 30, angle: 60, spread: 70, origin: { x: 0, y: 0.7 } });
    fire({ ...base, particleCount: 30, angle: 120, spread: 70, origin: { x: 1, y: 0.7 } });
  }, 300);
}

/* ───── Small decorative stars (cursor trail, click ring, logo burst) ───── */

type DecoStarOptions = {
  x: number;
  y: number;
  size: number;
  color: string;
  animation: string;
  ttl: number;
  zIndex?: number;
};

/** A short-lived ★ that never takes pointer events or screen-reader attention. */
export function spawnDecoStar({ x, y, size, color, animation, ttl, zIndex = 40 }: DecoStarOptions) {
  const star = document.createElement("span");
  star.textContent = "★";
  star.setAttribute("aria-hidden", "true");
  star.style.cssText = `
    position:fixed;left:${x}px;top:${y}px;
    pointer-events:none;z-index:${zIndex};font-size:${size}px;color:${color};
    transform:translate(-50%,-50%);
    animation:${animation};
    user-select:none;line-height:1;
  `;
  document.body.appendChild(star);
  setTimeout(() => star.remove(), ttl);
}

/* ───── Hover burst ───── */

/** One of the six painted paper scraps of the light hero, `sprite`, on a square of `size` px. */
const scrap = (sprite: string, size: number) =>
  `width:${size}px;height:${size}px;background:url("${sprite}") ${Math.floor(Math.random() * 6) * 20}% 0 / 600% 100%;`;

/** With the sprite (light): a ring of small paper scraps. Without (dark): a small sparkle puff of glowing dots. */
function burstAt(cx: number, cy: number, sprite?: string) {
  const dark = !sprite;
  const count = dark ? 7 : 12;
  for (let i = 0; i < count; i++) {
    const mini = document.createElement("span");
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
    const distance = dark ? 14 + Math.random() * 16 : 28 + Math.random() * 32;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance;
    mini.setAttribute("aria-hidden", "true");
    if (dark) {
      const color = pick(FIREFLY_COLORS);
      const dot = 3 + Math.random() * 3;
      mini.style.cssText = `
        position:fixed;left:${cx}px;top:${cy}px;width:${dot}px;height:${dot}px;border-radius:50%;
        background:${color};box-shadow:0 0 6px 1px ${color};
        pointer-events:none;z-index:41;transform:translate(-50%,-50%);
      `;
    } else {
      mini.style.cssText = `
        position:fixed;left:${cx}px;top:${cy}px;${scrap(sprite, 11 + Math.random() * 9)}
        pointer-events:none;z-index:41;transform:translate(-50%,-50%);
      `;
    }
    document.body.appendChild(mini);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        mini.style.transition = "transform 0.4s ease-out, opacity 0.35s ease-out 0.05s";
        mini.style.transform = `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0)`;
        mini.style.opacity = "0";
      });
    });
    setTimeout(() => mini.remove(), 500);
  }
}

/* ───── Idle particles ───── */

/** Removes every idle particle that is still on screen. */
export function clearIdleParticles() {
  document.querySelectorAll(`[${IDLE_FX_ATTR}]`).forEach((node) => node.remove());
}

/** With the light hero's sprite of paper scraps: a drifting scrap. Without (dark): a firefly rising slowly.
    Skips when the cap is already reached. */
export function spawnIdleParticle(sprite?: string) {
  if (document.querySelectorAll(`[${IDLE_FX_ATTR}]`).length >= MAX_IDLE_PARTICLES) return;

  const dark = !sprite;
  const el = document.createElement("span");
  el.setAttribute(IDLE_FX_ATTR, dark ? "firefly" : "scrap");
  el.className = dark ? "idle-firefly" : "idle-scrap";
  el.setAttribute("aria-hidden", "true");
  const x = Math.random() * window.innerWidth;
  let duration: number;

  if (dark) {
    duration = 7 + Math.random() * 2;
    const color = pick(FIREFLY_COLORS);
    const rise = -(40 + Math.random() * 35);
    const sway = Math.round(8 + Math.random() * 18) * (Math.random() < 0.5 ? 1 : -1);
    // Soft glowing dot on a 14px hit area, drawn with one gradient (no box-shadow repaint cost)
    el.style.cssText = `
      position:fixed;left:${x}px;bottom:-10px;width:14px;height:14px;border-radius:50%;
      background:radial-gradient(circle, ${color} 0 2.5px, ${color}66 3px, transparent 7px);
      z-index:40;cursor:default;
      --rise:${rise}vh;--sway:${sway}px;
      animation:firefly-rise ${duration}s ease-in-out forwards;
    `;
  } else {
    duration = 3 + Math.random() * 1.5;
    const startR = Math.round(Math.random() * 120 - 60);
    const endR = startR + Math.round((Math.random() < 0.5 ? 1 : -1) * (90 + Math.random() * 270));
    el.style.cssText = `
      position:fixed;left:${x}px;bottom:-28px;${scrap(sprite, 16 + Math.random() * 12)}
      z-index:40;cursor:default;
      --start-r:${startR}deg;--end-r:${endR}deg;
      animation:star-drift-up ${duration}s ease-out forwards;
    `;
  }

  // The only interactive decoration: hovering (or touching) pops it into a burst
  let burst = false;
  const triggerBurst = () => {
    if (burst) return;
    burst = true;
    const rect = el.getBoundingClientRect();
    el.remove();
    burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, sprite);
  };
  el.addEventListener("mouseenter", triggerBurst, { once: true });
  el.addEventListener("touchstart", triggerBurst, { once: true, passive: true });
  document.body.appendChild(el);
  setTimeout(() => el.remove(), (duration + 0.5) * 1000);
}
