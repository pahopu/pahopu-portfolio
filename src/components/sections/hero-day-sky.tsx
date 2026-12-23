import { Cloud } from "@/components/illustrations/cloud";
import { SPARKLE } from "@/components/illustrations/paper";
import { PaperPlane } from "@/components/shared/paper-plane";
import { cn } from "@/lib/utils";

const STAR_PATH = "M12 2L14.39 8.26L21 9.27L16.5 13.97L17.78 21L12 17.77L6.22 21L7.5 13.97L3 9.27L9.61 8.26Z";
const SOFT_SHADOW = "drop-shadow(0 2px 3px rgb(18 48 127 / 0.28))";

/* Sun: a solid disc inside three soft concentric glows (decreasing opacity), ringed by eight short
   round-capped rays. Sits top-right like the moon. */
const Sun = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 200 200" className={cn("overflow-visible", className)} aria-hidden focusable="false">
    <defs>
      <radialGradient id="sun-haze" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#FFF4C2" stopOpacity="0.55" />
        <stop offset="0.5" stopColor="#FFE9A0" stopOpacity="0.2" />
        <stop offset="1" stopColor="#FFE566" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="sun-disc" cx="40%" cy="36%" r="70%">
        <stop offset="0" stopColor="#FFFBE0" />
        <stop offset="1" stopColor="#FFE566" />
      </radialGradient>
    </defs>
    <circle cx="100" cy="100" r="170" fill="url(#sun-haze)" />
    <circle cx="100" cy="100" r="84" fill="#FFF4C2" opacity="0.14" />
    <circle cx="100" cy="100" r="68" fill="#FFF4C2" opacity="0.24" />
    <circle cx="100" cy="100" r="54" fill="#FFF4C2" opacity="0.42" />
    <g className="sun-spin" stroke="#FFF1A8" strokeWidth="9" strokeLinecap="round">
      {Array.from({ length: 8 }, (_, i) => (
        <line
          key={i}
          x1="100" y1="8" x2="100" y2="24"
          opacity={i % 2 ? 0.7 : 0.95}
          transform={`rotate(${i * 45} 100 100)`}
        />
      ))}
    </g>
    <circle cx="100" cy="100" r="42" fill="url(#sun-disc)" stroke="#FFD84A" strokeWidth="1.2" />
  </svg>
);

const Star = ({ size, color, className, style, opacity = 1 }: { size: number; color: string; className?: string; style?: React.CSSProperties; opacity?: number }) => (
  <svg
    viewBox="0 0 24 24" width={size} height={size}
    className={cn("absolute", className)}
    style={{ color, filter: SOFT_SHADOW, opacity, ...style }}
    aria-hidden
  >
    <path d={STAR_PATH} fill="currentColor" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round" />
  </svg>
);

const Sparkle = ({ size, color = "#FFFFFF", className, delay = 0 }: { size: number; color?: string; className?: string; delay?: number }) => (
  <svg
    viewBox="0 0 24 24" width={size} height={size}
    className={cn("absolute star-twinkle", className)}
    style={{
      animationDelay: `${delay}s`,
      ["--twinkle-duration" as string]: "3.6s",
      ["--twinkle-min" as string]: 0.45,
      ["--twinkle-max" as string]: 1,
    }}
    aria-hidden
  >
    <path d={SPARKLE} fill={color} stroke={color} strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);

