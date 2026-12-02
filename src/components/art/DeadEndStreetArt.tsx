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

const ART = "/assets/dead-end-street";
const W = { fg: 1.35, mid: 1.05, bg: 0.8, fine: 0.6 };
const SKY = "#82d3f7";
const DIRT = "#d8a066";

type SpriteName = "arlindo-angry" | "bucket" | "duck" | "shoe" | "tire" | "balloon";

const SIZE: Record<SpriteName, [number, number]> = {
  "arlindo-angry": [150, 140],
  bucket: [66, 66],
  duck: [76, 68],
  shoe: [84, 50],
  tire: [84, 84],
  balloon: [70, 80],
};

function Sprite({ name, x, y, w, ox = 0.5, oy = 1, rotate = 0, flip = false }: { name: SpriteName; x: number; y: number; w: number; ox?: number; oy?: number; rotate?: number; flip?: boolean }) {
  const [w0, h0] = SIZE[name];
  const h = (w * h0) / w0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${flip ? -1 : 1} 1)`}>
      <image href={`${ART}/${name}.svg`} x={-w * ox} y={-h * oy} width={w} height={h} />
    </g>
  );
}

function Placed({ x, y, w, w0, h0, ox, oy, rotate, children }: { x: number; y: number; w: number; w0: number; h0: number; ox: number; oy: number; rotate: number; children: React.ReactNode }) {
  const s = w / w0;
  return <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s}) translate(${-w0 * ox} ${-h0 * oy})`}>{children}</g>;
}

function YardGnome({ x, y, w, line, ox = 0.5, rotate = 0 }: { x: number; y: number; w: number; line: number; ox?: number; rotate?: number }) {
  const o = line / (w / 66);
  return (
    <Placed x={x} y={y} w={w} w0={66} h0={102} ox={ox} oy={1} rotate={rotate}>
      <g {...ink} strokeWidth={o}>
        <path d="M12 98 L14 84 L28 84 L28 98 Z M38 98 L38 84 L52 84 L54 98 Z" fill={P.woodDeep} />
        <path d="M10 88 Q10 60 33 58 Q56 60 56 88 Z" fill={P.skyDeep} />
        <path d="M18 74 L48 74" />
        <rect x="29" y="70" width="8" height="8" fill={P.sun} strokeWidth={o * 0.75} />
        <path d="M14 46 Q14 72 33 76 Q52 72 52 46 Z" fill={P.white} />
        <circle cx="33" cy="42" r="14" fill={P.skinLight} />
        <circle cx="26" cy="40" r="2.6" fill={P.ink} stroke="none" />
        <circle cx="40" cy="40" r="2.6" fill={P.ink} stroke="none" />
        <circle cx="33" cy="48" r="5" fill={P.blush} />
        <path d="M14 36 L33 2 L52 36 Q33 30 14 36 Z" fill={P.tomato} />
        <path d="M24 22 Q30 14 34 8" stroke={P.blush} strokeWidth={3} fill="none" />
      </g>
    </Placed>
  );
}

