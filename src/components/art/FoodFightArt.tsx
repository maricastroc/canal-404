import { ArrowBigDown } from "lucide-react";
import { DecoHead, MilaHead } from "@/components/characters/Heads";
import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { P } from "@/lib/palette";

const display = { fontFamily: "var(--font-luckiest)" };
const ink = { stroke: P.ink, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

type Pt = { x: number; y: number };
type Cam = { x: number; y: number; w: number };

const ART = "/assets/food-fight";

const SIZES = {
  deco: { w: 260, h: 330 },
  mila: { w: 220, h: 240 },
  rival: { w: 200, h: 250 },
  ourTable: { w: 680, h: 210 },
  rivalTable: { w: 380, h: 170 },
  sandwich: { w: 80, h: 54 },
  apple: { w: 54, h: 60 },
  grapes: { w: 60, h: 64 },
  banana: { w: 80, h: 48 },
  pudding: { w: 76, h: 62 },
  splatPudding: { w: 180, h: 130 },
} as const;

const DECO = { x: 330, standY: 800 };
const MILA = { x: 590, y: 790 };
const OUR_TABLE = { x: 400, y: 756 };
const AMMO_Y = 772;

type Food = "sandwich" | "apple" | "grapes" | "banana";

function Outline() {
  return (
    <defs>
      <filter id="ff-outline" x="-10%" y="-10%" width="120%" height="120%">
        <feMorphology in="SourceAlpha" operator="dilate" radius={3.4} result="grown" />
        <feFlood floodColor={P.ink} />
        <feComposite in2="grown" operator="in" result="edge" />
        <feMerge>
          <feMergeNode in="edge" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <clipPath id="ff-above-our-table">
        <rect x={0} y={0} width={1920} height={OUR_TABLE.y + 30} />
      </clipPath>
    </defs>
  );
}

function Sprite({ name, x, y, w, h, ax = 0.5, ay = 1, rotate = 0, flip = false, outline = "ff-outline", opacity }: { name: string; x: number; y: number; w: number; h: number; ax?: number; ay?: number; rotate?: number; flip?: boolean; outline?: string | null; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})${flip ? " scale(-1 1)" : ""}`} opacity={opacity}>
      <image href={`${ART}/${name}.svg`} x={-w * ax} y={-h * ay} width={w} height={h} filter={outline ? `url(#${outline})` : undefined} />
    </g>
  );
}

function FoodSprite({ food, x, y, s = 0.62, rotate = 0, outline = "ff-outline" }: { food: Food; x: number; y: number; s?: number; rotate?: number; outline?: string | null }) {
  const size = SIZES[food];
  return <Sprite name={food} x={x} y={y} w={size.w * s} h={size.h * s} rotate={rotate} outline={outline} />;
}

function Kid({ who, pose }: { who: "deco" | "mila"; pose: string }) {
  const size = SIZES[who];
  const at = who === "deco" ? { x: DECO.x, y: DECO.standY } : { x: MILA.x, y: MILA.y };
  return (
    <g clipPath="url(#ff-above-our-table)">
      <Sprite name={`${who}-${pose}`} x={at.x} y={at.y} w={size.w} h={size.h} />
    </g>
  );
}

const EDGE = "ff-howto-edge";
const SKIN = P.skinTan;
const SKIN_SHADE = P.skinTanShade;
const SHORTS = P.skyDeep;
const MILA_SKIN = "#f6dcc4";
const WALL = { mint: "#c8eadf", stripe: "#b9e0d3", tile: "#f7e7c2", grout: "#e8d3a3", floor: "#e8d3a3", check: "#d6bb88" };
const TABLE = { top: "#e8b46a", shine: "#fff1d6", cloth: P.white, check: P.tomato, leg: P.steelDeep };

function Panel({ cam, children }: { cam: Cam; children: React.ReactNode }) {
  const k = 200 / cam.w;
  return (
    <svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden>
      <defs>
        <filter id={EDGE} x="-10%" y="-10%" width="120%" height="120%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={2.2} result="grown" />
          <feFlood floodColor={P.ink} />
          <feComposite in2="grown" operator="in" result="edge" />
          <feMerge>
            <feMergeNode in="edge" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g transform={`scale(${k}) translate(${-cam.x} ${-cam.y})`}>{children}</g>
    </svg>
  );
}

