import type React from "react";
import { localized } from "@/i18n/copy";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/locales";
import { artUrl } from "@/lib/art/englishArt";
import { P } from "@/lib/palette";
import { RECESS_SCENES, swordTip, type RecessScene } from "@/characters/sprites/operationRecess";
import { RecessFigure } from "./RecessFigure";
import { CAST_LINE } from "./castLines";

const display = { fontFamily: "var(--font-luckiest)" };
const ART = "/assets/operation-recess";
const HIT = localized({ "pt-BR": "PÁ!", en: "POW!" });

const C = {
  ceiling: "#3f3170",
  ceilingEdge: "#2b2150",
  wall: "#f3e6c4",
  pilaster: "#eadbb4",
  wainscot: "#63d6c1",
  wainscotLine: "#2fa996",
  floor: "#e6dcc4",
  floorTile: "#cfc3a6",
  floorStrip: "#7b62c4",
};

const MON = { w: 260, h: 256, cx: 130, feet: 255, tall: 254 };

type At = { x: number; feet: number; h: number; flip?: boolean };

function Monitor({ name, at, shadow = true, lift = 0, locale = DEFAULT_LOCALE }: { name: string; at: At; shadow?: boolean; lift?: number; locale?: Locale }) {
  const r = MON;
  const s = at.h / r.tall;
  return (
    <g>
      {shadow && <ellipse cx={at.x} cy={at.feet + lift} rx={at.h * (lift ? 0.2 : 0.27)} ry={at.h * 0.05} fill={P.ink} opacity={lift ? 0.14 : 0.26} />}
      <g transform={`translate(${at.x} ${at.feet}) scale(${at.flip ? -s : s} ${s}) translate(${-r.cx} ${-r.feet})`}>
        <image href={artUrl(`${ART}/${name}.svg`, locale)} width={r.w} height={r.h} />
      </g>
    </g>
  );
}

function Hero({ scene, at, shadow = true }: { scene: RecessScene; at: At; shadow?: boolean }) {
  return (
    <g>
      {shadow && <ellipse cx={at.x} cy={at.feet} rx={at.h * 0.27} ry={at.h * 0.05} fill={P.ink} opacity={0.26} />}
      <RecessFigure scene={scene} x={at.x} y={at.feet} height={at.h} />
    </g>
  );
}

function Prop({ name, x, bottom, h, w0, h0, flip = false, opacity, locale = DEFAULT_LOCALE }: { name: string; x: number; bottom: number; h: number; w0: number; h0: number; flip?: boolean; opacity?: number; locale?: Locale }) {
  const w = (h * w0) / h0;
  return (
    <g transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined} opacity={opacity}>
      <image href={artUrl(`${ART}/${name}.svg`, locale)} x={x - w / 2} y={bottom - h} width={w} height={h} />
    </g>
  );
}

function Corridor({ w, h, ceil, wain, floor }: { w: number; h: number; ceil: number; wain: number; floor: number }) {
  const sw = w / 130;
  const tile = (floor - 0) * 0 + (h - floor) / 3;
  const rows = [0, 1, 2].map((i) => floor + 2.4 * sw + i * tile);
  const cols = Math.ceil(w / (tile * 1.4)) + 1;
  return (
    <g>
      <rect width={w} height={h} fill={C.wall} />
      {Array.from({ length: 4 }, (_, i) => (
        <rect key={i} x={i * (w / 4) + w / 9} y={ceil} width={sw * 3.4} height={wain - ceil} fill={C.pilaster} />
      ))}
      <rect y={wain} width={w} height={floor - wain} fill={C.wainscot} />
      <rect y={wain - sw * 1.6} width={w} height={sw * 2.2} fill={C.wainscotLine} />
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={i} x={i * (w / 5) + sw * 3} y={wain + sw * 4} width={w / 5 - sw * 6} height={floor - wain - sw * 8} fill="none" stroke={C.wainscotLine} strokeWidth={sw * 0.9} />
      ))}
      <rect width={w} height={ceil} fill={C.ceiling} />
      <rect y={ceil - sw * 1.4} width={w} height={sw * 1.4} fill={C.ceilingEdge} />
      <rect y={floor} width={w} height={h - floor} fill={C.floor} />
      {rows.map((y, r) =>
        Array.from({ length: cols }, (_, c) =>
          (c + r) % 2 === 0 ? <rect key={`${r}-${c}`} x={c * tile * 1.4 - (r % 2) * tile * 0.7} y={y} width={tile * 1.4} height={tile} fill={C.floorTile} /> : null,
        ),
      )}
      <rect y={floor} width={w} height={sw * 2.4} fill={C.floorStrip} />
      <rect y={floor - sw * 1.2} width={w} height={sw * 1.4} fill={C.ceilingEdge} />
    </g>
  );
}

