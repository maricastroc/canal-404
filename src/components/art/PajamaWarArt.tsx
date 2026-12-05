import { Heart } from "lucide-react";
import type React from "react";
import { Figure } from "@/characters/canon/Figure";
import { turnAround } from "@/characters/canon/mirror";
import { IDLE_FRONT, SIT_FLOOR_DAZED } from "@/characters/canon/poses";
import { solve } from "@/characters/canon/skeleton";
import type { Expression } from "@/characters/canon/types";
import { add, rotate } from "@/characters/canon/vec";
import { PAJAMA_BUST, PAJAMA_KIDS, PAJAMA_OUTFIT } from "@/characters/sprites/pajamaWar";
import { KID_FRAMES, KID_HANDS, PILLOW_ANCHORS, PILLOW_WIDTH } from "@/games/pajama-war/kidArt";
import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { P } from "@/lib/palette";
import { Feather, Pillow } from "./PajamaWarProps";
import { CAST_LINE } from "./castLines";

const display = { fontFamily: "var(--font-luckiest)" };
const LAST_STANDING = localized({ "pt-BR": "ÚLTIMO DE PÉ!", en: "LAST ONE STANDING!" });

export function Head({ who, x, y, size, face = "neutral", rotate = 0 }: { who: KidId; x: number; y: number; size: number; face?: Expression; rotate?: number }) {
  const h = size * 1.11;
  return (
    <g transform={`rotate(${rotate} ${x + size / 2} ${y + h / 2})`}>
      <svg x={x} y={y} width={size} height={h} viewBox={`${PAJAMA_BUST.x} ${PAJAMA_BUST.y} ${PAJAMA_BUST.w} ${PAJAMA_BUST.h}`} overflow="hidden">
        <Figure model={PAJAMA_KIDS[who]} pose={IDLE_FRONT} outfit={PAJAMA_OUTFIT} expression={face} />
      </svg>
    </g>
  );
}

const ART = "/assets/pajama-war";
export const TINT = { deco: "#ffe0d8", bruno: "#dff2ff", mila: "#e6ddff" } as const;
type KidId = keyof typeof TINT;
type Pose = "idle-f" | "windup-s" | "throw-s" | "hurt" | "cheer" | "ko" | "run-a-s";
type Pt = { x: number; y: number };

type V = readonly [number, number];

const fmt = ([x, y]: V) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;

export function arc(from: V, via: V, to: V) {
  const at = (t: number): V => [(1 - t) ** 2 * from[0] + 2 * t * (1 - t) * via[0] + t ** 2 * to[0], (1 - t) ** 2 * from[1] + 2 * t * (1 - t) * via[1] + t ** 2 * to[1]];
  const dir = (t: number): V => {
    const d: V = [2 * (1 - t) * (via[0] - from[0]) + 2 * t * (to[0] - via[0]), 2 * (1 - t) * (via[1] - from[1]) + 2 * t * (to[1] - via[1])];
    const l = Math.hypot(d[0], d[1]);
    return [d[0] / l, d[1] / l];
  };
  const span = (t0: number, t1: number) => {
    const k = (i: 0 | 1) => (1 - t0) * (1 - t1) * from[i] + ((1 - t0) * t1 + t0 * (1 - t1)) * via[i] + t0 * t1 * to[i];
    return `M${fmt(at(t0))} Q${fmt([k(0), k(1)])} ${fmt(at(t1))}`;
  };
  return { at, dir, span };
}

const UNIT = 212;

type Placement = { x: number; feet: number; h: number; flip?: boolean };

function local(at: Placement, p: Pt): Pt {
  const s = at.h / UNIT;
  const dx = p.x * s;
  return { x: Math.round((at.x + (at.flip ? -dx : dx)) * 10) / 10, y: Math.round((at.feet + p.y * s) * 10) / 10 };
}

