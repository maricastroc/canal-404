import { Lightbulb, Play, RotateCw, X } from "lucide-react";
import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { LAB_SCENES } from "@/characters/sprites/badIdeasLab";
import { P } from "@/lib/palette";
import { LabFigure } from "./LabFigure";
import { PointingHand } from "./PointingHand";

const display = { fontFamily: "var(--font-luckiest)" };
const handFont = { fontFamily: "var(--font-patrick), 'Comic Sans MS', sans-serif" };
const ink = { stroke: P.ink, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

type Pt = { x: number; y: number };

const LINE = { fg: 2, mid: 1.7, bg: 1.3, detail: 1.1 };
const C = {
  wall: "#c5bce3",
  wallLow: "#b6acdc",
  plank: "#b3a8d8",
  floor: "#5d4d98",
  floorLine: "#4b3c84",
  glass: "#8fd4f7",
  gold: "#e0a21f",
  goldLight: "#fff3c4",
  cat: "#2a2342",
  catSoft: "#453a66",
  shelf: "#f2d7ad",
  bracket: "#8d98ab",
  board: "#e2b07a",
};

const FLOOR = 98;
const PIPE_MOUTH: Pt = { x: 31, y: 27 };
const SHELF_A = { from: { x: 18, y: 37 }, to: { x: 57, y: 41 } };
const SHELF_B = { from: { x: 124, y: 80 }, to: { x: 156, y: 83 } };
const AREA = { x: 60, y: 26, w: 60, h: 68 };
const RAMP = { x: 90, y: 58, len: 49, angle: 30 };
const BELL = { x: 172, top: 66, s: 0.22 };
const TRAY = { x: 60, y: 104, w: 90, h: 22 };
const SLOT = { x: 63, y: 107, w: 29, h: 16 };
const RUN = { x: 111, y: 107, w: 36, h: 16 };
const MARBLE_R = 4;
const DIM = 0.42;

const r1 = (n: number) => Math.round(n * 10) / 10;
const rad = (deg: number) => (deg * Math.PI) / 180;

function Outline() {
  return (
    <defs>
      <filter id="lab-outline" x="-15%" y="-15%" width="130%" height="130%">
        <feMorphology in="SourceAlpha" operator="dilate" radius={0.8} result="grown" />
        <feFlood floodColor={P.ink} />
        <feComposite in2="grown" operator="in" result="edge" />
        <feMerge>
          <feMergeNode in="edge" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

function Pegboard() {
  const holes = [];
  for (let x = 132; x <= 168; x += 7) for (let y = 13; y <= 37; y += 6) holes.push({ x, y });
  return (
    <g opacity={0.5}>
      <rect x={126} y={8} width={48} height={34} rx={2} fill={C.board} {...ink} strokeWidth={LINE.bg} />
      {holes.map((h) => (
        <circle key={`${h.x}-${h.y}`} cx={h.x} cy={h.y} r={0.7} fill={P.woodDeep} opacity={0.45} />
      ))}
      <g fill={P.woodDeep} opacity={0.5}>
        <rect x={134.4} y={13} width={2.2} height={21} rx={1.1} />
        <rect x={144} y={12} width={2} height={22} rx={1} />
        <circle cx={161} cy={22} r={5} fill="none" stroke={P.woodDeep} strokeWidth={1.4} />
      </g>
    </g>
  );
}

function Backdrop() {
  return (
    <g>
      <rect width="200" height="130" fill={C.wall} />
      {[14, 34, 54, 74, 94, 114, 134, 154, 174, 194].map((x) => (
        <path key={x} d={`M${x} 0 L${x} 72`} stroke={C.plank} strokeWidth={0.9} />
      ))}
      <rect y={72} width={200} height={FLOOR - 72} fill={C.wallLow} />
      <path d="M0 72 L200 72" stroke={P.paper} strokeWidth={1.6} />
      <Pegboard />
      <rect y={FLOOR} width={200} height={130 - FLOOR} fill={C.floor} />
      <path d={`M0 ${FLOOR} L200 ${FLOOR}`} stroke={P.ink} strokeWidth={LINE.mid} />
      <path d="M-10 130 L14 104 M186 130 L200 112" stroke={C.floorLine} strokeWidth={1.2} />
    </g>
  );
}

function Pipe() {
  const d = `M14 -4 L14 15 Q14 ${PIPE_MOUTH.y} 25 ${PIPE_MOUTH.y} L${PIPE_MOUTH.x - 2} ${PIPE_MOUTH.y}`;
  return (
    <g>
      <path d={d} fill="none" stroke={P.ink} strokeWidth={11} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={P.mint} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M11.6 -4 L11.6 15 Q12 23.6 19 24.6`} fill="none" stroke={P.screen} strokeWidth={1.4} strokeLinecap="round" />
      <rect x={8} y={4} width={12} height={4} rx={1} fill={P.mintDeep} {...ink} strokeWidth={LINE.detail} />
      <rect x={PIPE_MOUTH.x - 4.5} y={PIPE_MOUTH.y - 5.6} width={4} height={11.2} rx={1.2} fill={P.mintDeep} {...ink} strokeWidth={LINE.detail} />
      <ellipse cx={PIPE_MOUTH.x - 0.2} cy={PIPE_MOUTH.y} rx={1.1} ry={4.2} fill={P.ink} />
    </g>
  );
}

function Shelf({ from, to }: { from: Pt; to: Pt }) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.sqrt(dx * dx + dy * dy);
  const deg = Math.round((Math.atan2(dy, dx) * 1800) / Math.PI) / 10;
  return (
    <g transform={`translate(${from.x} ${from.y}) rotate(${deg})`}>
      <g {...ink} strokeWidth={LINE.detail}>
        <path d={`M5 3.2 L13 3.2 L5 10 Z`} fill={C.bracket} />
        <path d={`M${r1(len - 13)} 3.2 L${r1(len - 5)} 3.2 L${r1(len - 5)} 10 Z`} fill={C.bracket} />
      </g>
      <rect x={0} y={0} width={r1(len)} height={3.6} rx={1.2} fill={C.shelf} {...ink} strokeWidth={LINE.mid} />
      <path d={`M2 1.1 L${r1(len - 2)} 1.1`} stroke={P.white} strokeWidth={0.8} strokeLinecap="round" />
    </g>
  );
}

const LABELS = localized({
  "pt-BR": { build: "monte aqui", run: "LIGAR" },
  en: { build: "build here", run: "START" },
});

function BuildArea({ lit = false, label }: { lit?: boolean; label?: string }) {
  return (
    <g>
      <rect x={AREA.x} y={AREA.y} width={AREA.w} height={AREA.h} rx={3.5} fill={P.white} opacity={lit ? 0.3 : 0.16} />
      <rect x={AREA.x} y={AREA.y} width={AREA.w} height={AREA.h} rx={3.5} fill="none" stroke={P.paper} strokeWidth={1.3} strokeDasharray="4 2.8" strokeLinecap="round" />
      {label && (
        <text x={AREA.x + 2.6} y={AREA.y + 6.4} fontSize={5.6} fill={P.paper} stroke={P.ink} strokeWidth={1.4} paintOrder="stroke" strokeLinejoin="round" style={handFont}>
          {label}
        </text>
      )}
    </g>
  );
}

type Look = "idle" | "valid" | "selected";

function Ramp({ x, y, len, angle, look = "idle", lifted = false }: { x: number; y: number; len: number; angle: number; look?: Look; lifted?: boolean }) {
  const h = len > 30 ? 5.4 : 5;
  const half = len / 2;
  const ring = look === "valid" ? P.mint : P.sun;
  const ticks = Array.from({ length: Math.floor((len - 4) / 7) }, (_, i) => -half + 7 + i * 7);
  return (
    <g>
      {lifted && (
        <g transform={`translate(${x + 2} ${y + 6}) rotate(${angle})`}>
          <rect x={-half} y={-h / 2} width={len} height={h} rx={2.2} fill={P.ink} opacity={0.16} />
        </g>
      )}
      <g transform={`translate(${x} ${y}) rotate(${angle})`}>
        {look !== "idle" && (
          <g fill="none">
            <rect x={-half - 2.6} y={-h / 2 - 2.6} width={len + 5.2} height={h + 5.2} rx={4.4} stroke={P.ink} strokeWidth={3} opacity={0.55} />
            <rect x={-half - 2.6} y={-h / 2 - 2.6} width={len + 5.2} height={h + 5.2} rx={4.4} stroke={ring} strokeWidth={1.6} />
          </g>
        )}
        <rect x={-half} y={-h / 2} width={len} height={h} rx={2.2} fill={P.sun} {...ink} strokeWidth={LINE.mid} />
        <path d={`M${-half + 2} -0.9 L${half - 2} -0.9`} stroke={C.goldLight} strokeWidth={0.8} strokeLinecap="round" />
        <path d={ticks.map((t) => `M${t + 1.4} ${-h / 2 + 0.6} L${t - 1.4} ${h / 2 - 0.6}`).join(" ")} stroke={C.gold} strokeWidth={1.2} strokeLinecap="round" />
        <circle cx={-half + 2.6} cy={0} r={1} fill={P.steel} {...ink} strokeWidth={0.6} />
        <circle cx={half - 2.6} cy={0} r={1} fill={P.steel} {...ink} strokeWidth={0.6} />
      </g>
    </g>
  );
}

function rampPoint(angle: number, along: number, above: number): Pt {
  const a = rad(angle);
  return { x: r1(RAMP.x + Math.cos(a) * along + Math.sin(a) * above), y: r1(RAMP.y + Math.sin(a) * along - Math.cos(a) * above) };
}

function Marble({ x, y, r = MARBLE_R }: Pt & { r?: number }) {
  const k = r / 19.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${r1(k * 1000) / 1000}) translate(-22 -22)`}>
      <circle cx="22" cy="22" r="19.5" fill={C.glass} {...ink} strokeWidth={LINE.mid / k} />
      <path d="M10 26 Q16 12 30 16 Q22 22 26 34 Q14 34 10 26 Z" fill={P.bubblegum} />
      <circle cx="14" cy="13" r="4.4" fill="#ffffff" />
    </g>
  );
}

function Bell({ ringing = false }: { ringing?: boolean }) {
  const { x, top, s } = BELL;
  const w = LINE.mid / s;
  const base = top + 88 * s;
  return (
    <g>
      <ellipse cx={x} cy={FLOOR + 0.6} rx={9} ry={1.8} fill={P.ink} opacity={0.22} />
      <path d={`M${x} ${base} L${x} ${FLOOR - 1.5}`} stroke={P.ink} strokeWidth={3.6} strokeLinecap="round" />
      <path d={`M${x} ${base} L${x} ${FLOOR - 1.5}`} stroke={P.steel} strokeWidth={1.8} strokeLinecap="round" />
      <ellipse cx={x} cy={FLOOR - 1.2} rx={6} ry={1.8} fill={P.plum500} {...ink} strokeWidth={LINE.detail} />
      <g transform={`rotate(${ringing ? -16 : 0} ${x} ${top + 12 * s})`}>
        <g transform={`translate(${x - 50 * s} ${top}) scale(${s})`} {...ink}>
          <circle cx="50" cy="12" r="8" fill="none" strokeWidth={w} />
          <path d="M18 78 Q20 30 50 24 Q80 30 82 78 Q88 82 88 88 L12 88 Q12 82 18 78 Z" fill={P.sun} strokeWidth={w} />
          <path d="M30 70 Q30 40 46 34" fill="none" stroke={C.goldLight} strokeWidth={w * 0.9} />
          <path d="M18 78 L82 78" stroke={C.gold} strokeWidth={w * 0.8} />
          <circle cx="50" cy="92" r="7" fill={C.gold} strokeWidth={w * 0.8} />
        </g>
      </g>
    </g>
  );
}

function CatAsleep() {
  const s = 0.14;
  return (
    <g>
      <ellipse cx={191} cy={FLOOR + 0.4} rx={9} ry={1.6} fill={P.ink} opacity={0.22} />
      <g transform={`translate(${182} ${FLOOR - 64 * s}) scale(${s})`} {...ink} strokeWidth={LINE.mid / s}>
        <path d="M96 56 Q122 58 124 40 Q125 30 116 28" fill="none" strokeWidth={13} />
        <path d="M96 56 Q122 58 124 40 Q125 30 116 28" fill="none" stroke={C.cat} strokeWidth={5} />
        <path d="M18 60 Q10 34 44 26 Q84 18 104 36 Q116 50 100 62 Z" fill={C.cat} />
        <path d="M40 30 Q60 24 80 28" fill="none" stroke={C.catSoft} strokeWidth={5} />
        <path d="M4 58 Q0 40 14 32 L14 16 L26 28 Q34 26 42 30 L52 18 L52 36 Q58 48 50 60 Z" fill={C.cat} />
        <path d="M18 22 L19 30 M48 24 L46 32" stroke={P.bubblegum} strokeWidth={3.5} />
        <path d="M16 44 Q20 47 24 44 M34 44 Q38 47 42 44" fill="none" stroke={P.cream} strokeWidth={3} />
      </g>
      <text x={190} y={86} fontSize={6} fill={P.white} stroke={P.ink} strokeWidth={1.6} paintOrder="stroke" strokeLinejoin="round" style={display}>
        z
      </text>
      <text x={195} y={80.6} fontSize={4.6} fill={P.white} stroke={P.ink} strokeWidth={1.4} paintOrder="stroke" strokeLinejoin="round" style={display}>
        z
      </text>
    </g>
  );
}

function CatAwake() {
  const s = 0.13;
  return (
    <g>
      <ellipse cx={193} cy={FLOOR + 0.4} rx={6.4} ry={1.2} fill={P.ink} opacity={0.16} />
      <path d="M187.4 94 L188.2 97 M193.4 94.4 L193.4 97.6 M199 94 L198.4 97" stroke={P.ink} strokeWidth={1} strokeLinecap="round" />
      <g transform={`translate(${186} ${79}) rotate(-6) scale(${s})`} {...ink} strokeWidth={LINE.mid / s}>
        <path d="M30 92 L34 70 M50 92 L52 72 M86 92 L84 72 M104 92 L100 70" strokeWidth={10} />
        <path d="M30 92 L34 70 M50 92 L52 72 M86 92 L84 72 M104 92 L100 70" stroke={C.cat} strokeWidth={4} />
        <path d="M22 74 Q22 40 66 34 Q104 32 110 70 Q86 62 66 62 Q44 62 22 74 Z" fill={C.cat} />
        <path d="M36 46 L30 34 L42 40 L44 26 L52 38 L58 24 L64 36 L72 22 L76 36 L86 26 L86 40 L98 34 L94 46" fill={C.cat} />
        <path d="M6 56 Q2 34 16 26 L14 8 L28 22 Q36 20 44 24 L56 8 L56 30 Q62 44 52 56 Q40 66 22 66 Q10 64 6 56 Z" fill={C.cat} />
        <circle cx="20" cy="40" r="9" fill={P.sun} strokeWidth={3} />
        <circle cx="42" cy="40" r="9" fill={P.sun} strokeWidth={3} />
        <circle cx="21" cy="41" r="3" fill={P.ink} stroke="none" />
        <circle cx="43" cy="41" r="3" fill={P.ink} stroke="none" />
        <path d="M22 56 Q31 50 40 56 L37 60 L34 56 L31 60 L28 56 L25 60 Z" fill={P.white} strokeWidth={2.5} />
      </g>
    </g>
  );
}

type LinaPose = "build" | "yay";

const CARD_LINA = { cx: 21, unit: 0.163 };

function Lina({ pose }: { pose: LinaPose }) {
  return (
    <g>
      <ellipse cx={CARD_LINA.cx} cy={FLOOR + 0.6} rx={11} ry={2} fill={P.ink} opacity={0.22} />
      <g filter="url(#lab-outline)">
        <LabFigure scene={pose === "yay" ? LAB_SCENES.cardYay : LAB_SCENES.cardBuild} x={CARD_LINA.cx} y={FLOOR + 1} unit={CARD_LINA.unit} />
      </g>
    </g>
  );
}

type TrayFocus = "slot" | "run" | "none";

function Tray({ focus, label }: { focus: TrayFocus; label: string }) {
  const full = focus === "slot";
  const pressed = focus === "run";
  return (
    <g>
      <rect x={TRAY.x + 1.4} y={TRAY.y + 1.6} width={TRAY.w} height={TRAY.h} rx={4.5} fill={P.ink} opacity={0.35} />
      <rect x={TRAY.x} y={TRAY.y} width={TRAY.w} height={TRAY.h} rx={4.5} fill={P.paper} {...ink} strokeWidth={LINE.fg} />
      <g opacity={full ? 1 : DIM}>
        <rect x={SLOT.x} y={SLOT.y} width={SLOT.w} height={SLOT.h} rx={2.6} fill={full ? P.sunPale : P.white} {...ink} strokeWidth={LINE.mid} />
        <Ramp x={SLOT.x + SLOT.w / 2} y={SLOT.y + SLOT.h / 2 + 1.4} len={20} angle={0} />
        <g transform={`translate(${SLOT.x + SLOT.w - 5} ${SLOT.y + 0.4})`}>
          <rect x={-5} y={-3.4} width={10} height={6.4} rx={3.2} fill={full ? P.sun : C.bracket} {...ink} strokeWidth={LINE.detail} />
          <text x={0} y={1.8} textAnchor="middle" fontSize={5} fill={P.ink} style={display}>
            ×{full ? 1 : 0}
          </text>
        </g>
      </g>
      <g opacity={DIM}>
        <rect x={95} y={107} width={13} height={16} rx={2.6} fill={P.plum300} {...ink} strokeWidth={LINE.mid} />
        <Lightbulb x={96.9} y={110.4} width={9.2} height={9.2} fill={P.sun} stroke={P.ink} strokeWidth={2.4} />
      </g>
      <g opacity={pressed ? 1 : DIM} transform={pressed ? `translate(0 1)` : undefined}>
        {!pressed && <rect x={RUN.x} y={RUN.y + 1.6} width={RUN.w} height={RUN.h} rx={2.8} fill={P.ink} />}
        <rect x={RUN.x} y={RUN.y} width={RUN.w} height={RUN.h} rx={2.8} fill={P.lime} {...ink} strokeWidth={LINE.mid} />
        <Play x={RUN.x + 2.4} y={RUN.y + 3.6} width={8.8} height={8.8} fill={P.white} stroke={P.ink} strokeWidth={2.4} />
        <text x={RUN.x + 22.4} y={RUN.y + 10.8} textAnchor="middle" fontSize={7} fill={P.ink} style={display}>
          {label}
        </text>
      </g>
    </g>
  );
}

function Finger({ x, y, rotate = 0 }: Pt & { rotate?: number }) {
  return <PointingHand x={x} y={y} s={0.4} rotate={rotate} gesture="none" line={2.6} />;
}

function ToolButton({ x, y, kind }: Pt & { kind: "rotate" | "remove" }) {
  const r = 4.3;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={0.4} cy={0.9} r={r} fill={P.ink} opacity={0.45} />
      <circle cx={0} cy={0} r={r} fill={kind === "rotate" ? P.sun : P.tomato} {...ink} strokeWidth={LINE.detail} />
      {kind === "rotate" ? (
        <RotateCw x={-2.8} y={-2.8} width={5.6} height={5.6} stroke={P.ink} strokeWidth={3.2} />
      ) : (
        <X x={-2.6} y={-2.6} width={5.2} height={5.2} stroke={P.white} strokeWidth={4} />
      )}
    </g>
  );
}

function Tools({ x, y }: Pt) {
  return (
    <g>
      <ToolButton x={x - 5.2} y={y} kind="rotate" />
      <ToolButton x={x + 5.2} y={y} kind="remove" />
    </g>
  );
}

const HEAD = { len: 5.2, half: 3.7, inset: 3.8 };

function Head({ tip, angle }: { tip: Pt; angle: number }) {
  return <path d={`M0 0 L${-HEAD.len} ${-HEAD.half} L${-HEAD.len} ${HEAD.half} Z`} transform={`translate(${tip.x} ${tip.y}) rotate(${r1(angle)})`} fill={P.white} {...ink} strokeWidth={LINE.detail} />;
}

function Shaft({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={P.ink} strokeWidth={3.8} />
      <path d={d} stroke={P.white} strokeWidth={1.8} />
    </g>
  );
}

function CurveArrow({ from, via, to }: { from: Pt; via: Pt; to: Pt }) {
  const dx = to.x - via.x;
  const dy = to.y - via.y;
  const k = Math.hypot(dx, dy);
  return (
    <g>
      <Shaft d={`M${from.x} ${from.y} Q${via.x} ${via.y} ${to.x} ${to.y}`} />
      <Head tip={{ x: r1(to.x + (dx / k) * HEAD.inset), y: r1(to.y + (dy / k) * HEAD.inset) }} angle={(Math.atan2(dy, dx) * 180) / Math.PI} />
    </g>
  );
}

function ArcArrow({ radius, from, tip }: { radius: number; from: number; tip: number }) {
  const at = (deg: number) => ({ x: r1(RAMP.x + Math.cos(rad(deg)) * radius), y: r1(RAMP.y + Math.sin(rad(deg)) * radius) });
  const p0 = at(from);
  const p1 = at(tip - (HEAD.inset / radius) * (180 / Math.PI));
  return (
    <g>
      <Shaft d={`M${p0.x} ${p0.y} A${radius} ${radius} 0 0 1 ${p1.x} ${p1.y}`} />
      <Head tip={at(tip)} angle={tip + 90} />
    </g>
  );
}

function Stage({ lina, children, tray, cat, area, over }: { lina: LinaPose; children: React.ReactNode; tray: React.ReactNode; cat: React.ReactNode; area?: React.ReactNode; over?: React.ReactNode }) {
  return (
    <svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden>
      <Outline />
      <Backdrop />
      {area}
      <Pipe />
      <Shelf {...SHELF_A} />
      <Shelf {...SHELF_B} />
      {cat}
      {children}
      <Lina pose={lina} />
      {tray}
      {over}
    </svg>
  );
}

function BuildPanel({ locale }: { locale: Locale }) {
  const held = { x: AREA.x + AREA.w / 2, y: 52 };
  const under = held.y + 2.7 + 2.6;
  return (
    <Stage lina="build" area={<BuildArea lit label={LABELS[locale].build} />} cat={<CatAsleep />} tray={<Tray focus="slot" label={LABELS[locale].run} />}>
      <Bell />
      <CurveArrow from={{ x: 78, y: 103.5 }} via={{ x: 70, y: 84 }} to={{ x: 80, y: 66 }} />
      <Ramp x={held.x} y={held.y} len={RAMP.len} angle={0} look="valid" lifted />
      <Finger x={held.x + 7} y={under} rotate={-6} />
    </Stage>
  );
}

function AdjustPanel({ locale }: { locale: Locale }) {
  const touch = rampPoint(RAMP.angle, -13, -2.7 - 2.4);
  return (
    <Stage lina="build" area={<BuildArea />} cat={<CatAsleep />} tray={<Tray focus="none" label={LABELS[locale].run} />}>
      <Bell />
      <Ramp x={RAMP.x} y={RAMP.y} len={RAMP.len} angle={RAMP.angle} look="selected" />
      <ArcArrow radius={17.5} from={-54} tip={8} />
      <Tools x={RAMP.x} y={AREA.y + 9} />
      <Finger x={touch.x} y={touch.y} rotate={24} />
    </Stage>
  );
}

type Ledge = { from: Pt; to: Pt };

const slope = (s: Ledge) => (Math.atan2(s.to.y - s.from.y, s.to.x - s.from.x) * 180) / Math.PI;
const onShelf = (s: Ledge, x: number): Pt => ({ x, y: s.from.y + ((x - s.from.x) * (s.to.y - s.from.y)) / (s.to.x - s.from.x) });
const rollOn = (s: Ledge, x: number): Pt => {
  const p = onShelf(s, x);
  const a = rad(slope(s));
  return { x: r1(p.x + Math.sin(a) * MARBLE_R), y: r1(p.y - Math.cos(a) * MARBLE_R - 1.8) };
};

function TestPanel({ locale }: { locale: Locale }) {
  const a0 = rollOn(SHELF_A, 35);
  const a1 = rollOn(SHELF_A, SHELF_A.to.x);
  const b0 = rampPoint(RAMP.angle, -RAMP.len / 2 + 4, 2.7 + MARBLE_R);
  const b1 = rampPoint(RAMP.angle, RAMP.len / 2, 2.7 + MARBLE_R);
  const c0 = rollOn(SHELF_B, SHELF_B.from.x + 3);
  const c1 = rollOn(SHELF_B, SHELF_B.to.x);
  const ball = { x: 163, y: 79.4 };
  const trail = [
    `M${PIPE_MOUTH.x + 1} ${PIPE_MOUTH.y}`,
    `Q${a0.x} ${PIPE_MOUTH.y} ${a0.x} ${a0.y}`,
    `L${a1.x} ${a1.y}`,
    `Q${r1(a1.x + 7)} ${a1.y} ${b0.x} ${b0.y}`,
    `L${b1.x} ${b1.y}`,
    `Q${r1(b1.x + 7)} ${r1(b1.y + 1)} ${c0.x} ${c0.y}`,
    `L${c1.x} ${c1.y}`,
    `Q${r1(c1.x + 3)} ${c1.y} ${ball.x} ${ball.y}`,
  ].join(" ");
  return (
    <Stage lina="yay" cat={<CatAwake />} tray={<Tray focus="run" label={LABELS[locale].run} />} over={<Finger x={RUN.x + RUN.w - 0.6} y={RUN.y + 12.6} rotate={-80} />}>
      <g fill="none" strokeLinecap="round" strokeDasharray="0.1 4.4">
        <path d={trail} stroke={P.ink} strokeWidth={3.1} opacity={0.3} />
        <path d={trail} stroke={P.white} strokeWidth={2.2} />
      </g>
      <Ramp x={RAMP.x} y={RAMP.y} len={RAMP.len} angle={RAMP.angle} />
      <g transform={`translate(${ball.x + 5} ${ball.y - 4}) scale(0.72)`}>
        <path d="M0 -8 L1.8 -3 L6.6 -4.6 L3.6 -0.6 L7.6 2.6 L2.6 2.8 L2.2 7.6 L-0.6 3.6 L-4.4 6.4 L-3.6 1.6 L-8 -0.4 L-3.4 -2 L-4.6 -6.6 L-1 -3.4 Z" fill={P.white} {...ink} strokeWidth={LINE.detail / 0.72} />
      </g>
      <Bell ringing />
      <Marble x={ball.x} y={ball.y} />
      <text x={171} y={56} textAnchor="middle" fontSize={11} fill={P.sun} stroke={P.ink} strokeWidth={3} paintOrder="stroke" strokeLinejoin="round" style={display} transform="rotate(-8 171 56)">
        DING!
      </text>
      <path d={`M${RUN.x + 4} ${RUN.y - 2.4} L${RUN.x + 1.6} ${RUN.y - 5.4} M${RUN.x + 18} ${RUN.y - 2.6} L${RUN.x + 18} ${RUN.y - 6.4} M${RUN.x + 32} ${RUN.y - 2.4} L${RUN.x + 34.4} ${RUN.y - 5.4}`} stroke={P.ink} strokeWidth={1.3} strokeLinecap="round" />
    </Stage>
  );
}

export function BadIdeasLabHowToPanel({ step, locale }: { step: 0 | 1 | 2; locale: Locale }) {
  if (step === 0) return <BuildPanel locale={locale} />;
  if (step === 1) return <AdjustPanel locale={locale} />;
  return <TestPanel locale={locale} />;
}
