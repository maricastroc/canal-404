import { ArrowBigUp } from "lucide-react";
import type React from "react";
import { Figure } from "@/characters/canon/Figure";
import { solve } from "@/characters/canon/skeleton";
import { LINE } from "@/characters/canon/units";
import { weighInk } from "@/characters/canon/weight";
import type { Layer } from "@/characters/canon/types";
import { DAZED, DERBY_FACES, DERBY_KIDS, DERBY_OUTFIT, RIDER_UNIT, riderPose, riderShift, type DerbyArm, type DerbyBody, type DerbyFace } from "@/characters/sprites/downhillDerby";
import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { P } from "@/lib/palette";
import { CAST_FIGURE_LINE, CAST_LINE } from "./castLines";

const ART = "/assets/downhill-derby";
const display = { fontFamily: "var(--font-luckiest)" };

const C = {
  sky: "#8fd4f7",
  sun: "#fff1a8",
  asphalt: "#4a4560",
  asphaltTop: "#5b5577",
  asphaltFar: "#6a6487",
  sidewalk: "#cfc6e0",
  earth: "#7a5a3c",
  grass: "#5fb85a",
  grassDeep: "#4c9a43",
  dash: "#ffcf3f",
  wood: "#c98b4a",
  woodLight: "#e0a866",
  woodDark: "#6a4a3a",
  perfect: "#7fe0c4",
};

export type RiderId = "deco" | "lina" | "bruno" | "mila";
type Face = DerbyFace;
type Arm = DerbyArm;
type Box = readonly [number, number, number, number];
type Pt = { x: number; y: number };

const WHEEL = { mower: 70, bearing: 50, caster: 48, neat: 58, skate: 42 } as const;

const RIGS: Record<RiderId, { seat: Pt; back: Box; front: Box; wheels: readonly (readonly [keyof typeof WHEEL, number, number])[]; fan?: Pt; rope?: Pt }> = {
  deco: {
    seat: { x: -30, y: -73 },
    back: [-110, -160, 230, 140],
    front: [-110, -160, 230, 140],
    wheels: [
      ["mower", -58, 27],
      ["bearing", 62, 17],
    ],
    rope: { x: 100, y: -108 },
  },
  lina: {
    seat: { x: -22, y: -75 },
    back: [-180, -160, 290, 140],
    front: [-180, -160, 290, 140],
    wheels: [
      ["caster", -58, 16],
      ["caster", 64, 16],
    ],
    fan: { x: -132, y: -104 },
  },
  bruno: {
    seat: { x: -24, y: -70 },
    back: [-120, -210, 250, 190],
    front: [-120, -210, 250, 190],
    wheels: [
      ["neat", -58, 21],
      ["neat", 62, 21],
    ],
  },
  mila: {
    seat: { x: -30, y: -95 },
    back: [-180, -270, 320, 250],
    front: [-130, -270, 270, 250],
    wheels: [
      ["skate", -74, 13],
      ["skate", 42, 13],
      ["skate", -42, 13],
      ["skate", 74, 13],
    ],
  },
};

const RIDERS: RiderId[] = ["deco", "lina", "bruno", "mila"];

function isRider(id: string | undefined): id is RiderId {
  return RIDERS.includes(id as RiderId);
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const deg = (rad: number) => (rad * 180) / Math.PI;

function Sheet({ name, box }: { name: string; box: Box }) {
  return <image href={`${ART}/${name}.svg`} x={box[0]} y={box[1]} width={box[2]} height={box[3]} />;
}

function riderBody(arm: Arm, crouch: boolean, body?: DerbyBody): DerbyBody {
  if (body) return body;
  if (crouch) return "tuck";
  return arm === "up" ? "open" : "seat";
}

function Rider({ who, face, arm, body, reach = 0, only, ink = 1 }: { who: RiderId; face: Face; arm: Arm; body: DerbyBody; reach?: number; only?: Layer[]; ink?: number }) {
  const pose = riderPose(who, body, arm, reach);
  return weighInk(<Figure model={DERBY_KIDS[who]} pose={pose} outfit={DERBY_OUTFIT[who]} expression={DERBY_FACES[face]} height={200 * RIDER_UNIT} y={riderShift(body)} only={only} />, ink);
}

const FIT: Record<RiderId, { cart: number; seat: Pt; floor: number }> = {
  deco: { cart: 1, seat: RIGS.deco.seat, floor: -36 },
  lina: { cart: 1.16, seat: { x: -26, y: -89 }, floor: -56 },
  bruno: { cart: 1, seat: RIGS.bruno.seat, floor: -40 },
  mila: { cart: 0.86, seat: { x: -30, y: -89 }, floor: -34 },
};

function handAt(who: RiderId, arm: Arm, body: DerbyBody, reach: number, seat: Pt, tilt: number): Pt | null {
  if (arm !== "steer" && arm !== "grip") return null;
  const [gx, gy] = solve(DERBY_KIDS[who].body, riderPose(who, body, arm, reach)).arms.near.grip;
  const p = { x: gx * RIDER_UNIT, y: gy * RIDER_UNIT + riderShift(body) };
  return { x: seat.x + p.x * Math.cos(tilt) - p.y * Math.sin(tilt), y: seat.y + p.x * Math.sin(tilt) + p.y * Math.cos(tilt) };
}

const MESH = "#64708a";

const TAPE = "#c9ccd6";

function LiteFan({ at, spin }: { at: Pt; spin: number }) {
  return (
    <g transform={`translate(${at.x} ${at.y})`} strokeLinejoin="round" strokeLinecap="round">
      <path d="M0 0 L56 4 M24 28 L60 56" stroke={P.ink} strokeWidth={11} />
      <path d="M0 0 L56 4 M24 28 L60 56" stroke="#9aa6b8" strokeWidth={5} />
      <circle r={38} fill="#c9f5ea" stroke={P.ink} strokeWidth={5} />
      <g transform={`rotate(${spin})`}>
        {[0, 90, 180, 270].map((a) => (
          <path key={a} d="M0 0 Q12 -14 6 -32 Q-8 -26 -6 -6 Z" fill="#fffaf0" stroke={P.ink} strokeWidth={3} transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r={9} fill="#63d6c1" stroke={P.ink} strokeWidth={4} />
      <rect x={46} y={-5} width={13} height={16} rx={3} fill={TAPE} stroke={P.ink} strokeWidth={3} />
      <rect x={50} y={46} width={13} height={16} rx={3} fill={TAPE} stroke={P.ink} strokeWidth={3} transform="rotate(-8 56 54)" />
    </g>
  );
}

function LiteBasket() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M-74 -30 L80 -30" stroke={MESH} strokeWidth={9} />
      <path d="M-58 -30 Q-64 -40 -56 -46 Q-48 -40 -56 -34 M60 -30 Q54 -40 62 -46 Q70 -40 62 -34" fill="none" stroke={P.ink} strokeWidth={3} />
      <path d="M-84 -116 L96 -116 L84 -46 L-74 -46 Z" fill="#9aa6b8" fillOpacity={0.42} stroke={P.ink} strokeWidth={5} />
      <path d="M-56 -112 L-54 -46 M-26 -112 L-23 -46 M4 -112 L8 -46 M34 -112 L39 -46 M64 -112 L70 -46 M-80 -92 L92 -92 M-77 -69 L88 -69" stroke={MESH} strokeWidth={3} />
      <path d="M-84 -116 L96 -116" stroke={P.ink} strokeWidth={8} />
      <path d="M-84 -116 L96 -116" stroke="#9aa6b8" strokeWidth={4} />
      <path d="M-84 -116 L-104 -138 L-116 -138" fill="none" stroke={P.ink} strokeWidth={9} />
      <path d="M-84 -116 L-104 -138 L-116 -138" fill="none" stroke="#ef4f43" strokeWidth={5} />
      <g transform="translate(66 -66)">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <rect key={a} x={-3.5} y={-19} width={7} height={8} fill={P.sun} stroke={P.ink} strokeWidth={2} transform={`rotate(${a})`} />
        ))}
        <circle r={13} fill={P.sun} stroke={P.ink} strokeWidth={4} />
        <circle r={4} fill={P.ink} />
      </g>
      <path d="M-74 -46 Q-60 -38 -46 -46 Q-32 -38 -18 -46" fill="none" stroke="#2fa996" strokeWidth={4} />
    </g>
  );
}

