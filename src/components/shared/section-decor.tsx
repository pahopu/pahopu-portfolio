import { SPARKLE } from "@/components/illustrations/paper";
import { mulberry32 } from "@/lib/prng";
import { cn } from "@/lib/utils";

/* Section backdrop decoration, deliberately different per theme and CSS/SVG only (no JS loops):

   CONGBDAY (light): a few small playful stars in the album palette with a soft shadow, placed
   ONLY in the side margins outside the 72rem content column, so they never sit on text or cards.
   CONGB812 (dark): fine stardust, tiny twinkling sparkles, a faint constellation and a soft
   moon-glow vignette — no big flat stars. Both layers are always rendered and switched with
   Tailwind's `dark:` variant, so there is no hydration mismatch and no flash on theme change.

   Place it as a direct child of a `relative overflow-hidden` section, before the content. */

const STAR_PATH = "M12 2L14.39 8.26L21 9.27L16.5 13.97L17.78 21L12 17.77L6.22 21L7.5 13.97L3 9.27L9.61 8.26Z";
const PALETTE = ["#FFE566", "#C8E645", "#F5B8CC", "#FF8C42", "#5B8FE8"];
const SIZES = [14, 20, 26];
const GAPS = [8, 26, 44];
/* Half of the content column (max-w-6xl = 72rem) */
const HALF_COLUMN = 576;

type Star = { side: "l" | "r"; top: number; size: number; gap: number; color: string; duration: number; delay: number };

const buildStars = (seed: number, perSide: number): Star[] => {
  const rnd = mulberry32(seed);
  const stars: Star[] = [];
  for (const side of ["l", "r"] as const) {
    for (let i = 0; i < perSide; i++) {
      stars.push({
        side,
        top: 6 + (i * 88) / perSide + rnd() * (60 / perSide),
        size: SIZES[Math.floor(rnd() * SIZES.length)],
        gap: GAPS[Math.floor(rnd() * GAPS.length)],
        color: PALETTE[Math.floor(rnd() * PALETTE.length)],
        duration: 4.5 + rnd() * 3,
        delay: rnd() * 3,
      });
    }
  }
  return stars;
};

const CONSTELLATIONS = [
  [[8, 70], [28, 40], [52, 52], [74, 18], [92, 30]],
  [[6, 24], [30, 58], [46, 30], [70, 66], [94, 44]],
  [[10, 50], [34, 16], [58, 44], [82, 12]],
] as const;

const DayStars = ({ seed, count }: { seed: number; count: number }) => (
  <div className="absolute inset-0 hidden xl:block dark:xl:hidden">
    {buildStars(seed, count).map((s, i) => (
      <svg
        key={i}
        viewBox="0 0 24 24"
        width={s.size}
        height={s.size}
        className="absolute animate-float"
        style={{
          top: `${s.top}%`,
          [s.side === "l" ? "left" : "right"]: `max(6px, calc(50% - ${HALF_COLUMN + s.size + s.gap}px))`,
          color: s.color,
          filter: "drop-shadow(0 2px 3px rgb(18 48 127 / 0.2))",
          animationDuration: `${s.duration}s`,
          animationDelay: `${s.delay}s`,
        }}
      >
        <path d={STAR_PATH} fill="currentColor" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round" />
      </svg>
    ))}
  </div>
);

const NightSky = ({ seed, constellation, sparkles }: { seed: number; constellation: boolean; sparkles: boolean }) => {
  const rnd = mulberry32(seed * 31 + 7);
  const pts = CONSTELLATIONS[seed % CONSTELLATIONS.length];
  const onRight = seed % 2 === 0;
  const twinkles = Array.from({ length: sparkles ? 4 : 2 }, (_, i) => ({
    left: i % 2 === 0 ? 2 + rnd() * 5 : 93 + rnd() * 4,
    top: 8 + rnd() * 80,
    size: 9 + Math.round(rnd() * 7),
    warm: i % 2 === 0,
    delay: rnd() * 4,
  }));
  return (
    <div className="absolute inset-0 hidden dark:block">
      {/* moon-glow vignette near the section edges */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 38% at 100% 0%, rgb(180 208 245 / 0.10), transparent 70%), radial-gradient(ellipse 50% 40% at 0% 100%, rgb(87 151 207 / 0.13), transparent 70%)",
        }}
      />
      {/* fine stardust: static dots from tiled gradients (zero DOM nodes) */}
      <div className="stardust absolute inset-0" style={{ backgroundPosition: `${seed * 53}px ${seed * 37}px, ${seed * 17}px ${seed * 71}px` }} />
      {constellation && (
        <svg
          viewBox="0 0 100 80"
          className={cn("absolute top-[5%] hidden md:block w-44 h-36", onRight ? "right-[3%]" : "left-[3%]")}
        >
          <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#B4D0F5" strokeOpacity="0.22" strokeWidth="0.5" />
          {pts.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 ? 1.1 : 1.6} fill={i === 0 ? "#F2C14E" : "#D2E4F9"} opacity={0.7} />
          ))}
        </svg>
      )}
      {twinkles.map((s, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          width={s.size}
          height={s.size}
          className="absolute hidden md:block star-twinkle"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            animationDelay: `${s.delay}s`,
            ["--twinkle-duration" as string]: "4.5s",
            ["--twinkle-min" as string]: 0.3,
            ["--twinkle-max" as string]: 0.9,
          }}
        >
          <path d={SPARKLE} fill={s.warm ? "#F2C14E" : "#B4D0F5"} />
        </svg>
      ))}
    </div>
  );
};

export const SectionDecor = ({
  seed,
  stars = 4,
  constellation = true,
  sparkles = true,
}: {
  seed: number;
  stars?: number;
  constellation?: boolean;
  sparkles?: boolean;
}) => (
  <div aria-hidden className="absolute inset-0 pointer-events-none select-none">
    <DayStars seed={seed} count={stars} />
    <NightSky seed={seed} constellation={constellation} sparkles={sparkles} />
  </div>
);
