import { Line, Panel, SPARKLE, Scene } from "@/components/illustrations/paper";
import Image from "next/image";
import { useTranslations } from "next-intl";

interface ProjectImageProps {
  id: string;
  title: string;
  image: string;
}

/* Paper-craft scenes: one per project, 400×260 viewBox, no real data, no raster assets.
   Shared styling comes from <Scene>/<Panel>; colours from the --ill-* tokens (see globals.css). */

/* The label chip is the only translated text in a scene */
const useArtLabels = (id: string) => {
  const t = useTranslations("projects.art");
  return { kind: t(`${id}.kind`), tech: t(`${id}.tech`) };
};

const ink = { stroke: "var(--ill-ink)" } as const;
const dashLink = { stroke: "var(--ill-paper)" } as const;
const fill = (v: string) => ({ fill: `var(--ill-${v})` }) as const;

/* ---------- DIVA ERP: Admin / POS / CRM panels linked around a hub ---------- */
const ErpScene = () => {
  const art = useArtLabels("erp");
  return (
  <Scene {...art}>
    <g strokeWidth="1.5" opacity="0.85">
      <path className="ill-dash" d="M200 70V86" style={dashLink} />
      <path className="ill-dash" d="M178 112C160 114 150 130 136 140" style={dashLink} />
      <path className="ill-dash" d="M222 112C240 114 250 130 264 140" style={dashLink} />
    </g>

    <Panel x={156} y={22} w={88} h={48}>
      <text x={166} y={41} fontSize="10" className="ill-text">Admin</text>
      <Line x={166} y={49} w={34} />
      <rect x={210} y={46} width="5" height="14" rx="2" style={fill("a1")} />
      <rect x={218} y={40} width="5" height="20" rx="2" style={fill("accent")} />
      <rect x={226} y={50} width="5" height="10" rx="2" style={fill("a2")} />
    </Panel>

    <Panel x={44} y={118} w={92} h={56}>
      <text x={54} y={137} fontSize="10" className="ill-text">POS</text>
      <Line x={54} y={145} w={46} />
      <Line x={54} y={152} w={30} />
      <rect x={54} y={158} width="32" height="10" rx="5" strokeWidth="1.5" style={{ ...fill("accent"), ...ink }} />
    </Panel>

    <Panel x={264} y={118} w={92} h={56}>
      <text x={274} y={137} fontSize="10" className="ill-text">CRM</text>
      <circle cx={282} cy={153} r="6" strokeWidth="1.5" style={{ ...fill("a2"), ...ink }} />
      <circle cx={296} cy={153} r="6" strokeWidth="1.5" style={{ ...fill("a1"), ...ink }} />
      <Line x={274} y={163} w={52} />
    </Panel>

    {/* hub: layered sheets = shared monorepo core */}
    <g className="ill-float">
      <circle cx="200" cy="108" r="30" strokeWidth="1.5" strokeDasharray="2 5" style={{ ...dashLink }} opacity="0.7" />
      <circle cx="200" cy="108" r="22" fill="url(#ill-paper)" strokeWidth="1" filter="url(#ill-shadow)" style={{ stroke: "var(--ill-edge)" }} />
      <path d="M186 111L200 119L214 111M186 116L200 124L214 116" strokeWidth="1.5" style={ink} />
      <path d="M200 98L214 106L200 114L186 106Z" strokeWidth="1.5" style={{ ...fill("accent"), ...ink }} />
    </g>
  </Scene>
  );
};

/* ---------- CareLink: three role portals, a pulse line and a QR check-in card ---------- */
const PORTALS = [
  { x: 44, label: "Admin", tone: "a1" },
  { x: 156, label: "Doctor", tone: "accent" },
  { x: 268, label: "Provider", tone: "a2" },
] as const;

const QR_DOTS: [number, number][] = [[22, 22], [30, 22], [26, 29], [31, 31]];

