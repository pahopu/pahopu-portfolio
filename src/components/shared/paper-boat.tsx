import { cn } from "@/lib/utils";

/* Origami paper boat, side view, drawn from the CONGB812 palette: paper #E3EDF7 (lit face), shade #BFCDE0
   (shaded face), fold #8CA6C6 (creases and the darkest underside), water #5797CF, sunflower #F2C14E.
   Two sails share a centre crease; the trapezoid hull has a fold line with a darker underside strip;
   every facet is stroked in its own colour with round joins so no tip is sharp. The boat leans 3 degrees
   and sits in a wave band. Original artwork. */
export const BOAT_COLORS = { paper: "#E3EDF7", shade: "#BFCDE0", fold: "#8CA6C6", water: "#5797CF", star: "#F2C14E" };

const WAVE = "M10 112Q22 105 35 112T60 112T85 112T110 112T135 112T160 112T190 112Q197 124 170 131L30 131Q3 124 10 112Z";
const CREST = "M10 112Q22 105 35 112T60 112T85 112T110 112T135 112T160 112T190 112";

const facet = (d: string, fill: string) => (
  <path key={d} d={d} fill={fill} stroke={fill} strokeWidth="3" strokeLinejoin="round" />
);

/* Returns plain SVG elements (no components or fragments) so the same drawing also works inside the
   OG image renderer, which serialises <svg> children itself. Place inside a 200x140 viewBox. */
export const boatArt = (colors: typeof BOAT_COLORS = BOAT_COLORS, water = true) => [
  water && <ellipse key="reflection" cx="104" cy="130" rx="78" ry="5" fill={colors.water} opacity="0.28" />,
  <g key="boat" transform="rotate(-3 100 100)">
    {/* Sails: lit left, shaded right */}
    {facet("M100 14L50 82H100Z", colors.paper)}
    {facet("M100 14L148 82H100Z", colors.shade)}
    {/* Hull: lit and shaded upper panels, then a darker underside strip below the fold */}
    {facet("M18 86H100V102H38.6Z", colors.paper)}
    {facet("M100 86H182L161.4 102H100Z", colors.shade)}
    {facet("M38.6 102H100V114H54Z", colors.shade)}
    {facet("M100 102H161.4L146 114H100Z", colors.fold)}
    <g fill="none" stroke={colors.fold} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M100 14L50 82H148Z" />
      <path d="M100 14V114" />
      <path d="M18 86H182L146 114H54Z" />
      <path d="M38.6 102H161.4" strokeOpacity="0.7" />
    </g>
    <path
      d="M76 56L78.2 61.6L84 62.2L79.7 66L81 71.8L76 68.8L71 71.8L72.3 66L68 62.2L73.8 61.6Z"
      fill={colors.star}
      stroke={colors.star}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </g>,
  /* The wave overlaps the hull bottom so the boat sits in the water */
  water && <path key="wave" d={WAVE} fill={colors.water} opacity="0.5" />,
  water && <path key="crest" d={CREST} fill="none" stroke={colors.paper} strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />,
];

export const PaperBoat = ({ className, glow = true }: { className?: string; glow?: boolean }) => (
  <svg
    viewBox="0 0 200 140"
    className={cn("pointer-events-none select-none", className)}
    aria-hidden
    focusable="false"
  >
    {boatArt(BOAT_COLORS, glow)}
  </svg>
);
