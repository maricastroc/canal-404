import { P } from "@/lib/palette";
import { INK, LINE } from "./units";
import { add, dir, mul, pt, rd, type V } from "./vec";

export type BikeView = "profile" | "front" | "back";
export type BikePart = "back" | "mid" | "front";
export type BikeSide = "near" | "far";

const C = {
  frame: "#46c8b0",
  frameShade: "#2a9c88",
  tire: P.plum800,
  rim: "#eef0f6",
  spoke: "#b9bfd0",
  steel: "#d9dde8",
  crank: "#3a3354",
  basket: "#e2b36a",
  weave: "#b8833f",
};

export const BIKE = {
  wheel: 29,
  rear: [-51, -29] as V,
  front: [51, -29] as V,
  bb: [-5, -27] as V,
  crank: 13,
  seatTube: [-20, -56] as V,
  headTop: [36, -67] as V,
  headBottom: [39, -57] as V,
  stem: [34, -79] as V,
  grip: [22, -86] as V,
  saddle: -67,
  pelvisX: -22,
  front3: { grip: 30, gripY: -88, pedal: 15, crankX: 8, wheel: 4.5, saddle: -67 },
};

export function pedalAt(crank: number): V {
  return add(BIKE.bb, mul(dir(crank), BIKE.crank));
}

export function pedalHeight(crank: number, side: BikeSide) {
  const s = Math.sin((crank * Math.PI) / 180) * (side === "near" ? 1 : -1);
  return BIKE.bb[1] + s * BIKE.crank;
}

const outline = { stroke: INK, strokeWidth: LINE.outline, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

function Tube({ d, color = C.frame, w = 5.4 }: { d: string; color?: string; w?: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + LINE.outline * 2} />
      <path d={d} stroke={color} strokeWidth={w} />
    </g>
  );
}

const seg = (a: V, b: V) => `M${pt(a)} L${pt(b)}`;

function Wheel({ at }: { at: V }) {
  const spokes = [0, 60, 120].map((a) => {
    const d = mul(dir(a), 20.5);
    return `M${pt(add(at, d))} L${pt(add(at, mul(d, -1)))}`;
  });
  return (
    <g>
      <circle cx={rd(at[0])} cy={rd(at[1])} r={BIKE.wheel - 1.5} fill={C.tire} {...outline} />
      <circle cx={rd(at[0])} cy={rd(at[1])} r={21.5} fill={C.rim} stroke={INK} strokeWidth={LINE.inner} />
      <path d={spokes.join(" ")} stroke={C.spoke} strokeWidth={LINE.fine} />
      <circle cx={rd(at[0])} cy={rd(at[1])} r={3.6} fill={C.steel} stroke={INK} strokeWidth={LINE.fine} />
    </g>
  );
}

function Pedal({ at, crankFrom, width = 11 }: { at: V; crankFrom: V; width?: number }) {
  return (
    <g>
      <Tube d={seg(crankFrom, at)} color={C.crank} w={3.2} />
      <rect x={rd(at[0] - width / 2)} y={rd(at[1] - 2.4)} width={width} height={4.8} rx={1.6} fill={C.tire} stroke={INK} strokeWidth={LINE.fine * 1.2} />
    </g>
  );
}

function Lifebuoy({ at, r }: { at: V; r: number }) {
  const [x, y] = at;
  const arc = (a0: number) => {
    const p0 = add(at, mul(dir(a0), r - 1.6));
    const p1 = add(at, mul(dir(a0 + 50), r - 1.6));
    return `M${pt(p0)} A${rd(r - 1.6)} ${rd(r - 1.6)} 0 0 1 ${pt(p1)}`;
  };
  return (
    <g>
      <circle cx={rd(x)} cy={rd(y)} r={r} fill={P.white} {...outline} strokeWidth={LINE.inner} />
      <path d={[20, 110, 200, 290].map(arc).join(" ")} fill="none" stroke={P.tomato} strokeWidth={3.2} />
      <circle cx={rd(x)} cy={rd(y)} r={r * 0.42} fill={C.basket} stroke={INK} strokeWidth={LINE.fine * 1.2} />
    </g>
  );
}