const CareLinkScene = () => {
  const art = useArtLabels("carelink");
  return (
  <Scene {...art} dot="var(--ill-a2)">
    <g strokeWidth="1.5" opacity="0.85">
      {PORTALS.map((p) => (
        <path key={p.label} className="ill-dash" d={`M${p.x + 44} 70V104`} style={dashLink} />
      ))}
    </g>

    {PORTALS.map((p) => (
      <Panel key={p.label} x={p.x} y={22} w={88} h={48}>
        <circle cx={p.x + 18} cy={46} r="9" strokeWidth="1.5" style={{ ...fill(p.tone), ...ink }} />
        <circle cx={p.x + 18} cy={43} r="3" style={fill("paper")} />
        <path d={`M${p.x + 12} 53Q${p.x + 18} 47 ${p.x + 24} 53`} strokeWidth="1.5" style={ink} />
        <text x={p.x + 34} y={42} fontSize="10" className="ill-text">{p.label}</text>
        <Line x={p.x + 34} y={49} w={28} />
      </Panel>
    ))}

    {/* pulse line: soft halo + crisp stroke */}
    <path d="M40 112H110L122 112L130 92L140 130L150 104L158 112H232L242 112L250 96L258 124L266 112H360" strokeWidth="7" opacity="0.22" style={{ stroke: "var(--ill-pulse)" }} />
    <path className="ill-draw" d="M40 112H110L122 112L130 92L140 130L150 104L158 112H232L242 112L250 96L258 124L266 112H360" strokeWidth="2.5" style={{ stroke: "var(--ill-pulse)" }} />

    {/* QR check-in card */}
    <g className="ill-float">
      <Panel x={158} y={132} w={84} h={52}>
        <g transform="translate(168 140)" strokeWidth="1.5" style={ink}>
          <rect x="0" y="0" width="14" height="14" rx="3" />
          <rect x="22" y="0" width="14" height="14" rx="3" />
          <rect x="0" y="22" width="14" height="14" rx="3" />
          {[[4, 4], [26, 4], [4, 26]].map(([dx, dy]) => (
            <rect key={`${dx}-${dy}`} x={dx} y={dy} width="6" height="6" rx="1.5" stroke="none" style={fill("ink")} />
          ))}
          {QR_DOTS.map(([dx, dy]) => (
            <rect key={`d${dx}-${dy}`} x={dx} y={dy} width="5" height="5" rx="1" stroke="none" style={fill("ink")} />
          ))}
        </g>
        <circle cx={226} cy={170} r="10" strokeWidth="1.5" style={{ ...fill("a1"), ...ink }} />
        <path d="M221 170L225 174L231 166" strokeWidth="2" style={ink} />
      </Panel>
    </g>
  </Scene>
  );
};

/* ---------- Water Portal: phone with sound-wave + read-aloud button, droplets ---------- */
const DROP = "M0-22C14-2 18 6 18 14A18 18 0 0 1-18 14C-18 6-14-2 0-22Z";
const BARS = [10, 18, 28, 38, 46, 38, 28, 18, 10];

const Droplet = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeWidth="1" filter="url(#ill-shadow)" style={{ stroke: "var(--ill-edge)" }}>
    <path d={DROP} style={fill("paper")} />
    <path d="M0-22C14-2 18 6 18 14A18 18 0 0 1 0 32Z" style={fill("paper-shade")} />
    <path d="M-9 8Q-9 16 -3 20" strokeWidth="2" opacity="0.8" style={{ stroke: "var(--ill-blue)" }} />
  </g>
);

