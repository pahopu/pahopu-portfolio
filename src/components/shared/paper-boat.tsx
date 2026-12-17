import { cn } from "@/lib/utils";

/* Hand-drawn origami paper boat, side view. Flat colours straight from the CONGB812
   palette: paper #E3EDF7, shade #BFCDE0, sunflower #F2C14E. Original artwork. */
export const PaperBoat = ({ className, glow = true }: { className?: string; glow?: boolean }) => (
  <svg
    viewBox="0 0 200 140"
    className={cn("pointer-events-none select-none", className)}
    aria-hidden
    focusable="false"
  >
    {glow && <ellipse cx="100" cy="126" rx="78" ry="6" fill="#5797CF" opacity="0.35" />}
    {/* Sail: left face light, right face in shade */}
    <path d="M100 10 L46 82 L100 82 Z" fill="#E3EDF7" />
    <path d="M100 10 L154 82 L100 82 Z" fill="#BFCDE0" />
    {/* Hull: light left panel, shaded right panel */}
    <path d="M14 84 L100 84 L100 116 L52 116 Z" fill="#E3EDF7" />
    <path d="M100 84 L186 84 L148 116 L100 116 Z" fill="#BFCDE0" />
    {/* Fold lines */}
    <g fill="none" stroke="#8CA6C6" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M100 10 L46 82 L100 82 L154 82 Z" />
      <path d="M100 10 L100 116" />
      <path d="M14 84 L186 84 L148 116 L52 116 Z" />
      <path d="M32 100 L168 100" strokeOpacity="0.55" />
    </g>
    {/* Tiny sunflower-yellow star on the sail */}
    <path
      d="M76 56 L78.2 61.6 L84 62.2 L79.7 66 L81 71.8 L76 68.8 L71 71.8 L72.3 66 L68 62.2 L73.8 61.6 Z"
      fill="#F2C14E"
      stroke="#F2C14E"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);