function Limb({ d, color, w, line }: { d: string; color: string; w: number; line: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={P.ink} strokeWidth={w + line * 2} />
      <path d={d} stroke={color} strokeWidth={w} />
    </g>
  );
}

function quad(a: Pt, c: Pt, b: Pt, t: number): Pt {
  const v = 1 - t;
  return { x: v * v * a.x + 2 * v * t * c.x + t * t * b.x, y: v * v * a.y + 2 * v * t * c.y + t * t * b.y };
}

function evenDots(a: Pt, c: Pt, b: Pt, gap: number, skip = 0) {
  const pts = Array.from({ length: 241 }, (_, i) => quad(a, c, b, i / 240));
  const out: Pt[] = [];
  let run = -skip;
  let next = 0;
  for (let i = 1; i < pts.length; i += 1) {
    run += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (run >= next) {
      out.push(pts[i]);
      next += gap;
    }
  }
  return out;
}

function Dots({ pts, r, line }: { pts: Pt[]; r: number; line: number }) {
  return (
    <g>
      {pts.map((p) => (
        <circle key={`${Math.round(p.x)}-${Math.round(p.y)}`} cx={p.x} cy={p.y} r={r} fill={P.white} stroke={P.ink} strokeWidth={line} />
      ))}
    </g>
  );
}

function Finger({ x, y, rotate = 0, press = false, s }: Pt & { rotate?: number; press?: boolean; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      {press && <path d="M-6 -3.4 L-8.8 -5.4 M0 -5.8 L0 -9 M6 -3.4 L8.8 -5.4" stroke={P.ink} strokeWidth={0.9} strokeLinecap="round" />}
      <g {...ink} strokeWidth={0.9} fill={P.white}>
        <path d="M-1.9 6 L-1.9 1.2 Q-1.9 -0.8 0 -0.8 Q1.9 -0.8 1.9 1.2 L1.9 6" />
        <path d="M-1.9 6 Q-6.2 5.4 -5.6 9 L-4.6 12.6 Q-4 15.6 -0.6 15.6 L3.6 15.6 Q6.6 15.6 6.6 12.4 L6.6 8.2 Q6.6 6.2 4.6 6.4 Q4.4 4.6 2.6 5 Q1.9 5 1.9 6 Z" />
        <path d="M4.6 6.4 L4.6 9 M1.9 6 L1.9 9" fill="none" strokeWidth={0.6} />
        <rect x={-3.6} y={15.4} width={9.4} height={3.4} rx={1} fill={P.sky} />
      </g>
    </g>
  );
}

const DUCK = localized({ "pt-BR": "ABAIXAR", en: "DUCK" });

function DuckButton({ at, u, locale }: { at: Pt; u: number; locale: Locale }) {
  const r = 11 * u;
  return (
    <g>
      <circle cx={at.x + 0.9 * u} cy={at.y + 1.1 * u} r={r} fill={P.ink} />
      <circle cx={at.x} cy={at.y} r={r} fill={P.mint} stroke={P.ink} strokeWidth={1.2 * u} />
      <ArrowBigDown x={at.x - 4.4 * u} y={at.y - 8.2 * u} width={8.8 * u} height={8.8 * u} fill={P.cream} stroke={P.ink} strokeWidth={2.4} />
      <text x={at.x} y={at.y + 5.6 * u} textAnchor="middle" fontSize={3 * u} fill={P.ink} style={display}>
        {DUCK[locale]}
      </text>
      <Finger x={at.x + 7.4 * u} y={at.y + 6 * u} rotate={-48} s={u * 1.05} />
    </g>
  );
}

function Sparkle({ x, y, r, line }: Pt & { r: number; line: number }) {
  const c = r * 0.22;
  return <path d={`M${x} ${y - r} Q${x + c} ${y - c} ${x + r} ${y} Q${x + c} ${y + c} ${x} ${y + r} Q${x - c} ${y + c} ${x - r} ${y} Q${x - c} ${y - c} ${x} ${y - r} Z`} fill={P.sunPale} {...ink} strokeWidth={line} />;
}