function Speed({ d, w }: { d: string; w: number }) {
  return <path d={d} fill="none" stroke={P.ink} strokeWidth={w} strokeLinecap="round" />;
}

function Stars({ x, y, s }: { x: number; y: number; s: number }) {
  const star = "M0 -6 L1.8 -1.8 L6 -1.6 L2.8 1.2 L3.8 5.6 L0 3.2 L-3.8 5.6 L-2.8 1.2 L-6 -1.6 L-1.8 -1.8 Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[
        [-9, 0],
        [0, -5],
        [9, 0],
      ].map(([dx, dy]) => (
        <path key={dx} d={star} transform={`translate(${dx} ${dy})`} fill={P.sun} stroke={P.ink} strokeWidth={1.4} strokeLinejoin="round" />
      ))}
    </g>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden>
      <Corridor w={200} h={130} ceil={12} wain={74} floor={100} />
      {children}
    </svg>
  );
}

function Trail({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={P.ink} strokeWidth={3.2} strokeDasharray="0.1 5.5" />
      <path d={d} stroke={P.white} strokeWidth={1.6} strokeDasharray="0.1 5.5" />
    </g>
  );
}

function Dust({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill={P.white} stroke={P.ink} strokeWidth={1.1}>
      <circle cx={-5} cy={-2.5} r={2.6} />
      <circle cx={-1} cy={-4.2} r={3.4} />
      <circle cx={3.4} cy={-2.4} r={2.4} />
    </g>
  );
}