function KidSprite({ who, pose, at, shadow = true }: { who: KidId; pose: Pose; at: Placement; shadow?: boolean }) {
  const s = at.h / UNIT;
  const key = `kid-${who}-${pose}${at.flip ? "-l" : ""}`;
  const [x, y, w, h] = KID_FRAMES[key];
  return (
    <g>
      {shadow && <ellipse cx={at.x} cy={at.feet} rx={at.h * (pose === "ko" ? 0.42 : 0.26)} ry={at.h * 0.05} fill={P.ink} opacity={0.28} />}
      <g transform={`translate(${at.x} ${at.feet}) scale(${s})`}>
        <image href={`${ART}/${key}.svg`} x={x} y={y} width={w} height={h} />
      </g>
    </g>
  );
}

function HeldPillow({ who, pose, at }: { who: KidId; pose: Pose; at: Placement }) {
  const anchor = PILLOW_ANCHORS[pose];
  if (!anchor) return null;
  const p = local(at, anchor);
  return <Pillow x={p.x} y={p.y} w={(PILLOW_WIDTH * at.h) / UNIT} rotate={at.flip ? -anchor.angle : anchor.angle} tint={TINT[who]} />;
}

function Asset({ name, x, y, w, h }: { name: string; x: number; y: number; w: number; h: number }) {
  return <image href={`${ART}/${name}.svg`} x={x} y={y} width={w} height={h} />;
}

function Lights({ w, y, sag, r, sw }: { w: number; y: number; sag: number; r: number; sw: number }) {
  const n = Math.round(w / 23);
  const colors = ["#ffd36b", "#ff8fc4", "#8ff0d8", "#9fd4ff"];
  const seg = w / 4;
  const d = Array.from({ length: 4 }, (_, i) => `Q${seg * i + seg / 2} ${y + sag} ${seg * (i + 1)} ${y}`).join(" ");
  return (
    <g>
      <path d={`M0 ${y} ${d}`} fill="none" stroke={P.ink} strokeWidth={sw} />
      {Array.from({ length: n }, (_, i) => {
        const x = (i + 0.5) * (w / n);
        const t = (x % seg) / seg;
        const cy = Math.round((y + sag * 2 * t * (1 - t) + r * 0.9) * 10) / 10;
        return <circle key={i} cx={Math.round(x * 10) / 10} cy={cy} r={r} fill={colors[i % 4]} stroke={P.ink} strokeWidth={sw * 0.6} />;
      })}
    </g>
  );
}

export function Room({ w, h, floor, window: win, poster, locale, line }: { w: number; h: number; floor: number; window: { x: number; y: number; w: number }; poster: { x: number; y: number; w: number }; locale: Locale; line?: number }) {
  const lines = [0.14, 0.32, 0.56, 0.86].map((t) => Math.round((floor + (h - floor) * t) * 10) / 10);
  const sw = line ?? w / 110;
  return (
    <g>
      <rect width={w} height={floor} fill="#5b3f9c" />
      {Array.from({ length: Math.ceil(w / 22) }, (_, i) => (
        <rect key={i} x={i * 22 + 6} y={0} width={9} height={floor} fill="#6a4cad" opacity={0.35} />
      ))}
      <Asset name="window-night" x={win.x} y={win.y} w={win.w} h={(win.w * 290) / 320} />
      <Asset name={locale === "en" ? "poster-rocket-en" : "poster-rocket"} x={poster.x} y={poster.y} w={poster.w} h={(poster.w * 220) / 170} />
      <Lights w={w} y={h * 0.05} sag={h * 0.08} r={w * 0.013} sw={sw * 0.9} />
      <rect y={floor} width={w} height={h - floor} fill="#b8774a" />
      <rect y={floor - sw * 2.4} width={w} height={sw * 2.4} fill="#3f2c75" />
      <path d={`M0 ${floor} L${w} ${floor}`} stroke={P.ink} strokeWidth={sw * 1.4} />
      {lines.map((y) => (
        <path key={y} d={`M0 ${y} L${w} ${y}`} stroke="#9a5f38" strokeWidth={sw} />
      ))}
    </g>
  );
}