const WaterPortalScene = () => {
  const art = useArtLabels("uv-portal");
  return (
  <Scene {...art} dot="var(--ill-a2)">
    {/* voice waves leaving the phone */}
    <g strokeWidth="2.5" style={{ stroke: "var(--ill-paper)" }}>
      {[14, 26, 38].map((r, i) => (
        <g key={r} className="ill-wave" style={{ ["--o" as string]: 0.95 - i * 0.25, animationDelay: `${i * 0.3}s` }}>
          <path d={`M150 ${100 - r}A${r} ${r} 0 0 0 150 ${100 + r}`} />
          <path d={`M250 ${100 - r}A${r} ${r} 0 0 1 250 ${100 + r}`} />
        </g>
      ))}
    </g>

    <g className="ill-float"><Droplet x={84} y={132} s={1.15} /></g>
    <g className="ill-float" style={{ animationDelay: "1.2s" }}><Droplet x={322} y={52} s={0.7} /></g>

    {/* phone */}
    <rect x="160" y="18" width="80" height="164" rx="14" filter="url(#ill-shadow)" style={fill("ink")} />
    <rect x="165" y="23" width="70" height="154" rx="10" fill="url(#ill-paper)" />
    <rect x="188" y="27" width="24" height="4" rx="2" style={fill("ink")} />

    <g transform="translate(200 62) scale(0.62)" strokeWidth="2" style={ink}>
      <path d={DROP} style={fill("blue")} />
      <path d="M-9 6Q-9 14 -3 18" stroke="none" style={fill("paper")} />
    </g>

    <g strokeWidth="1.5" style={ink}>
      {BARS.map((h, i) => (
        <rect key={i} x={170 + i * 7} y={106 - h / 2} width="4" height={h} rx="2"
          style={i >= 3 && i <= 5 ? fill("accent") : fill("blue")} />
      ))}
    </g>

    <g strokeWidth="1.5" style={ink}>
      <rect x="175" y="138" width="50" height="24" rx="12" style={fill("accent")} />
      <path d="M188 144V156L198 150Z" strokeWidth="1" style={{ ...fill("ink"), ...ink }} />
      <rect x="205" y="146" width="12" height="3" rx="1.5" stroke="none" style={fill("ink")} />
      <rect x="205" y="152" width="8" height="3" rx="1.5" stroke="none" style={fill("ink")} />
    </g>
  </Scene>
  );
};

/* ---------- Hazard Map: accordion-folded paper map, tile grid, pin ---------- */
const MAP_CLIP = "M80 50L147 44L253 56L320 50V170L253 164L147 176L80 170Z";

const HazardMapScene = () => {
  const art = useArtLabels("uni-voice");
  return (
  <Scene {...art} dot="var(--ill-a1)">
    <g filter="url(#ill-shadow)">
      <path d="M80 50L147 44V176L80 170Z" fill="url(#ill-paper)" />
      <path d="M147 44L253 56V164L147 176Z" style={fill("paper-shade")} />
      <path d="M253 56L320 50V170L253 164Z" fill="url(#ill-paper)" />
    </g>
    <clipPath id="ill-map-clip"><path d={MAP_CLIP} /></clipPath>
    <g clipPath="url(#ill-map-clip)">
      <path d="M80 90H320M80 128H320M110 40V180M170 40V180M230 40V180M290 40V180" strokeWidth="1" opacity="0.22" style={ink} />
      <rect x="170" y="90" width="60" height="38" opacity="0.7" style={fill("accent")} />
      <rect x="110" y="128" width="60" height="38" opacity="0.5" style={fill("a3")} />
      <rect x="230" y="52" width="60" height="38" opacity="0.5" style={fill("a2")} />
      <path d="M70 146C120 120 160 154 210 130S290 112 330 126" strokeWidth="7" style={{ stroke: "var(--ill-blue)" }} />
      <path d="M70 146C120 120 160 154 210 130S290 112 330 126" strokeWidth="1.5" strokeDasharray="2 6" style={dashLink} />
    </g>
    <path d="M147 44V176M253 56V164" strokeWidth="1" style={{ stroke: "var(--ill-edge)" }} />
    <path d={MAP_CLIP} strokeWidth="1" style={{ stroke: "var(--ill-edge)" }} />

    {/* pin */}
    <ellipse className="ill-ripple" cx="205" cy="118" rx="24" ry="8" strokeWidth="1.5" style={{ stroke: "var(--ill-accent)" }} />
    <ellipse className="ill-ripple" cx="205" cy="118" rx="24" ry="8" strokeWidth="1.5" style={{ stroke: "var(--ill-accent)", animationDelay: "1.5s" }} />
    <ellipse cx="205" cy="118" rx="9" ry="3" opacity="0.3" style={fill("ink")} />
    <g className="ill-float">
      <path d="M205 116C193 100 188 94 188 84A17 17 0 1 1 222 84C222 94 217 100 205 116Z" strokeWidth="2" style={{ ...fill("accent"), ...ink }} />
      <circle cx="205" cy="84" r="6" strokeWidth="1.5" style={{ ...fill("paper"), ...ink }} />
    </g>
  </Scene>
  );
};