function RunPanel({ locale }: { locale: Locale }) {
  const ground = 119;
  const puddle = 110;
  const bruno: At = { x: puddle, feet: 84, h: 50 };
  const from = puddle - 46;
  const to = puddle + 46;
  const peak = 2 * (bruno.feet - 6) - ground;
  const ux = to - bruno.x;
  const uy = ground - 1 - peak;
  const k = Math.hypot(ux, uy);
  const head = (side: number) => `${(to - (7 * ux) / k + (side * 4 * uy) / k).toFixed(1)} ${(ground - 1 - (7 * uy) / k - (side * 4 * ux) / k).toFixed(1)}`;
  return (
    <Panel>
      <Prop name="hall-light" x={52} bottom={30} h={18} w0={140} h0={100} />
      <Prop name="hall-light" x={152} bottom={30} h={18} w0={140} h0={100} />
      <Prop name="lockers-a" x={18} bottom={102} h={58} w0={342} h0={244} />
      <Prop name="poster-norun" x={150} bottom={66} h={32} w0={180} h0={230} locale={locale} />
      <Prop name="door-class-a" x={188} bottom={102} h={64} w0={180} h0={276} locale={locale} />
      <Prop name="cone" x={34} bottom={ground + 2} h={22} w0={90} h0={130} />
      <Prop name="puddle" x={puddle} bottom={ground + 5} h={10} w0={240} h0={40} />
      <ellipse cx={bruno.x} cy={ground} rx={9} ry={2} fill={P.ink} opacity={0.18} />
      <Trail d={`M${from} ${ground - 1} Q${bruno.x} ${peak} ${to} ${ground - 1}`} />
      <path d={`M${head(1)} L${to} ${ground - 1} L${head(-1)}`} fill="none" stroke={P.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Dust x={from - 3} y={ground + 1} s={0.9} flip />
      <Speed d={`M${to + 4} ${ground - 4} L${to + 9} ${ground - 8} M${to + 6} ${ground + 1} L${to + 12} ${ground}`} w={1.2} />
      <Speed d={`M${bruno.x - 22} ${bruno.feet - 34} L${bruno.x - 32} ${bruno.feet - 33} M${bruno.x - 24} ${bruno.feet - 24} L${bruno.x - 36} ${bruno.feet - 23} M${bruno.x - 22} ${bruno.feet - 14} L${bruno.x - 30} ${bruno.feet - 13}`} w={1.4} />
      <Hero scene={RECESS_SCENES.cardRun} at={bruno} shadow={false} />
    </Panel>
  );
}

function AttackPanel({ locale }: { locale: Locale }) {
  const bruno: At = { x: 74, feet: 122, h: 66 };
  const mon: At = { x: 148, feet: 122, h: 86 };
  const [tx, ty] = swordTip(RECESS_SCENES.cardAttack);
  const s = bruno.h / 200;
  const tip = { x: Math.round((bruno.x + tx * s) * 10) / 10, y: Math.round((bruno.feet + ty * s) * 10) / 10 };
  return (
    <Panel>
      <Prop name="poster-quiet" x={102} bottom={54} h={34} w0={140} h0={180} locale={locale} />
      <Prop name="door-class-b" x={30} bottom={102} h={66} w0={180} h0={276} locale={locale} />
      <Prop name="locker-bank" x={176} bottom={102} h={52} w0={250} h0={242} />
      <g opacity={0.9}>
        <Prop name="slash" x={tip.x - 18} bottom={tip.y + 22} h={44} w0={220} h0={200} />
      </g>
      <Prop name="pow" x={tip.x + 4} bottom={tip.y + 20} h={40} w0={120} h0={120} />
      <Monitor name="mon-common-hurt" at={mon} />
      <Hero scene={RECESS_SCENES.cardAttack} at={bruno} />
      <g style={display} transform={`translate(${tip.x - 10} ${tip.y - 27}) rotate(-10)`}>
        <text textAnchor="middle" fontSize="12" fill={P.sun} stroke={P.ink} strokeWidth="3.4" paintOrder="stroke" strokeLinejoin="round">
          {HIT[locale]}
        </text>
      </g>
    </Panel>
  );
}

const NEW_STICKER = localized({ "pt-BR": "FIGURINHA NOVA!", en: "NEW STICKER!" });

function Sticker({ id, x, y, size, tilt = 0, glow = false }: { id: string; x: number; y: number; size: number; tilt?: number; glow?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      {glow && <circle r={size * 0.78} fill={P.sunPale} opacity={0.75} />}
      <image href={`${ART}/stickers/${id}.svg`} x={-size / 2} y={-size / 2} width={size} height={size} />
    </g>
  );
}

function Rays({ x, y, r0, r1, n }: { x: number; y: number; r0: number; r1: number; n: number }) {
  const d = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.2;
    const r = i % 2 ? r1 * 0.8 : r1;
    return `M${(x + Math.cos(a) * r0).toFixed(1)} ${(y + Math.sin(a) * r0).toFixed(1)} L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={P.ink} strokeWidth={3.4} />
      <path d={d} stroke={P.sun} strokeWidth={1.6} />
    </g>
  );
}

function AdvancePanel({ locale }: { locale: Locale }) {
  const bruno: At = { x: 62, feet: 120, h: 54 };
  const got = { x: 96, y: 70 };
  return (
    <Panel>
      <Prop name="hall-light" x={24} bottom={28} h={16} w0={140} h0={100} />
      <Prop name="lockers-a" x={0} bottom={102} h={52} w0={342} h0={244} />
      <Prop name="door-class-c" x={186} bottom={102} h={64} w0={180} h0={276} locale={locale} />
      <Sticker id="marbles" x={136} y={84} size={18} tilt={-8} glow />
      <Sticker id="top" x={166} y={66} size={18} tilt={8} glow />
      <Rays x={got.x} y={got.y} r0={14} r1={20} n={10} />
      <Sticker id="yoyo" x={got.x} y={got.y} size={22} tilt={-10} />
      <g style={display} transform={`translate(${got.x - 6} ${got.y - 26}) rotate(-6)`}>
        <text textAnchor="middle" fontSize="10.5" fill={P.bubblegum} stroke={P.ink} strokeWidth="3" paintOrder="stroke" strokeLinejoin="round">
          {NEW_STICKER[locale]}
        </text>
      </g>
      <Speed d={`M${bruno.x - 18} ${bruno.feet - 34} L${bruno.x - 28} ${bruno.feet - 33} M${bruno.x - 20} ${bruno.feet - 24} L${bruno.x - 32} ${bruno.feet - 23} M${bruno.x - 18} ${bruno.feet - 14} L${bruno.x - 26} ${bruno.feet - 13}`} w={1.4} />
      <Hero scene={RECESS_SCENES.cardAdvance} at={bruno} />
    </Panel>
  );
}

export function OperationRecessHowToPanel({ step, locale }: { step: 0 | 1 | 2; locale: Locale }) {
  if (step === 0) return <RunPanel locale={locale} />;
  if (step === 1) return <AttackPanel locale={locale} />;
  return <AdvancePanel locale={locale} />;
}

const OFFICE = localized({ "pt-BR": "DIREÇÃO", en: "PRINCIPAL" });

function DirectionSign({ x, y, s = 1, locale }: { x: number; y: number; s?: number; locale: Locale }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-46 -4 L36 -4 L52 12 L36 28 L-46 28 Z" transform="translate(3 3)" fill={P.ink} />
      <path d="M-46 -4 L36 -4 L52 12 L36 28 L-46 28 Z" fill={P.tomato} stroke={P.ink} strokeWidth="3.4" strokeLinejoin="round" />
      <text x={-4} y={19.5} textAnchor="middle" fontSize="15" fill={P.sun} style={display} {...(locale === "en" ? { textLength: 72, lengthAdjust: "spacingAndGlyphs" } : {})}>
        {OFFICE[locale]}
      </text>
    </g>
  );
}

function Sheet({ x, y, s, a }: { x: number; y: number; s: number; a: number }) {
  return <image href={`${ART}/paper.svg`} x={-20} y={-25} width={40} height={50} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} />;
}

export function OperationRecessCoverArt({ locale }: { locale: Locale }) {
  const bruno: At = { x: 88, feet: 234, h: 128 };
  const mon: At = { x: 202, feet: 212, h: 116, flip: true };
  const back: At = { x: 294, feet: 194, h: 84 };
  return (
    <>
      <Corridor w={320} h={240} ceil={20} wain={128} floor={178} />
      <ellipse cx={92} cy={70} rx={60} ry={46} fill={P.sunPale} opacity={0.35} />
      <ellipse cx={240} cy={70} rx={60} ry={46} fill={P.sunPale} opacity={0.35} />
      <Prop name="hall-light" x={92} bottom={44} h={28} w0={140} h0={100} />
      <Prop name="hall-light" x={240} bottom={44} h={28} w0={140} h0={100} />
      <Prop name="poster-quiet" x={162} bottom={110} h={52} w0={140} h0={180} locale={locale} />
      <Prop name="lockers-a" x={56} bottom={180} h={94} w0={342} h0={244} />
      <Prop name="door-class-b" x={164} bottom={180} h={102} w0={180} h0={276} locale={locale} />
      <DirectionSign x={272} y={56} s={0.72} locale={locale} />
      <Monitor name="mon-shield-walk-a-l" at={back} locale={locale} />
      <Prop name="paper-pile" x={156} bottom={224} h={12} w0={120} h0={50} />
      <Monitor name="mon-whistle-blow-still" at={mon} />
      <g style={display} transform={`translate(${mon.x + 10} ${mon.feet - mon.h - 6}) rotate(6)`}>
        <text textAnchor="middle" fontSize="34" fill={P.tomato} stroke={P.ink} strokeWidth="6" paintOrder="stroke" strokeLinejoin="round">
          !
        </text>
      </g>
      <Sheet x={46} y={180} s={0.28} a={-30} />
      <Sheet x={24} y={176} s={0.22} a={34} />
      <path d="M44 222 Q36 214 42 210 Q46 204 52 210 Q58 208 58 216 Z M24 230 Q18 224 23 220 Q27 216 31 221 Q36 220 35 226 Z" fill={P.white} stroke={P.ink} strokeWidth={2} strokeLinejoin="round" />
      <Hero scene={RECESS_SCENES.cover} at={bruno} />
      <Sheet x={132} y={218} s={0.28} a={74} />
      <Sheet x={182} y={232} s={0.26} a={-14} />
      <g transform="rotate(-12 24 236)">
        <Prop name="backpack" x={24} bottom={236} h={40} w0={100} h0={110} />
      </g>
    </>
  );
}

const FLOOR = 186;

function CastFloor() {
  const l = 8;
  const r = 292;
  const top = FLOOR;
  const b = top + 17;
  const d = `M${l + 9} ${top} L${r - 9} ${top} Q${r} ${top} ${r} ${top + 8} Q${r} ${b} ${r - 9} ${b} L${l + 9} ${b} Q${l} ${b} ${l} ${top + 8} Q${l} ${top} ${l + 9} ${top} Z`;
  const tiles: React.ReactNode[] = [];
  for (let row = 0; row < 2; row += 1) {
    for (let x = l + 10 + row * 13; x < r - 22; x += 26) tiles.push(<rect key={`${row}-${x}`} x={x} y={top + 5 + row * 6} width={13} height={6} fill={C.floorTile} />);
  }
  return (
    <g>
      <path d={d} fill={C.floor} />
      {tiles}
      <path d={`M${l + 9} ${top} L${r - 9} ${top} Q${r} ${top} ${r} ${top + 5} L${l} ${top + 5} Q${l} ${top} ${l + 9} ${top} Z`} fill={C.floorStrip} />
      <path d={d} fill="none" stroke={P.ink} strokeWidth={CAST_LINE} strokeLinejoin="round" />
    </g>
  );
}

function Shout({ x, y, text, size, color, rotate = 0 }: { x: number; y: number; text: string; size: number; color: string; rotate?: number }) {
  return (
    <g style={display} transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <text textAnchor="middle" fontSize={size} fill={color} stroke={P.ink} strokeWidth={size * 0.24} paintOrder="stroke" strokeLinejoin="round">
        {text}
      </text>
    </g>
  );
}

const WHISTLE = localized({ "pt-BR": "PRIII!", en: "FWEET!" });

function CastIntro({ locale }: { locale: Locale }) {
  const bruno: At = { x: 92, feet: FLOOR + 6, h: 134 };
  const mon: At = { x: 230, feet: FLOOR + 6, h: 150, flip: true };
  return (
    <>
      <Prop name="lockers-a" x={158} bottom={FLOOR + 4} h={98} w0={342} h0={244} />
      <CastFloor />
      <Prop name="paper-pile" x={166} bottom={FLOOR + 12} h={11} w0={120} h0={50} />
      <Monitor name="mon-whistle-blow-still" at={mon} />
      <Shout x={196} y={44} text={WHISTLE[locale]} size={20} color={P.tomato} rotate={-8} />
      <Speed d={`M${bruno.x - 62} ${bruno.feet - 88} L${bruno.x - 78} ${bruno.feet - 87} M${bruno.x - 60} ${bruno.feet - 70} L${bruno.x - 80} ${bruno.feet - 69} M${bruno.x - 62} ${bruno.feet - 52} L${bruno.x - 76} ${bruno.feet - 51}`} w={2.2} />
      <Hero scene={RECESS_SCENES.castIntro} at={bruno} />
    </>
  );
}

function Burst({ cx, cy, r, fill }: { cx: number; cy: number; r: number; fill: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={fill} stroke={P.ink} strokeWidth={CAST_LINE} />
      <path d={`M${cx} ${cy - r - 6} L${cx} ${cy - r - 13} M${cx + r * 0.78} ${cy - r * 0.78 - 4} L${cx + r * 0.78 + 6} ${cy - r * 0.78 - 10} M${cx - r * 0.78} ${cy - r * 0.78 - 4} L${cx - r * 0.78 - 6} ${cy - r * 0.78 - 10}`} stroke={P.ink} strokeWidth={CAST_LINE} strokeLinecap="round" />
    </g>
  );
}

function Bit({ x, y, a, c }: { x: number; y: number; a: number; c: string }) {
  return <rect x={x - 6} y={y - 3.5} width={12} height={7} rx={1.8} fill={c} stroke={P.ink} strokeWidth={1.6} transform={`rotate(${a} ${x} ${y})`} />;
}

function CastWin() {
  const hop = 16;
  const bruno: At = { x: 100, feet: 170 - hop, h: 150 };
  return (
    <>
      <Burst cx={100} cy={94} r={80} fill={P.sunPale} />
      <ellipse cx={100} cy={172} rx={36} ry={6} fill={P.ink} opacity={0.2} />
      <RecessFigure scene={RECESS_SCENES.castWin} x={bruno.x} y={bruno.feet} height={bruno.h} />
      <Prop name="sticker" x={28} bottom={92} h={28} w0={64} h0={64} />
      <Prop name="sticker" x={176} bottom={140} h={20} w0={64} h0={64} />
      <Bit x={22} y={128} a={30} c={P.tomato} />
      <Bit x={180} y={70} a={-35} c={P.mint} />
      <Bit x={160} y={24} a={20} c={P.bubblegum} />
      <Bit x={40} y={30} a={-20} c={P.sky} />
    </>
  );
}

function CastLose({ locale }: { locale: Locale }) {
  const bruno: At = { x: 100, feet: 172, h: 146 };
  return (
    <>
      <Burst cx={100} cy={94} r={80} fill="#ffc9c2" />
      <Hero scene={RECESS_SCENES.castLose} at={bruno} />
      <Prop name="wave" x={180} bottom={130} h={74} w0={90} h0={120} flip />
      <Shout x={166} y={40} text={WHISTLE[locale]} size={22} color={P.tomato} rotate={10} />
      <Stars x={112} y={24} s={1.9} />
    </>
  );
}

export function OperationRecessCast({ mood, locale, className }: { mood: "intro" | "win" | "lose"; locale: Locale; className?: string }) {
  return (
    <svg viewBox={mood === "intro" ? "0 0 300 210" : "0 0 200 190"} className={className} aria-hidden overflow="visible">
      {mood === "intro" ? <CastIntro locale={locale} /> : mood === "win" ? <CastWin /> : <CastLose locale={locale} />}
    </svg>
  );
}