export function Rug({ x, y, rx, line }: { x: number; y: number; rx: number; line?: number }) {
  const ry = rx * 0.22;
  const sw = line ?? rx / 30;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={P.plum500} stroke={P.ink} strokeWidth={sw * 1.3} />
      <ellipse cx={x} cy={y} rx={rx * 0.7} ry={ry * 0.66} fill={P.bubblegum} stroke={P.ink} strokeWidth={sw} />
      <ellipse cx={x} cy={y} rx={rx * 0.36} ry={ry * 0.34} fill={P.sun} stroke={P.ink} strokeWidth={sw} />
    </g>
  );
}

function SideBed({ x, floor, w, flip = false, teddy = false, heart = true }: { x: number; floor: number; w: number; flip?: boolean; teddy?: boolean; heart?: boolean }) {
  const k = w / 170;
  const sw = 3.2 * k;
  const st = { stroke: P.ink, strokeWidth: sw, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <g transform={`translate(${x} ${floor}) scale(${flip ? -k : k} ${k})`}>
      <ellipse cx={86} cy={0} rx={96} ry={6} fill={P.ink} opacity={0.3} />
      <rect x={-2} y={-142} width={26} height={140} rx={10} fill="#c98552" {...st} strokeWidth={3.2} />
      {heart && <path d="M11 -122 Q4 -130 0 -124 Q-3 -118 11 -108 Q25 -118 22 -124 Q18 -130 11 -122 Z" transform="translate(0 6)" fill={P.bubblegum} stroke={P.ink} strokeWidth={2.4} strokeLinejoin="round" />}
      <rect x={162} y={-88} width={16} height={86} rx={6} fill="#c98552" {...st} strokeWidth={3.2} />
      <rect x={14} y={-30} width={160} height={14} rx={3} fill="#9c5f37" {...st} strokeWidth={3.2} />
      <rect x={30} y={-18} width={10} height={18} rx={2} fill="#9c5f37" {...st} strokeWidth={3} />
      <rect x={150} y={-18} width={10} height={18} rx={2} fill="#9c5f37" {...st} strokeWidth={3} />
      <rect x={20} y={-80} width={146} height={54} rx={8} fill="#f3ecff" {...st} strokeWidth={3.2} />
      <path d="M58 -84 Q110 -92 168 -84 L170 -40 Q160 -26 150 -38 Q138 -26 126 -38 Q114 -26 102 -38 Q90 -26 78 -38 Q66 -26 56 -36 Z" fill="#ffa6cf" {...st} strokeWidth={3.2} />
      {[
        [76, -66],
        [100, -54],
        [124, -70],
        [146, -56],
        [92, -76],
        [140, -78],
      ].map(([cx, cy]) => (
        <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={3.6} fill={P.bubblegum} />
      ))}
      <path d="M58 -84 Q110 -92 168 -84" fill="none" stroke={P.white} strokeWidth={3} opacity={0.6} />
      <g transform="translate(40 -90) rotate(-6)">
        <Pillow x={0} y={0} w={44} tint={P.white} />
      </g>
      {teddy && <image href={`${ART}/teddy.svg`} x={128} y={-124} width={34} height={37} />}
    </g>
  );
}

function Impact({ x, y, s = 1, word = "POF!" }: { x: number; y: number; s?: number; word?: string }) {
  return (
    <g style={display} transform={`translate(${x} ${y}) rotate(-8) scale(${s})`}>
      <text x="0" y="0" textAnchor="middle" fontSize="20" fill={P.sun} stroke={P.ink} strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">
        {word}
      </text>
    </g>
  );
}