function LoungerGnome({ x, y, w, line }: { x: number; y: number; w: number; line: number }) {
  const o = line / (w / 100);
  return (
    <Placed x={x} y={y} w={w} w0={100} h0={104} ox={0.5} oy={1} rotate={0}>
      <g {...ink} strokeWidth={o}>
        <path d="M22 86 L15 101 M78 86 L85 101" strokeWidth={o * 1.5} />
        <path d="M17 42 L83 42 L79 88 L21 88 Z" fill={P.mint} />
        <path d="M28 44 L27 86 M39 44 L38.5 86 M50 44 L50 86 M61 44 L61.5 86 M72 44 L73 86" stroke={P.white} strokeWidth={5} />
        <path d="M17 42 L83 42 L79 88 L21 88 Z" fill="none" />
        <path d="M14 36 L86 36 L86 44 L14 44 Z" fill={P.white} />
        <path d="M6 66 L28 66 L28 73 L6 73 Z M72 66 L94 66 L94 73 L72 73 Z" fill={P.white} />
        <path d="M30 86 Q30 60 50 58 Q70 60 70 86 Z" fill={P.skyDeep} />
        <path d="M34 62 Q22 62 16 66 L20 72 Q28 70 36 70 Z" fill={P.skyDeep} />
        <path d="M66 62 Q76 62 80 60 L82 66 Q74 70 64 70 Z" fill={P.skyDeep} />
        <circle cx="15" cy="67" r="4.5" fill={P.skinLight} />
        <path d="M79 50 L88 50 L86 66 L81 66 Z" fill={P.sun} />
        <path d="M86 50 L90 40" strokeWidth={o * 0.72} fill="none" />
        <circle cx="82" cy="62" r="4.5" fill={P.skinLight} />
        <path d="M34 80 L50 80" strokeWidth={o * 0.86} />
        <path d="M14 84 L86 84 L86 92 L14 92 Z" fill={P.white} />
        <path d="M34 84 L33 97 L47 97 L46 84 Z M54 84 L53 97 L67 97 L66 84 Z" fill={P.woodDeep} />
        <path d="M36 46 Q36 72 50 75 Q64 72 64 46 Z" fill={P.white} />
        <circle cx="50" cy="42" r="13" fill={P.skinLight} />
        <path d="M34 37 L50 2 L66 37 Q50 31 34 37 Z" fill={P.tomato} />
        <path d="M43 22 Q48 14 50 9" stroke={P.blush} strokeWidth={3} fill="none" />
        <path d="M38 40.5 L62 40.5" strokeWidth={o * 0.72} />
        <ellipse cx="44" cy="41.5" rx="5" ry="3.6" fill={P.ink} strokeWidth={o * 0.43} />
        <ellipse cx="56" cy="41.5" rx="5" ry="3.6" fill={P.ink} strokeWidth={o * 0.43} />
        <circle cx="50" cy="48.5" r="4" fill={P.blush} strokeWidth={o * 0.72} />
        <path d="M45 55 Q50 58 55 55" strokeWidth={o * 0.72} fill="none" />
      </g>
    </Placed>
  );
}

function RollingTire({ x, y, w, line, rotate = 0 }: { x: number; y: number; w: number; line: number; rotate?: number }) {
  const o = line / (w / 84);
  return (
    <Placed x={x} y={y} w={w} w0={84} h0={84} ox={0.5} oy={1} rotate={rotate}>
      <g {...ink} strokeWidth={o}>
        <circle cx="42" cy="42" r="38" fill={P.inkSoft} />
        <circle cx="42" cy="42" r="38" fill="none" strokeDasharray="7 9" strokeWidth={o * 1.6} />
        <circle cx="42" cy="42" r="20" fill={P.steel} />
        <circle cx="42" cy="42" r="8" fill={P.steelDeep} strokeWidth={o * 0.8} />
        <path d="M18 26 Q26 14 40 12" fill="none" stroke={P.plum600} strokeWidth={6} />
      </g>
    </Placed>
  );
}

function RewardStar({ x, y, w, line, rotate = 0 }: { x: number; y: number; w: number; line: number; rotate?: number }) {
  return (
    <Placed x={x} y={y} w={w} w0={36} h0={36} ox={0.5} oy={0.5} rotate={rotate}>
      <path d="M18 2 L22.5 12.5 L34 13.5 L25 21 L28 32.5 L18 26.5 L8 32.5 L11 21 L2 13.5 L13.5 12.5 Z" fill={P.sun} {...ink} strokeWidth={line / (w / 36)} />
    </Placed>
  );
}

