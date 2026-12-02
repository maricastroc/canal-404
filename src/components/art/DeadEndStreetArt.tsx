import { DecoHead, LinaHead, type Face } from "@/components/characters/Heads";
import { P } from "@/lib/palette";

const display = { fontFamily: "var(--font-luckiest)" };
const ink = { stroke: P.ink, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

type Pt = { x: number; y: number };

export function arcPoint(from: Pt, via: Pt, to: Pt, t: number): Pt {
  const u = 1 - t;
  return {
    x: Math.round((u * u * from.x + 2 * u * t * via.x + t * t * to.x) * 100) / 100,
    y: Math.round((u * u * from.y + 2 * u * t * via.y + t * t * to.y) * 100) / 100,
  };
}

export function Sparkle4({ x, y, r, fill = P.white, sw = 2.5 }: { x: number; y: number; r: number; fill?: string; sw?: number }) {
  const c = r * 0.18;
  return (
    <path
      d={`M${x} ${y - r} Q${x + c} ${y - c} ${x + r} ${y} Q${x + c} ${y + c} ${x} ${y + r} Q${x - c} ${y + c} ${x - r} ${y} Q${x - c} ${y - c} ${x} ${y - r} Z`}
      fill={fill}
      {...ink}
      strokeWidth={sw}
    />
  );
}

export function House({ x, wall, roof, w, h, peak, base = 150, sw = 3 }: { x: number; wall: string; roof: string; w: number; h: number; peak: number; base?: number; sw?: number }) {
  const top = base - h;
  return (
    <g {...ink} strokeWidth={sw}>
      <rect x={x + w * 0.66} y={top - peak * 0.55} width={w * 0.14} height={peak * 0.7} fill={P.brick} />
      <rect x={x} y={top} width={w} height={h} fill={wall} />
      <rect x={x} y={top + h - sw * 2} width={w} height={sw * 2} fill={P.ink} opacity={0.14} stroke="none" />
      <path d={`M${x - sw * 2} ${top + sw / 2} L${x + w / 2} ${top - peak} L${x + w + sw * 2} ${top + sw / 2} Z`} fill={roof} />
      <rect x={x + w * 0.14} y={top + h * 0.3} width={w * 0.24} height={h * 0.3} fill={P.sunPale} />
      <path d={`M${x + w * 0.26} ${top + h * 0.3} L${x + w * 0.26} ${top + h * 0.6} M${x + w * 0.14} ${top + h * 0.45} L${x + w * 0.38} ${top + h * 0.45}`} fill="none" strokeWidth={sw * 0.65} />
      <rect x={x + w * 0.58} y={top + h * 0.42} width={w * 0.2} height={h * 0.58} rx={sw} fill={P.wood} />
    </g>
  );
}

export function Fork({ x, y, s, pouch, tension = 0 }: { x: number; y: number; s: number; pouch: Pt; tension?: number }) {
  const k = 1 / s;
  const backTip = { x: -11, y: -46 };
  const frontTip = { x: 11, y: -46 };
  const hot = tension > 0.5;
  const sag = (1 - tension) * 4;
  const deg = tension > 0 ? (Math.atan2(pouch.y + 30, pouch.x) * 180) / Math.PI + 180 : 0;
  const band = (tip: Pt, color: string) => {
    const mx = (tip.x + pouch.x) / 2;
    const my = (tip.y + pouch.y) / 2 + sag;
    const d = `M${tip.x} ${tip.y} Q${mx} ${my} ${pouch.x} ${pouch.y}`;
    return (
      <>
        <path d={d} fill="none" stroke={P.ink} strokeWidth={5.6 * k * s} strokeLinecap="round" />
        <path d={d} fill="none" stroke={color} strokeWidth={2.6 * k * s} strokeLinecap="round" />
      </>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M0 0 L0 -20 L${backTip.x} ${backTip.y}`} fill="none" stroke={P.ink} strokeWidth={8.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M0 0 L0 -20 L${backTip.x} ${backTip.y}`} fill="none" stroke={P.wood} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
      {band(backTip, P.tomatoDeep)}
      <path d={`M0 -20 L${frontTip.x} ${frontTip.y}`} fill="none" stroke={P.ink} strokeWidth={8.5} strokeLinecap="round" />
      <path d={`M0 -20 L${frontTip.x} ${frontTip.y}`} fill="none" stroke={P.woodDeep} strokeWidth={4.2} strokeLinecap="round" />
      <circle cx={backTip.x} cy={backTip.y} r={3.2} fill={P.mint} stroke={P.ink} strokeWidth={1.6} />
      <circle cx={frontTip.x} cy={frontTip.y} r={3.2} fill={P.mint} stroke={P.ink} strokeWidth={1.6} />
      <circle cx={0} cy={-10} r={2.2} fill={P.steel} stroke={P.ink} strokeWidth={1.4} />
      <g transform={`translate(${pouch.x} ${pouch.y}) rotate(${deg})`}>
        <rect x={-9} y={-5.5} width={9} height={11} rx={3} fill={P.woodDeep} stroke={P.ink} strokeWidth={2} />
        <rect x={-7.5} y={-4} width={4} height={8} rx={1.5} fill={P.wood} />
      </g>
      {band(frontTip, hot ? P.sun : P.tomato)}
    </g>
  );
}

const LINE = { fg: 2.2, mid: 1.9, bg: 1.5, detail: 1.3 };

const GROUND = 103;
const RIM = 86;
const KID = { size: 34, top: 48 };
const SEATS = { deco: 26, lina: 57 };
const SHOULDER_Y = 81;
const SKIN = { deco: P.skinTan, lina: P.skinBrown };
const SHIRT = { deco: P.sun, lina: P.tangerine };
const FORK = { x: 95, crotch: 67, base: 94, back: { x: 84, y: 45 }, front: { x: 106, y: 45 } };
const REST: Pt = { x: 95, y: 53 };
const PULL: Pt = { x: 81, y: 72 };

function GnomeHat({ w }: { w: number }) {
  return (
    <g>
      <path d="M14 36 L33 2 L52 36 Q33 30 14 36 Z" fill={P.tomato} strokeWidth={w} />
      <path d="M24 22 Q30 14 34 8" stroke={P.blush} strokeWidth={w * 0.75} fill="none" />
    </g>
  );
}

export function Gnome({ x, y, s, rotate = 0, shock = false, hat = true, shades = false }: { x: number; y: number; s: number; rotate?: number; shock?: boolean; hat?: boolean; shades?: boolean }) {
  const w = LINE.mid / s;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s}) translate(-33 -102)`} {...ink} strokeWidth={w}>
      <path d="M12 98 L14 84 L28 84 L28 98 Z M38 98 L38 84 L52 84 L54 98 Z" fill={P.woodDeep} />
      <path d="M10 88 Q10 60 33 58 Q56 60 56 88 Z" fill={P.skyDeep} />
      <path d="M18 74 L48 74" />
      <rect x="29" y="70" width="8" height="8" fill={P.sun} strokeWidth={w * 0.75} />
      <path d="M14 46 Q14 72 33 76 Q52 72 52 46 Z" fill={P.white} />
      <path d="M24 66 Q33 72 42 66" fill="none" stroke={P.cream3} strokeWidth={w * 0.7} />
      <circle cx="33" cy="42" r="14" fill={P.skinLight} />
      {shades ? (
        <g>
          <path d="M20 36 L46 36 L45 41 Q41 45 36.5 41 L34.5 38.5 L31.5 38.5 L29.5 41 Q25 45 21 41 Z" fill={P.ink} strokeWidth={w * 0.55} />
          <path d="M23 38 L26 38" stroke={P.steel} strokeWidth={w * 0.6} />
          {shock ? <ellipse cx="33" cy="56" rx="4" ry="5" fill={P.ink} stroke="none" /> : <path d="M28 55 Q33 58 38 55" fill="none" strokeWidth={w * 0.7} />}
          <circle cx="33" cy="47" r="3.8" fill={P.blush} strokeWidth={w * 0.55} />
        </g>
      ) : shock ? (
        <g>
          <circle cx="25.5" cy="39" r="5" fill={P.white} strokeWidth={w * 0.55} />
          <circle cx="40.5" cy="39" r="5" fill={P.white} strokeWidth={w * 0.55} />
          <circle cx="26.5" cy="39.5" r="2" fill={P.ink} stroke="none" />
          <circle cx="39.5" cy="39.5" r="2" fill={P.ink} stroke="none" />
          <ellipse cx="33" cy="56" rx="4.4" ry="5.4" fill={P.ink} stroke="none" />
          <circle cx="33" cy="47" r="3.6" fill={P.blush} strokeWidth={w * 0.55} />
        </g>
      ) : (
        <g>
          <path d="M22 41 Q26 37 30 41 M36 41 Q40 37 44 41" fill="none" strokeWidth={w * 0.8} />
          <circle cx="33" cy="48" r="4.6" fill={P.blush} strokeWidth={w * 0.6} />
        </g>
      )}
      {hat && <GnomeHat w={w} />}
    </g>
  );
}

function Duck({ x, y, s, rotate = 0, flip = false }: { x: number; y: number; s: number; rotate?: number; flip?: boolean }) {
  const w = LINE.mid / s;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${flip ? -s : s} ${s}) translate(-40 -34)`} {...ink} strokeWidth={w}>
      <path d="M8 44 Q6 30 20 30 L30 30 Q22 20 28 10 Q38 0 52 6 Q62 12 58 26 Q72 28 72 44 Q72 62 44 62 L26 62 Q8 62 8 44 Z" fill={P.sun} />
      <path d="M58 30 Q70 34 68 48 Q62 58 46 60 Q64 46 58 30 Z" fill={P.sunDeep} stroke="none" />
      <path d="M54 16 Q68 14 72 20 Q66 26 56 24 Z" fill={P.tangerine} />
      <circle cx="44" cy="14" r="4" fill={P.ink} stroke="none" />
      <circle cx="45" cy="13" r="1.4" fill={P.white} stroke="none" />
      <path d="M20 42 Q30 36 40 44 Q30 52 20 42 Z" fill={P.sunDeep} />
    </g>
  );
}