function LiteSoapbox() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M-72 -32 L80 -32" stroke="#2f86c9" strokeWidth={10} />
      <path d="M-92 -72 L92 -72 L100 -54 L92 -38 L-92 -38 Z" fill="#5cb9f0" stroke={P.ink} strokeWidth={5} />
      <path d="M-90 -66 L94 -66" stroke="#fffaf0" strokeWidth={4} />
      <rect x={-74} y={-60} width={156} height={14} rx={2} fill="#ffe39a" stroke={P.ink} strokeWidth={3} />
      <path d="M-70 -48 L-70 -55 M-46 -48 L-46 -55 M-22 -48 L-22 -55 M2 -48 L2 -55 M26 -48 L26 -55 M50 -48 L50 -55 M74 -48 L74 -55" stroke={P.ink} strokeWidth={1.8} />
      <rect x={30} y={-36} width={34} height={12} rx={6} fill="#93cf4c" stroke={P.ink} strokeWidth={3} />
      <path d="M-48 -72 L-60 -96" stroke={P.ink} strokeWidth={8} />
      <path d="M-48 -72 L-60 -96" stroke="#9aa6b8" strokeWidth={4} />
      <circle cx={-61} cy={-99} r={6} fill="#ef4f43" stroke={P.ink} strokeWidth={3} />
      <circle cx={96} cy={-56} r={8} fill="#ffe39a" stroke={P.ink} strokeWidth={3} />
    </g>
  );
}

type RacerProps = { who: RiderId; x: number; y: number; s: number; angle?: number; face?: Face; arm?: Arm; body?: DerbyBody; crouch?: boolean; lift?: number; lean?: number; spin?: number; reach?: number; lite?: boolean; rail?: number; knot?: boolean; ink?: number };

const KNOT: Pt = { x: 74, y: -84 };

const NOSE_CLIP = "M-120 -170 L78 -170 L78 -89 L103 -62 L130 -62 L130 10 L-120 10 Z";

export function Racer({ who, x, y, s, angle = 0, face = "normal", arm = "steer", body, crouch = false, lift = 0, lean = 0, spin = 0, reach = 0, lite = false, rail, knot = false, ink = 1 }: RacerProps) {
  const rig = RIGS[who];
  const fit = FIT[who];
  const k = fit.cart;
  const pose = riderBody(arm, crouch, body);
  const tilt = (crouch ? 0.36 : 0) + lean;
  const seat = { x: fit.seat.x, y: fit.seat.y - lift };
  const grip = handAt(who, arm, pose, reach, seat, tilt);
  const anchor = knot ? KNOT : rig.rope;
  const rope = anchor && { x: anchor.x * k, y: anchor.y * k };
  const nose = knot ? `dd-nose-${who}-${r1(x)}-${r1(y)}`.replace(/\./g, "_") : null;
  const cart = k === 1 ? undefined : `scale(${k})`;
  const clip = tilt ? `dd-floor-${who}-${r1(x)}-${r1(y)}`.replace(/\./g, "_") : null;
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(angle)}) scale(${s})`}>
      <g transform={cart}>
        {lite && rig.fan ? <LiteFan at={rig.fan} spin={spin} /> : <Sheet name={`cart-${who}-back`} box={rig.back} />}
        {rig.fan && !lite && <image href={`${ART}/fan-blades.svg`} x={rig.fan.x - 36} y={rig.fan.y - 36} width={72} height={72} transform={spin ? `rotate(${spin} ${rig.fan.x} ${rig.fan.y})` : undefined} />}
      </g>
      {clip && (
        <clipPath id={clip}>
          <rect x={-400} y={-600} width={800} height={600 + fit.floor} />
        </clipPath>
      )}
      <g clipPath={clip ? `url(#${clip})` : undefined}>
        <g transform={`translate(${seat.x} ${seat.y}) rotate(${r1(deg(tilt))})`}>
          <Rider who={who} face={face} arm={arm} body={pose} reach={reach} ink={ink} />
        </g>
      </g>
      <g transform={cart}>
        {nose && (
          <clipPath id={nose}>
            <path d={NOSE_CLIP} />
          </clipPath>
        )}
        <g clipPath={nose ? `url(#${nose})` : undefined}>{lite && who === "lina" ? <LiteBasket /> : lite && who === "bruno" ? <LiteSoapbox /> : <Sheet name={`cart-${who}-front`} box={rig.front} />}</g>
        {rig.wheels.map(([kind, wx, wr]) => (
          <image key={wx} href={`${ART}/wheel-${kind}.svg`} x={wx - WHEEL[kind] / 2} y={-wr - WHEEL[kind] / 2} width={WHEEL[kind]} height={WHEEL[kind]} />
        ))}
      </g>
      {rail !== undefined && (
        <g>
          <clipPath id={`dd-rail-${who}-${r1(x)}-${r1(y)}`.replace(/\./g, "_")}>
            <rect x={-400} y={-600} width={800} height={600 + rail * k - 3} />
          </clipPath>
          <g clipPath={`url(#${`dd-rail-${who}-${r1(x)}-${r1(y)}`.replace(/\./g, "_")})`}>
            <g transform={`translate(${seat.x} ${seat.y}) rotate(${r1(deg(tilt))})`}>
              <Rider who={who} face={face} arm={arm} body={pose} reach={reach} only={["nearArm"]} ink={ink} />
            </g>
          </g>
        </g>
      )}
      {rope && grip && (
        <g strokeLinecap="round">
          <path d={`M${rope.x} ${rope.y} L${r1(grip.x)} ${r1(grip.y)}`} stroke={P.ink} strokeWidth={7} />
          <path d={`M${rope.x} ${rope.y} L${r1(grip.x)} ${r1(grip.y)}`} stroke="#e8c27a" strokeWidth={3} />
          {knot && <circle cx={rope.x} cy={rope.y} r={5} fill="#e8c27a" stroke={P.ink} strokeWidth={3} />}
        </g>
      )}
    </g>
  );
}