function Basket({ top, bottom, y0, y1, cx, buoy }: { top: number; bottom: number; y0: number; y1: number; cx: number; buoy: V }) {
  const d = `M${rd(cx - top / 2)} ${y0} L${rd(cx + top / 2)} ${y0} L${rd(cx + bottom / 2)} ${y1} L${rd(cx - bottom / 2)} ${y1} Z`;
  const rows = [0.33, 0.66].map((t) => {
    const y = y0 + (y1 - y0) * t;
    const w = top + (bottom - top) * t;
    return `M${rd(cx - w / 2 + 1.5)} ${rd(y)} L${rd(cx + w / 2 - 1.5)} ${rd(y)}`;
  });
  const cols = [-0.25, 0, 0.25].map((k) => `M${rd(cx + top * k)} ${y0 + 2} L${rd(cx + bottom * k)} ${y1 - 1}`);
  return (
    <g>
      <path d={d} fill={C.basket} {...outline} />
      <path d={[...rows, ...cols].join(" ")} stroke={C.weave} strokeWidth={LINE.fine} strokeLinecap="round" />
      <rect x={rd(cx - top / 2 - 1.5)} y={y0 - 2.4} width={top + 3} height={4} rx={1.6} fill={C.basket} stroke={INK} strokeWidth={LINE.fine * 1.3} />
      <Lifebuoy at={buoy} r={8} />
    </g>
  );
}

function Bell({ at }: { at: V }) {
  return (
    <g>
      <path d={`M${rd(at[0] - 3.6)} ${rd(at[1] + 1.2)} Q${rd(at[0] - 3.6)} ${rd(at[1] - 4.2)} ${rd(at[0])} ${rd(at[1] - 4.2)} Q${rd(at[0] + 3.6)} ${rd(at[1] - 4.2)} ${rd(at[0] + 3.6)} ${rd(at[1] + 1.2)} Z`} fill={P.sun} stroke={INK} strokeWidth={LINE.fine * 1.2} strokeLinejoin="round" />
    </g>
  );
}

function ProfileMid({ crank, chain, kickstand }: { crank: number; chain: boolean; kickstand: boolean }) {
  const { rear, front, bb, seatTube, headTop, headBottom, stem, grip } = BIKE;
  const fender = (() => {
    const a = add(rear, mul(dir(-165), 33));
    const b = add(rear, mul(dir(-40), 33));
    return `M${pt(a)} A33 33 0 0 1 ${pt(b)}`;
  })();
  const ring = 8.5;
  const pedal = pedalAt(crank);
  const bar = `M${pt(stem)} Q${pt(add(stem, [1.5, -7]))} ${pt(add(stem, [-7, -7]))} L${pt(add(grip, [-7, -0.6]))}`;
  const kick = kickstand ? <Tube d={seg(add(bb, [-6, 1]), [-24, -1.5])} color={C.steel} w={3} /> : null;
  return (
    <g>
      <Wheel at={rear} />
      <Wheel at={front} />
      <Tube d={fender} w={4.4} />
      {kick}
      <Tube d={`${seg(bb, rear)} ${seg(seatTube, rear)}`} color={C.frameShade} />
      <Tube d={seg(add(seatTube, [-2, -2]), [-24, BIKE.saddle + 4])} color={C.steel} w={3.6} />
      <Tube d={`M${pt(headBottom)} Q${pt(add(front, [-4, -16]))} ${pt(front)}`} w={4.6} />
      <Tube d={`${seg(bb, seatTube)} ${seg(seatTube, headTop)} ${seg(bb, headBottom)}`} />
      <Tube d={seg(headBottom, headTop)} w={7} />
      <Tube d={seg(headTop, stem)} color={C.steel} w={3.6} />
      <Tube d={bar} color={C.steel} w={3.4} />
      <Tube d={seg(add(grip, [4, 0]), add(grip, [-7, -0.6]))} color={C.tire} w={4.4} />
      <Bell at={add(stem, [2.6, 5])} />
      <Tube d={`${seg(headBottom, [44, -64])} ${seg(headTop, [42, -77])}`} color={C.steel} w={2.2} />
      <Basket top={30} bottom={24} y0={-84} y1={-62} cx={58} buoy={[58, -72]} />
      <path d={`M-36 ${BIKE.saddle + 1} Q-33 ${BIKE.saddle - 3} -22 ${BIKE.saddle - 2.4} Q-12 ${BIKE.saddle - 2} -11 ${BIKE.saddle + 1} Q-14 ${BIKE.saddle + 3.6} -22 ${BIKE.saddle + 4.6} L-31 ${BIKE.saddle + 4.6} Q-37 ${BIKE.saddle + 4} -36 ${BIKE.saddle + 1} Z`} fill={C.tire} {...outline} />
      {chain && (
        <g>
          <path d={`M${pt(add(bb, [0, -ring]))} L${pt(add(rear, [0, -4.2]))} M${pt(add(bb, [0, ring]))} L${pt(add(rear, [0, 4.2]))}`} stroke={C.crank} strokeWidth={LINE.fine * 1.2} strokeLinecap="round" />
          <circle cx={rd(rear[0])} cy={rd(rear[1])} r={4.2} fill="none" stroke={C.crank} strokeWidth={LINE.fine * 1.2} />
          <circle cx={rd(bb[0])} cy={rd(bb[1])} r={ring} fill={C.steel} {...outline} strokeWidth={LINE.inner} />
          <circle cx={rd(bb[0])} cy={rd(bb[1])} r={ring - 3.6} fill="none" stroke={C.spoke} strokeWidth={LINE.fine} />
        </g>
      )}
      {!chain && <circle cx={rd(bb[0])} cy={rd(bb[1])} r={3.4} fill={C.steel} stroke={INK} strokeWidth={LINE.fine * 1.2} />}
      <Pedal at={pedal} crankFrom={bb} />
    </g>
  );
}

