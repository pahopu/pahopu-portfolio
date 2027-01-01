import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  FIREFLY_COLORS,
  IDLE_FX_ATTR,
  MAX_IDLE_PARTICLES,
  PALETTES,
  clearIdleParticles,
  fireConfetti,
  loadPicture,
  spawnDecoStar,
  spawnIdleParticle,
  toEffectTheme,
} from "./easter-egg-fx";

const { confetti, create } = vi.hoisted(() => {
  const confetti = vi.fn();
  return { confetti, create: vi.fn(() => confetti) };
});
vi.mock("canvas-confetti", () => ({ default: { create } }));

const stubMotion = (reduce: boolean) =>
  vi.stubGlobal("matchMedia", (query: string) => ({ media: query, matches: reduce }));

beforeEach(() => {
  vi.useFakeTimers();
  confetti.mockClear();
  stubMotion(false);
});

afterEach(() => {
  clearIdleParticles();
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("palettes", () => {
  it("light is the CONGBDAY album palette, dark is CONGB812", () => {
    expect(PALETTES.light).toEqual(["#C8E645", "#FFE566", "#5B8FE8", "#F5B8CC", "#FF8C42"]);
    expect(PALETTES.dark).toEqual(["#F2C14E", "#B4D0F5", "#D2E4F9", "#E3EDF7", "#5797CF"]);
    expect(FIREFLY_COLORS).toEqual(["#F2C14E", "#B4D0F5", "#D2E4F9"]);
  });

  it("maps next-themes values to an effect theme", () => {
    expect(toEffectTheme("dark")).toBe("dark");
    expect(toEffectTheme("light")).toBe("light");
    expect(toEffectTheme(undefined)).toBe("light");
  });
});

describe("fireConfetti", () => {
  it.each(["light", "dark"] as const)("uses the %s palette and opts into reduced-motion handling", async (theme) => {
    await fireConfetti(theme);
    vi.runAllTimers();
    const calls = confetti.mock.calls;
    expect(calls.length).toBeGreaterThanOrEqual(3);
    for (const [options] of calls) {
      expect(options?.disableForReducedMotion).toBe(true);
      expect(options?.colors).toEqual(PALETTES[theme]);
    }
  });

  it("draws every burst on one layer, without the blob worker that the Content Security Policy blocks", async () => {
    await fireConfetti("light");
    await fireConfetti("dark");
    expect(create).toHaveBeenCalledExactlyOnceWith(undefined, { resize: true, useWorker: false });
  });

  it("does nothing at all when the user prefers reduced motion", async () => {
    stubMotion(true);
    await fireConfetti("light");
    await fireConfetti("dark");
    vi.runAllTimers();
    expect(confetti).not.toHaveBeenCalled();
  });
});

describe("loadPicture", () => {
  it("decodes a picture once, and tries again after a failure", async () => {
    const decode = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(undefined);
    vi.stubGlobal("Image", class { src = ""; decode = decode; });
    await expect(loadPicture("/boat.webp")).rejects.toThrow("offline");
    await expect(loadPicture("/boat.webp")).resolves.toBeUndefined();
    await loadPicture("/boat.webp");
    expect(decode).toHaveBeenCalledTimes(2);
  });
});

describe("decorative particles", () => {
  it("deco stars are aria-hidden, ignore the pointer, and clean themselves up", () => {
    spawnDecoStar({ x: 10, y: 10, size: 12, color: "#fff", animation: "cursor-star 1s", ttl: 500 });
    const star = document.body.querySelector("span") as HTMLElement;
    expect(star.getAttribute("aria-hidden")).toBe("true");
    expect(star.style.pointerEvents).toBe("none");
    vi.advanceTimersByTime(501);
    expect(document.body.querySelector("span")).toBeNull();
  });

  it("spawns a painted paper scrap with the sprite, and a firefly in the firefly colours without", () => {
    spawnIdleParticle("/scraps.webp");
    spawnIdleParticle();
    const [scrap, firefly] = Array.from(document.querySelectorAll<HTMLElement>(`[${IDLE_FX_ATTR}]`));
    expect(scrap.getAttribute(IDLE_FX_ATTR)).toBe("scrap");
    expect(scrap.textContent).toBe("");
    expect(firefly.getAttribute(IDLE_FX_ATTR)).toBe("firefly");
    expect(firefly.textContent).toBe("");
    expect(FIREFLY_COLORS.some((c) => firefly.style.cssText.toLowerCase().includes(c.toLowerCase()))).toBe(true);
    for (const el of [scrap, firefly]) expect(el.getAttribute("aria-hidden")).toBe("true");
  });

  it("never keeps more than the cap on screen", () => {
    for (let i = 0; i < MAX_IDLE_PARTICLES + 8; i++) spawnIdleParticle();
    expect(document.querySelectorAll(`[${IDLE_FX_ATTR}]`)).toHaveLength(MAX_IDLE_PARTICLES);
  });

  it("removes idle particles after their lifetime", () => {
    spawnIdleParticle("/scraps.webp");
    vi.advanceTimersByTime(6000);
    expect(document.querySelectorAll(`[${IDLE_FX_ATTR}]`)).toHaveLength(0);
  });

  it.each([undefined, "/scraps.webp"])("hovering a particle pops it into non-interactive burst pieces that also clean up (%s)", (sprite) => {
    spawnIdleParticle(sprite);
    const particle = document.querySelector(`[${IDLE_FX_ATTR}]`) as HTMLElement;
    particle.dispatchEvent(new MouseEvent("mouseenter"));
    expect(document.querySelector(`[${IDLE_FX_ATTR}]`)).toBeNull();
    const pieces = Array.from(document.body.querySelectorAll<HTMLElement>("span"));
    expect(pieces.length).toBeGreaterThan(0);
    for (const p of pieces) {
      expect(p.getAttribute("aria-hidden")).toBe("true");
      expect(p.style.pointerEvents).toBe("none");
    }
    vi.advanceTimersByTime(600);
    expect(document.body.querySelectorAll("span")).toHaveLength(0);
  });
});