function Shadow({ x, y, w, angle = 0, opacity = 0.24 }: { x: number; y: number; w: number; angle?: number; opacity?: number }) {
  return <ellipse cx={0} cy={0} rx={w / 2} ry={w * 0.07} fill={P.ink} opacity={opacity} transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(angle)})`} />;
}

type Road = { x0: number; y0: number; x1: number; y1: number; s: number };

const roadAt = (road: Road, x: number) => road.y0 + ((road.y1 - road.y0) * (x - road.x0)) / (road.x1 - road.x0);
const roadAngle = (road: Road) => deg(Math.atan2(road.y1 - road.y0, road.x1 - road.x0));

function Street({ road, deep = 600, width = 132 }: { road: Road; deep?: number; width?: number }) {
  const { x0, y0, x1, y1, s } = road;
  const band = (top: number, bot: number) => `M${x0} ${r1(y0 + top * s)} L${x1} ${r1(y1 + top * s)} L${x1} ${r1(y1 + bot * s)} L${x0} ${r1(y0 + bot * s)} Z`;
  const line = (off: number) => `M${x0} ${r1(y0 + off * s)} L${x1} ${r1(y1 + off * s)}`;
  const len = Math.hypot(x1 - x0, y1 - y0) / (x1 - x0);
  const mid = width / 2;
  return (
    <g>
      <path d={band(40, deep)} fill={C.earth} />
      <path d={band(60, 170)} fill={C.grass} />
      <path d={band(150, 186)} fill={C.grassDeep} />
      <path d={band(52, 66)} fill={C.sidewalk} />
      <path d={line(66)} stroke={P.ink} strokeWidth={4 * s} opacity={0.8} />
      <path d={band(0, 54)} fill={C.asphalt} />
      <path d={band(-width - 26, -width)} fill={C.sidewalk} />
      <path d={band(-width, -mid)} fill={C.asphaltFar} />
      <path d={band(-mid, 0)} fill={C.asphaltTop} />
      <path d={line(-width - 26)} stroke={P.ink} strokeWidth={6 * s} />
      <path d={line(-width)} stroke={P.ink} strokeWidth={4 * s} opacity={0.6} />
      <path d={line(-mid)} stroke={C.dash} strokeWidth={5 * s} opacity={0.75} strokeDasharray={`${r1(80 * s * len)} ${r1(80 * s * len)}`} />
      <path d={line(7)} stroke={P.white} strokeWidth={4 * s} opacity={0.35} />
      <path d={line(0)} stroke={P.ink} strokeWidth={10 * s} strokeLinecap="round" />
    </g>
  );
}

function Kit({ name, cx, ground, k, w, h, flip = false, opacity }: { name: string; cx: number; ground: number; k: number; w: number; h: number; flip?: boolean; opacity?: number }) {
  return (
    <image
      href={`${ART}/${name}.svg`}
      x={r1(cx - (w / 2) * k)}
      y={r1(ground - (h - 8) * k)}
      width={r1(w * k)}
      height={r1(h * k)}
      opacity={opacity}
      transform={flip ? `translate(${2 * cx} 0) scale(-1 1)` : undefined}
    />
  );
}

const RAMP_BACK = -134;

function rampLift(x: number, x0: number, x1: number, rise: number) {
  const t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
  return rise * t * t;
}

function Ramp({ road, x0, len, rise, back = RAMP_BACK }: { road: Road; x0: number; len: number; rise: number; back?: number }) {
  const s = road.s;
  const x1 = x0 + len * s;
  const H = rise * s;
  const xs = Array.from({ length: 9 }, (_, i) => x0 + ((x1 - x0) * i) / 8);
  const top = (x: number, lane: number) => roadAt(road, x) + lane * s - rampLift(x, x0, x1, H);
  const pts = (lane: number, dx = 0, dy = 0) => xs.map((x) => `${r1(x + dx)} ${r1(top(x, lane) + dy)}`);
  const base = (x: number) => `${r1(x)} ${r1(roadAt(road, x) + 4 * s)}`;
  const lipBack = top(x1, back);
  const lipFront = top(x1, 0);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${pts(back, 0, -5 * s).join(" L")} L${r1(x1 + 5 * s)} ${r1(lipBack - 5 * s)} L${r1(x1 + 5 * s)} ${r1(lipFront)} L${pts(0).reverse().join(" L")} Z`} fill={P.ink} />
      <path d={`M${pts(back).join(" L")} L${pts(0).reverse().join(" L")} Z`} fill="#d99a57" />
      {[1, 2, 3, 4].map((k) => (
        <path key={k} d={`M${pts((back * k) / 5).join(" L")}`} fill="none" stroke={P.ink} strokeWidth={3 * s} opacity={0.35} />
      ))}
      <path d={`M${pts(back).join(" L")}`} fill="none" stroke={P.ink} strokeWidth={5 * s} />
      <path d={`M${r1(x1)} ${r1(lipBack)} L${r1(x1)} ${r1(lipFront)}`} stroke={P.ink} strokeWidth={5 * s} />
      <path d={`M${pts(0, 6 * s).join(" L")} L${base(x1 + 6 * s)} L${base(x0 + 6 * s)} Z`} fill={P.ink} />
      <path d={`M${pts(0).join(" L")} L${base(x1)} L${base(x0)} Z`} fill={C.wood} />
      <path d={`M${pts(0).join(" L")} L${xs.map((x) => `${r1(x)} ${r1(Math.min(top(x, 0) + 16 * s, roadAt(road, x) + 4 * s))}`).reverse().join(" L")} Z`} fill={C.woodLight} />
      {[1, 2, 3, 4, 5].map((k) => {
        const px = x0 + ((x1 - x0) * k) / 6;
        if (top(px, 0) + 24 * s > roadAt(road, px)) return null;
        return <path key={k} d={`M${r1(px)} ${r1(top(px, 0) + 18 * s)} L${r1(px)} ${r1(roadAt(road, px))}`} stroke={P.ink} strokeWidth={4 * s} opacity={0.55} />;
      })}
      <path d={`M${pts(0).join(" L")}`} fill="none" stroke={P.ink} strokeWidth={6 * s} />
      <path d={`M${r1(x1)} ${r1(lipFront)} L${r1(x1)} ${r1(roadAt(road, x1))}`} stroke={P.ink} strokeWidth={6 * s} />
      <path d={`M${r1(x0)} ${r1(roadAt(road, x0))} L${r1(x1 + 6 * s)} ${r1(roadAt(road, x1 + 6 * s))}`} stroke={P.ink} strokeWidth={10 * s} />
      {[4, 5, 6, 7].map((i) => (
        <path key={i} d={`M${r1(xs[i])} ${r1(top(xs[i], 0) - 4 * s)} L${r1(xs[i] + (xs[1] - xs[0]) * 0.55)} ${r1(top(xs[i] + (xs[1] - xs[0]) * 0.55, 0) - 4 * s)}`} stroke={P.white} strokeWidth={6 * s} opacity={0.85} />
      ))}
    </g>
  );
}

