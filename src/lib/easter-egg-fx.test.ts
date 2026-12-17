import confetti from "canvas-confetti";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  FIREFLY_COLORS,
  IDLE_FX_ATTR,
  MAX_IDLE_PARTICLES,
  PALETTES,
  clearIdleParticles,
  fireConfetti,
  spawnDecoStar,
  spawnIdleParticle,
  toEffectTheme,
} from "./easter-egg-fx";

vi.mock("canvas-confetti", () => ({ default: vi.fn() }));

const stubMotion = (reduce: boolean) =>
  vi.stubGlobal("matchMedia", (query: string) => ({ media: query, matches: reduce }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(confetti).mockClear();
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
  it.each(["light", "dark"] as const)("uses the %s palette and opts into reduced-motion handling", (theme) => {
    fireConfetti(theme);
    vi.runAllTimers();
    const calls = vi.mocked(confetti).mock.calls;
    expect(calls.length).toBeGreaterThanOrEqual(3);
    for (const [options] of calls) {
      expect(options?.disableForReducedMotion).toBe(true);
      expect(options?.colors).toEqual(PALETTES[theme]);
    }
  });

  it("does nothing at all when the user prefers reduced motion", () => {
    stubMotion(true);
    fireConfetti("light");
    fireConfetti("dark");
    vi.runAllTimers();
    expect(confetti).not.toHaveBeenCalled();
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

  it("light spawns stars, dark spawns fireflies in the firefly colours", () => {
    spawnIdleParticle("light");
    spawnIdleParticle("dark");
    const [star, firefly] = Array.from(document.querySelectorAll<HTMLElement>(`[${IDLE_FX_ATTR}]`));
    expect(star.getAttribute(IDLE_FX_ATTR)).toBe("star");
    expect(star.textContent).toBe("★");
    expect(firefly.getAttribute(IDLE_FX_ATTR)).toBe("firefly");
    expect(firefly.textContent).toBe("");
    expect(FIREFLY_COLORS.some((c) => firefly.style.cssText.toLowerCase().includes(c.toLowerCase()))).toBe(true);
    for (const el of [star, firefly]) expect(el.getAttribute("aria-hidden")).toBe("true");
  });

  it("never keeps more than the cap on screen", () => {
    for (let i = 0; i < MAX_IDLE_PARTICLES + 8; i++) spawnIdleParticle("dark");
    expect(document.querySelectorAll(`[${IDLE_FX_ATTR}]`)).toHaveLength(MAX_IDLE_PARTICLES);
  });

  it("removes idle particles after their lifetime", () => {
    spawnIdleParticle("light");
    vi.advanceTimersByTime(6000);
    expect(document.querySelectorAll(`[${IDLE_FX_ATTR}]`)).toHaveLength(0);
  });

  it("hovering a particle pops it into non-interactive burst pieces that also clean up", () => {
    spawnIdleParticle("dark");
    const firefly = document.querySelector(`[${IDLE_FX_ATTR}]`) as HTMLElement;
    firefly.dispatchEvent(new MouseEvent("mouseenter"));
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
