import { ArrowBigDown } from "lucide-react";
import { DecoHead, MilaHead } from "@/components/characters/Heads";
import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { P } from "@/lib/palette";

const display = { fontFamily: "var(--font-luckiest)" };
const ink = { stroke: P.ink, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

type Pt = { x: number; y: number };
export type MilaReloadSlot = (part: "body" | "arms", at: { neck: Pt; grip: Pt; rest: Pt; tableY: number }) => React.ReactNode;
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
const MILA_SKIN = "#f6dcc4";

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

const DECO_BODY = {
  torso: "M38 214 L162 214 L159 380 L41 380 Z",
  torsoShade: "M142 220 L142 380 L159 380 L162 214 Z",
  shoulders: "M36 222 Q38 186 70 176 L130 176 Q162 186 164 222 Z",
  shouldersShade: "M142 184 Q160 194 162 222 L142 222 Z",
  rest: "M50 222 Q20 252 32 284",
  throwing: "M146 200 L192 180 L204 130",
  hand: { x: 204, y: 122 },
};

function ThrowingDeco({ x, y }: Pt) {
  const b = DECO_BODY;
  const sleeve = 12;
  const line = 5;
  return (
    <g transform={`translate(${x} ${y})`} filter={`url(#${EDGE})`}>
      <g fill="none" stroke={P.ink} strokeWidth={sleeve + line * 2} strokeLinecap="round" strokeLinejoin="round">
        <path d={b.rest} />
        <path d={b.throwing} />
      </g>
      <path d={b.torso} fill={P.sun} />
      <path d={b.torsoShade} fill={P.sunDeep} />
      <path d="M40 312 L160 312" stroke={P.tomato} strokeWidth={10} />
      <path d="M38 214 L41 380 M162 214 L159 380" fill="none" {...ink} strokeWidth={line} />
      <path d={b.shoulders} fill={P.sun} {...ink} strokeWidth={line} />
      <path d={b.shouldersShade} fill={P.sunDeep} />
      <rect x={40} y={217} width={102} height={10} fill={P.sun} />
      <rect x={142} y={217} width={18} height={10} fill={P.sunDeep} />
      <path d="M38 206 Q100 197 162 206" fill="none" stroke={P.tomato} strokeWidth={9} />
      <DecoHead bare face="happy" />
      <g fill="none" stroke={P.sun} strokeWidth={sleeve} strokeLinecap="round" strokeLinejoin="round">
        <path d={b.rest} />
        <path d={b.throwing} />
      </g>
      <circle cx={34} cy={288} r={14} fill={SKIN} {...ink} strokeWidth={line} />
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
      <ThrowingDeco x={DECO.x - 100} y={DECO.standY - 330} />
      <ellipse cx={OUR_TABLE.x - 80} cy={OUR_TABLE.y + SIZES.ourTable.h + 6} rx={SIZES.ourTable.w * 0.5} ry={16} fill={P.ink} opacity={0.18} />
      <Sprite name="our-table" x={OUR_TABLE.x - 80} y={OUR_TABLE.y} w={SIZES.ourTable.w} h={SIZES.ourTable.h} ay={0} outline={EDGE} />
      <FoodSprite food="grapes" x={230} y={AMMO_Y} outline={EDGE} />
      <FoodSprite food="apple" x={284} y={AMMO_Y} outline={EDGE} />
      <FoodSprite food="banana" x={348} y={AMMO_Y} rotate={-6} outline={EDGE} />
      <FoodSprite food="sandwich" x={DECO.x - 100 + DECO_BODY.hand.x + 4} y={DECO.standY - 330 + DECO_BODY.hand.y - 2} s={0.92} rotate={-10} outline={EDGE} />
      <circle cx={DECO.x - 100 + DECO_BODY.hand.x} cy={DECO.standY - 330 + DECO_BODY.hand.y + 2} r={14} fill={SKIN} {...ink} strokeWidth={5} />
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

function EdgeHand({ x, y, skin, line }: Pt & { skin: string; line: number }) {
  return (
    <g transform={`translate(${x} ${y})`} {...ink} strokeWidth={line}>
      <path d="M-14 -10 Q-15 -20 -2 -20 L8 -19 Q16 -17 15 -8 L15 6 Q14 12 7 12 L-8 12 Q-15 11 -14 4 Z" fill={skin} />
      <path d="M-6 2 L-6 12 M2 2 L2 12 M9 2 L9 11" fill="none" strokeWidth={line * 0.55} />
    </g>
  );
}

function PeekingDeco({ x, edge, face, look, brows }: { x: number; edge: number; face: "normal" | "wow"; look: [number, number]; brows?: string }) {
  return (
    <g>
      <clipPath id={`ff-peek-${x}`}>
        <rect x={0} y={0} width={1920} height={edge + 8} />
      </clipPath>
      <g clipPath={`url(#ff-peek-${x})`}>
        <g transform={`translate(${x - 100} ${edge - 122})`} filter={`url(#${EDGE})`}>
          <DecoHead bare face={face} look={look} brows={brows} />
        </g>
      </g>
    </g>
  );
}

function PeekingHands({ x, edge }: { x: number; edge: number }) {
  return (
    <g>
      <EdgeHand x={x - 66} y={edge + 2} skin={SKIN} line={4.5} />
      <EdgeHand x={x + 66} y={edge + 2} skin={SKIN} line={4.5} />
    </g>
  );
}

const DUCK_SCENE = { cam: { x: 196, y: 400, w: 800 }, rival: { x: 850, up: 806, table: 790, s: 0.95 }, hand: { x: 926, y: 640 }, via: { x: 640, y: 420 }, standingFace: { x: 330, y: 566 } };

function DuckPanel({ locale }: { locale: Locale }) {
  const { cam, rival, hand, via, standingFace } = DUCK_SCENE;
  const u = cam.w / 200;
  const tw = rival.s * SIZES.rivalTable.w;
  const edge = OUR_TABLE.y;
  const at = 0.66;
  const pudding = quad(hand, via, standingFace, at);
  const ahead = quad(hand, via, standingFace, at + 0.02);
  const heading = (Math.atan2(ahead.y - pudding.y, ahead.x - pudding.x) * 180) / Math.PI;
  const trail = evenDots(hand, via, pudding, 8 * u, 6 * u).filter((p) => Math.hypot(p.x - pudding.x, p.y - pudding.y) > 112);
  const path = Array.from({ length: 13 }, (_, i) => quad(hand, via, standingFace, at + 0.04 + (i / 12) * (0.95 - at - 0.04)));
  const back = (heading * Math.PI) / 180 + Math.PI;
  const streak = (off: number, len: number) => {
    const n = { x: -Math.sin(back), y: Math.cos(back) };
    const s0 = { x: pudding.x + Math.cos(back) * 48 + n.x * off, y: pudding.y + Math.sin(back) * 48 + n.y * off };
    return `M${s0.x} ${s0.y} L${s0.x + Math.cos(back) * len} ${s0.y + Math.sin(back) * len}`;
  };
  return (
    <Panel cam={cam}>
      <image href={`${ART}/cafeteria-bg.svg`} x={0} y={0} width={1920} height={1080} />
      <ellipse cx={rival.x} cy={rival.table + SIZES.rivalTable.h * rival.s + 4} rx={tw * 0.52} ry={14} fill={P.ink} opacity={0.16} />
      <clipPath id="ff-duck-rival">
        <rect x={0} y={0} width={1920} height={rival.table + 20} />
      </clipPath>
      <g clipPath="url(#ff-duck-rival)">
        <Sprite name="rival-cap-1-windup" x={rival.x} y={rival.up} w={SIZES.rival.w * rival.s} h={SIZES.rival.h * rival.s} outline={EDGE} />
      </g>
      <Sprite name="rival-table" x={rival.x} y={rival.table} w={tw} h={SIZES.rivalTable.h * rival.s} ay={0} outline={EDGE} />
      <g transform={`translate(${DECO.x - 100} ${DECO.standY - 330})`} opacity={0.22}>
        <DecoHead bare face="wow" />
      </g>
      <g stroke={P.ink} strokeWidth={0.9 * u} strokeLinecap="round" opacity={0.6}>
        <path d={`M${DECO.x - 64} ${DECO.standY - 168} L${DECO.x - 64} ${DECO.standY - 112}`} />
        <path d={`M${DECO.x + 64} ${DECO.standY - 168} L${DECO.x + 64} ${DECO.standY - 112}`} />
      </g>
      <PeekingDeco x={DECO.x} edge={edge} face="wow" look={[4, -4]} />
      <ellipse cx={OUR_TABLE.x - 80} cy={OUR_TABLE.y + SIZES.ourTable.h + 6} rx={SIZES.ourTable.w * 0.5} ry={16} fill={P.ink} opacity={0.18} />
      <Sprite name="our-table" x={OUR_TABLE.x - 80} y={OUR_TABLE.y} w={SIZES.ourTable.w} h={SIZES.ourTable.h} ay={0} outline={EDGE} />
      <PeekingHands x={DECO.x} edge={edge} />
      <FoodSprite food="apple" x={500} y={AMMO_Y} outline={EDGE} />
      <FoodSprite food="grapes" x={552} y={AMMO_Y} outline={EDGE} />
      <Dots pts={trail} r={1.1 * u} line={0.5 * u} />
      <g fill="none" stroke={P.ink} strokeWidth={0.55 * u} strokeLinecap="round" strokeDasharray={`${1.4 * u} ${1.8 * u}`} opacity={0.55}>
        <path d={`M${path[0].x} ${path[0].y} ${path.slice(1).map((p) => `L${p.x} ${p.y}`).join(" ")}`} />
      </g>
      <g stroke={P.ink} strokeWidth={1 * u} strokeLinecap="round">
        <path d={streak(-22, 40)} />
        <path d={streak(4, 56)} />
        <path d={streak(28, 36)} />
      </g>
      <Pudding x={pudding.x} y={pudding.y} s={1.05} rotate={heading - 180 + 14} line={1.05 * u} />
      <DuckButton at={{ x: cam.x + 17 * u, y: cam.y + 111 * u }} u={u} locale={locale} />
    </Panel>
  );
}

const RELOAD = { cam: { x: 130, y: 470, w: 700 }, deco: 236, foods: [{ food: "grapes", x: 350 }, { food: "apple", x: 400 }, { food: "banana", x: 452 }] as { food: Food; x: number }[], place: 514, table: { x: 470, y: 756 } };

const MILA_BODY = {
  edge: 262,
  torso: "M19 216 L181 216 L184 300 L16 300 Z",
  shade: "M152 216 L181 216 L184 300 L156 300 Z",
  shoulder: { x: 40, y: 200 },
  elbow: { x: 2, y: 244 },
  wrist: { x: -46, y: 252 },
  restShoulder: { x: 160, y: 200 },
  restElbow: { x: 188, y: 238 },
  restHand: { x: 194, y: 262 },
};

function ReloadPanel({ locale, mila }: { locale: Locale; mila?: MilaReloadSlot }) {
  const { cam, deco, foods, place, table } = RELOAD;
  const u = cam.w / 200;
  const line = 4.5;
  const sandwich = { x: place, bottom: AMMO_Y, w: SIZES.sandwich.w * 0.7, h: SIZES.sandwich.h * 0.7 };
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
      <PeekingDeco x={deco} edge={table.y} face="normal" look={[7, 1]} brows="M64 86 Q77 79 90 86 M110 86 Q123 79 136 86" />
      <clipPath id="ff-reload-behind">
        <rect x={0} y={0} width={1920} height={table.y + 8} />
      </clipPath>
      {mila ? (
        <g clipPath="url(#ff-reload-behind)">{mila("body", { neck: m({ x: 100, y: 181 }), grip, rest: rh, tableY: table.y })}</g>
      ) : (
      <g clipPath="url(#ff-reload-behind)">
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
      )}
      <ellipse cx={table.x} cy={table.y + SIZES.ourTable.h + 6} rx={SIZES.ourTable.w * 0.5} ry={16} fill={P.ink} opacity={0.18} />
      <Sprite name="our-table" x={table.x} y={table.y} w={SIZES.ourTable.w} h={SIZES.ourTable.h} ay={0} outline={EDGE} />
      <PeekingHands x={deco} edge={table.y} />
      {foods.map((f) => (
        <FoodSprite key={f.x} food={f.food} x={f.x} y={AMMO_Y} outline={EDGE} />
      ))}
      {mila ? (
        <>
          <FoodSprite food="sandwich" x={sandwich.x} y={sandwich.bottom} s={0.7} outline={EDGE} />
          {mila("arms", { neck: m({ x: 100, y: 181 }), grip, rest: rh, tableY: table.y })}
        </>
      ) : (
        <>
          <ellipse cx={grip.x + 3} cy={grip.y - 1} rx={14} ry={16} fill={MILA_SKIN} {...ink} strokeWidth={line} />
          <FoodSprite food="sandwich" x={sandwich.x} y={sandwich.bottom} s={0.7} outline={EDGE} />
          <path d={`M${grip.x + 8} ${grip.y + 10} Q${grip.x - 8} ${grip.y + 13} ${grip.x - 13} ${grip.y + 6} Q${grip.x - 15} ${grip.y} ${grip.x - 6} ${grip.y - 1} Q${grip.x + 2} ${grip.y - 1} ${grip.x + 6} ${grip.y + 2}`} fill={MILA_SKIN} {...ink} strokeWidth={line} />
          <EdgeHand x={rh.x} y={rh.y} skin={MILA_SKIN} line={line} />
        </>
      )}
      <DuckButton at={{ x: cam.x + 17 * u, y: cam.y + 111 * u }} u={u} locale={locale} />
    </Panel>
  );
}

export function FoodFightHowToPanel({ step, locale, mila }: { step: 0 | 1 | 2; locale: Locale; mila?: MilaReloadSlot }) {
  if (step === 0) return <AimPanel />;
  if (step === 1) return <DuckPanel locale={locale} />;
  return <ReloadPanel locale={locale} mila={mila} />;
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