/* ---------- This portfolio: a browser window split into a day half and a night half ---------- */
const PortfolioScene = () => {
  const art = useArtLabels("portfolio");
  return (
  <Scene {...art} dot="var(--ill-a2)">
    <rect x="70" y="24" width="260" height="156" rx="12" fill="url(#ill-paper)" filter="url(#ill-shadow)" strokeWidth="1" style={{ stroke: "var(--ill-edge)" }} />
    <path d="M200 50H318V168H200Z" style={fill("blue")} />
    <path d="M70 50H330" strokeWidth="1.5" style={ink} />
    {[86, 98, 110].map((x, i) => (
      <circle key={x} cx={x} cy={37} r="4" strokeWidth="1" style={{ ...fill(["a1", "accent", "a2"][i]), ...ink }} />
    ))}

    {/* day half: sun and text lines */}
    <circle cx="112" cy="84" r="16" strokeWidth="1.5" style={{ ...fill("accent"), ...ink }} />
    <Line x={94} y={116} w={80} />
    <Line x={94} y={128} w={56} />
    <rect x="94" y="142" width="46" height="16" rx="8" strokeWidth="1.5" style={{ ...fill("a1"), ...ink }} />

    {/* night half: moon, stars and a paper boat */}
    <path d="M292 66A16 16 0 1 0 304 94A13 13 0 0 1 292 66Z" style={fill("paper")} />
    <path d={SPARKLE} transform="translate(230 76) scale(0.5)" style={fill("accent")} />
    <path d={SPARKLE} transform="translate(258 100) scale(0.35)" style={fill("paper")} />
    <g className="ill-float" strokeWidth="1.5" style={ink}>
      <path d="M224 140H300L284 158H240Z" style={fill("paper")} />
      <path d="M262 112L286 140H238Z" style={fill("paper-shade")} />
    </g>
  </Scene>
  );
};

/* ---------- Image Lens: an eye-lens over a grid of photos ---------- */
const PHOTOS = [
  { x: 74, y: 38, tone: "a1", rot: -3 },
  { x: 160, y: 38, tone: "a2", rot: 2 },
  { x: 246, y: 38, tone: "accent", rot: -2 },
  { x: 74, y: 92, tone: "a3", rot: 2 },
  { x: 160, y: 92, tone: "blue", rot: -2 },
  { x: 246, y: 92, tone: "a1", rot: 3 },
] as const;

const ImageLensScene = () => {
  const art = useArtLabels("image-lens");
  return (
  <Scene {...art} dot="var(--ill-a1)">
    {PHOTOS.map((p) => (
      <g key={`${p.x}-${p.y}`} transform={`rotate(${p.rot} ${p.x + 39} ${p.y + 25})`}>
        <rect x={p.x} y={p.y} width="78" height="50" rx="6" fill="url(#ill-paper)" strokeWidth="1" filter="url(#ill-shadow)" style={{ stroke: "var(--ill-edge)" }} />
        <rect x={p.x + 5} y={p.y + 5} width="68" height="34" rx="3" opacity="0.9" style={fill(p.tone)} />
        <path d={`M${p.x + 5} ${p.y + 39}L${p.x + 26} ${p.y + 20}L${p.x + 40} ${p.y + 31}L${p.x + 52} ${p.y + 24}L${p.x + 73} ${p.y + 39}Z`} opacity="0.55" style={fill("paper")} />
        <circle cx={p.x + 58} cy={p.y + 14} r="4" opacity="0.9" style={fill("paper")} />
      </g>
    ))}

    <g className="ill-float">
      <path d="M287 138L311 166" strokeWidth="11" style={ink} />
      <path d="M287 138L311 166" strokeWidth="6" style={{ stroke: "var(--ill-paper-shade)" }} />
      <circle cx="262" cy="114" r="34" opacity="0.3" style={fill("paper")} />
      <circle cx="262" cy="114" r="34" strokeWidth="10" style={ink} />
      <circle cx="262" cy="114" r="34" strokeWidth="6" style={{ stroke: "var(--ill-accent)" }} />
      <path d="M241 114Q262 96 283 114Q262 132 241 114Z" strokeWidth="1.5" style={{ ...fill("paper"), ...ink }} />
      <circle cx="262" cy="114" r="9" strokeWidth="1.5" style={{ ...fill("a1"), ...ink }} />
      <circle cx="262" cy="114" r="4" style={fill("ink")} />
      <circle cx="265" cy="110.5" r="1.8" style={fill("paper")} />
    </g>
  </Scene>
  );
};