function Speed({ d, w, color = P.ink }: { d: string; w: number; color?: string }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;
}

function SpeedLines({ x, y, angle, s, rows }: { x: number; y: number; angle: number; s: number; rows: [number, number, number][] }) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(angle)}) scale(${s})`}>
      {rows.map(([dy, from, to]) => (
        <path key={`${dy}${from}`} d={`M${from} ${dy} L${to} ${dy}`} stroke={P.ink} strokeWidth={7} strokeLinecap="round" opacity={0.8} />
      ))}
    </g>
  );
}

function Dots({ from, via, to, n, r, fill = P.white }: { from: Pt; via: Pt; to: Pt; n: number; r: number; fill?: string }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n;
        const x = (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * via.x + t * t * to.x;
        const y = (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * via.y + t * t * to.y;
        return (
          <g key={i}>
            <circle cx={r1(x)} cy={r1(y)} r={r + 1.4} fill={P.ink} opacity={0.35 + t * 0.3} />
            <circle cx={r1(x)} cy={r1(y)} r={r} fill={fill} opacity={0.6 + t * 0.4} />
          </g>
        );
      })}
    </g>
  );
}

function Cloud({ x, y, s, opacity = 1 }: { x: number; y: number; s: number; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <path d="M-34 10 Q-38 -6 -20 -6 Q-16 -22 2 -18 Q12 -30 26 -16 Q42 -16 38 2 Q40 12 30 12 L-28 12 Q-36 12 -34 10 Z" fill={P.white} />
    </g>
  );
}

function Shout({ x, y, text, size, color, rotate = 0 }: { x: number; y: number; text: string; size: number; color: string; rotate?: number }) {
  return (
    <g style={display} transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <text textAnchor="middle" fontSize={size} fill={color} stroke={P.ink} strokeWidth={size * 0.26} paintOrder="stroke" strokeLinejoin="round">
        {text}
      </text>
    </g>
  );
}

function Star({ x, y, r, fill = P.sun, line = 1.6, rotate = 0 }: { x: number; y: number; r: number; fill?: string; line?: number; rotate?: number }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    return `${r1(Math.cos(a) * rr)} ${r1(Math.sin(a) * rr)}`;
  });
  return <path d={`M${pts.join(" L")} Z`} transform={`translate(${x} ${y}) rotate(${rotate})`} fill={fill} stroke={P.ink} strokeWidth={line} strokeLinejoin="round" />;
}

export function Puff({ x, y, r, opacity = 0.9 }: { x: number; y: number; r: number; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <circle cx={x} cy={y} r={r} fill="#efe6d2" stroke={P.ink} strokeWidth={r * 0.14} />
      <circle cx={x + r * 0.9} cy={y + r * 0.2} r={r * 0.72} fill="#efe6d2" stroke={P.ink} strokeWidth={r * 0.14} />
      <circle cx={x - r * 0.85} cy={y + r * 0.3} r={r * 0.6} fill="#efe6d2" stroke={P.ink} strokeWidth={r * 0.14} />
      <path d={`M${x - r * 1.3} ${y + r * 0.5} L${x + r * 1.5} ${y + r * 0.5}`} stroke="#efe6d2" strokeWidth={r * 0.5} />
    </g>
  );
}

function local(o: Pt, angle: number, s: number, u: number, v: number): Pt {
  const r = (angle * Math.PI) / 180;
  return { x: o.x + (u * Math.cos(r) - v * Math.sin(r)) * s, y: o.y + (u * Math.sin(r) + v * Math.cos(r)) * s };
}

function Trail({ from, via, to, w = 1.3, dash = "3 3.4" }: { from: Pt; via: Pt; to: Pt; w?: number; dash?: string }) {
  const d = `M${r1(from.x)} ${r1(from.y)} Q${r1(via.x)} ${r1(via.y)} ${r1(to.x)} ${r1(to.y)}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={P.ink} strokeWidth={w + 1.4} strokeDasharray={dash} opacity={0.45} />
      <path d={d} stroke={P.white} strokeWidth={w} strokeDasharray={dash} />
    </g>
  );
}

type View = { v: Pt; ref: number; near: number; far: number };

const VIEW: View = { v: { x: -140, y: 70 }, ref: 320, near: 300, far: 124 };
const SPAN = [-40, 360] as const;

function lens(view: View, span: readonly [number, number]) {
  const depth = (x: number) => (x - view.v.x) / (view.ref - view.v.x);
  const laneY = (x: number, lane: number) => view.v.y + (view.near + (view.far - view.near) * lane - view.v.y) * depth(x);
  const laneAngle = (x: number, lane: number) => deg(Math.atan2(laneY(x, lane) - view.v.y, x - view.v.x));
  const band = (a: number, b: number, x0: number = span[0], x1: number = span[1]) =>
    `M${x0} ${r1(laneY(x0, a))} L${x1} ${r1(laneY(x1, a))} L${x1} ${r1(laneY(x1, b))} L${x0} ${r1(laneY(x0, b))} Z`;
  const edge = (lane: number, w: number) => {
    const k = w / (view.near - view.far);
    return band(lane - k / 2, lane + k / 2);
  };
  const dashes = (lane: number, len: number, w: number) => {
    const out: string[] = [];
    let x = span[0];
    while (x < span[1]) {
      const d = len * depth(x);
      const k = w / (view.near - view.far);
      out.push(band(lane - k / 2, lane + k / 2, x, x + d));
      x += d * 2;
    }
    return out;
  };
  return { depth, laneY, laneAngle, band, edge, dashes };
}

const { depth, laneY, laneAngle, band, edge, dashes } = lens(VIEW, SPAN);

const STREET_FAR = 1;
const WALK = 1.15;
const HOUSE_K = 0.27;

function CoverStreet() {
  return (
    <g>
      <path d={band(WALK, STREET_FAR)} fill={C.sidewalk} />
      <path d={edge(WALK, 2.4)} fill={P.ink} opacity={0.5} />
      <path d={band(STREET_FAR, 0.5)} fill={C.asphaltFar} />
      <path d={band(0.5, 0)} fill={C.asphaltTop} />
      <path d={band(0, -0.08)} fill={C.asphalt} />
      <path d={edge(STREET_FAR, 3)} fill={P.ink} />
      {dashes(0.5, 18, 3.4).map((d) => (
        <path key={d} d={d} fill={C.dash} opacity={0.85} />
      ))}
      <path d={band(-0.08, -0.2)} fill={C.sidewalk} />
      <path d={edge(-0.08, 4)} fill={P.ink} />
      <path d={band(-0.2, -0.6)} fill={C.grass} />
      <path d={band(-0.45, -2)} fill={C.grassDeep} />
      <path d={edge(-0.2, 2.4)} fill={P.ink} opacity={0.7} />
    </g>
  );
}

function House({ name, x, w, h }: { name: string; x: number; w: number; h: number }) {
  const k = HOUSE_K * depth(x);
  return <Kit name={`cover/${name}`} cx={x} ground={laneY(x, WALK) + 2} k={r1(k * 1000) / 1000} w={w} h={h} />;
}