function Yard({ grass }: { grass: number }) {
  const top = grass - 14;
  return (
    <g>
      <rect width="200" height="130" fill={SKY} />
      <rect y={top - 26} width="200" height="26" fill={P.skyPale} opacity={0.45} />
      {Array.from({ length: 24 }, (_, i) => i * 8.6 - 4).map((px) => (
        <g key={px}>
          <path d={`M${px} ${grass} L${px} ${top + 4} L${px + 3.3} ${top} L${px + 6.6} ${top + 4} L${px + 6.6} ${grass} Z`} fill={P.cream} {...ink} strokeWidth={W.bg} />
          <path d={`M${px + 3.6} ${top + 0.6} L${px + 6.6} ${top + 4} L${px + 6.6} ${grass} L${px + 3.6} ${grass} Z`} fill={P.cream2} />
        </g>
      ))}
      <path d={`M-2 ${top + 5.5} L202 ${top + 5.5} L202 ${top + 7.8} L-2 ${top + 7.8} Z M-2 ${top + 10} L202 ${top + 10} L202 ${top + 12.3} L-2 ${top + 12.3} Z`} fill={P.wood} {...ink} strokeWidth={W.bg} />
      <rect y={grass} width="200" height="7" fill={P.lime} />
      <rect y={grass} width="200" height="2" fill={P.limeDeep} opacity={0.4} />
      <path d={`M0 ${grass} L200 ${grass} M0 ${grass + 7} L200 ${grass + 7}`} stroke={P.ink} strokeWidth={W.mid} />
      <rect y={grass + 7} width="200" height={130 - grass} fill={DIRT} />
    </g>
  );
}

function Tube({ d, color, w, edge }: { d: string; color: string; w: number; edge: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={P.ink} strokeWidth={w + edge * 2} />
      <path d={d} stroke={color} strokeWidth={w} />
    </g>
  );
}

type Who = "deco" | "lina";
type Hand = { kind: "rim"; x: number } | { kind: "reach"; to: Pt; bend: number; open?: boolean } | { kind: "fist"; to: Pt; bend: number };
type Kids = { deco: Face; lina: Face; decoHands: [Hand, Hand]; linaHands: [Hand, Hand] };

const HEAD = { deco: { cx: 27, size: 38, top: -44.5 }, lina: { cx: 63, size: 36, top: -42 } };
const KIN = { deco: { skin: P.skinTan, shirt: P.sun }, lina: { skin: P.skinBrown, shirt: P.tangerine } };
const FORK2 = { x: 91, crotch: -15, base: 8, back: { x: 84, y: -31 }, front: { x: 98, y: -31 } };
const AT_REST: Pt = { x: 91, y: -25 };

function shoulderOf(who: Who, side: -1 | 1): Pt {
  const h = HEAD[who];
  return { x: h.cx + side * h.size * 0.29, y: h.top + h.size * 0.95 };
}