function Speed({ d, w }: { d: string; w: number }) {
  return <path d={d} fill="none" stroke={P.ink} strokeWidth={w} strokeLinecap="round" />;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

function Badge({ x, y, r, fill, toward, children }: Pt & { r: number; fill: string; toward: Pt; children: React.ReactNode }) {
  const a = Math.atan2(toward.y - y, toward.x - x);
  const at = (k: number, t: number) => `${r2(Math.cos(a + t) * k)} ${r2(Math.sin(a + t) * k)}`;
  const d = `M${at(r, 0.5)} A${r} ${r} 0 1 1 ${at(r, -0.5)} L${at(r + 3.4, 0)} Z`;
  return (
    <g transform={`translate(${r2(x)} ${r2(y)})`}>
      <path d={d} fill={P.ink} transform="translate(0.6 0.8)" />
      <path d={d} fill={fill} stroke={P.ink} strokeWidth={r * 0.22} strokeLinejoin="round" />
      {children}
    </g>
  );
}

function badgeBy(at: Placement, r: number) {
  const head = { x: at.x, y: at.feet - at.h * 0.765 };
  const reach = at.h * 0.24 + r + 2.6;
  const a = (-22 * Math.PI) / 180;
  return { x: head.x + Math.cos(a) * reach, y: head.y + Math.sin(a) * reach, r, toward: head };
}

function Panel({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden>
      <Room w={200} h={130} floor={80} window={{ x: 74, y: 10, w: 58 }} poster={{ x: 154, y: 16, w: 26 }} locale={locale} />
      {children}
    </svg>
  );
}

const BADGE = 6.8;

function ChoosePanel({ locale }: { locale: Locale }) {
  const bruno: Placement = { x: 118, feet: 96, h: 48 };
  const mila: Placement = { x: 162, feet: 110, h: 57 };
  const deco: Placement = { x: 66, feet: 121, h: 68 };
  return (
    <Panel locale={locale}>
      <SideBed x={2} floor={98} w={58} teddy />
      <Rug x={84} y={118} rx={46} />
      <KidSprite who="bruno" pose="idle-f" at={bruno} />
      <KidSprite who="mila" pose="idle-f" at={mila} />
      <ellipse cx={deco.x} cy={deco.feet} rx={deco.h * 0.355} ry={deco.h * 0.084} fill="none" stroke={P.ink} strokeWidth={3.4} />
      <ellipse cx={deco.x} cy={deco.feet} rx={deco.h * 0.355} ry={deco.h * 0.084} fill="none" stroke={P.sun} strokeWidth={1.8} />
      <KidSprite who="deco" pose="idle-f" at={deco} shadow={false} />
      <Badge {...badgeBy(deco, BADGE)} fill={P.tomato}>
        <path d="M1.1 -5.4 L-3.2 1 L-0.2 1 L-1.1 5.4 L3.2 -1 L0.2 -1 Z" fill={P.sun} stroke={P.ink} strokeWidth={0.9} strokeLinejoin="round" />
      </Badge>
      <Badge {...badgeBy(bruno, BADGE)} fill={P.sky}>
        <Pillow x={1.5} y={0} w={8} tint={P.white} />
        <path d="M-4.9 -1.9 L-2.5 -1.9 M-5.5 0.4 L-2.7 0.4 M-4.9 2.7 L-2.5 2.7" stroke={P.ink} strokeWidth={0.95} strokeLinecap="round" />
      </Badge>
      <Badge {...badgeBy(mila, BADGE)} fill={P.mint}>
        <path d="M0 -3.8 L0 3.8 M-3.8 0 L3.8 0" stroke={P.ink} strokeWidth={1.9} strokeLinecap="round" />
      </Badge>
      <g transform={`translate(${deco.x + 16} ${deco.feet - 12}) rotate(-24) scale(1.05)`}>
        <path d="M-6.4 -3 L-9.4 -5.2 M0 -6.2 L0 -9.6 M6.4 -3 L9.4 -5.2" stroke={P.ink} strokeWidth={1.2} strokeLinecap="round" />
        <g stroke={P.ink} strokeWidth={1.1} strokeLinejoin="round" strokeLinecap="round" fill={P.white}>
          <path d="M-1.9 6 L-1.9 1.2 Q-1.9 -0.8 0 -0.8 Q1.9 -0.8 1.9 1.2 L1.9 6" />
          <path d="M-1.9 6 Q-6.2 5.4 -5.6 9 L-4.6 12.6 Q-4 15.6 -0.6 15.6 L3.6 15.6 Q6.6 15.6 6.6 12.4 L6.6 8.2 Q6.6 6.2 4.6 6.4 Q4.4 4.6 2.6 5 Q1.9 5 1.9 6 Z" />
          <rect x={-3.6} y={15.4} width={9.4} height={3.4} rx={1} fill={P.sky} />
        </g>
      </g>
    </Panel>
  );
}

function HitPanel({ locale }: { locale: Locale }) {
  const deco: Placement = { x: 172, feet: 97, h: 48, flip: true };
  const mila: Placement = { x: 132, feet: 108, h: 55 };
  const bruno: Placement = { x: 58, feet: 124, h: 64 };
  const hand = local(bruno, KID_HANDS["throw-s"]);
  const hit = { x: mila.x - 10, y: mila.feet - mila.h * 0.77 };
  const flight = arc([hand.x + 4.5, hand.y - 1], [hand.x + 28, hit.y - 6], [hit.x - 1, hit.y - 1.5]);
  const [px, py] = flight.at(0.62);
  const pillow = { x: Math.round(px * 10) / 10, y: Math.round(py * 10) / 10 };
  const heading = flight.dir(0.62);
  const spin = Math.round((Math.atan2(heading[1], heading[0]) * 180) / Math.PI / 2);
  const back = (k: number, side: number): V => [pillow.x - heading[0] * k - heading[1] * side, pillow.y - heading[1] * k + heading[0] * side];
  return (
    <Panel locale={locale}>
      <SideBed x={2} floor={98} w={58} teddy />
      <HeldPillow who="deco" pose="windup-s" at={deco} />
      <KidSprite who="deco" pose="windup-s" at={deco} />
      <g style={display}>
        <text x={deco.x + 13} y={deco.feet - deco.h * 0.91} textAnchor="middle" fontSize="15" fill={P.tangerine} stroke={P.ink} strokeWidth="3.6" paintOrder="stroke" strokeLinejoin="round">
          !
        </text>
      </g>
      <Rug x={108} y={116} rx={50} />
      <KidSprite who="mila" pose="hurt" at={mila} />
      <path d={flight.span(0.05, 0.39)} fill="none" stroke={P.white} strokeWidth={1.8} strokeLinecap="round" strokeDasharray="0.1 4" />
      <Speed d={`M${fmt(back(12, -6))} L${fmt(back(18, -6))} M${fmt(back(10.5, 6.2))} L${fmt(back(14.5, 6.2))}`} w={1.4} />
      <Pillow x={pillow.x} y={pillow.y} w={20} rotate={spin} tint={TINT.bruno} />
      <Feather x={hit.x + 14} y={hit.y - 10} rotate={-40} s={0.8} />
      <Feather x={hit.x + 22} y={hit.y + 8} rotate={30} s={0.8} />
      <Feather x={hit.x - 2} y={hit.y + 18} rotate={-10} s={0.7} />
      <Impact x={hit.x - 6} y={hit.y - 16} s={0.62} />
      <KidSprite who="bruno" pose="throw-s" at={bruno} />
    </Panel>
  );
}

const DAZED = { 1: SIT_FLOOR_DAZED, [-1]: turnAround(SIT_FLOOR_DAZED) } as const;
const DAZED_STARS: [number, number, number, number][] = [
  [-32, 3, 0.8, -12],
  [0, -9, 1, 8],
  [32, -1, 0.85, 20],
];

function Dazed({ who, x, floor, h, dir }: { who: KidId; x: number; floor: number; h: number; dir: 1 | -1 }) {
  const pose = DAZED[dir];
  const s = h / 200;
  const sk = solve(PAJAMA_KIDS[who].body, pose);
  const top = add(sk.head.at, rotate([dir * 2, -95], sk.head.rotate));
  return (
    <g>
      <ellipse cx={x + dir * h * 0.1} cy={floor} rx={h * 0.3} ry={h * 0.05} fill={P.ink} opacity={0.28} />
      <Figure model={PAJAMA_KIDS[who]} pose={pose} x={x} y={floor} height={h} outfit={PAJAMA_OUTFIT} expression="dizzy" />
      {DAZED_STARS.map(([dx, dy, k, r]) => (
        <Star key={dx} x={r2(x + (top[0] + dir * dx) * s)} y={r2(floor + (top[1] + dy) * s)} r={r2(10 * k * s)} rotate={r} line={r2(3 * s)} />
      ))}
    </g>
  );
}

function EnergyBack({ x, y }: Pt) {
  return (
    <g>
      <Heart x={x + 3.4} y={y - 13.4} width={6} height={6} fill={P.tomato} stroke={P.ink} strokeWidth={2.6} opacity={0.6} />
      <Heart x={x - 4.6} y={y - 4.6} width={9.2} height={9.2} fill={P.tomato} stroke={P.ink} strokeWidth={2.6} />
      <path d={`M${x - 6.8} ${y - 3.8} h4 M${x - 4.8} ${y - 5.8} v4`} stroke={P.ink} strokeWidth={2.6} strokeLinecap="round" />
      <path d={`M${x - 6.8} ${y - 3.8} h4 M${x - 4.8} ${y - 5.8} v4`} stroke={P.white} strokeWidth={1.2} strokeLinecap="round" />
    </g>
  );
}

function StandPanel({ locale }: { locale: Locale }) {
  const deco: Placement = { x: 104, feet: 116, h: 66 };
  return (
    <Panel locale={locale}>
      <SideBed x={2} floor={98} w={58} teddy />
      <Rug x={104} y={116} rx={48} />
      <Dazed who="mila" x={176} floor={112} h={58} dir={-1} />
      <KidSprite who="deco" pose="cheer" at={deco} />
      <EnergyBack x={128} y={72} />
      <Dazed who="bruno" x={30} floor={122} h={62} dir={1} />
      <Feather x={58} y={42} rotate={-30} s={0.8} />
      <Feather x={142} y={46} rotate={24} s={0.8} />
      <g style={display} transform="rotate(-4 100 26)">
        <text x="100" y="31" textAnchor="middle" fontSize="13" fill={P.white} stroke={P.ink} strokeWidth="3.6" paintOrder="stroke" strokeLinejoin="round">
          {LAST_STANDING[locale]}
        </text>
      </g>
    </Panel>
  );
}

export function PajamaWarHowToPanel({ step, locale }: { step: 0 | 1 | 2; locale: Locale }) {
  if (step === 0) return <ChoosePanel locale={locale} />;
  if (step === 1) return <HitPanel locale={locale} />;
  return <StandPanel locale={locale} />;
}

const CAST_KIDS: KidId[] = ["deco", "bruno", "mila"];

function isKid(id: string | undefined): id is KidId {
  return CAST_KIDS.includes(id as KidId);
}

function Floorboards({ top }: { top: number }) {
  const left = 8;
  const right = 292;
  const bottom = top + 15;
  const d = `M${left + 9} ${top} L${right - 9} ${top} Q${right} ${top} ${right} ${top + 7} Q${right} ${bottom} ${right - 9} ${bottom} L${left + 9} ${bottom} Q${left} ${bottom} ${left} ${top + 7} Q${left} ${top} ${left + 9} ${top} Z`;
  return (
    <g>
      <path d={d} fill="#b8774a" />
      <path d={`M${left + 3} ${top + 9} L${right - 3} ${top + 9} Q${right - 4} ${bottom - 1} ${right - 10} ${bottom - 1} L${left + 10} ${bottom - 1} Q${left + 4} ${bottom - 1} ${left + 3} ${top + 9} Z`} fill="#9a5f38" opacity={0.55} />
      <path d={`M${left + 40} ${top + 4.5} L${left + 96} ${top + 4.5} M${left + 150} ${top + 4.5} L${left + 214} ${top + 4.5} M${left + 66} ${top + 4.5} L${left + 66} ${top + 9} M${left + 182} ${top + 4.5} L${left + 182} ${top + 9}`} stroke="#9a5f38" strokeWidth={1.6} strokeLinecap="round" />
      <path d={d} fill="none" stroke={P.ink} strokeWidth={CAST_LINE} strokeLinejoin="round" />
    </g>
  );
}

function CastRug({ x, y, rx }: { x: number; y: number; rx: number }) {
  const ry = rx * 0.2;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={P.plum500} stroke={P.ink} strokeWidth={CAST_LINE} />
      <ellipse cx={x} cy={y} rx={rx * 0.68} ry={ry * 0.62} fill={P.bubblegum} stroke={P.ink} strokeWidth={1.8} />
      <ellipse cx={x} cy={y} rx={rx * 0.34} ry={ry * 0.3} fill={P.sun} stroke={P.ink} strokeWidth={1.6} />
    </g>
  );
}