const DUST: [number, number, number, number][] = [
  [-18, -10, 14, 0.9],
  [-52, -16, 10, 0.7],
  [-80, -20, 7, 0.5],
];

function DustTrail({ x, y, angle, s, from, n = DUST.length }: { x: number; y: number; angle: number; s: number; from: number; n?: number }) {
  return (
    <g>
      {DUST.slice(0, n).map(([u, v, r, o]) => {
        const p = local({ x, y }, angle, s, from + u, v);
        return <Puff key={u} x={r1(p.x)} y={r1(p.y)} r={r1(r * s)} opacity={o} />;
      })}
    </g>
  );
}

const RACE_K = 0.86;

type Spot = { x: number; lane: number; lift?: number; k?: number };

function place({ x, lane, lift = 0, k = RACE_K * depth(x) }: Spot) {
  const s = r1(k * 1000) / 1000;
  return { x, y: laneY(x, lane) - lift * s, s, a: laneAngle(x, lane) };
}

const COVER_INK_FLOOR = 0.36;
const coverInk = (s: number) => Math.max(1, COVER_INK_FLOOR / s);

export function DownhillDerbyCoverArt() {
  const deco = place({ x: 220, lane: 0.22, lift: 46, k: 0.72 });
  const lina = place({ x: 92, lane: 0.38, k: 0.4 });
  const mila = place({ x: 146, lane: 1, k: 0.27 });
  const bruno = place({ x: 20, lane: 0.62, k: 0.26 });
  const jump = deco.a - 10;
  return (
    <>
      <rect width={320} height={240} fill={C.sky} />
      <circle cx={196} cy={30} r={16} fill={C.sun} />
      <Cloud x={120} y={24} s={0.5} />
      <path d={`M-10 ${r1(laneY(-10, WALK) - 26)} C 40 70, 90 62, 140 ${r1(laneY(140, WALK) - 40)} L 140 200 L -10 200 Z`} fill="#cde9cf" />
      <Kit name="antena/antena-404" cx={104} ground={r1(laneY(104, WALK) - 24)} k={0.045} w={648} h={1196} />
      <House name="facade-terrea-lilas" x={14} w={468} h={390} />
      <House name="muro-rosa" x={64} w={328} h={276} />
      <House name="facade-arlindo" x={110} w={424} h={416} />
      <House name="facade-terrea-amarelo" x={176} w={468} h={390} />
      <Kit name="sample/ipe" cx={244} ground={r1(laneY(244, WALK) + 2)} k={r1(0.34 * depth(244) * 100) / 100} w={448} h={486} />
      <House name="facade-sobrado-agua" x={300} w={428} h={648} />
      <CoverStreet />
      <Shadow x={bruno.x} y={bruno.y} w={150 * bruno.s} angle={bruno.a} opacity={0.28} />
      <DustTrail x={bruno.x} y={bruno.y} angle={bruno.a} s={bruno.s} from={-58} />
      <Racer who="bruno" x={bruno.x} y={bruno.y} s={bruno.s} angle={bruno.a - 4} face="panic" arm="grip" lite ink={coverInk(bruno.s)} />
      <Shadow x={mila.x} y={mila.y} w={190 * mila.s} angle={mila.a} />
      <DustTrail x={mila.x} y={mila.y} angle={mila.a} s={mila.s} from={-64} />
      <Racer who="mila" x={mila.x} y={mila.y} s={mila.s} angle={mila.a} face="happy" reach={18} ink={coverInk(mila.s)} />
      <Shadow x={lina.x} y={lina.y} w={200 * lina.s} angle={lina.a} />
      <DustTrail x={lina.x} y={lina.y} angle={lina.a} s={lina.s} from={-67} />
      <Racer who="lina" x={lina.x} y={lina.y} s={lina.s} angle={lina.a} face="strain" arm="steer" reach={44} spin={20} lite rail={-116} ink={coverInk(lina.s)} />
      <Shadow x={deco.x} y={laneY(deco.x, 0.22)} w={170 * deco.s} angle={deco.a} opacity={0.3} />
      <DustTrail x={deco.x} y={laneY(deco.x, 0.22)} angle={deco.a} s={deco.s} from={-58} n={2} />
      <Racer who="deco" x={deco.x} y={deco.y} s={deco.s} angle={jump} face="happy" reach={-4} knot ink={coverInk(deco.s)} />
    </>
  );
}

const PANEL_STREET = 80;

function Panel({ children, road }: { children: React.ReactNode; road: Road }) {
  const far = roadAt(road, 200) - (PANEL_STREET + 26) * road.s + 4;
  return (
    <svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden>
      <rect width={200} height={130} fill={C.sky} />
      <circle cx={168} cy={22} r={13} fill={C.sun} />
      <Cloud x={112} y={18} s={0.42} />
      <Kit name="sample/bg-telhados" cx={100} ground={far} k={0.16} w={1600} h={360} opacity={0.95} />
      <Street road={road} width={PANEL_STREET} />
      {children}
    </svg>
  );
}

function Arrow({ d, head, color = P.white }: { d: string; head: string; color?: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={P.ink} strokeWidth={4.2} />
      <path d={head} stroke={P.ink} strokeWidth={4.2} />
      <path d={d} stroke={color} strokeWidth={1.9} />
      <path d={head} stroke={color} strokeWidth={1.9} />
    </g>
  );
}

function ChargeRing({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.36} fill={P.ink} opacity={0.55} />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#ff7a1a" strokeWidth={r * 0.4} />
      <ArrowBigUp x={x - r * 0.62} y={y - r * 0.66} width={r * 1.24} height={r * 1.24} fill="#ff7a1a" stroke="#ff7a1a" strokeWidth={2.4} />
    </g>
  );
}

const JUMP = localized({ "pt-BR": "PULA!", en: "JUMP!" });
const PERFECT = localized({ "pt-BR": "PERFEITO!", en: "PERFECT!" });
const FLIP = localized({ "pt-BR": "MORTAL!", en: "FLIP!" });
const WHEELIE = localized({ "pt-BR": "EMPINADA!", en: "WHEELIE!" });

function RollPanel({ locale }: { locale: Locale }) {
  const road: Road = { x0: -10, y0: 58, x1: 210, y1: 134, s: 0.36 };
  const a = roadAngle(road);
  const s = road.s;
  const deco = { x: 62, y: roadAt(road, 62) };
  const ramp = { x0: 132, len: 120, rise: 66 };
  const lip = { x: ramp.x0 + ramp.len * s, y: roadAt(road, ramp.x0 + ramp.len * s) - ramp.rise * s };
  return (
    <Panel road={road}>
      <Ramp road={road} x0={ramp.x0} len={ramp.len} rise={ramp.rise} back={-24} />
      <Shadow x={deco.x} y={deco.y} w={50} angle={a} />
      <SpeedLines x={deco.x - 40} y={deco.y - 16} angle={a} s={s} rows={[[-60, -10, -70], [-20, -30, -100], [20, -10, -60]]} />
      <Racer who="deco" x={deco.x} y={deco.y} s={s} angle={a} face="strain" arm="steer" crouch />
      <ChargeRing x={deco.x - 2} y={deco.y - 62} r={7} />
      <Arrow d={`M${lip.x} ${r1(lip.y - 24)} L${lip.x} ${r1(lip.y - 8)}`} head={`M${lip.x - 5} ${r1(lip.y - 13)} L${lip.x} ${r1(lip.y - 7)} L${lip.x + 5} ${r1(lip.y - 13)}`} color={P.sun} />
      <Shout x={r1(lip.x - 8)} y={r1(lip.y - 30)} text={JUMP[locale]} size={14} color={P.sun} rotate={-6} />
    </Panel>
  );
}