function Outline() {
  return (
    <defs>
      <filter id="des-outline" x="-15%" y="-15%" width="130%" height="130%">
        <feMorphology in="SourceAlpha" operator="dilate" radius={0.85} result="grown" />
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

function Backdrop() {
  return (
    <g>
      <rect x="-40" y="-40" width="280" height="170" fill="#82d3f7" />
      <rect x="-40" y="46" width="280" height="40" fill={P.skyPale} opacity={0.5} />
      {Array.from({ length: 23 }, (_, i) => i * 13 - 44).map((px) => (
        <g key={px}>
          <path d={`M${px} 97 L${px} 82 L${px + 5} 76 L${px + 10} 82 L${px + 10} 97 Z`} fill={P.cream} {...ink} strokeWidth={LINE.bg} />
          <path d={`M${px + 5.5} 77 L${px + 10} 82 L${px + 10} 97 L${px + 5.5} 97 Z`} fill={P.cream2} />
        </g>
      ))}
      <path d="M-43 85 L243 85 L243 88.5 L-43 88.5 Z M-43 92 L243 92 L243 95.5 L-43 95.5 Z" fill={P.wood} {...ink} strokeWidth={LINE.bg} />
      <rect x="-40" y="97" width="280" height="10" fill={P.lime} />
      <rect x="-40" y="97" width="280" height="3" fill={P.limeDeep} opacity={0.45} />
      <path d="M-40 97 L240 97 M-40 107 L240 107" stroke={P.ink} strokeWidth={LINE.mid} />
      <rect x="-40" y="107" width="280" height="63" fill="#d8a066" />
      <path d="M118 124 L134 124 M160 118 L174 118 M150 128 L160 128" stroke="#b97f45" strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

function GroundShadow({ x, w }: { x: number; w: number }) {
  return <ellipse cx={x} cy={GROUND + 0.5} rx={w} ry={2.4} fill={P.ink} opacity={0.2} />;
}

function WagonBack() {
  return (
    <g>
      <ellipse cx="56" cy="120" rx="54" ry="3.6" fill={P.ink} opacity={0.22} />
      <path d={`M9 80 L103 80 L107 ${RIM} L5 ${RIM} Z`} fill={P.tomatoDeep} {...ink} strokeWidth={LINE.mid} />
      <path d={`M11 82.5 L101 82.5`} stroke={P.ink} strokeWidth={2} opacity={0.18} />
    </g>
  );
}

function WagonFront() {
  return (
    <g>
      <path d="M22 106 L30 112 L38 106 M74 106 L82 112 L90 106" fill="none" {...ink} strokeWidth={LINE.mid} />
      <path d={`M5 ${RIM} L107 ${RIM} L101 106 L11 106 Z`} fill={P.tomato} {...ink} strokeWidth={LINE.fg} />
      <path d="M9.5 101 L102.5 101 L101 106 L11 106 Z" fill={P.ink} opacity={0.16} />
      <rect x={3} y={83} width={106} height={6} rx={2.5} fill={P.tomato} {...ink} strokeWidth={LINE.fg} />
      <path d="M7 85 L40 85" stroke={P.blush} strokeWidth={1.6} strokeLinecap="round" />
      <rect x={42} y={92} width={26} height={9.5} rx={2.5} fill={P.paper} {...ink} strokeWidth={LINE.detail} />
      <text x={55} y={100.2} textAnchor="middle" fontSize={8} fill={P.ink} style={display}>
        404
      </text>
      <circle cx={14} cy={95} r={1.3} fill={P.steel} {...ink} strokeWidth={0.9} />
      <circle cx={98} cy={95} r={1.3} fill={P.steel} {...ink} strokeWidth={0.9} />
      <rect x={FORK.x - 5.5} y={82} width={11} height={8} rx={1.5} fill={P.steel} {...ink} strokeWidth={LINE.detail} />
      <path d={`M${FORK.x - 5.5} 86 L${FORK.x + 5.5} 86`} stroke={P.ink} strokeWidth={1} />
      {[30, 82].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={112} r={8.2} fill={P.ink} />
          <circle cx={cx} cy={112} r={4.6} fill={P.steel} {...ink} strokeWidth={LINE.detail} />
          <circle cx={cx} cy={112} r={1.5} fill={P.steelDeep} />
          <path d={`M${cx - 5.6} 108 Q${cx - 4} 105 ${cx - 1} 104.6`} stroke={P.inkSoft} strokeWidth={1.3} fill="none" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

function Kid({ who, face }: { who: "deco" | "lina"; face: Face }) {
  const Head = who === "deco" ? DecoHead : LinaHead;
  return (
    <g filter="url(#des-outline)">
      <svg x={SEATS[who] - KID.size / 2} y={KID.top} width={KID.size} height={KID.size * 1.11} viewBox="0 0 200 222" overflow="visible">
        <Head face={face} />
      </svg>
    </g>
  );
}

type Pose = { kind: "rim"; x: number } | { kind: "reach"; to: Pt; bend?: number } | { kind: "fist"; to: Pt; bend?: number };

function shoulder(who: "deco" | "lina", side: -1 | 1): Pt {
  return { x: SEATS[who] + side * 11.5, y: SHOULDER_Y };
}

function RimHand({ x, skin }: { x: number; skin: string }) {
  return (
    <g {...ink}>
      <path d={`M${x - 3.6} ${RIM - 1} Q${x - 3.6} ${RIM - 4.6} ${x} ${RIM - 4.6} Q${x + 3.6} ${RIM - 4.6} ${x + 3.6} ${RIM - 1} L${x + 3.6} ${RIM + 1.4} Q${x} ${RIM + 2.8} ${x - 3.6} ${RIM + 1.4} Z`} fill={skin} strokeWidth={LINE.detail} />
      <path d={`M${x - 1.2} ${RIM - 0.4} L${x - 1.2} ${RIM + 1.6} M${x + 1.2} ${RIM - 0.4} L${x + 1.2} ${RIM + 1.6}`} strokeWidth={0.9} />
    </g>
  );
}

function Arm({ who, side, pose }: { who: "deco" | "lina"; side: -1 | 1; pose: Pose }) {
  const skin = SKIN[who];
  if (pose.kind === "rim") return <RimHand x={pose.x} skin={skin} />;
  const from = shoulder(who, side);
  const to = pose.to;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.sqrt(dx * dx + dy * dy);
  const bend = pose.bend ?? 0;
  const via = { x: (from.x + to.x) / 2 - (dy / len) * bend, y: (from.y + to.y) / 2 + (dx / len) * bend };
  const d = `M${from.x} ${from.y} Q${via.x} ${via.y} ${to.x} ${to.y}`;
  const cuff = arcPoint(from, via, to, 0.38);
  const sleeve = `M${from.x} ${from.y} Q${(from.x + cuff.x) / 2 + (via.x - (from.x + to.x) / 2) * 0.4} ${(from.y + cuff.y) / 2 + (via.y - (from.y + to.y) / 2) * 0.4} ${cuff.x} ${cuff.y}`;
  return (
    <g>
      <path d={d} fill="none" stroke={P.ink} strokeWidth={5} strokeLinecap="round" />
      <path d={d} fill="none" stroke={skin} strokeWidth={2.4} strokeLinecap="round" />
      <path d={sleeve} fill="none" stroke={P.ink} strokeWidth={6.6} strokeLinecap="round" />
      <path d={sleeve} fill="none" stroke={SHIRT[who]} strokeWidth={4} strokeLinecap="round" />
      <circle cx={to.x} cy={to.y} r={pose.kind === "fist" ? 3.3 : 2.9} fill={skin} {...ink} strokeWidth={LINE.detail} />
      {pose.kind === "fist" && <path d={`M${to.x - 1.6} ${to.y - 1.2} L${to.x + 1.4} ${to.y - 1.2} M${to.x - 1.6} ${to.y + 0.8} L${to.x + 1.4} ${to.y + 0.8}`} {...ink} strokeWidth={0.8} />}
    </g>
  );
}

function band(tip: Pt, pouch: Pt, sag: number, color: string) {
  const d = `M${tip.x} ${tip.y} Q${(tip.x + pouch.x) / 2} ${(tip.y + pouch.y) / 2 + sag} ${pouch.x} ${pouch.y}`;
  return (
    <>
      <path d={d} fill="none" stroke={P.ink} strokeWidth={4.6} strokeLinecap="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </>
  );
}

function prong(tip: Pt, color: string) {
  const d = `M${FORK.x} ${FORK.crotch} L${tip.x} ${tip.y}`;
  return (
    <>
      <path d={d} fill="none" stroke={P.ink} strokeWidth={7.6} strokeLinecap="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" />
    </>
  );
}

function Slingshot({ pouch, loaded }: { pouch: Pt; loaded: boolean }) {
  const pulled = pouch.y > REST.y + 4;
  const sag = pulled ? 0 : 3;
  const mid = { x: (FORK.back.x + FORK.front.x) / 2, y: FORK.back.y };
  const deg = pulled ? Math.round((Math.atan2(mid.y - pouch.y, mid.x - pouch.x) * 1800) / Math.PI) / 10 : 0;
  const stem = `M${FORK.x} ${FORK.base} L${FORK.x} ${FORK.crotch}`;
  return (
    <g>
      <path d={stem} fill="none" stroke={P.ink} strokeWidth={7.6} strokeLinecap="round" />
      <path d={stem} fill="none" stroke={P.wood} strokeWidth={3.6} strokeLinecap="round" />
      {prong(FORK.back, P.wood)}
      {band(FORK.back, pouch, sag, pulled ? P.tomato : P.tomatoDeep)}
      {prong(FORK.front, P.woodDeep)}
      <path d={`M${FORK.x - 2.6} 75 L${FORK.x + 2.6} 75 M${FORK.x - 2.6} 78 L${FORK.x + 2.6} 78`} stroke={P.ink} strokeWidth={1} strokeLinecap="round" />
      <circle cx={FORK.back.x} cy={FORK.back.y} r={2.8} fill={P.mint} {...ink} strokeWidth={LINE.detail} />
      <circle cx={FORK.front.x} cy={FORK.front.y} r={2.8} fill={P.mint} {...ink} strokeWidth={LINE.detail} />
      <g transform={`translate(${pouch.x} ${pouch.y}) rotate(${deg})`}>
        <path d="M-2.5 -6.5 Q-6 0 -2.5 6.5 L1 6.5 Q-1.6 0 1 -6.5 Z" fill={P.woodDeep} {...ink} strokeWidth={LINE.detail} />
      </g>
      {band(FORK.front, pouch, sag, pulled ? P.sun : P.tomato)}
      {loaded && <Duck x={pouch.x + 1.5} y={pouch.y - 5.5} s={0.25} rotate={deg + 40} />}
    </g>
  );
}

type Crew = { deco: Face; lina: Face; decoArms: [Pose, Pose]; linaArms: [Pose, Pose] };

function Rig({ crew, pouch, loaded, transform }: { crew: Crew; pouch: Pt; loaded: boolean; transform: string }) {
  return (
    <g transform={transform}>
      <WagonBack />
      <Kid who="deco" face={crew.deco} />
      <Kid who="lina" face={crew.lina} />
      <Slingshot pouch={pouch} loaded={loaded} />
      <WagonFront />
      <Arm who="deco" side={-1} pose={crew.decoArms[0]} />
      <Arm who="deco" side={1} pose={crew.decoArms[1]} />
      <Arm who="lina" side={-1} pose={crew.linaArms[0]} />
      <Arm who="lina" side={1} pose={crew.linaArms[1]} />
    </g>
  );
}

function Shoe({ x, y, s, rotate = 0 }: { x: number; y: number; s: number; rotate?: number }) {
  const w = LINE.mid / s;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s}) translate(-2.5 1)`} {...ink} strokeWidth={w}>
      <path d="M-17 -14 L-3 -14 L3 -4 Q13 -3 19 -1 Q24 1 23 7 L-17 7 Z" fill={P.tomato} />
      <path d="M-3 -14 L3 -4 L-6 -3 Z" fill={P.tomatoDeep} strokeWidth={w * 0.7} />
      <path d="M2 -6 L7 -9 M6 -3 L11 -6" stroke={P.white} strokeWidth={w * 0.85} />
      <path d="M-19 7 L24 7 L24 12 L-19 12 Z" fill={P.white} />
    </g>
  );
}

function Balloon({ x, y, s }: { x: number; y: number; s: number }) {
  const w = LINE.mid / s;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} {...ink} strokeWidth={w}>
      <path d="M0 15 L-3.5 20 L3.5 20 Z" fill={P.skyDeep} strokeWidth={w * 0.8} />
      <path d="M0 -17 Q13.5 -17 13.5 -2 Q13.5 12 0 15 Q-13.5 12 -13.5 -2 Q-13.5 -17 0 -17 Z" fill={P.sky} />
      <path d="M9 -10 Q12.5 1 4 12 Q11 3 9 -10 Z" fill={P.skyDeep} stroke="none" />
      <path d="M-7.5 -8 Q-6.5 -12.5 -2.5 -13.5" fill="none" stroke={P.white} strokeWidth={w * 1.2} />
    </g>
  );
}

function Tire({ x, y, s, rotate = 0 }: { x: number; y: number; s: number; rotate?: number }) {
  const w = LINE.mid / s;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} {...ink} strokeWidth={w}>
      <circle r={15} fill={P.inkSoft} />
      <circle r={7.5} fill={P.steel} strokeWidth={w * 0.7} />
      <circle r={2.6} fill={P.steelDeep} stroke="none" />
      <path d="M-10.5 -5.5 Q-7.5 -10.5 -1.5 -12" fill="none" stroke={P.plum500} strokeWidth={w * 1.1} />
    </g>
  );
}

function AmmoTile({ x, y, picked, children }: { x: number; y: number; picked: boolean; children: React.ReactNode }) {
  const lift = picked ? 2.5 : 0;
  return (
    <g>
      {picked && <rect x={x + 1.4} y={y + 1.4 - lift} width={24} height={22} rx={4.5} fill={P.ink} />}
      <rect x={x} y={y - lift} width={24} height={22} rx={4.5} fill={picked ? P.sun : P.paper} {...ink} strokeWidth={picked ? LINE.fg : LINE.bg} />
      <g transform={`translate(0 ${-lift})`}>{children}</g>
    </g>
  );
}

function along(from: Pt, via: Pt, to: Pt, start: number, end: number, gap: number): Pt[] {
  const out: Pt[] = [];
  let prev = arcPoint(from, via, to, start);
  let run = gap;
  for (let i = 1; i <= 400; i += 1) {
    const t = start + ((end - start) * i) / 400;
    const p = arcPoint(from, via, to, t);
    run += Math.sqrt((p.x - prev.x) ** 2 + (p.y - prev.y) ** 2);
    prev = p;
    if (run >= gap) {
      out.push(p);
      run = 0;
    }
  }
  return out;
}

function AimDots({ points, r0 = 1.3, r1 = 2.2 }: { points: Pt[]; r0?: number; r1?: number }) {
  return (
    <g>
      {points.map((p, i) => {
        const r = r0 + ((r1 - r0) * i) / Math.max(1, points.length - 1);
        return (
          <g key={`${p.x}-${p.y}`}>
            <circle cx={p.x} cy={p.y} r={r + 1.1} fill={P.ink} />
            <circle cx={p.x} cy={p.y} r={r} fill={P.tangerine} />
          </g>
        );
      })}
    </g>
  );
}

function Burst({ x, y, r, points = 11 }: { x: number; y: number; r: number; points?: number }) {
  const star = (outer: number, inner: number) =>
    Array.from({ length: points * 2 }, (_, i) => {
      const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 === 0 ? outer * (i % 4 === 0 ? 1 : 0.84) : inner;
      return `${i === 0 ? "M" : "L"}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`;
    }).join(" ") + " Z";
  return (
    <g>
      <path d={star(r, r * 0.6)} fill={P.sun} {...ink} strokeWidth={LINE.fg} />
      <path d={star(r * 0.62, r * 0.38)} fill={P.white} />
    </g>
  );
}

function Star({ x, y, r, rotate = 0 }: { x: number; y: number; r: number; rotate?: number }) {
  const d =
    Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 === 0 ? r : r * 0.48;
      return `${i === 0 ? "M" : "L"}${(Math.cos(a) * rr).toFixed(2)} ${(Math.sin(a) * rr).toFixed(2)}`;
    }).join(" ") + " Z";
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path d={d} fill={P.sun} {...ink} strokeWidth={LINE.fg} />
      <path d={`M${(-r * 0.32).toFixed(2)} ${(-r * 0.12).toFixed(2)} L${(-r * 0.12).toFixed(2)} ${(-r * 0.42).toFixed(2)}`} stroke={P.white} strokeWidth={1.4} strokeLinecap="round" />
    </g>
  );
}

const CHOOSE = { x: 14, y: -28, s: 1.3 };
const CHOOSE_AT = `translate(${CHOOSE.x} ${CHOOSE.y}) scale(${CHOOSE.s})`;

function ChoosePanel() {
  const duck = { x: CHOOSE.x + (PULL.x + 1.5) * CHOOSE.s, y: CHOOSE.y + (PULL.y - 5.5) * CHOOSE.s };
  const row = { x: 22, y: 6, gap: 29 };
  return (
    <svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden>
      <Outline />
      <g transform={CHOOSE_AT}>
        <Backdrop />
      </g>
      <Rig
        transform={CHOOSE_AT}
        crew={{ deco: "happy", lina: "normal", decoArms: [{ kind: "rim", x: 17 }, { kind: "rim", x: 35 }], linaArms: [{ kind: "rim", x: 48 }, { kind: "reach", to: PULL, bend: 3 }] }}
        pouch={PULL}
        loaded
      />
      <AmmoTile x={row.x} y={row.y} picked={false}>
        <Shoe x={row.x + 12} y={row.y + 11} s={0.4} rotate={-8} />
      </AmmoTile>
      <AmmoTile x={row.x + row.gap} y={row.y} picked={false}>
        <Balloon x={row.x + row.gap + 12} y={row.y + 10.5} s={0.46} />
      </AmmoTile>
      <AmmoTile x={row.x + row.gap * 2} y={row.y} picked={false}>
        <Tire x={row.x + row.gap * 2 + 12} y={row.y + 11} s={0.55} />
      </AmmoTile>
      <AmmoTile x={row.x + row.gap * 3} y={row.y} picked>
        <Duck x={row.x + row.gap * 3 + 12.5} y={row.y + 12} s={0.24} />
      </AmmoTile>
      <Sparkle4 x={duck.x + 15} y={duck.y - 9} r={4} fill={P.white} sw={1.3} />
      <Sparkle4 x={duck.x - 14} y={duck.y - 6} r={3} fill={P.sunPale} sw={1.2} />
    </svg>
  );
}

function SunGnome({ x, y, s, soaked = false }: { x: number; y: number; s: number; soaked?: boolean }) {
  const w = LINE.mid / s;
  return (
    <g>
      <g transform={`translate(${x} ${y}) scale(${s})`} {...ink} strokeWidth={w}>
        <path d="M-34 0 L-28 -30 M34 0 L28 -30" fill="none" stroke={P.ink} strokeWidth={w * 2.6} />
        <path d="M-34 0 L-28 -30 M34 0 L28 -30" fill="none" stroke={P.wood} strokeWidth={w * 1.2} />
        <path d="M-30 -92 L30 -92 L28 -26 L-28 -26 Z" fill={P.white} />
        <path d="M-18 -92 L-18 -26 L-6 -26 L-6 -92 Z M6 -92 L6 -26 L18 -26 L18 -92 Z" fill={P.mint} strokeWidth={w * 0.6} />
      </g>
      <Gnome x={x} y={y - 4 * s} s={s} shades shock={soaked} />
      <g transform={`translate(${x} ${y}) scale(${s})`} {...ink} strokeWidth={w}>
        <rect x={-40} y={-36} width={16} height={6} rx={2} fill={P.wood} />
        <rect x={24} y={-36} width={16} height={6} rx={2} fill={P.wood} />
      </g>
    </g>
  );
}

function Hedge({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const d = `M${x} ${y} Q${x - 2} ${y - h * 0.55} ${x + w * 0.22} ${y - h * 0.78} Q${x + w * 0.3} ${y - h * 1.02} ${x + w * 0.55} ${y - h * 0.95} Q${x + w * 0.85} ${y - h * 1.04} ${x + w * 0.9} ${y - h * 0.7} Q${x + w + 2} ${y - h * 0.5} ${x + w} ${y} Z`;
  return (
    <g>
      <path d={d} fill={P.leaf} {...ink} strokeWidth={LINE.mid} />
      <path d={`M${x + w * 0.62} ${y - h * 0.62} Q${x + w * 0.72} ${y - h * 0.72} ${x + w * 0.8} ${y - h * 0.6} M${x + w * 0.2} ${y - h * 0.4} Q${x + w * 0.3} ${y - h * 0.5} ${x + w * 0.38} ${y - h * 0.38}`} fill="none" stroke={P.leafDeep} strokeWidth={1.3} strokeLinecap="round" />
    </g>
  );
}

function Bucket({ x, y, rotate = 0, s = 1 }: { x: number; y: number; rotate?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} {...ink} strokeWidth={LINE.mid / s}>
      <path d="M-8 -6 L8 -6 L6 8 L-6 8 Z" fill={P.steel} />
      <path d="M3 -6 L8 -6 L6 8 L1.8 8 Z" fill={P.steelDeep} stroke="none" />
      <path d="M-7.2 0.5 L7.2 0.5" strokeWidth={LINE.detail * 0.8} />
      <ellipse cx={0} cy={-6} rx={8} ry={2.4} fill={P.skyDeep} strokeWidth={LINE.detail} />
    </g>
  );
}

function Rope({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={P.ink} strokeWidth={3.4} />
      <path d={d} stroke={P.cream3} strokeWidth={1.5} />
    </g>
  );
}

const CANOPY: [number, number, number][] = [
  [149, 3, 12],
  [164, -1, 16],
  [186, -3, 15],
  [203, 13, 15],
  [181, 19, 14],
  [159, 21, 12],
];

function Tree() {
  return (
    <g>
      <path d="M173 98 Q177 74 175 24 L187 24 Q185 74 191 98 Z" fill={P.wood} {...ink} strokeWidth={LINE.mid} />
      <path d="M183 32 Q182 70 186 96" fill="none" stroke={P.woodDeep} strokeWidth={2} strokeLinecap="round" />
      <path d="M177 34 Q160 21 131 17" fill="none" stroke={P.ink} strokeWidth={7} strokeLinecap="round" />
      <path d="M177 34 Q160 21 131 17" fill="none" stroke={P.wood} strokeWidth={3.6} strokeLinecap="round" />
      {CANOPY.map(([cx, cy, r]) => (
        <circle key={`o${cx}`} cx={cx} cy={cy} r={r} fill={P.leaf} stroke={P.ink} strokeWidth={LINE.mid * 2} />
      ))}
      {CANOPY.map(([cx, cy, r]) => (
        <circle key={`f${cx}`} cx={cx} cy={cy} r={r} fill={P.leaf} />
      ))}
      <path d="M150 17 Q158 22 166 18 M176 6 Q184 11 192 7 M174 25 Q181 29 188 25" fill="none" stroke={P.leafDeep} strokeWidth={1.4} strokeLinecap="round" />
    </g>
  );
}

function WideYard() {
  return (
    <g>
      <rect width="200" height="130" fill="#82d3f7" />
      <rect y="52" width="200" height="34" fill={P.skyPale} opacity={0.5} />
      <g>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
          return <path key={i} d={`M${(16 + Math.cos(a) * 9).toFixed(1)} ${(15 + Math.sin(a) * 9).toFixed(1)} L${(16 + Math.cos(a) * 12).toFixed(1)} ${(15 + Math.sin(a) * 12).toFixed(1)}`} stroke={P.sunDeep} strokeWidth={1.8} strokeLinecap="round" />;
        })}
        <circle cx="16" cy="15" r="6.2" fill={P.sun} {...ink} strokeWidth={LINE.bg} />
      </g>
      {Array.from({ length: 23 }, (_, i) => i * 9 - 4).map((px) => (
        <g key={px}>
          <path d={`M${px} 97 L${px} 86 L${px + 3.5} 81.5 L${px + 7} 86 L${px + 7} 97 Z`} fill={P.cream} {...ink} strokeWidth={LINE.bg * 0.85} />
          <path d={`M${px + 3.8} 82.2 L${px + 7} 86 L${px + 7} 97 L${px + 3.8} 97 Z`} fill={P.cream2} />
        </g>
      ))}
      <path d="M-3 88 L203 88 L203 90.4 L-3 90.4 Z M-3 92.6 L203 92.6 L203 95 L-3 95 Z" fill={P.wood} {...ink} strokeWidth={LINE.bg * 0.85} />
      <rect y="97" width="200" height="7" fill={P.lime} />
      <rect y="97" width="200" height="2.2" fill={P.limeDeep} opacity={0.45} />
      <path d="M0 97 L200 97 M0 104 L200 104" stroke={P.ink} strokeWidth={LINE.mid} />
      <rect y="104" width="200" height="26" fill="#d8a066" />
      <path d="M98 122 L110 122 M150 116 L162 116 M168 126 L176 126" stroke="#b97f45" strokeWidth={1.8} strokeLinecap="round" />
    </g>
  );
}

const OBSERVE = { x: 2, y: 60, s: 0.55 };

function ObservePanel() {
  const cut = { x: 136, y: 25 };
  const from = { x: OBSERVE.x + FORK.x * OBSERVE.s, y: OBSERVE.y + (FORK.back.y + 4) * OBSERVE.s };
  const dots = along(from, { x: 106, y: 6 }, cut, 0.05, 0.93, 6);
  const bucket = { x: 128, y: 44, rotate: 130 };
  return (
    <svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden>
      <Outline />
      <WideYard />
      <Tree />
      <Rope d={`M${cut.x} 18 L${cut.x} ${cut.y - 2.5}`} />
      <Hedge x={106} y={97} w={20} h={22} />
      <GroundShadow x={149} w={15} />
      <SunGnome x={149} y={97} s={0.42} soaked />
      <path d="M139.2 40.4 Q149 47 154.5 57.5 L143.5 59 Q139 52 127.4 54.5 Z" fill={P.sky} {...ink} strokeWidth={LINE.detail} />
      <path d="M143 47 Q147.5 51 149.5 55" fill="none" stroke={P.white} strokeWidth={1.2} strokeLinecap="round" />
      <path d="M139 59 Q137 62 139 63.5 Q141 62 139 59 Z M160 56 Q158 59 160 60.5 Q162 59 160 56 Z M158 64 Q156.5 66.5 158 67.6 Q159.5 66.5 158 64 Z" fill={P.sky} {...ink} strokeWidth={1} />
      <Bucket x={bucket.x} y={bucket.y} rotate={bucket.rotate} s={1.15} />
      <Rope d={`M139 39.5 Q141 33 ${cut.x + 1.5} ${cut.y + 3}`} />
      <path d="M118 30 L118 36 M113 34 L113 40" stroke={P.ink} strokeWidth={1.3} strokeLinecap="round" />
      <Sparkle4 x={cut.x + 0.5} y={cut.y + 0.3} r={3.6} fill={P.white} sw={1.2} />
      <Rig
        transform={`translate(${OBSERVE.x} ${OBSERVE.y}) scale(${OBSERVE.s})`}
        crew={{ deco: "wow", lina: "happy", decoArms: [{ kind: "rim", x: 17 }, { kind: "rim", x: 35 }], linaArms: [{ kind: "rim", x: 48 }, { kind: "reach", to: { x: 84, y: 58 }, bend: 3 }] }}
        pouch={REST}
        loaded={false}
      />
      <AimDots points={dots} />
      <path d="M143 24 L148.5 25.5 M142.5 29 L147 30" stroke={P.ink} strokeWidth={1.3} strokeLinecap="round" />
      <Shoe x={156} y={31} s={0.32} rotate={26} />
    </svg>
  );
}

function Arlindo({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(-75 -140)`} stroke={P.ink} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M18 140 Q20 104 50 96 L100 96 Q130 104 132 140 Z" fill={P.plum300} />
      <path d="M60 96 L75 120 L90 96" fill={P.white} strokeWidth={4} />
      <path d="M124 110 Q142 86 136 52" fill="none" strokeWidth={15} />
      <path d="M124 110 Q142 86 136 52" fill="none" stroke={P.plum300} strokeWidth={7} />
      <path d="M124 52 Q122 34 136 32 Q150 34 148 50 Q148 60 136 60 Q124 60 124 52 Z" fill={P.skinLight} />
      <path d="M128 40 L144 40 M128 47 L145 47" strokeWidth={3} />
      <ellipse cx="34" cy="62" rx="9" ry="12" fill={P.blush} />
      <ellipse cx="116" cy="62" rx="9" ry="12" fill={P.blush} />
      <path d="M34 56 Q32 14 75 12 Q118 14 116 56 Q118 96 75 98 Q32 96 34 56 Z" fill={P.blush} />
      <path d="M40 66 Q46 74 56 72 M110 66 Q104 74 94 72" stroke={P.tomato} strokeWidth={5} fill="none" />
      <path d="M30 56 Q24 36 38 30 Q36 44 42 50 Z M120 56 Q126 36 112 30 Q114 44 108 50 Z" fill="#e6e1d6" />
      <path d="M48 20 Q75 6 102 20" fill="none" stroke={P.white} strokeWidth={5} opacity={0.8} />
      <path d="M42 38 L68 54 M108 38 L82 54" strokeWidth={8} />
      <circle cx="58" cy="58" r="11" fill={P.white} strokeWidth={4} />
      <circle cx="92" cy="58" r="11" fill={P.white} strokeWidth={4} />
      <circle cx="60" cy="60" r="4" fill={P.ink} stroke="none" />
      <circle cx="90" cy="60" r="4" fill={P.ink} stroke="none" />
      <path d="M69 58 L81 58" strokeWidth={4} />
      <ellipse cx="75" cy="72" rx="8" ry="7" fill={P.blush} />
      <path d="M44 86 Q50 72 75 78 Q100 72 106 86 Q96 82 88 88 Q75 80 62 88 Q54 82 44 86 Z" fill="#e6e1d6" />
      <ellipse cx="75" cy="91" rx="9" ry="6" fill={P.ink} strokeWidth={3} />
    </g>
  );
}

const WIN = { x: 132, y: 12, w: 52, h: 40 };
const SAVE = { x: 0, y: 12, s: 0.88 };
const SAVE_AT = `translate(${SAVE.x} ${SAVE.y}) scale(${SAVE.s})`;

function SavePanel() {
  const hit = { x: 120, y: 82 };
  return (
    <svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden>
      <Outline />
      <defs>
        <clipPath id="des-window">
          <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} />
        </clipPath>
      </defs>
      <g transform={SAVE_AT}>
        <Backdrop />
      </g>
      <rect x={116} y={-4} width={90} height={101.5} fill="#f4c7c0" {...ink} strokeWidth={LINE.mid} />
      <path d="M117 20 L206 20 M117 44 L206 44 M117 68 L206 68 M117 92 L206 92" stroke="#dfa59c" strokeWidth={1.4} />
      <rect x={WIN.x - 4} y={WIN.y - 4} width={WIN.w + 8} height={WIN.h + 8} rx={2} fill={P.white} {...ink} strokeWidth={LINE.mid} />
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill={P.plum800} {...ink} strokeWidth={LINE.detail} />
      <g clipPath="url(#des-window)">
        <Arlindo x={WIN.x + WIN.w / 2 - 1} y={WIN.y + WIN.h + 10} s={0.36} />
      </g>
      <rect x={WIN.x - 7} y={WIN.y + WIN.h + 2} width={WIN.w + 14} height={5} rx={1.5} fill={P.wood} {...ink} strokeWidth={LINE.mid} />
      <path d={`M${hit.x - 4} 97 L${hit.x + 16} 97 L${hit.x + 13} 88 L${hit.x - 1} 88 Z`} fill={P.tangerineDeep} {...ink} strokeWidth={LINE.mid} />
      <rect x={hit.x - 3} y={85} width={18} height={4.5} rx={1.5} fill={P.tangerine} {...ink} strokeWidth={LINE.mid} />
      <path d={`M${hit.x + 4} 89.5 L${hit.x + 7} 93 L${hit.x + 5} 96.5`} fill="none" stroke={P.ink} strokeWidth={1.2} strokeLinecap="round" />
      <Burst x={hit.x + 6} y={73} r={13} />
      <Gnome x={hit.x + 34} y={88} s={0.5} rotate={52} shock />
      <path d="M150 58 Q156 52 162 54 M146 64 Q150 60 155 60" fill="none" stroke={P.ink} strokeWidth={1.3} strokeLinecap="round" />
      <path d={`M${hit.x - 3} 66 Q${hit.x - 6} 44 ${hit.x - 14} 37`} fill="none" stroke={P.ink} strokeWidth={1.4} strokeLinecap="round" strokeDasharray="3 3" />
      <Tire x={hit.x - 20} y={31} s={0.42} rotate={-20} />
      <Rig
        transform={SAVE_AT}
        crew={{
          deco: "happy",
          lina: "happy",
          decoArms: [{ kind: "fist", to: { x: 9, y: 56 }, bend: -3 }, { kind: "rim", x: 35 }],
          linaArms: [{ kind: "rim", x: 48 }, { kind: "fist", to: { x: 74, y: 54 }, bend: 3 }],
        }}
        pouch={REST}
        loaded={false}
      />
      <Star x={22} y={20} r={9} rotate={-12} />
      <Star x={45} y={14} r={11} />
      <Star x={68} y={20} r={9} rotate={12} />
      <g>
        <rect x={32} y={30} width={27} height={12} rx={6} fill={P.paper} {...ink} strokeWidth={LINE.mid} />
        <path d="M39.5 40 L39.5 36.4 M39.5 36.4 L37 32.8 M39.5 36.4 L42 32.8" fill="none" stroke={P.ink} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M39.5 40 L39.5 36.4 M39.5 36.4 L37 32.8 M39.5 36.4 L42 32.8" fill="none" stroke={P.wood} strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round" />
        <text x={50.5} y={39.6} textAnchor="middle" fontSize={8.5} fill={P.ink} style={display}>
          ×1
        </text>
      </g>
    </svg>
  );
}

export function DeadEndStreetHowToPanel({ step }: { step: 0 | 1 | 2 }) {
  if (step === 0) return <ChoosePanel />;
  if (step === 1) return <ObservePanel />;
  return <SavePanel />;
}