/* A small bunch of three paper balloons on curly strings */
const Balloons = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 110 170" className={cn("overflow-visible", className)} aria-hidden focusable="false" style={{ filter: SOFT_SHADOW }}>
    <g fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.85">
      <path d="M30 62C34 100 48 120 56 158" />
      <path d="M56 70C56 106 56 130 56 158" />
      <path d="M84 56C78 100 66 122 56 158" />
    </g>
    {[
      { cx: 30, cy: 40, rx: 21, ry: 26, fill: "#F5B8CC" },
      { cx: 56, cy: 46, rx: 21, ry: 26, fill: "#FFE566" },
      { cx: 84, cy: 38, rx: 20, ry: 25, fill: "#FF8C42" },
    ].map((b, i) => (
      <g key={i}>
        <ellipse cx={b.cx} cy={b.cy} rx={b.rx} ry={b.ry} fill={b.fill} stroke="rgb(18 48 127 / 0.18)" strokeWidth="1" />
        <path d={`M${b.cx - 4} ${b.cy + b.ry}l4 6l4 -6z`} fill={b.fill} />
        <ellipse cx={b.cx - 7} cy={b.cy - 9} rx="4" ry="7" fill="#FFFFFF" opacity="0.5" transform={`rotate(-20 ${b.cx - 7} ${b.cy - 9})`} />
      </g>
    ))}
  </svg>
);

/* Confetti pieces in the album palette (paper rectangles, dots, triangles, squiggles). */
type Piece = { shape: "rect" | "dot" | "tri" | "squig"; color: string; pos: string; rot: number; delay: number };
const CONFETTI: Piece[] = [
  // mobile-safe (top/bottom bands) — also shown on desktop
  { shape: "rect", color: "#FFE566", pos: "top-10 left-24", rot: 25, delay: 0 },
  { shape: "dot", color: "#F5B8CC", pos: "top-5 left-[38%]", rot: 0, delay: 0.7 },
  { shape: "tri", color: "#C8E645", pos: "top-9 right-[50%] xl:right-[27%]", rot: -20, delay: 1.2 },
  { shape: "squig", color: "#FF8C42", pos: "bottom-40 right-8", rot: 10, delay: 0.4 },
  { shape: "rect", color: "#F5B8CC", pos: "bottom-20 left-[58%]", rot: -35, delay: 1.6 },
  { shape: "dot", color: "#FFE566", pos: "bottom-44 left-6", rot: 0, delay: 2.1 },
  // desktop margins
  { shape: "rect", color: "#C8E645", pos: "hidden xl:block top-[40%] left-[2%]", rot: 40, delay: 0.3 },
  { shape: "squig", color: "#FFE566", pos: "hidden xl:block top-[16%] left-[19%]", rot: -15, delay: 1.1 },
  { shape: "tri", color: "#F5B8CC", pos: "hidden xl:block top-[34%] right-[3%]", rot: 25, delay: 0.9 },
  { shape: "dot", color: "#FF8C42", pos: "hidden xl:block top-[58%] right-[14%]", rot: 0, delay: 1.8 },
  { shape: "rect", color: "#FFE566", pos: "hidden xl:block top-[74%] right-[9%]", rot: -30, delay: 0.6 },
  { shape: "tri", color: "#FFE566", pos: "hidden xl:block top-[68%] left-[18%]", rot: 12, delay: 2.4 },
];

const Confetti = ({ piece }: { piece: Piece }) => (
  <svg
    viewBox="0 0 20 20" width={piece.shape === "squig" ? 26 : 14} height={piece.shape === "squig" ? 26 : 14}
    className={cn("absolute ill-float", piece.pos)}
    style={{ animationDelay: `${piece.delay}s`, filter: "drop-shadow(0 1px 1.5px rgb(18 48 127 / 0.3))" }}
    aria-hidden
  >
    <g transform={`rotate(${piece.rot} 10 10)`}>
      {piece.shape === "rect" && <rect x="6" y="2" width="8" height="16" rx="2" fill={piece.color} />}
      {piece.shape === "dot" && <circle cx="10" cy="10" r="6" fill={piece.color} />}
      {piece.shape === "tri" && <path d="M10 3L18 16H2Z" fill={piece.color} stroke={piece.color} strokeWidth="2" strokeLinejoin="round" />}
      {piece.shape === "squig" && <path d="M2 12C5 4 8 4 10 10C12 16 15 16 18 8" fill="none" stroke={piece.color} strokeWidth="3" strokeLinecap="round" />}
    </g>
  </svg>
);