function Wagon({ k, part, handle = true }: { k: number; part: "back" | "front"; handle?: boolean }) {
  const lw = (v: number) => v / k;
  if (part === "back") {
    return (
      <g>
        <ellipse cx="50" cy="31.5" rx="56" ry="3.2" fill={P.ink} opacity={0.2} />
        {handle && (
          <g>
            <Tube d="M3 10 Q-12 11 -14 27" color={P.wood} w={lw(1.8)} edge={lw(W.mid * 0.85)} />
            <Tube d="M-17.5 27.5 L-10.5 26.5" color={P.woodDeep} w={lw(2)} edge={lw(W.mid * 0.85)} />
          </g>
        )}
        <path d="M5 -4.5 L95 -4.5 L100 0 L0 0 Z" fill={P.tomatoDeep} {...ink} strokeWidth={lw(W.mid)} />
      </g>
    );
  }
  return (
    <g {...ink}>
      <path d="M17 19 L22 24 L27 19 M73 19 L78 24 L83 19" fill="none" strokeWidth={lw(W.fine)} />
      <path d="M0 0 L100 0 L95 19 L5 19 Z" fill={P.tomato} strokeWidth={lw(W.fg)} />
      <path d="M2.6 13.5 L97.4 13.5 L95 19 L5 19 Z" fill={P.ink} opacity={0.14} stroke="none" />
      <rect x={-1.6} y={-1.8} width={103.2} height={4.4} rx={2} fill={P.tomato} strokeWidth={lw(W.mid)} />
      <path d="M3 0 L36 0" stroke={P.blush} strokeWidth={lw(1.1)} />
      <rect x={39} y={6} width={22} height={8} rx={2} fill={P.paper} strokeWidth={lw(W.fine)} />
      <text x={50} y={12.6} textAnchor="middle" fontSize={6.6} fill={P.ink} stroke="none" style={display}>
        404
      </text>
      <circle cx={7.5} cy={8} r={1.1} fill={P.steel} strokeWidth={lw(W.fine)} />
      <circle cx={92.5} cy={8} r={1.1} fill={P.steel} strokeWidth={lw(W.fine)} />
      {[22, 78].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={24} r={7.6} fill={P.ink} stroke="none" />
          <circle cx={cx} cy={24} r={4.1} fill={P.steel} strokeWidth={lw(W.fine)} />
          <circle cx={cx} cy={24} r={1.3} fill={P.steelDeep} stroke="none" />
          <path d={`M${cx - 5.2} ${20.6} Q${cx - 3.4} ${18} ${cx - 0.6} ${17.6}`} stroke={P.inkSoft} strokeWidth={lw(1)} fill="none" />
        </g>
      ))}
    </g>
  );
}

function kidLine(k: number) {
  return (5 * HEAD.deco.size * k) / 200;
}

function KidHead({ who, face }: { who: Who; face: Face }) {
  const h = HEAD[who];
  const Head = who === "deco" ? DecoHead : LinaHead;
  return (
    <svg x={h.cx - h.size / 2} y={h.top} width={h.size} height={h.size * 1.11} viewBox="0 0 200 222" overflow="visible">
      <Head face={face} />
    </svg>
  );
}

function KidHand({ who, side, hand, k }: { who: Who; side: -1 | 1; hand: Hand; k: number }) {
  const lw = (v: number) => v / k;
  const { skin, shirt } = KIN[who];
  if (hand.kind === "rim") {
    const x = hand.x;
    return (
      <g {...ink}>
        <path d={`M${x - 3.8} 1.6 L${x - 3.8} -1.4 Q${x - 3.8} -4.4 ${x} -4.4 Q${x + 3.8} -4.4 ${x + 3.8} -1.4 L${x + 3.8} 1.6 Q${x} 2.8 ${x - 3.8} 1.6 Z`} fill={skin} strokeWidth={lw(W.mid)} />
        <path d={`M${x - 1.3} -0.6 L${x - 1.3} 1.6 M${x + 1.3} -0.6 L${x + 1.3} 1.6`} strokeWidth={lw(W.fine)} />
      </g>
    );
  }
  const from = shoulderOf(who, side);
  const to = hand.to;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  const via = { x: (from.x + to.x) / 2 - (dy / len) * hand.bend, y: (from.y + to.y) / 2 + (dx / len) * hand.bend };
  const elbow = arcPoint(from, via, to, 0.5);
  const cuff = arcPoint(from, via, to, 0.3);
  const arm = `M${from.x} ${from.y} Q${via.x} ${via.y} ${to.x} ${to.y}`;
  const sleeve = `M${from.x} ${from.y} Q${((from.x + elbow.x) / 2 + (via.x - elbow.x) * 0.25).toFixed(2)} ${((from.y + elbow.y) / 2 + (via.y - elbow.y) * 0.25).toFixed(2)} ${cuff.x} ${cuff.y}`;
  const r = hand.kind === "fist" ? 2.9 : 2.6;
  return (
    <g>
      <Tube d={arm} color={skin} w={3} edge={lw(W.mid * 0.8)} />
      <Tube d={sleeve} color={shirt} w={4.4} edge={lw(W.mid * 0.8)} />
      <circle cx={to.x} cy={to.y} r={r} fill={skin} {...ink} strokeWidth={lw(W.mid * 0.8)} />
      {hand.kind === "fist" && <path d={`M${to.x - 1.5} ${to.y - 0.9} L${to.x + 1.5} ${to.y - 0.9} M${to.x - 1.5} ${to.y + 0.9} L${to.x + 1.5} ${to.y + 0.9}`} {...ink} strokeWidth={lw(W.fine * 0.9)} />}
    </g>
  );
}