function Pudding({ x, y, s, rotate = 0, line }: Pt & { s: number; rotate?: number; line: number }) {
  const w = line / s;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s}) translate(-38 -34)`} {...ink}>
      <path d="M10 54 L18 18 Q38 8 58 18 L66 54 Q38 62 10 54 Z" fill={P.sunPale} strokeWidth={w} />
      <path d="M18 18 Q38 8 58 18 L60 28 Q54 36 50 28 Q46 40 40 30 Q32 40 28 28 Q22 36 16 28 Z" fill="#b5652e" strokeWidth={w * 0.8} />
      <path d="M22 44 Q26 50 34 50" fill="none" stroke="#fff3c4" strokeWidth={w * 0.8} />
    </g>
  );
}

const AIM = { cam: { x: 196, y: 400, w: 800 }, rival: { x: 850, up: 806, table: 790, s: 0.95 }, from: { x: 468, y: 544 }, via: { x: 630, y: 392 } };

function AimPanel() {
  const { cam, rival, from, via } = AIM;
  const u = cam.w / 200;
  const face = { x: rival.x, y: rival.up - 136 };
  const ring = 116;
  const enter = (218 * Math.PI) / 180;
  const to = { x: face.x + Math.cos(enter) * (ring + 18), y: face.y + Math.sin(enter) * (ring + 18) };
  const dots = evenDots(from, via, to, 8.4 * u, 2 * u);
  const tail = quad(from, via, to, 0.97);
  const tip = Math.atan2(to.y - tail.y, to.x - tail.x) * (180 / Math.PI);
  const tw = rival.s * SIZES.rivalTable.w;
  return (
    <Panel cam={cam}>
      <image href={`${ART}/cafeteria-bg.svg`} x={0} y={0} width={1920} height={1080} />
      <ellipse cx={rival.x} cy={rival.table + SIZES.rivalTable.h * rival.s + 4} rx={tw * 0.52} ry={14} fill={P.ink} opacity={0.16} />
      <g clipPath="url(#ff-aim-rival)">
        <Sprite name="rival-cap-1-up" x={rival.x} y={rival.up} w={SIZES.rival.w * rival.s} h={SIZES.rival.h * rival.s} outline={EDGE} />
      </g>
      <clipPath id="ff-aim-rival">
        <rect x={0} y={0} width={1920} height={rival.table + 20} />
      </clipPath>
      <Sprite name="rival-table" x={rival.x} y={rival.table} w={tw} h={SIZES.rivalTable.h * rival.s} ay={0} outline={EDGE} />
      <Sprite name="deco-throw" x={DECO.x} y={DECO.standY} w={260} h={380} ay={330 / 380} outline={EDGE} />
      <ellipse cx={OUR_TABLE.x - 80} cy={OUR_TABLE.y + SIZES.ourTable.h + 6} rx={SIZES.ourTable.w * 0.5} ry={16} fill={P.ink} opacity={0.18} />
      <Sprite name="our-table" x={OUR_TABLE.x - 80} y={OUR_TABLE.y} w={SIZES.ourTable.w} h={SIZES.ourTable.h} ay={0} outline={EDGE} />
      <FoodSprite food="grapes" x={230} y={AMMO_Y} outline={EDGE} />
      <FoodSprite food="apple" x={284} y={AMMO_Y} outline={EDGE} />
      <FoodSprite food="banana" x={348} y={AMMO_Y} rotate={-6} outline={EDGE} />
      <FoodSprite food="sandwich" x={436} y={588} s={0.92} rotate={-16} outline={EDGE} />
      <Dots pts={dots} r={1.25 * u} line={0.55 * u} />
      <path d="M-2.4 -2.6 L2 0 L-2.4 2.6 Z" transform={`translate(${to.x} ${to.y}) rotate(${tip}) scale(${u})`} fill={P.white} {...ink} strokeWidth={0.55} />
      <circle cx={face.x} cy={face.y} r={ring} fill="none" stroke={P.ink} strokeWidth={2.3 * u} />
      <circle cx={face.x} cy={face.y} r={ring} fill="none" stroke={P.sun} strokeWidth={1.1 * u} strokeDasharray={`${3.6 * u} ${2.4 * u}`} />
      {[0, 90, 180, 270].map((a) => {
        const t = (a * Math.PI) / 180;
        const c = Math.cos(t);
        const s = Math.sin(t);
        return <path key={a} d={`M${face.x + c * (ring - 9)} ${face.y + s * (ring - 9)} L${face.x + c * (ring + 16)} ${face.y + s * (ring + 16)}`} stroke={P.ink} strokeWidth={1.3 * u} strokeLinecap="round" />;
      })}
      <Finger x={rival.x + 22} y={rival.up - 40} rotate={-22} s={u * 1.1} />
    </Panel>
  );
}

function SideRoom({ floor }: { floor: number }) {
  const band = floor - 250;
  return (
    <g>
      <rect x={0} y={0} width={1000} height={band} fill={WALL.mint} />
      {[40, 250, 460, 670, 880].map((x) => (
        <rect key={x} x={x} y={0} width={80} height={band} fill={WALL.stripe} />
      ))}
      <rect x={0} y={band} width={1000} height={floor - band} fill={WALL.tile} />
      <g stroke={WALL.grout} strokeWidth={3.5}>
        {[1, 2, 3, 4].map((i) => (
          <path key={`h${i}`} d={`M0 ${band + i * 46} L1000 ${band + i * 46}`} />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <path key={`v${i}`} d={`M${i * 92 + 40} ${band + 20} L${i * 92 + 40} ${floor}`} />
        ))}
      </g>
      <rect x={0} y={band - 20} width={1000} height={20} fill={P.tomato} />
      <path d={`M0 ${band - 20} L1000 ${band - 20} M0 ${band} L1000 ${band}`} stroke={P.ink} strokeWidth={4} />
      <rect x={0} y={floor} width={1000} height={200} fill={WALL.floor} />
      <g fill={WALL.check}>
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={i * 120} y={floor} width={60} height={46} />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={`b${i}`} x={i * 120 + 60} y={floor + 46} width={60} height={46} />
        ))}
      </g>
      <path d={`M0 ${floor} L1000 ${floor}`} stroke={P.ink} strokeWidth={5} />
    </g>
  );
}

function SideTable({ x0, x1, top, floor, line }: { x0: number; x1: number; top: number; floor: number; line: number }) {
  const slab = 30;
  const hem = floor - 78;
  const cx0 = x0 + 10;
  const cx1 = x1 - 10;
  const n = 8;
  const step = (cx1 - cx0) / n;
  const scallops = Array.from({ length: n }, (_, i) => `Q${cx1 - step * (i + 0.5)} ${hem + 18} ${cx1 - step * (i + 1)} ${hem}`).join(" ");
  const cloth = `M${cx0} ${top + slab} L${cx1} ${top + slab} L${cx1} ${hem} ${scallops} Z`;
  const sq = 34;
  return (
    <g>
      <ellipse cx={(x0 + x1) / 2} cy={floor + 6} rx={(x1 - x0) * 0.56} ry={12} fill={P.ink} opacity={0.18} />
      {[x0 + 46, x1 - 46].map((lx) => (
        <g key={lx}>
          <path d={`M${lx} ${hem} L${lx} ${floor - 6}`} stroke={P.ink} strokeWidth={16 + line * 2} strokeLinecap="round" />
          <path d={`M${lx} ${hem} L${lx} ${floor - 6}`} stroke={TABLE.leg} strokeWidth={16} strokeLinecap="round" />
        </g>
      ))}
      <clipPath id="ff-side-cloth">
        <path d={cloth} />
      </clipPath>
      <path d={cloth} fill={TABLE.cloth} />
      <g clipPath="url(#ff-side-cloth)" fill={TABLE.check}>
        {Array.from({ length: Math.ceil((hem + 20 - top - slab) / sq) }, (_, row) =>
          Array.from({ length: Math.ceil((cx1 - cx0) / sq) }, (_, col) => ((col + row) % 2 === 0 ? <rect key={`${row}-${col}`} x={cx0 + col * sq} y={top + slab + row * sq} width={sq} height={sq} /> : null)),
        )}
      </g>
      <path d={cloth} fill="none" stroke={P.ink} strokeWidth={line} strokeLinejoin="round" />
      <rect x={x0} y={top} width={x1 - x0} height={slab} rx={8} fill={TABLE.top} stroke={P.ink} strokeWidth={line} />
      <path d={`M${x0 + 14} ${top + 9} L${x1 - 14} ${top + 9}`} stroke={TABLE.shine} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
    </g>
  );
}

const DECO_PROFILE = {
  skull: "M112 167 Q70 165 50 132 Q36 100 50 70 Q70 40 104 40 Q146 42 156 80 Q160 94 160 102 Q166 110 175 115 Q181 123 171 127 Q164 128 161 130 Q165 136 162 140 Q159 145 163 150 Q161 162 141 166 Q127 169 112 167 Z",
  shade: "M58 126 Q78 158 118 162 Q82 150 66 124 Z",
  hair: "M60 142 Q36 112 44 80 L18 70 L48 60 L34 30 L68 42 L70 8 L96 34 L114 2 L124 36 L150 18 L148 48 L176 46 L160 72 Q152 64 142 70 Q132 62 120 68 Q110 60 100 70 Q86 66 80 80 Q72 96 78 116 Q74 134 60 142 Z",
  streaks: "M62 44 L76 62 M98 30 L102 54 M128 34 L122 58 M40 70 L60 76",
};

function DecoProfileHead({ line }: { line: number }) {
  return (
    <g {...ink}>
      <path d="M90 146 L90 182 L116 182 L116 146 Z" fill={SKIN} strokeWidth={line} />
      <path d={DECO_PROFILE.skull} fill={SKIN} strokeWidth={line * 1.1} />
      <path d={DECO_PROFILE.shade} fill={SKIN_SHADE} stroke="none" opacity={0.55} />
      <path d={DECO_PROFILE.hair} fill={P.tangerineDeep} strokeWidth={line * 1.1} />
      <path d={DECO_PROFILE.streaks} stroke={P.tangerine} strokeWidth={line * 0.9} />
      <ellipse cx={87} cy={116} rx={11} ry={15} fill={SKIN} strokeWidth={line * 0.9} />
      <path d="M83 109 Q92 107 92 116 Q92 123 85 123" fill="none" strokeWidth={line * 0.6} />
      <ellipse cx={143} cy={104} rx={9} ry={13} fill={P.white} strokeWidth={line * 0.85} />
      <circle cx={140} cy={97} r={5.2} fill={P.ink} stroke="none" />
      <circle cx={141.6} cy={95} r={1.6} fill={P.white} stroke="none" />
      <path d="M124 80 Q137 68 153 73" fill="none" strokeWidth={line * 1.15} />
      <g fill={SKIN_SHADE} stroke="none">
        <circle cx={120} cy={134} r={2.6} />
        <circle cx={114} cy={140} r={2.6} />
        <circle cx={126} cy={141} r={2.6} />
      </g>
      <g transform="rotate(-18 136 128)">
        <rect x={122} y={120} width={28} height={13} rx={5} fill={P.cream} strokeWidth={line * 0.6} />
        <path d="M130 122 L130 131 M136 122 L136 131 M142 122 L142 131" stroke={P.cream3} strokeWidth={2} />
      </g>
      <path d="M136 138 Q149 134 162 137 L161 151 Q149 155 137 151 Z" fill={P.white} strokeWidth={line * 0.8} />
      <path d="M137 144 L161 144 M145 137 L145 152 M153 136 L153 153" fill="none" strokeWidth={line * 0.5} />
      <ellipse cx={128} cy={130} rx={10} ry={5.5} fill={P.blush} stroke="none" opacity={0.6} />
    </g>
  );
}

function CrouchedDeco({ x, floor, s }: { x: number; floor: number; s: number }) {
  const line = 5;
  const neck = { x: 14, y: -176 };
  const tilt = 30;
  const torso = "M-84 -96 Q-92 -150 -62 -180 Q-34 -204 8 -196 Q40 -188 50 -164 Q58 -134 44 -104 L-30 -66 Q-74 -62 -84 -96 Z";
  return (
    <g transform={`translate(${x} ${floor}) scale(${s})`}>
      <path d="M-22 -24 L22 -24 Q46 -22 54 -9 Q56 0 46 0 L-20 0 Q-26 0 -26 -8 Z" fill={P.tomatoDeep} {...ink} strokeWidth={line} />
      <path d={torso} fill={P.sun} {...ink} strokeWidth={line} />
      <clipPath id="ff-duck-shirt">
        <path d={torso} />
      </clipPath>
      <g clipPath="url(#ff-duck-shirt)">
        <path d="M30 -112 Q54 -132 50 -172 L70 -172 L70 -100 Z" fill={P.sunDeep} />
        <path d="M-100 -164 L70 -104" stroke={P.tomato} strokeWidth={15} />
      </g>
      <path d={torso} fill="none" {...ink} strokeWidth={line} />
      <path d="M-90 -92 Q-96 -54 -60 -50 L28 -74 L18 -128 L-62 -122 Q-86 -118 -90 -92 Z" fill={SHORTS} {...ink} strokeWidth={line} />
      <Limb d="M24 -101 L76 -116" color={SKIN} w={24} line={line} />
      <Limb d="M80 -114 L28 -30" color={SKIN} w={22} line={line} />
      <path d="M-2 -26 L42 -26 Q70 -24 78 -10 Q80 0 70 0 L0 0 Q-6 0 -6 -9 Z" fill={P.tomato} {...ink} strokeWidth={line} />
      <path d="M1 -7 L74 -7" stroke={P.white} strokeWidth={4} strokeLinecap="round" />
      <g transform={`translate(${neck.x} ${neck.y}) rotate(${tilt}) translate(-103 -178)`}>
        <DecoProfileHead line={line} />
      </g>
      <Limb d="M6 -172 Q4 -122 34 -98 L84 -86" color={P.sun} w={18} line={line} />
      <circle cx={90} cy={-86} r={15} fill={SKIN} {...ink} strokeWidth={line} />
    </g>
  );
}

function DuckPanel({ locale }: { locale: Locale }) {
  const cam = { x: 0, y: 0, w: 1000 };
  const u = cam.w / 200;
  const floor = 566;
  const table = { x0: 560, x1: 900, top: 226 };
  const pudding = { x: 512, y: 150 };
  const deco = 418;
  const trail = evenDots({ x: 1010, y: 190 }, { x: 800, y: 80 }, { x: pudding.x + 140, y: pudding.y - 10 }, 7.6 * u, 4 * u);
  return (
    <Panel cam={cam}>
      <SideRoom floor={floor} />
      <SideTable {...table} floor={floor} line={1.1 * u} />
      <FoodSprite food="apple" x={640} y={table.top + 6} s={0.9} outline={EDGE} />
      <FoodSprite food="grapes" x={720} y={table.top + 6} s={0.9} outline={EDGE} />
      <ellipse cx={deco + 10} cy={floor + 4} rx={120} ry={11} fill={P.ink} opacity={0.18} />
      <CrouchedDeco x={deco} floor={floor} s={0.94} />
      <Dots pts={trail} r={1.1 * u} line={0.5 * u} />
      <g stroke={P.ink} strokeWidth={1.1 * u} strokeLinecap="round">
        <path d={`M${pudding.x + 58} ${pudding.y - 30} L${pudding.x + 112} ${pudding.y - 40}`} />
        <path d={`M${pudding.x + 66} ${pudding.y + 4} L${pudding.x + 132} ${pudding.y}`} />
        <path d={`M${pudding.x + 56} ${pudding.y + 36} L${pudding.x + 104} ${pudding.y + 38}`} />
      </g>
      <Pudding x={pudding.x} y={pudding.y} s={1.3} rotate={-18} line={1.05 * u} />
      <g {...ink} strokeWidth={0.8 * u} fill={P.skyPale}>
        <path d="M0 -26 Q-10 -9 0 -4 Q10 -9 0 -26 Z" transform={`translate(${deco - 18} 300) rotate(-30)`} />
        <path d="M0 -26 Q-10 -9 0 -4 Q10 -9 0 -26 Z" transform={`translate(${deco - 38} 336) rotate(-62) scale(0.8)`} />
      </g>
      <DuckButton at={{ x: 82, y: 560 }} u={u} locale={locale} />
    </Panel>
  );
}

const RELOAD = { cam: { x: 130, y: 470, w: 700 }, deco: 236, slots: [336, 378, 420, 462, 504, 548], table: { x: 470, y: 756 } };

const MILA_BODY = {
  edge: 262,
  torso: "M19 216 L181 216 L184 300 L16 300 Z",
  shade: "M152 216 L181 216 L184 300 L156 300 Z",
  shoulder: { x: 40, y: 200 },
  elbow: { x: 2, y: 244 },
  wrist: { x: -46, y: 250 },
  restShoulder: { x: 160, y: 200 },
  restElbow: { x: 188, y: 238 },
  restHand: { x: 194, y: 262 },
};

function MilaRestingHand({ x, y, line }: Pt & { line: number }) {
  return (
    <g transform={`translate(${x} ${y})`} {...ink} strokeWidth={line}>
      <path d="M-14 -10 Q-15 -20 -2 -20 L8 -19 Q16 -17 15 -8 L15 6 Q14 12 7 12 L-8 12 Q-15 11 -14 4 Z" fill={MILA_SKIN} />
      <path d="M-6 2 L-6 12 M2 2 L2 12 M9 2 L9 11" fill="none" strokeWidth={line * 0.55} />
    </g>
  );
}

function ReloadPanel({ locale }: { locale: Locale }) {
  const { cam, deco, slots, table } = RELOAD;
  const u = cam.w / 200;
  const line = 4.5;
  const foods: Food[] = ["grapes", "apple", "banana", "apple"];
  const fresh = slots[3];
  const sandwich = { x: slots[4], bottom: AMMO_Y - 7, w: SIZES.sandwich.w * 0.7, h: SIZES.sandwich.h * 0.7 };
  const origin = { x: sandwich.x + 90, y: table.y - MILA_BODY.edge };
  const m = (p: Pt) => ({ x: origin.x + p.x, y: origin.y + p.y });
  const b = MILA_BODY;
  const [sh, el, wr] = [m(b.shoulder), m(b.elbow), m(b.wrist)];
  const [rs, re, rh] = [m(b.restShoulder), m(b.restElbow), m(b.restHand)];
  const grip = { x: sandwich.x + sandwich.w / 2 + 1, y: sandwich.bottom - sandwich.h * 0.5 };
  const reach = `M${sh.x} ${sh.y} L${el.x} ${el.y} L${wr.x} ${wr.y}`;
  const rest = `M${rs.x} ${rs.y} L${re.x} ${re.y} L${rh.x} ${rh.y - 10}`;
  const sleeve = 13;
  return (
    <Panel cam={cam}>
      <image href={`${ART}/cafeteria-bg.svg`} x={0} y={0} width={1920} height={1080} />
      <Sprite name="splat-pudding" x={250} y={560} w={SIZES.splatPudding.w * 0.7} h={SIZES.splatPudding.h * 0.7} ay={0.5} rotate={-10} outline={null} opacity={0.85} />
      <clipPath id="ff-reload-behind">
        <rect x={0} y={0} width={1920} height={table.y + 8} />
      </clipPath>
      <g clipPath="url(#ff-reload-behind)">
        <Limb d={`M${deco - 66} ${table.y + 30} L${deco - 90} ${table.y - 34} L${deco - 44} ${table.y - 84}`} color={P.sun} w={12} line={line} />
        <Limb d={`M${deco + 66} ${table.y + 30} L${deco + 90} ${table.y - 38} L${deco + 42} ${table.y - 90}`} color={P.sun} w={12} line={line} />
        <g transform={`translate(${deco - 100} ${table.y - 124})`}>
          <DecoHead bare face="wow" />
        </g>
        <circle cx={deco - 40} cy={table.y - 86} r={14} fill={SKIN} {...ink} strokeWidth={line} />
        <circle cx={deco + 38} cy={table.y - 92} r={14} fill={SKIN} {...ink} strokeWidth={line} />
        <g fill="none" stroke={P.ink} strokeWidth={sleeve + line * 2} strokeLinecap="round" strokeLinejoin="round">
          <path d={reach} />
          <path d={rest} />
        </g>
        <g transform={`translate(${origin.x} ${origin.y})`}>
          <path d={b.torso} fill={P.plum800} />
          <path d={b.shade} fill={P.plum950} />
          <path d="M19 216 L16 300 M181 216 L184 300" fill="none" {...ink} strokeWidth={5} />
          <MilaHead face="happy" />
          <rect x={21} y={219} width={131} height={7} fill={P.plum800} />
          <rect x={152} y={219} width={27} height={7} fill={P.plum950} />
        </g>
        <g fill="none" strokeWidth={sleeve} strokeLinecap="round" strokeLinejoin="round">
          <path d={reach} stroke={P.plum800} />
          <path d={rest} stroke={P.plum950} />
        </g>
      </g>
      <ellipse cx={table.x} cy={table.y + SIZES.ourTable.h + 6} rx={SIZES.ourTable.w * 0.5} ry={16} fill={P.ink} opacity={0.18} />
      <Sprite name="our-table" x={table.x} y={table.y} w={SIZES.ourTable.w} h={SIZES.ourTable.h} ay={0} outline={EDGE} />
      {foods.map((f, i) => (
        <FoodSprite key={slots[i]} food={f} x={slots[i]} y={AMMO_Y} s={i === 3 ? 0.72 : 0.62} outline={EDGE} />
      ))}
      <g stroke={P.ink} strokeWidth={0.8 * u} strokeLinecap="round">
        <path d={`M${fresh - 30} ${AMMO_Y - 50} L${fresh - 42} ${AMMO_Y - 62}`} />
        <path d={`M${fresh} ${AMMO_Y - 64} L${fresh} ${AMMO_Y - 80}`} />
      </g>
      <Sparkle x={fresh - 40} y={AMMO_Y - 76} r={11} line={0.7 * u} />
      <ellipse cx={sandwich.x} cy={AMMO_Y + 1} rx={sandwich.w * 0.42} ry={4} fill={P.ink} opacity={0.22} />
      <ellipse cx={grip.x + 3} cy={grip.y - 1} rx={14} ry={16} fill={MILA_SKIN} {...ink} strokeWidth={line} />
      <FoodSprite food="sandwich" x={sandwich.x} y={sandwich.bottom} s={0.7} outline={EDGE} />
      <path d={`M${grip.x + 8} ${grip.y + 10} Q${grip.x - 8} ${grip.y + 13} ${grip.x - 13} ${grip.y + 6} Q${grip.x - 15} ${grip.y} ${grip.x - 6} ${grip.y - 1} Q${grip.x + 2} ${grip.y - 1} ${grip.x + 6} ${grip.y + 2}`} fill={MILA_SKIN} {...ink} strokeWidth={line} />
      <MilaRestingHand x={rh.x} y={rh.y} line={line} />
      <DuckButton at={{ x: cam.x + 17 * u, y: cam.y + 111 * u }} u={u} locale={locale} />
    </Panel>
  );
}

export function FoodFightHowToPanel({ step, locale }: { step: 0 | 1 | 2; locale: Locale }) {
  if (step === 0) return <AimPanel />;
  if (step === 1) return <DuckPanel locale={locale} />;
  return <ReloadPanel locale={locale} />;
}

type CastMood = "intro" | "win" | "lose";

const CAST_POSES: Record<CastMood, { deco: string; mila: string; held: boolean; splat: boolean }> = {
  intro: { deco: "throw", mila: "shout", held: true, splat: false },
  win: { deco: "cheer", mila: "shout", held: false, splat: true },
  lose: { deco: "splat", mila: "shout", held: false, splat: true },
};

export function FoodFightCast({ mood, className }: { mood: CastMood; className?: string }) {
  const pose = CAST_POSES[mood];
  const table = { x: 455, w: 560 };
  const floor = OUR_TABLE.y + SIZES.ourTable.h - 22;
  return (
    <svg viewBox="148 440 620 540" className={className} aria-hidden overflow="visible">
      <Outline />
      <path d={`M150 ${floor - 4} Q150 ${floor - 12} 162 ${floor - 12} L754 ${floor - 12} Q766 ${floor - 12} 766 ${floor - 4} L766 ${floor + 10} Q766 ${floor + 18} 754 ${floor + 18} L162 ${floor + 18} Q150 ${floor + 18} 150 ${floor + 10} Z`} fill="#dcc394" stroke={P.ink} strokeWidth={2.875} />
      <path d={`M190 ${floor + 4} L250 ${floor + 4} M640 ${floor + 6} L720 ${floor + 6}`} stroke="#c4a873" strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={table.x} cy={floor + 2} rx={table.w * 0.5} ry={12} fill={P.ink} opacity={0.22} />
      <Kid who="deco" pose={pose.deco} />
      <Kid who="mila" pose={pose.mila} />
      {pose.held ? <Sprite name="pudding" x={440} y={578} w={SIZES.pudding.w * 0.95} h={SIZES.pudding.h * 0.95} rotate={-14} /> : null}
      <Sprite name="our-table" x={table.x} y={OUR_TABLE.y} w={table.w} h={SIZES.ourTable.h} ay={0} />
      <FoodSprite food="sandwich" x={226} y={AMMO_Y} s={0.85} rotate={-4} />
      <FoodSprite food="apple" x={300} y={AMMO_Y} s={0.85} />
      <FoodSprite food="grapes" x={478} y={AMMO_Y} s={0.8} />
      <FoodSprite food="banana" x={690} y={AMMO_Y} s={0.85} rotate={8} />
      {pose.splat ? <Sprite name="splat-pudding" x={380} y={AMMO_Y + 4} w={SIZES.splatPudding.w * 0.6} h={SIZES.splatPudding.h * 0.45} outline={null} /> : null}
    </svg>
  );
}