/* CONGBDAY hero artwork: a bright day sky (the gradient itself lives in --hero-bg so first paint is
   already the sky), a glowing sun, layered paper clouds, a drifting paper plane, a few balloons,
   confetti and sparkles. Everything sits in the margins/bands so the copy stays on clean sky. */
export const HeroDaySky = () => (
  <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
    {/* Sun, top-right, partly tucked behind the near cloud */}
    <div className="absolute top-0 right-14 w-24 h-24 xl:top-[3%] xl:right-[5%] xl:w-36 xl:h-36">
      <Sun className="w-full h-full" />
    </div>

    {/* Layered paper clouds, two depths: near = bigger/faster, far = smaller/slower */}
    <div className="absolute -bottom-3 -left-4 xl:bottom-0 xl:left-0 cloud-near opacity-90">
      <Cloud className="w-44 h-22 xl:w-96 xl:h-48" satellite />
    </div>
    <div className="absolute top-12 -right-3 xl:top-[10%] xl:-right-4 cloud-near" style={{ animationDuration: "75s", animationDelay: "-20s" }}>
      <Cloud className="w-32 h-16 xl:w-72 xl:h-36" flip satellite />
    </div>
    <div className="hidden xl:block absolute top-[10%] left-[3%] cloud-far opacity-70">
      <Cloud className="w-40 h-20" variant="long" />
    </div>
    <div className="hidden xl:block absolute bottom-[16%] right-[1%] cloud-far opacity-70" style={{ animationDuration: "110s" }}>
      <Cloud className="w-44 h-22" flip />
    </div>

    {/* Balloons: desktop margin only */}
    <div className="hidden xl:block absolute top-[46%] right-[2.5%] w-24">
      <div className="balloon-sway"><Balloons className="w-full h-auto" /></div>
    </div>

    {/* Paper plane drifting slowly — the day counterpart of the night paper boat */}
    <div className="absolute bottom-[5.5rem] left-1 xl:bottom-auto xl:top-[42%] xl:left-[1.5%]">
      <div className="plane-drift">
        <PaperPlane className="w-20 sm:w-32 xl:w-60 h-auto" />
      </div>
    </div>

    {CONFETTI.map((piece, i) => <Confetti key={i} piece={piece} />)}

    {/* Playful stars: small, consistent sizes, album palette, soft shadow */}
    <Star size={28} color="#FFE566" className="top-9 left-3 xl:top-[8%] xl:left-[6%] animate-float" style={{ animationDuration: "3.6s" }} />
    <Star size={20} color="#F5B8CC" opacity={0.85} className="hidden xl:block top-[26%] left-[12%] animate-float" style={{ animationDuration: "4.4s", animationDelay: "0.8s" }} />
    <Star size={20} color="#C8E645" opacity={0.9} className="bottom-44 right-4 xl:bottom-auto xl:top-[64%] xl:right-[5%] animate-float" style={{ animationDuration: "4.9s", animationDelay: "1.4s" }} />
    <Star size={28} color="#FFE566" opacity={0.8} className="hidden xl:block bottom-[14%] left-[22%] animate-float" style={{ animationDuration: "4.1s", animationDelay: "0.4s" }} />

    {/* Sparkles */}
    <Sparkle size={16} className="top-12 right-[40%] xl:top-[20%] xl:right-[22%]" delay={0.2} />
    <Sparkle size={12} color="#FFE566" className="hidden xl:block top-[52%] left-[16%]" delay={1.3} />
    <Sparkle size={14} className="hidden xl:block top-[60%] right-[3%]" delay={2.1} />
    <Sparkle size={11} color="#FFE566" className="bottom-16 left-[42%] xl:bottom-[24%] xl:left-[30%]" delay={0.9} />
  </div>
);