function IntroScene() {
  const floor = 184;
  const bruno: Placement = { x: 142, feet: 138, h: 110, flip: true };
  const deco: Placement = { x: 46, feet: floor + 8, h: 136 };
  const mila: Placement = { x: 222, feet: floor + 8, h: 136, flip: true };
  const hand = local(deco, KID_HANDS["throw-s"]);
  const pillow = { x: 108, y: 86 };
  return (
    <>
      <Floorboards top={floor} />
      <CastRug x={144} y={floor + 3} rx={90} />
      <SideBed x={86} floor={floor - 2} w={106} heart={false} />
      <HeldPillow who="bruno" pose="windup-s" at={bruno} />
      <KidSprite who="bruno" pose="windup-s" at={bruno} shadow={false} />
      <HeldPillow who="mila" pose="windup-s" at={mila} />
      <KidSprite who="mila" pose="windup-s" at={mila} />
      <KidSprite who="deco" pose="throw-s" at={deco} />
      <path d={`M${hand.x + 6} ${hand.y - 6} Q${(hand.x + pillow.x) / 2 - 4} ${pillow.y + 4} ${pillow.x - 16} ${pillow.y + 8}`} fill="none" stroke={P.white} strokeWidth={2.4} strokeLinecap="round" strokeDasharray="0.1 5" />
      <Speed d={`M${pillow.x - 22} ${pillow.y - 6} L${pillow.x - 36} ${pillow.y - 2} M${pillow.x - 22} ${pillow.y + 8} L${pillow.x - 38} ${pillow.y + 14}`} w={2.2} />
      <Pillow x={pillow.x} y={pillow.y} w={36} rotate={-18} tint={TINT.deco} />
      <Feather x={70} y={36} rotate={-30} s={1.1} />
      <Feather x={22} y={58} rotate={10} s={1} />
      <Feather x={268} y={44} rotate={-20} s={1} />
    </>
  );
}