function ProfileBack({ crank }: { crank: number }) {
  return <Pedal at={pedalAt(crank + 180)} crankFrom={BIKE.bb} width={9} />;
}

function Handlebar({ y, grip }: { y: number; grip: number }) {
  const end = grip + 9;
  const d = `M${-end} ${y - 2.4} Q${-grip * 0.55} ${y + 2} 0 ${y + 2} Q${grip * 0.55} ${y + 2} ${end} ${y - 2.4}`;
  return (
    <g>
      <Tube d={d} color={C.steel} w={3.4} />
      <Tube d={`M${-end} ${y - 2.4} L${-grip + 5} ${y - 0.6} M${end} ${y - 2.4} L${grip - 5} ${y - 0.6}`} color={C.tire} w={4.4} />
    </g>
  );
}

function FrontPedals({ crank }: { crank: number }) {
  const f = BIKE.front3;
  return (
    <g>
      {(["near", "far"] as BikeSide[]).map((side) => {
        const x = side === "near" ? f.pedal : -f.pedal;
        return <Pedal key={side} at={[x, pedalHeight(crank, side)]} crankFrom={[Math.sign(x) * f.crankX, BIKE.bb[1]]} width={9} />;
      })}
    </g>
  );
}

function SlimWheel({ fender }: { fender: boolean }) {
  const w = BIKE.front3.wheel;
  const top = -2 * BIKE.wheel + 1.5;
  return (
    <g>
      <rect x={-w} y={top} width={w * 2} height={-top} rx={w} fill={C.tire} {...outline} />
      <path d={`M${-w + 2} -29 L${w - 2} -29`} stroke={C.steel} strokeWidth={LINE.inner} strokeLinecap="round" />
      {fender && (
        <g>
          <path d={`M${-w - 2} ${top + 9} Q${-w - 2} ${top - 5} 0 ${top - 5} Q${w + 2} ${top - 5} ${w + 2} ${top + 9} Z`} fill={C.frame} {...outline} />
          <rect x={-3.6} y={top - 2} width={7.2} height={5.2} rx={1.2} fill={P.tomato} stroke={INK} strokeWidth={LINE.fine * 1.2} />
        </g>
      )}
    </g>
  );
}

function FrontFront() {
  const f = BIKE.front3;
  return (
    <g>
      <SlimWheel fender={false} />
      <Tube d="M-6.4 -29 L-6 -58 M6.4 -29 L6 -58" w={2.2} />
      <rect x={-9.5} y={-63} width={19} height={7} rx={2.4} fill={C.frame} {...outline} />
      <Tube d="M0 -63 L0 -84" color={C.steel} w={3.6} />
      <Handlebar y={f.gripY} grip={f.grip} />
      <Bell at={[-13, f.gripY - 1]} />
      <Basket top={34} bottom={28} y0={-82} y1={-61} cx={0} buoy={[0, -71]} />
    </g>
  );
}

function BackMid({ crank }: { crank: number }) {
  return (
    <g>
      <Tube d={`M0 -50 L0 ${BIKE.front3.saddle + 3}`} color={C.steel} w={3.6} />
      <rect x={-11} y={BIKE.front3.saddle - 1} width={22} height={7} rx={3.4} fill={C.tire} {...outline} />
      <FrontPedals crank={crank} />
    </g>
  );
}

export function PatrolBike({ view, part, crank, facing = 1, kickstand = false }: { view: BikeView; part: BikePart; crank: number; facing?: 1 | -1; kickstand?: boolean }) {
  if (view === "profile") {
    if (part === "back") return <ProfileBack crank={crank} />;
    if (part === "mid") return <ProfileMid crank={crank} chain={facing === 1} kickstand={kickstand} />;
    return null;
  }
  if (view === "front") {
    if (part === "back") return <FrontPedals crank={crank} />;
    if (part === "front") return <FrontFront />;
    return null;
  }
  if (part === "back") return <Handlebar y={BIKE.front3.gripY} grip={BIKE.front3.grip} />;
  if (part === "mid") return <BackMid crank={crank} />;
  return <SlimWheel fender />;
}