function Slingshot({ k, pouch, load }: { k: number; pouch: Pt; load?: SpriteName }) {
  const lw = (v: number) => v / k;
  const edge = lw(W.mid * 0.75);
  const pulled = pouch.y > AT_REST.y + 3;
  const sag = pulled ? 0.6 : 2.4;
  const band = (tip: Pt, color: string) => <Tube d={`M${tip.x} ${tip.y} Q${(tip.x + pouch.x) / 2} ${(tip.y + pouch.y) / 2 + sag} ${pouch.x} ${pouch.y}`} color={color} w={1.1} edge={lw(0.55)} />;
  const mid = { x: (FORK2.back.x + FORK2.front.x) / 2, y: FORK2.back.y };
  const deg = Math.round((Math.atan2(mid.y - pouch.y, mid.x - pouch.x) * 180) / Math.PI);
  return (
    <g>
      <Tube d={`M${FORK2.x} ${FORK2.base} L${FORK2.x} ${FORK2.crotch} L${FORK2.back.x} ${FORK2.back.y}`} color={P.wood} w={2.5} edge={edge} />
      {band(FORK2.back, P.tomatoDeep)}
      <Tube d={`M${FORK2.x} ${FORK2.crotch} L${FORK2.front.x} ${FORK2.front.y}`} color={P.woodDeep} w={2.5} edge={edge} />
      <path d={`M${FORK2.x - 1.2} ${FORK2.crotch + 4} L${FORK2.x + 1.2} ${FORK2.crotch + 4}`} stroke={P.woodDark} strokeWidth={lw(0.5)} strokeLinecap="round" />
      {[FORK2.back, FORK2.front].map((t) => (
        <circle key={t.x} cx={t.x} cy={t.y} r={1.7} fill={P.mint} {...ink} strokeWidth={lw(W.fine)} />
      ))}
      <g transform={`translate(${pouch.x} ${pouch.y}) rotate(${deg})`}>
        <path d="M-1.6 -3.6 Q-3.8 0 -1.6 3.6 L0.8 3.6 Q-0.8 0 0.8 -3.6 Z" fill={P.woodDeep} {...ink} strokeWidth={lw(W.fine)} />
      </g>
      {load && <Sprite name={load} x={pouch.x + 4} y={pouch.y + 1.4} w={15} rotate={deg + 18} />}
      {band(FORK2.front, pulled ? P.sun : P.tomato)}
    </g>
  );
}

function Clamp({ k }: { k: number }) {
  const lw = (v: number) => v / k;
  return (
    <g {...ink}>
      <rect x={FORK2.x - 3.4} y={-3} width={6.8} height={7.4} rx={1.2} fill={P.steel} strokeWidth={lw(W.mid * 0.85)} />
      <path d={`M${FORK2.x - 3.4} 0.7 L${FORK2.x + 3.4} 0.7`} strokeWidth={lw(W.fine * 0.8)} />
      <circle cx={FORK2.x} cy={2.6} r={0.7} fill={P.steelDeep} stroke="none" />
    </g>
  );
}