function Star({ x, y, r, rotate = 0, line = 1.4 }: Pt & { r: number; rotate?: number; line?: number }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");
  return <polygon points={pts} transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined} fill={P.sun} stroke={P.ink} strokeWidth={line} strokeLinejoin="round" />;
}

function DizzyStars({ x, y, s = 1 }: Pt & { s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={20} ry={6} fill="none" stroke={P.ink} strokeWidth={1.2} strokeDasharray="2 3" opacity={0.6} />
      <Star x={-17} y={-2} r={6} />
      <Star x={4} y={-7} r={5} />
      <Star x={16} y={3} r={5.5} />
    </g>
  );
}

function Flat({ who, pose, x, floor, h, dir }: { who: KidId; pose: Pose; x: number; floor: number; h: number; dir: 1 | -1 }) {
  const s = h / UNIT;
  const lift = 34 * s;
  const head = { x: x - dir * h * 0.86, y: floor - lift - 6 };
  return (
    <g>
      <ellipse cx={x - dir * h * 0.42} cy={floor + 1} rx={h * 0.56} ry={h * 0.06} fill={P.ink} opacity={0.26} />
      <g transform={`translate(${x} ${floor - lift}) rotate(${dir * -86})`}>
        <KidSprite who={who} pose={pose} at={{ x: 0, feet: 0, h, flip: dir < 0 }} shadow={false} />
      </g>
      <DizzyStars x={head.x} y={head.y - h * 0.3} s={h / 110} />
    </g>
  );
}

