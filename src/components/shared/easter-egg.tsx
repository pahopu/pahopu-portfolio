"use client";
/* eslint-disable @next/next/no-img-element -- pictures already sized for it */

import scraps from "@/assets/hero-day/day-scraps.webp";
import boat from "@/assets/hero-night/boat.webp";
import { StarDeco } from "@/components/shared/album-star";
import { useKonamiCode } from "@/hooks/use-konami-code";
import { useTypingSequence } from "@/hooks/use-typing-sequence";
import {
  type EffectTheme,
  clearIdleParticles,
  fireConfetti,
  loadPicture,
  spawnIdleParticle,
  toEffectTheme,
} from "@/lib/easter-egg-fx";
import { cn, prefersReducedMotion } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState } from "react";

/** Idle screensaver: starts after this long with no input at all. */
const IDLE_MS = 13_000;
/** One star / firefly per tick. */
const SPAWN_INTERVAL_MS = 900;
/** In the dark theme a paper boat sails across at the start and then about every 20 s. */
const BOAT_EVERY_TICKS = 22;
const BOAT_SAIL_MS = 20_000;

// Any of these means someone is here: stop the screensaver and re-arm the idle timer.
const ACTIVITY_EVENTS = [
  "mousemove",
  "mousedown",
  "pointerdown",
  "keydown",
  "touchstart",
  "touchmove",
  "wheel",
  "scroll",
] as const;

// Case-study dialog (Radix), mobile menu sheet, and the open Spotify panel
const BLOCKING_UI = '[role="dialog"], [data-player-panel]:not([hidden])';

const isScreensaverPaused = () =>
  document.hidden || document.querySelector(BLOCKING_UI) !== null;

/* The lantern boat of the night hero. Only rendered once loadPicture() has it, so it never flashes blank. */
const PaintedBoat = ({ className }: { className: string }) => (
  <img src={boat.src} width={boat.width} height={boat.height} alt="" decoding="sync" className={cn("h-auto select-none", className)} />
);

type EggKind = "konami" | "congbday" | "congb812";

export const EasterEgg = () => {
  const t = useTranslations("easter_egg");
  const { resolvedTheme, setTheme } = useTheme();
  const [boatKey, setBoatKey] = useState<number | null>(null);
  const [shootKey, setShootKey] = useState<number | null>(null);
  const [boatLoaded, setBoatLoaded] = useState(false);

  // Effects read the theme when they fire, not when they were scheduled
  const themeRef = useRef<EffectTheme>("light");
  const boatUntilRef = useRef(0);
  useEffect(() => {
    themeRef.current = toEffectTheme(resolvedTheme);
  }, [resolvedTheme]);

  const sailBoat = useCallback((force = false) => {
    if (prefersReducedMotion()) return;
    const now = Date.now();
    if (!force && now < boatUntilRef.current) return;
    boatUntilRef.current = now + BOAT_SAIL_MS;
    setBoatKey(now);
  }, []);

  /** Confetti for every theme; the dark one adds a shooting star and a boat, which the toast shows too. */
  const play = useCallback(
    (theme: EffectTheme) => {
      fireConfetti(theme);
      if (theme !== "dark") return;
      if (!prefersReducedMotion()) setShootKey(Date.now());
      loadPicture(boat.src).then(
        () => {
          setBoatLoaded(true);
          sailBoat(true);
        },
        () => {},
      );
    },
    [sailBoat],
  );

  const konami = useKonamiCode(() => play(themeRef.current));
  const congbday = useTypingSequence("congbday", () => {
    setTheme("light");
    play("light");
  });
  const congb812 = useTypingSequence("congb812", () => {
    setTheme("dark");
    play("dark");
  });

  // Idle screensaver
  useEffect(() => {
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    let spawnTimer: ReturnType<typeof setInterval> | undefined;
    let ticks = 0;

    const tick = () => {
      if (prefersReducedMotion() || isScreensaverPaused()) return;
      // A picture that arrives after the screensaver has stopped stays away
      const show = (src: string, appear: () => void) =>
        loadPicture(src).then(() => spawnTimer !== undefined && appear(), () => {});
      if (themeRef.current === "dark") {
        spawnIdleParticle();
        if (ticks % BOAT_EVERY_TICKS === 0) show(boat.src, sailBoat);
      } else {
        show(scraps.src, () => spawnIdleParticle(scraps.src));
      }
      ticks++;
    };

    const start = () => {
      if (prefersReducedMotion()) return;
      ticks = 0;
      clearInterval(spawnTimer);
      tick();
      spawnTimer = setInterval(tick, SPAWN_INTERVAL_MS);
    };

    const stop = () => {
      clearInterval(spawnTimer);
      spawnTimer = undefined;
      // Particles already in flight finish their own animation and remove themselves
    };

    const resetIdle = () => {
      stop();
      clearTimeout(idleTimer);
      idleTimer = setTimeout(start, IDLE_MS);
    };

    const onVisibility = () => {
      if (document.hidden) {
        stop();
        clearTimeout(idleTimer);
      } else {
        resetIdle();
      }
    };

    const listenerOptions = { passive: true, capture: true } as const;
    ACTIVITY_EVENTS.forEach((type) => window.addEventListener(type, resetIdle, listenerOptions));
    document.addEventListener("visibilitychange", onVisibility);
    resetIdle();

    return () => {
      stop();
      clearTimeout(idleTimer);
      ACTIVITY_EVENTS.forEach((type) => window.removeEventListener(type, resetIdle, listenerOptions));
      document.removeEventListener("visibilitychange", onVisibility);
      clearIdleParticles();
    };
  }, [sailBoat]);

  // If two activations overlap, CONGB812 shows first, then CONGBDAY, then Konami
  const active: EggKind | null = congb812 ? "congb812" : congbday ? "congbday" : konami.triggered ? "konami" : null;

  return (
    <>
      {boatKey !== null && (
        <div
          key={boatKey}
          data-easter-fx="boat"
          aria-hidden="true"
          className="fx-boat"
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) setBoatKey(null);
          }}
        >
          <div className="fx-boat-bob">
            <PaintedBoat className="w-20 sm:w-28" />
          </div>
        </div>
      )}
      {shootKey !== null && (
        <span
          key={shootKey}
          data-easter-fx="shooting-star"
          aria-hidden="true"
          className="fx-shooting-star"
          onAnimationEnd={() => setShootKey(null)}
        />
      )}
      {/* The live region stays mounted so screen readers announce the text when it appears */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 md:bottom-6 left-1/2 z-[9999] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2"
      >
        {active && (
          <div
            key={active}
            className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-300 px-5 py-3 rounded-2xl bg-card border border-primary/30 shadow-lg text-sm font-semibold text-card-foreground flex items-center gap-2.5"
          >
            {active === "congb812" && boatLoaded ? (
              <PaintedBoat className="-my-1 w-7 shrink-0" />
            ) : (
              <StarDeco className={cn("h-4 shrink-0 text-primary-ink", active === "congb812" ? "w-7" : "w-4")} />
            )}
            <span>{t(active)}</span>
          </div>
        )}
      </div>
    </>
  );
};