function arcPath(c: Pt, r: number, from: number, to: number) {
  const p = (t: number) => ({ x: r1(c.x + Math.cos((t * Math.PI) / 180) * r), y: r1(c.y + Math.sin((t * Math.PI) / 180) * r) });
  const a = p(from);
  const b = p(to);
  const tx = -Math.sin((to * Math.PI) / 180) * Math.sign(to - from);
  const ty = Math.cos((to * Math.PI) / 180) * Math.sign(to - from);
  const h = 4.6;
  const head = `M${r1(b.x - tx * h - ty * h)} ${r1(b.y - ty * h + tx * h)} L${r1(b.x + tx * 1.2)} ${r1(b.y + ty * 1.2)} L${r1(b.x - tx * h + ty * h)} ${r1(b.y - ty * h - tx * h)}`;
  return { d: `M${a.x} ${a.y} A ${r} ${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${to > from ? 1 : 0} ${b.x} ${b.y}`, head };
}

function LandingGhost({ o, angle, s }: { o: Pt; angle: number; s: number }) {
  const k = FIT.lina.cart;
  const at = (u: number, v: number) => local(o, angle, s, u * k, v * k);
  const box = [at(-84, -46), at(84, -46), at(96, -116), at(-84, -116)];
  const wheels = [at(-58, -16), at(64, -16)];
  const r = 16 * k * s;
  const outline = `M${box.map((p) => `${r1(p.x)} ${r1(p.y)}`).join(" L")} Z`;
  const pad = [at(-110, 0), at(120, 0)];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${r1(pad[0].x)} ${r1(pad[0].y)} L${r1(pad[1].x)} ${r1(pad[1].y)}`} stroke={C.perfect} strokeWidth={2.4} opacity={0.9} />
      <path d={outline} fill={C.perfect} fillOpacity={0.2} stroke={C.perfect} strokeWidth={1.5} strokeDasharray="4 2.6" />
      {wheels.map((w) => (
        <circle key={w.x} cx={r1(w.x)} cy={r1(w.y)} r={r1(r)} fill={C.perfect} fillOpacity={0.2} stroke={C.perfect} strokeWidth={1.5} strokeDasharray="2.6 1.8" />
      ))}
    </g>
  );
}

type Arc = { at: (u: number) => Pt; seg: (u0: number, u1: number) => { from: Pt; via: Pt; to: Pt } };

function flight(lip: Pt, top: number, run: number): Arc {
  const k2 = top / (run * run);
  const k1 = 2 * top / run;
  const at = (u: number) => ({ x: lip.x + u, y: lip.y - k1 * u + k2 * u * u });
  const seg = (u0: number, u1: number) => {
    const p0 = at(u0);
    const half = (u1 - u0) / 2;
    return { from: p0, via: { x: p0.x + half, y: p0.y + (2 * k2 * u0 - k1) * half }, to: at(u1) };
  };
  return { at, seg };
}

function landingRun(road: Road, lip: Pt, top: number, run: number) {
  const k2 = top / (run * run);
  const k1 = 2 * top / run;
  const slope = (road.y1 - road.y0) / (road.x1 - road.x0);
  const c = lip.y - roadAt(road, lip.x);
  const b = -k1 - slope;
  return (-b + Math.sqrt(b * b - 4 * k2 * c)) / (2 * k2);
}

function LandPanel({ locale }: { locale: Locale }) {
  const road: Road = { x0: -10, y0: 92, x1: 210, y1: 128, s: 0.34 };
  const a = roadAngle(road);
  const s = 0.25;
  const tilt = a - 22;
  const ramp = { x0: -16, len: 110, rise: 50 };
  const lip = { x: ramp.x0 + ramp.len * road.s, y: roadAt(road, ramp.x0 + ramp.len * road.s) - ramp.rise * road.s };
  const path = flight(lip, 24, 44);
  const end = landingRun(road, lip, 24, 44);
  const now = 56;
  const lina = path.at(now);
  const land = path.at(end);
  const hub = local(lina, tilt, s, 14, -66);
  const spin = arcPath(hub, 33, tilt - 78, tilt + 14);
  const behind = path.seg(3, now - 24);
  const ahead = path.seg(now + 14, end - 22);
  return (
    <Panel road={road}>
      <Ramp road={road} x0={ramp.x0} len={ramp.len} rise={ramp.rise} back={-24} />
      <Shadow x={lina.x + 4} y={roadAt(road, lina.x + 4) - 14 * road.s} w={44} angle={a} opacity={0.3} />
      <LandingGhost o={land} angle={a} s={s} />
      <Trail from={behind.from} via={behind.via} to={behind.to} w={1.1} dash="2.6 3" />
      <Dots from={ahead.from} via={ahead.via} to={ahead.to} n={4} r={1.4} />
      <Racer who="lina" x={lina.x} y={lina.y} s={s} angle={tilt} face="wow" arm="steer" reach={44} lean={0.12} spin={30} lite rail={-116} />
      <Arrow d={spin.d} head={spin.head} color={P.sun} />
      <Shout x={r1(land.x + 4)} y={r1(land.y - 40)} text={PERFECT[locale]} size={12} color={C.perfect} rotate={r1(a)} />
    </Panel>
  );
}

function ShowPanel({ locale }: { locale: Locale }) {
  const road: Road = { x0: -10, y0: 100, x1: 210, y1: 134, s: 0.3 };
  const a = roadAngle(road);
  const s = 0.27;
  const mila = { x: 47, y: roadAt(road, 47) };
  const pivot = local(mila, a, s, RIGS.mila.wheels[0][1] * FIT.mila.cart, 0);
  const flip = -128;
  const air = 0.25;
  const hub = { x: 108, y: 40 };
  const bruno = local(hub, flip, air, 0, 64);
  const loop = arcPath(hub, 33, 66, -186);
  return (
    <Panel road={road}>
      <Shadow x={mila.x + 2} y={mila.y} w={44} angle={a} />
      <Shadow x={hub.x} y={roadAt(road, hub.x)} w={36} angle={a} opacity={0.3} />
      <g transform={`rotate(-24 ${r1(pivot.x)} ${r1(pivot.y)})`}>
        <Racer who="mila" x={mila.x} y={mila.y} s={s} angle={a} face="smug" reach={18} />
      </g>
      <Racer who="bruno" x={bruno.x} y={bruno.y} s={air} angle={flip} face="happy" arm="grip" crouch />
      <Arrow d={loop.d} head={loop.head} />
      <Shout x={166} y={34} text={FLIP[locale]} size={13} color={P.white} rotate={-6} />
      <Shout x={102} y={101} text={WHEELIE[locale]} size={9.5} color={P.white} rotate={-14} />
      <Shout x={184} y={116} text="×5" size={16} color={P.sun} rotate={-8} />
    </Panel>
  );
}

export function DownhillDerbyHowToPanel({ step, locale }: { step: 0 | 1 | 2; locale: Locale }) {
  if (step === 0) return <RollPanel locale={locale} />;
  if (step === 1) return <LandPanel locale={locale} />;
  return <ShowPanel locale={locale} />;
}

const CAST_VIEW: View = { v: { x: -300, y: 95 }, ref: 300, near: 192, far: 120 };
const CAST_SPAN = [8, 292] as const;
const CAST = lens(CAST_VIEW, CAST_SPAN);
const CAST_TOP = 1.16;
const CAST_BOTTOM = -0.2;
const CAST_CURB = 1.04;

function castShape() {
  const [l, r] = CAST_SPAN;
  const k = 7;
  const tl = { x: l, y: CAST.laneY(l, CAST_TOP) };
  const tr = { x: r, y: CAST.laneY(r, CAST_TOP) };
  const br = { x: r, y: CAST.laneY(r, CAST_BOTTOM) };
  const bl = { x: l, y: CAST.laneY(l, CAST_BOTTOM) };
  const along = (a: Pt, b: Pt, d: number) => {
    const n = Math.hypot(b.x - a.x, b.y - a.y);
    return `${r1(a.x + ((b.x - a.x) * d) / n)} ${r1(a.y + ((b.y - a.y) * d) / n)}`;
  };
  return `M${along(tl, tr, k)} L${along(tr, tl, k)} Q${tr.x} ${r1(tr.y)} ${along(tr, br, k)} L${along(br, tr, k)} Q${br.x} ${r1(br.y)} ${along(br, bl, k)} L${along(bl, br, k)} Q${bl.x} ${r1(bl.y)} ${along(bl, tl, k)} L${along(tl, bl, k)} Q${tl.x} ${r1(tl.y)} ${along(tl, tr, k)} Z`;
}

function CastStreet() {
  const shape = castShape();
  return (
    <g>
      <clipPath id="dd-cast-street">
        <path d={shape} />
      </clipPath>
      <g clipPath="url(#dd-cast-street)">
        <path d={CAST.band(CAST_TOP, CAST_CURB)} fill={C.sidewalk} />
        <path d={CAST.band(CAST_CURB, 0.5)} fill={C.asphaltFar} />
        <path d={CAST.band(0.5, 0)} fill={C.asphaltTop} />
        <path d={CAST.band(0, -0.07)} fill={C.asphalt} />
        <path d={CAST.band(-0.07, CAST_BOTTOM)} fill={C.sidewalk} />
        {CAST.dashes(0.5, 22, 3.2).map((d) => (
          <path key={d} d={d} fill={C.dash} opacity={0.85} />
        ))}
        <path d={CAST.edge(CAST_CURB, 1.8)} fill={P.ink} opacity={0.55} />
        <path d={CAST.edge(-0.07, 2.4)} fill={P.ink} />
      </g>
      <path d={shape} fill="none" stroke={P.ink} strokeWidth={CAST_LINE} strokeLinejoin="round" />
    </g>
  );
}

const CAST_LEAD = 0.64;
const CAST_INK = CAST_FIGURE_LINE / (LINE.outline * RIDER_UNIT * CAST_LEAD);

function castPlace(x: number, lane: number, k: number) {
  return { x, y: CAST.laneY(x, lane), s: k, a: CAST.laneAngle(x, lane) };
}

const CAST_HAZE = 0.3;
const PAPER = [0.91, 0.84, 0.71] as const;

function CastHaze() {
  return (
    <filter id="dd-cast-haze">
      <feComponentTransfer>
        <feFuncR type="linear" slope={1 - CAST_HAZE} intercept={PAPER[0] * CAST_HAZE} />
        <feFuncG type="linear" slope={1 - CAST_HAZE} intercept={PAPER[1] * CAST_HAZE} />
        <feFuncB type="linear" slope={1 - CAST_HAZE} intercept={PAPER[2] * CAST_HAZE} />
      </feComponentTransfer>
    </filter>
  );
}

function CastIntro() {
  const mila = castPlace(40, 0.52, 0.24);
  const bruno = castPlace(76, 1, 0.22);
  const lina = castPlace(170, 0.84, 0.52);
  const deco = castPlace(212, 0.2, CAST_LEAD);
  return (
    <>
      <CastHaze />
      <CastStreet />
      <g filter="url(#dd-cast-haze)">
        <Racer who="bruno" x={bruno.x} y={bruno.y} s={bruno.s} angle={bruno.a} face="panic" arm="grip" lite ink={CAST_INK} />
        <Racer who="mila" x={mila.x} y={mila.y} s={mila.s} angle={mila.a} face="happy" reach={18} ink={CAST_INK} />
      </g>
      <Shadow x={lina.x} y={lina.y} w={200 * lina.s} angle={lina.a} />
      <Racer who="lina" x={lina.x} y={lina.y} s={lina.s} angle={lina.a} face="strain" arm="steer" reach={44} spin={20} lite rail={-116} ink={CAST_INK} />
      <Shadow x={deco.x} y={deco.y} w={170 * deco.s} angle={deco.a} opacity={0.3} />
      <Racer who="deco" x={deco.x} y={deco.y} s={deco.s} angle={deco.a} face="happy" arm="grip" crouch knot ink={CAST_INK} />
    </>
  );
}

function Burst({ cx, cy, r, fill }: { cx: number; cy: number; r: number; fill: string }) {
  return <circle cx={cx} cy={cy} r={r} fill={fill} stroke={P.ink} strokeWidth={CAST_LINE} />;
}

function Confetti({ x, y, a, c }: { x: number; y: number; a: number; c: string }) {
  return <rect x={x - 5} y={y - 3} width={10} height={6} rx={1.5} fill={c} stroke={P.ink} strokeWidth={1.4} transform={`rotate(${a} ${x} ${y})`} />;
}

const WIN_SCALE: Record<RiderId, number> = { deco: 0.6, lina: 0.5, bruno: 0.56, mila: 0.48 };
const WIN_X: Record<RiderId, number> = { deco: 98, lina: 112, bruno: 96, mila: 106 };

function CastWin({ who }: { who: RiderId }) {
  const s = WIN_SCALE[who];
  const top = 138;
  return (
    <>
      <Burst cx={100} cy={94} r={82} fill={P.sunPale} />
      <ellipse cx={100} cy={180} rx={70} ry={6} fill={P.ink} opacity={0.2} />
      <g stroke={P.ink} strokeWidth={CAST_LINE} strokeLinejoin="round">
        <rect x={20} y={156} width={44} height={22} fill={P.steel} />
        <rect x={136} y={162} width={44} height={16} fill={P.tangerine} />
        <rect x={52} y={top} width={96} height={40} fill={P.sun} />
        <path d={`M53 ${top + 7} L147 ${top + 7}`} stroke={P.sunDeep} strokeWidth={4} />
      </g>
      <g style={display}>
        <text x={100} y={top + 34} textAnchor="middle" fontSize={22} fill={P.ink}>
          1
        </text>
        <text x={42} y={174} textAnchor="middle" fontSize={14} fill={P.ink}>
          2
        </text>
        <text x={158} y={177} textAnchor="middle" fontSize={12} fill={P.ink}>
          3
        </text>
      </g>
      <Racer who={who} x={WIN_X[who]} y={top} s={s} face="happy" arm="up" body="cheer" />
      <Star x={24} y={72} r={11} rotate={-14} line={2} />
      <Star x={178} y={96} r={9} rotate={12} line={2} />
      <Star x={34} y={124} r={6} rotate={8} line={1.6} />
      <Star x={168} y={40} r={7} rotate={20} line={1.6} />
      <Confetti x={150} y={18} a={30} c={P.tomato} />
      <Confetti x={30} y={30} a={-24} c={P.mint} />
      <Confetti x={186} y={140} a={16} c={P.bubblegum} />
      <Confetti x={14} y={102} a={60} c={P.sky} />
    </>
  );
}

function dazedHead(who: RiderId, seat: Pt, tip: number, s: number): Pt {
  const model = DERBY_KIDS[who];
  const sk = solve(model.body, DAZED);
  const art = model.heads[sk.head.view];
  const [cx, cy, r] = art.skull;
  const k = art.box.scale;
  const turn = (sk.head.rotate * Math.PI) / 180;
  const lx = k * (cx - art.box.anchor[0]);
  const ly = k * (cy - r * 0.8 - art.box.anchor[1]);
  const mx = sk.head.at[0] + lx * Math.cos(turn) - ly * Math.sin(turn);
  const my = sk.head.at[1] + lx * Math.sin(turn) + ly * Math.cos(turn);
  const t = (tip * Math.PI) / 180;
  const u = RIDER_UNIT * s;
  return { x: seat.x + (mx * Math.cos(t) - my * Math.sin(t)) * u, y: seat.y + (mx * Math.sin(t) + my * Math.cos(t)) * u };
}

const LOSE_SCALE: Record<RiderId, number> = { deco: 0.48, lina: 0.44, bruno: 0.46, mila: 0.42 };
const DAZED_SCALE = 0.56;
const BACK_FLY: Record<RiderId, { from: Pt; to: Pt; turn: number }> = {
  deco: { from: { x: -84, y: -120 }, to: { x: 44, y: 54 }, turn: -38 },
  lina: { from: { x: -131, y: -92 }, to: { x: 44, y: 54 }, turn: -38 },
  bruno: { from: { x: 15, y: -134 }, to: { x: 62, y: 46 }, turn: -16 },
  mila: { from: { x: -91, y: -176 }, to: { x: 46, y: 56 }, turn: -38 },
};

function CastLose({ who }: { who: RiderId }) {
  const s = LOSE_SCALE[who];
  const cs = s * FIT[who].cart;
  const rig = RIGS[who];
  const ground = 166;
  const cart = { x: 64, y: ground };
  const rear = rig.wheels.filter(([, wx]) => wx < 0);
  const loose = rig.wheels.find(([, wx]) => wx > 0)!;
  const ws = WHEEL[loose[0]] * cs;
  const back = BACK_FLY[who];
  const seat = { x: 146, y: ground - 3 };
  const tip = -12;
  const head = dazedHead(who, seat, tip, DAZED_SCALE);
  return (
    <>
      <Burst cx={100} cy={94} r={82} fill="#ffc9c2" />
      <path d={`M14 ${ground} L186 ${ground}`} stroke={P.ink} strokeWidth={CAST_LINE} strokeLinecap="round" />
      <ellipse cx={104} cy={ground + 2} rx={78} ry={5} fill={P.ink} opacity={0.2} />
      <g transform={`translate(${back.to.x} ${back.to.y}) rotate(${back.turn}) scale(${cs}) translate(${-back.from.x} ${-back.from.y})`}>
        <Sheet name={`cart-${who}-back`} box={rig.back} />
        {rig.fan && <image href={`${ART}/fan-blades.svg`} x={rig.fan.x - 36} y={rig.fan.y - 36} width={72} height={72} />}
      </g>
      <Speed d="M20 52 Q14 64 18 76 M30 40 Q22 50 22 60" w={2} />
      <g transform={`translate(${cart.x} ${cart.y}) rotate(10 ${r1(rear[0][1] * cs)} 0) scale(${cs})`}>
        <Sheet name={`cart-${who}-front`} box={rig.front} />
        {rear.map(([kind, wx, wr]) => (
          <image key={wx} href={`${ART}/wheel-${kind}.svg`} x={wx - WHEEL[kind] / 2} y={-wr - WHEEL[kind] / 2} width={WHEEL[kind]} height={WHEEL[kind]} />
        ))}
      </g>
      <Puff x={r1(cart.x + 52 * s * 2)} y={ground - 8} r={10} />
      <Puff x={20} y={ground - 6} r={8} opacity={0.85} />
      <image href={`${ART}/wheel-${loose[0]}.svg`} x={r1(176 - ws / 2)} y={r1(96 - ws / 2)} width={r1(ws)} height={r1(ws)} transform="rotate(30 176 96)" />
      <path d={`M${r1(176 - ws / 2 - 6)} ${r1(96 + ws / 2 + 2)} Q164 124 160 136`} fill="none" stroke={P.ink} strokeWidth={1.6} strokeDasharray="0.1 4" strokeLinecap="round" />
      <Speed d="M186 76 L192 68 M192 86 L198 82" w={2} />
      <g transform={`translate(${seat.x} ${seat.y}) rotate(${tip}) scale(${DAZED_SCALE})`}>
        <Figure model={DERBY_KIDS[who]} pose={DAZED} outfit={DERBY_OUTFIT[who]} expression={DERBY_FACES.dizzy} height={200 * RIDER_UNIT} />
      </g>
      <g transform={`translate(${r1(head.x)} ${r1(head.y - 6)})`}>
        <ellipse rx={20} ry={5} fill="none" stroke={P.ink} strokeWidth={1.2} strokeDasharray="2 3" opacity={0.6} />
        <Star x={-16} y={-1} r={6} />
        <Star x={2} y={-6} r={5} />
        <Star x={17} y={2} r={5.5} />
      </g>
    </>
  );
}

export function DownhillDerbyCast({ mood, featured, className }: { mood: "intro" | "win" | "lose"; featured?: string; locale: Locale; className?: string }) {
  const who = isRider(featured) ? featured : "deco";
  return (
    <svg viewBox={mood === "intro" ? "0 0 300 210" : "0 0 200 190"} className={className} aria-hidden overflow="visible">
      {mood === "intro" ? <CastIntro /> : mood === "win" ? <CastWin who={who} /> : <CastLose who={who} />}
    </svg>
  );
}