function Rig({ x, y, k, kids, pouch, load, handle = true }: { x: number; y: number; k: number; kids: Kids; pouch: Pt; load?: SpriteName; handle?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <Wagon k={k} part="back" handle={handle} />
      <KidHead who="deco" face={kids.deco} />
      <KidHead who="lina" face={kids.lina} />
      <Slingshot k={k} pouch={pouch} load={load} />
      <Wagon k={k} part="front" />
      <Clamp k={k} />
      <KidHand who="deco" side={-1} hand={kids.decoHands[0]} k={k} />
      <KidHand who="deco" side={1} hand={kids.decoHands[1]} k={k} />
      <KidHand who="lina" side={-1} hand={kids.linaHands[0]} k={k} />
      <KidHand who="lina" side={1} hand={kids.linaHands[1]} k={k} />
    </g>
  );
}

function rigPoint(at: { x: number; y: number; k: number }, p: Pt): Pt {
  return { x: at.x + p.x * at.k, y: at.y + p.y * at.k };
}

function Trail({ from, via, to }: { from: Pt; via: Pt; to: Pt }) {
  const d = `M${from.x} ${from.y} Q${via.x} ${via.y} ${to.x} ${to.y}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={P.ink} strokeWidth={2.6} strokeDasharray="2.6 4.2" />
      <path d={d} stroke={P.white} strokeWidth={1.2} strokeDasharray="2.6 4.2" />
    </g>
  );
}

function Whoosh({ d }: { d: string }) {
  return <path d={d} fill="none" stroke={P.ink} strokeWidth={W.fine * 1.4} strokeLinecap="round" />;
}

function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M30 60 Q28 44 46 44 Q52 30 68 36 Q80 26 92 40 Q108 40 104 58 Z" fill={P.white} {...ink} strokeWidth={W.bg / s} />
      <path d="M36 57 Q60 52 98 55" fill="none" stroke={P.skyPale} strokeWidth={1.6 / s} strokeLinecap="round" />
    </g>
  );
}

function AmmoBox({ x, ground }: { x: number; ground: number }) {
  const top = ground - 11;
  return (
    <g>
      <ellipse cx={x + 17} cy={ground + 0.6} rx={21} ry={2.2} fill={P.ink} opacity={0.2} />
      <path d={`M${x + 30} ${top + 1} Q${x + 34} ${top - 16} ${x + 30} ${top - 33}`} fill="none" stroke={P.ink} strokeWidth={W.fine} strokeLinecap="round" />
      <Sprite name="balloon" x={x + 30} y={top - 31} w={17} />
      <path d={`M${x + 1.5} ${top} L${x + 32.5} ${top} L${x + 31} ${top - 3.2} L${x + 3} ${top - 3.2} Z`} fill={P.woodDark} {...ink} strokeWidth={W.mid} />
      <Sprite name="tire" x={x + 10.5} y={top + 3} w={19} />
      <Sprite name="shoe" x={x + 23.5} y={top + 0.6} w={19} rotate={-10} />
      <path d={`M${x} ${top} L${x + 34} ${top} L${x + 33} ${ground} L${x + 1} ${ground} Z`} fill={P.wood} {...ink} strokeWidth={W.mid} />
      <path d={`M${x + 0.5} ${top + 5.5} L${x + 33.5} ${top + 5.5}`} stroke={P.ink} strokeWidth={W.fine} />
      <path d={`M${x + 4} ${top + 2.8} L${x + 13} ${top + 2.8} M${x + 19} ${top + 8.4} L${x + 29} ${top + 8.4}`} stroke={P.woodDeep} strokeWidth={0.9} strokeLinecap="round" />
    </g>
  );
}

const CHOOSE_AT = { x: 7, y: 82.6, k: 1.3 };

function ChoosePanel() {
  const at = CHOOSE_AT;
  const pull: Pt = { x: 79, y: -21 };
  const duck = rigPoint(at, pull);
  return (
    <svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden>
      <Yard grass={93} />
      <Cloud x={92} y={-14} s={0.42} />
      <AmmoBox x={158} ground={120} />
      <Rig
        x={at.x}
        y={at.y}
        k={at.k}
        handle={false}
        kids={{ deco: "happy", lina: "normal", decoHands: [{ kind: "rim", x: 17 }, { kind: "rim", x: 37 }], linaHands: [{ kind: "rim", x: 53 }, { kind: "reach", to: pull, bend: -5 }] }}
        pouch={pull}
        load="duck"
      />
      <Sparkle4 x={duck.x + 13} y={duck.y - 13} r={3.4} fill={P.white} sw={W.fine * 1.2} />
      <Sparkle4 x={duck.x - 4} y={duck.y - 17} r={2.4} fill={P.sunPale} sw={W.fine * 1.2} />
    </svg>
  );
}

function Hook({ x, top, ground }: { x: number; top: number; ground: number }) {
  const d = `M${x} ${ground} L${x} ${top + 9} Q${x} ${top} ${x - 9} ${top} Q${x - 17} ${top} ${x - 17} ${top + 6}`;
  return (
    <g>
      <Tube d={d} color={P.steelDeep} w={2.2} edge={W.mid * 0.8} />
      <path d={`M${x - 5} ${ground} L${x + 5} ${ground}`} stroke={P.ink} strokeWidth={W.mid} strokeLinecap="round" />
    </g>
  );
}

function Rope({ d }: { d: string }) {
  return <Tube d={d} color={P.cream3} w={1.1} edge={0.55} />;
}

function Splash({ x, y }: { x: number; y: number }) {
  return (
    <g {...ink}>
      <path d={`M${x - 4} ${y} Q${x - 6} ${y + 8} ${x - 9} ${y + 15} Q${x - 4} ${y + 13} ${x} ${y + 17} Q${x + 4} ${y + 13} ${x + 9} ${y + 15} Q${x + 6} ${y + 8} ${x + 4} ${y} Z`} fill={P.sky} strokeWidth={W.fine} />
      <path d={`M${x - 1.2} ${y + 2} Q${x - 2} ${y + 7} ${x - 3.4} ${y + 11}`} fill="none" stroke={P.white} strokeWidth={0.9} />
      {[
        [-13, 12],
        [13, 11],
        [-10, 20],
        [11, 21],
      ].map(([dx, dy]) => (
        <path key={`${dx}`} d={`M${x + dx} ${y + dy - 2.6} Q${x + dx - 1.6} ${y + dy} ${x + dx} ${y + dy + 0.9} Q${x + dx + 1.6} ${y + dy} ${x + dx} ${y + dy - 2.6} Z`} fill={P.sky} strokeWidth={W.fine * 0.85} />
      ))}
    </g>
  );
}

const OBSERVE_AT = { x: 5, y: 88, k: 1.0 };

function ObservePanel() {
  const at = OBSERVE_AT;
  const hook = { x: 186, top: 10 };
  const ring = { x: hook.x - 17, y: hook.top + 6 };
  const cut = { x: ring.x, y: ring.y + 5 };
  const tip = rigPoint(at, { x: 91, y: -30 });
  const bucket = { x: 166, y: 41, w: 22, rotate: 162 };
  const mouth = { x: bucket.x + (bucket.w / 2) * Math.sin((bucket.rotate * Math.PI) / 180), y: bucket.y - (bucket.w / 2) * Math.cos((bucket.rotate * Math.PI) / 180) };
  return (
    <svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden>
      <Yard grass={100} />
      <Hook x={hook.x} top={hook.top} ground={104} />
      <ellipse cx={166} cy={105} rx={23} ry={2.2} fill={P.ink} opacity={0.2} />
      <LoungerGnome x={166} y={105.5} w={46} line={kidLine(OBSERVE_AT.k)} />
      <Rope d={`M${ring.x} ${ring.y} L${cut.x} ${cut.y - 3}`} />
      <Splash x={mouth.x - 0.5} y={mouth.y - 1} />
      <Sprite name="bucket" x={bucket.x} y={bucket.y} w={bucket.w} oy={0.5} rotate={bucket.rotate} />
      <Rig
        x={at.x}
        y={at.y}
        k={at.k}
        kids={{ deco: "wow", lina: "happy", decoHands: [{ kind: "fist", to: { x: 5, y: -45 }, bend: 7 }, { kind: "rim", x: 37 }], linaHands: [{ kind: "rim", x: 53 }, { kind: "rim", x: 73 }] }}
        pouch={AT_REST}
      />
      <Trail from={{ x: tip.x + 3, y: tip.y - 4 }} via={{ x: 122, y: -8 }} to={{ x: cut.x - 7, y: cut.y - 4 }} />
      <Sprite name="shoe" x={cut.x + 3} y={cut.y + 0.5} w={13} oy={0.5} rotate={22} />
      <Sparkle4 x={cut.x - 2} y={cut.y - 6} r={3.4} fill={P.white} sw={W.fine * 1.2} />
    </svg>
  );
}

const WIN = { x: 152, y: 14, w: 40, h: 33 };
const SAVE_AT = { x: 0, y: 92, k: 0.74 };

function SavePanel() {
  const at = SAVE_AT;
  const ground = 104;
  return (
    <svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden>
      <defs>
        <clipPath id="des-window">
          <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} />
        </clipPath>
      </defs>
      <Yard grass={100} />
      <rect x={144} y={-2} width={58} height={88} fill="#f4c7c0" {...ink} strokeWidth={W.bg} />
      <path d="M145 10 L202 10 M145 28 L202 28 M145 46 L202 46 M145 64 L202 64" stroke="#dfa59c" strokeWidth={0.9} />
      <rect x={WIN.x - 3} y={WIN.y - 3} width={WIN.w + 6} height={WIN.h + 6} rx={1.2} fill={P.white} {...ink} strokeWidth={W.mid} />
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill={P.plum800} {...ink} strokeWidth={W.fine} />
      <g clipPath="url(#des-window)">
        <Sprite name="arlindo-angry" x={WIN.x + WIN.w / 2 + 1} y={WIN.y + WIN.h + 6} w={46} />
      </g>
      <rect x={WIN.x - 5} y={WIN.y + WIN.h + 2} width={WIN.w + 10} height={4} rx={1.2} fill={P.wood} {...ink} strokeWidth={W.mid} />
      <ellipse cx={134} cy={ground + 1} rx={44} ry={2.2} fill={P.ink} opacity={0.18} />
      <YardGnome x={178} y={ground} w={22} ox={0.84} rotate={8} line={kidLine(at.k)} />
      <YardGnome x={149} y={ground} w={22} ox={0.86} rotate={30} line={kidLine(at.k)} />
      <YardGnome x={120} y={ground - 2} w={22} ox={0.9} rotate={66} line={kidLine(at.k)} />
      <RollingTire x={97} y={ground + 0.6} w={22} rotate={-30} line={kidLine(at.k)} />
      <Whoosh d="M81 92 L71 92 M83 97.6 L69 97.6 M81 86.6 L74 86.6" />
      <Rig
        x={at.x}
        y={at.y}
        k={at.k}
        kids={{
          deco: "happy",
          lina: "happy",
          decoHands: [{ kind: "fist", to: { x: 5, y: -45 }, bend: 7 }, { kind: "rim", x: 37 }],
          linaHands: [{ kind: "rim", x: 53 }, { kind: "fist", to: { x: 82, y: -44 }, bend: -7 }],
        }}
        pouch={AT_REST}
      />
      <RewardStar x={64} y={30} w={15} rotate={-12} line={W.mid} />
      <RewardStar x={83} y={23} w={18} line={W.mid} />
      <RewardStar x={102} y={30} w={15} rotate={12} line={W.mid} />
    </svg>
  );
}

export function DeadEndStreetHowToPanel({ step }: { step: 0 | 1 | 2 }) {
  if (step === 0) return <ChoosePanel />;
  if (step === 1) return <ObservePanel />;
  return <SavePanel />;
}