/* ---------- Mario engine recreation: generic blocks, pipe and pixel sprites (no franchise art) ---------- */
const STAR_GRID = ["0001000", "0001000", "0111110", "1111111", "0111110", "0011100", "0110110"];
const pixels = (grid: string[], cell: number) =>
  grid.flatMap((row, r) => [...row].map((c, i) => (c === "1" ? `M${i * cell} ${r * cell}h${cell}v${cell}h-${cell}Z` : ""))).join("");
const STAR_PIXELS = pixels(STAR_GRID, 4);

const Block = ({ x, y, accent = false }: { x: number; y: number; accent?: boolean }) => (
  <g>
    <rect x={x} y={y} width="30" height="30" rx="3" strokeWidth="1.5" filter="url(#ill-shadow)" style={{ ...(accent ? fill("accent") : fill("paper")), ...ink }} />
    <rect x={x + 5} y={y + 5} width="20" height="20" rx="2" opacity="0.55" style={{ fill: accent ? "var(--ill-paper)" : "var(--ill-paper-shade)" }} />
    {[[x + 2, y + 2], [x + 25, y + 2], [x + 2, y + 25], [x + 25, y + 25]].map(([cx, cy]) => (
      <rect key={`${cx}-${cy}`} x={cx} y={cy} width="3" height="3" stroke="none" style={fill("ink")} shapeRendering="crispEdges" />
    ))}
  </g>
);

const MarioScene = () => {
  const art = useArtLabels("mario");
  return (
  <Scene {...art} dot="var(--ill-a3)">
    {/* pixel clouds */}
    <g shapeRendering="crispEdges" opacity="0.85" style={fill("paper")}>
      <path d="M44 62h28v-8h12v8h8v8H36v-8z" />
      <path d="M304 50h20v-6h10v6h6v6h-42v-6z" />
    </g>

    {/* ground: brick band with a grass lip */}
    <g filter="url(#ill-shadow)">
      <rect x="40" y="152" width="320" height="40" rx="4" fill="url(#ill-brick)" strokeWidth="1.5" style={ink} />
    </g>
    <rect x="40" y="148" width="320" height="8" rx="3" strokeWidth="1.5" style={{ ...fill("a1"), ...ink }} />

    {/* pipe */}
    <g filter="url(#ill-shadow)">
      <rect x="264" y="112" width="44" height="40" strokeWidth="1.5" style={{ ...fill("a1"), ...ink }} />
      <rect x="258" y="98" width="56" height="18" rx="4" strokeWidth="1.5" style={{ ...fill("a1"), ...ink }} />
    </g>
    <rect x="270" y="116" width="8" height="34" opacity="0.4" style={fill("paper")} />
    <rect x="266" y="102" width="6" height="10" rx="2" opacity="0.45" style={fill("paper")} />
    <rect x="294" y="116" width="10" height="34" opacity="0.18" style={fill("ink")} />

    {/* blocks + a bouncing accent block */}
    <Block x={92} y={92} />
    <g className="ill-float"><Block x={124} y={92} accent /></g>
    <Block x={156} y={92} />

    {/* pixel star sprite: ink shadow + accent body */}
    <g className="ill-float" shapeRendering="crispEdges">
      <path d={STAR_PIXELS} transform="translate(180 40)" opacity="0.35" style={fill("ink")} />
      <path d={STAR_PIXELS} transform="translate(178 38)" style={fill("accent")} />
    </g>
    <path d={SPARKLE} transform="translate(236 70) scale(0.5)" style={fill("paper")} opacity="0.9" />
  </Scene>
  );
};

export const ProjectImage = ({ id, title, image }: ProjectImageProps) => {
  switch (id) {
    case "erp": return <ErpScene />;
    case "carelink": return <CareLinkScene />;
    case "uv-portal": return <WaterPortalScene />;
    case "uni-voice": return <HazardMapScene />;
    case "portfolio": return <PortfolioScene />;
    case "image-lens": return <ImageLensScene />;
    case "mario": return <MarioScene />;
    default:
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      );
  }
};
