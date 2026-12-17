import { MistBand } from "@/components/illustrations/cloud";
import { PaperBoat } from "@/components/shared/paper-boat";

/* Deterministic stardust (seeded) so server and client always agree on positions. */
const mulberry32 = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const DUST = (() => {
  const rnd = mulberry32(812);
  return Array.from({ length: 56 }, (_, i) => ({
    left: rnd() * 100,
    top: rnd() * 92,
    size: 1 + rnd() * 2,
    opacity: 0.35 + rnd() * 0.5,
    twinkle: i % 3 === 0,
    duration: 2.6 + rnd() * 3,
    delay: rnd() * 4,
    warm: i % 7 === 0,
  }));
})();

const SPARKLES = [
  { left: "14%", top: "20%", size: 16, delay: 0.3 },
  { left: "78%", top: "38%", size: 12, delay: 1.4 },
  { left: "30%", top: "66%", size: 10, delay: 2.2 },
  { left: "90%", top: "72%", size: 14, delay: 0.9 },
];

const SparklePath = "M12 1 C12.6 8 16 11.4 23 12 C16 12.6 12.6 16 12 23 C11.4 16 8 12.6 1 12 C8 11.4 11.4 8 12 1 Z";

const Moon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden focusable="false">
    <defs>
      <mask id="congb812-crescent">
        <rect width="100" height="100" fill="white" />
        <circle cx="66" cy="38" r="31" fill="black" />
      </mask>
    </defs>
    <circle cx="50" cy="50" r="38" fill="#FFF1C9" mask="url(#congb812-crescent)" />
  </svg>
);

/* Dark-theme hero artwork: stardust, a few sparkles, and a paper boat drifting slowly.
   Moon is rendered by the Hero (it has its own rise/set animation). */
export const HeroNightSky = () => (
  <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
    {DUST.map((d, i) => (
      <span
        key={i}
        className={`absolute rounded-full ${d.twinkle ? "star-twinkle" : ""}`}
        style={{
          left: `${d.left}%`,
          top: `${d.top}%`,
          width: d.size,
          height: d.size,
          backgroundColor: d.warm ? "#F2C14E" : "#D2E4F9",
          opacity: d.opacity,
          ["--twinkle-duration" as string]: `${d.duration}s`,
          ["--twinkle-min" as string]: d.opacity * 0.35,
          ["--twinkle-max" as string]: Math.min(1, d.opacity + 0.3),
          animationDelay: `${d.delay}s`,
        }}
      />
    ))}
    {SPARKLES.map((s, i) => (
      <svg
        key={i}
        viewBox="0 0 24 24"
        className="absolute star-twinkle hidden sm:block"
        width={s.size}
        height={s.size}
        style={{
          left: s.left,
          top: s.top,
          animationDelay: `${s.delay}s`,
          ["--twinkle-duration" as string]: "4s",
          ["--twinkle-min" as string]: 0.35,
          ["--twinkle-max" as string]: 0.95,
        }}
      >
        <path d={SparklePath} fill="#F2C14E" />
      </svg>
    ))}

    {/* Drifting mist instead of daytime clouds */}
    <div className="absolute bottom-[6%] -left-[10%] w-[80%] h-40 mist-drift">
      <MistBand className="w-full h-full" />
    </div>
    <div className="absolute top-[12%] right-[2%] w-[45%] h-28 mist-drift hidden sm:block" style={{ animationDuration: "60s", animationDelay: "-15s" }}>
      <MistBand className="w-full h-full" />
    </div>

    {/* Paper boat drifting in the cosmos — bottom corner, clear of the text column */}
    <div className="absolute bottom-24 left-3 xl:bottom-[14%] xl:left-[7%]">
      <div className="boat-drift">
        <PaperBoat className="w-24 sm:w-32 xl:w-52 h-auto drop-shadow-[0_8px_24px_rgba(87,151,207,0.35)]" />
      </div>
    </div>
  </div>
);

export { Moon as NightMoon };