function WinScene({ winner }: { winner: KidId }) {
  const [left, right] = CAST_KIDS.filter((k) => k !== winner);
  const champ: Placement = { x: 100, feet: 145, h: 144 };
  return (
    <>
      <circle cx={100} cy={96} r={82} fill={P.sunPale} stroke={P.ink} strokeWidth={CAST_LINE} />
      <ellipse cx={100} cy={179} rx={62} ry={7} fill={P.ink} opacity={0.24} />
      <Pillow x={76} y={164} w={66} rotate={-7} tint={TINT[left]} />
      <Pillow x={126} y={166} w={62} rotate={9} tint={TINT[right]} />
      <path d="M66 146 L58 141 M134 146 L142 141 M100 152 L100 158" stroke={P.ink} strokeWidth={CAST_LINE} strokeLinecap="round" />
      <g transform={`rotate(-7 ${champ.x} ${champ.feet})`}>
        <KidSprite who={winner} pose="cheer" at={champ} shadow={false} />
        <HeldPillow who={winner} pose="cheer" at={champ} />
      </g>
      <Star x={22} y={70} r={13} rotate={-14} line={2.2} />
      <Star x={180} y={108} r={10} rotate={12} line={2} />
      <Star x={30} y={128} r={7} rotate={8} line={1.8} />
      <Feather x={164} y={62} rotate={36} s={1.2} />
      <Feather x={4} y={100} rotate={-24} s={1.1} />
    </>
  );
}

function LoseScene({ who }: { who: KidId }) {
  const others = CAST_KIDS.filter((k) => k !== who);
  return (
    <>
      <Floorboards top={192} />
      <CastRug x={136} y={195} rx={104} />
      <SideBed x={186} floor={190} w={104} />
      <Flat who={who} pose="hurt" x={196} floor={204} h={134} dir={1} />
      <Pillow x={160} y={186} w={44} rotate={-14} tint={TINT[others[0]]} />
      <Pillow x={196} y={190} w={38} rotate={16} tint={TINT[others[1]]} />
      <g transform="translate(176 58) rotate(26)">
        <Speed d="M-4 -26 L-6 -44 M8 -24 L10 -40" w={2.2} />
        <Pillow x={0} y={0} w={38} rotate={0} tint={TINT[others[1]]} />
      </g>
      <Impact x={186} y={136} s={1} word="PLOF!" />
      <Feather x={208} y={36} rotate={30} s={1.1} />
      <Feather x={40} y={46} rotate={-30} s={1.1} />
      <Feather x={262} y={150} rotate={-20} s={0.9} />
    </>
  );
}

export function PajamaWarCast({ mood, featured, className }: { mood: "intro" | "win" | "lose"; featured?: string; className?: string }) {
  const who = isKid(featured) ? featured : "deco";
  return (
    <svg viewBox={mood === "win" ? "0 0 200 190" : "0 0 300 210"} className={className} aria-hidden overflow="visible">
      {mood === "intro" ? <IntroScene /> : mood === "win" ? <WinScene winner={who} /> : <LoseScene who={who} />}
    </svg>
  );
}
