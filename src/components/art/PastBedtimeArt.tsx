import type React from "react";
import { useId } from "react";
import { Figure } from "@/characters/canon/Figure";
import { BEDTIME_BRUNO, BEDTIME_FRAME, BEDTIME_GRANDMA, BEDTIME_OUTFIT, BEDTIME_SCENES, flashlightLens, GRANDMA_SCENES } from "@/characters/sprites/pastBedtime";
import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { P } from "@/lib/palette";

const ART = "/assets/past-bedtime";
const display = { fontFamily: "var(--font-luckiest)" };
const hand = { fontFamily: "var(--font-patrick)" };

const N = {
  night: "#241e45",
  nightDeep: "#16122c",
  wall: "#3d4b6e",
  stripe: "#46577c",
  floor: "#6b4a3a",
  floorDeep: "#553a2e",
  plank: "#4a3127",
  beam: "#ffe39a",
  moon: "#9db7ff",
  creak: "#b48ce8",
};

const SIZES = {
  "dad-head-sleep": [140, 160, 5],
  "dog-sleep": [100, 62, 3],
  "cat-idle": [96, 90, 3.2],
  "clock-body": [80, 92, 3],
  "clock-bird": [28, 28, 2.5],
  "prop-vcr-1x1": [100, 96, 3],
  "prop-tv-1x1": [100, 146, 3],
  "window-curtain-160x90": [184, 114, 2.5],
  "door-plain-88x170": [102, 179, 2.5],
  "frame-0-80x75": [88, 83, 2.5],
  "frame-1-60x55": [68, 63, 2.5],
  "frame-3-60x50": [68, 58, 2.5],
  "calendar-50x58": [58, 70, 2],
  "crookedFrame": [68, 60, 2.2],
  "plates": [96, 46, 2.2],
} as const;

type SpriteName = keyof typeof SIZES;

const COVER_LINE = 2.4;
const CARD_LINE = 1.25;
const CAST_LINE = 2.4;

const r1 = (n: number) => Math.round(n * 10) / 10;

function Outlined({ grow, children }: { grow: number; children: React.ReactNode }) {
  const id = useId().replace(/:/g, "");
  if (grow < 0.05) return <>{children}</>;
  return (
    <>
      <defs>
        <filter id={`edge${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={r1(grow * 10) / 10} result="grown" />
          <feFlood floodColor={P.ink} />
          <feComposite in2="grown" operator="in" result="edge" />
          <feMerge>
            <feMergeNode in="edge" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#edge${id})`}>{children}</g>
    </>
  );
}

function Sprite({ name, cx, base, w, line, flip = false, turn = 0 }: { name: SpriteName; cx: number; base: number; w: number; line: number; flip?: boolean; turn?: number }) {
  const [vw, vh, own] = SIZES[name];
  const h = r1((w * vh) / vw);
  const x = r1(cx - w / 2);
  const y = r1(base - h);
  const transform = [turn ? `rotate(${turn} ${r1(cx)} ${r1(y + h / 2)})` : "", flip ? `translate(${r1(cx * 2)} 0) scale(-1 1)` : ""].filter(Boolean).join(" ");
  return (
    <Outlined grow={line - (own * w) / vw}>
      <image href={`${ART}/${name}.svg`} x={x} y={y} width={w} height={h} transform={transform || undefined} />
    </Outlined>
  );
}

function Bruno({ scene, cx, base, w, line }: { scene: keyof typeof BEDTIME_SCENES; cx: number; base: number; w: number; line: number }) {
  const f = BEDTIME_FRAME;
  const k = w / f.w;
  const height = 200 * f.unit * k;
  const { pose, expression } = BEDTIME_SCENES[scene];
  return (
    <Outlined grow={line - (3 * height) / 200}>
      <Figure model={BEDTIME_BRUNO} pose={pose} outfit={BEDTIME_OUTFIT} expression={expression} x={r1(cx + (f.ground[0] - f.x - f.w / 2) * k)} y={r1(base - (f.y + f.h - f.ground[1]) * k)} height={height} />
    </Outlined>
  );
}

type GrandmaSpot = { scene: keyof typeof GRANDMA_SCENES; x: number; y: number; k: number };

function Grandma({ scene, x, y, k, line }: GrandmaSpot & { line: number }) {
  const { pose, expression } = GRANDMA_SCENES[scene];
  return (
    <Outlined grow={line - 3 * k}>
      <Figure model={BEDTIME_GRANDMA} pose={pose} expression={expression} x={x} y={y} height={BEDTIME_GRANDMA.height * k} />
    </Outlined>
  );
}

function lensAt({ scene, x, y, k }: GrandmaSpot) {
  const [lx, ly] = flashlightLens(GRANDMA_SCENES[scene].pose);
  return [r1(x + lx * k), r1(y + ly * k)] as const;
}

function beamFrom([lx, ly]: readonly [number, number], far: string, [dx, dy]: readonly [number, number] = [0.5, 4]) {
  return `${r1(lx - dx)},${r1(ly - dy)} ${far} ${r1(lx + dx)},${r1(ly + dy)}`;
}

const COVER_GRANDMA: GrandmaSpot = { scene: "cover", x: 58, y: 234, k: 0.66 };
const CARD_GRANDMA: GrandmaSpot = { scene: "cardPlan", x: 112, y: 101, k: 0.26 };
const CAST_GRANDMA: GrandmaSpot = { scene: "castIntro", x: 69, y: 168, k: 0.42 };

type RoomColors = { wall: string; stripe: string; floor: string; plank: string };

const NIGHT_ROOM: RoomColors = { wall: N.wall, stripe: N.stripe, floor: N.floor, plank: N.plank };
const COVER_ROOM: RoomColors = { wall: "#2c3a82", stripe: "#34449a", floor: "#8a5436", plank: "#673b26" };

function Room({ width, height, floorY, line, colors = NIGHT_ROOM, plank = 12, board = 44, children }: { width: number; height: number; floorY: number; line: number; colors?: RoomColors; plank?: number; board?: number; children?: React.ReactNode }) {
  const stripes = Array.from({ length: Math.ceil(width / 16) }, (_, i) => i * 16 + 8);
  const planks = Array.from({ length: Math.ceil((height - floorY) / plank) }, (_, i) => floorY + plank + i * plank);
  return (
    <g>
      <rect width={width} height={height} fill={colors.wall} />
      {stripes.map((x) => (
        <path key={x} d={`M${x} 0 L${x} ${floorY}`} stroke={colors.stripe} strokeWidth={5} />
      ))}
      {children}
      <rect y={floorY} width={width} height={height - floorY} fill={colors.floor} />
      {planks.map((y, i) => (
        <g key={y}>
          <path d={`M0 ${y} L${width} ${y}`} stroke={colors.plank} strokeWidth={1.6} />
          {Array.from({ length: Math.ceil(width / board) + 1 }, (_, k) => (
            <path key={k} d={`M${r1(k * board + (i % 2) * board * 0.5)} ${y - plank} L${r1(k * board + (i % 2) * board * 0.5)} ${y}`} stroke={colors.plank} strokeWidth={1.2} />
          ))}
        </g>
      ))}
      <path d={`M0 ${floorY} L${width} ${floorY}`} stroke={P.ink} strokeWidth={line} />
    </g>
  );
}

function Dark({ width, height, cx, cy }: { width: number; height: number; cx: number; cy: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <>
      <defs>
        <radialGradient id={`dark${id}`} cx={cx / width} cy={cy / height} r={0.75}>
          <stop offset="0.45" stopColor={N.nightDeep} stopOpacity={0} />
          <stop offset="1" stopColor={N.nightDeep} stopOpacity={0.6} />
        </radialGradient>
      </defs>
      <rect width={width} height={height} fill={`url(#dark${id})`} pointerEvents="none" />
    </>
  );
}

function Beam({ points, spot }: { points: string; spot?: { cx: number; cy: number; rx: number; ry: number } }) {
  return (
    <g>
      <polygon points={points} fill={N.beam} opacity={0.38} />
      {spot && <ellipse cx={spot.cx} cy={spot.cy} rx={spot.rx} ry={spot.ry} fill={N.beam} opacity={0.42} />}
    </g>
  );
}

function Zzz({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g style={display} fill={N.moon} stroke={P.ink} strokeWidth={size * 0.14} paintOrder="stroke">
      <text x={x} y={y} fontSize={size * 0.7}>
        z
      </text>
      <text x={x + size * 0.5} y={y - size * 0.55} fontSize={size}>
        Z
      </text>
    </g>
  );
}

function Star({ x, y, r, line, fill = P.sun, rotate = 0 }: { x: number; y: number; r: number; line: number; fill?: string; rotate?: number }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.48;
    return `${r1(x + Math.cos(a) * rr)},${r1(y + Math.sin(a) * rr)}`;
  }).join(" ");
  return <polygon points={pts} fill={fill} stroke={P.ink} strokeWidth={line} strokeLinejoin="round" transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined} />;
}

function Twinkle({ x, y, r }: { x: number; y: number; r: number }) {
  return <path d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`} fill={P.sunPale} />;
}

function Shout({ x, y, text, size, color, rotate = 0 }: { x: number; y: number; text: string; size: number; color: string; rotate?: number }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={size} fill={color} stroke={P.ink} strokeWidth={size * 0.22} paintOrder="stroke" strokeLinejoin="round" style={display} transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}>
      {text}
    </text>
  );
}

function Glow({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color} opacity={0.18} />
      <circle cx={x} cy={y} r={r * 0.55} fill={color} opacity={0.22} />
    </g>
  );
}

function Halo({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <>
      <defs>
        <radialGradient id={`halo${id}`}>
          <stop offset="0.35" stopColor={color} stopOpacity={0.4} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#halo${id})`} />
    </>
  );
}

type Step = { x: number; y: number; label?: string };

function Footprints({ steps, line, fade = true }: { steps: Step[]; line: number; fade?: boolean }) {
  return (
    <g>
      {steps.map((s, i) => (
        <g key={i}>
          <ellipse cx={s.x} cy={s.y} rx={6} ry={2.6} fill={P.sun} stroke={P.ink} strokeWidth={line} opacity={fade ? 1 - i * 0.12 : 1} />
          <text x={s.x} y={s.y - 5} textAnchor="middle" fontSize={8.5} fill={P.sunPale} stroke={P.ink} strokeWidth={1.6} paintOrder="stroke" style={hand}>
            {s.label ?? i + 1}
          </text>
        </g>
      ))}
    </g>
  );
}

function Route({ steps }: { steps: Step[] }) {
  return <path d={`M${steps.map((s) => `${s.x} ${s.y}`).join(" L")}`} fill="none" stroke={P.sunPale} strokeWidth={1.1} strokeDasharray="1.5 3" strokeLinecap="round" opacity={0.7} />;
}

function Shadow({ x, y, rx, ry }: { x: number; y: number; rx: number; ry?: number }) {
  return <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx * 0.22} fill={N.nightDeep} opacity={0.45} />;
}

type Pool = { cx: number; cy: number; rx: number; ry: number };

function LightCone({ from: [lx, ly], pool }: { from: readonly [number, number]; pool: Pool }) {
  const id = useId().replace(/:/g, "");
  const pts = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    return [pool.cx + Math.cos(a) * pool.rx, pool.cy + Math.sin(a) * pool.ry] as const;
  });
  const angles = pts.map(([x, y]) => Math.atan2(y - ly, x - lx));
  const lo = pts[angles.indexOf(Math.min(...angles))];
  const hi = pts[angles.indexOf(Math.max(...angles))];
  return (
    <g>
      <defs>
        <linearGradient id={`cone${id}`} gradientUnits="userSpaceOnUse" x1={lx} y1={ly} x2={pool.cx} y2={pool.cy}>
          <stop offset="0" stopColor={N.beam} stopOpacity={0.62} />
          <stop offset="1" stopColor={N.beam} stopOpacity={0.22} />
        </linearGradient>
        <radialGradient id={`pool${id}`}>
          <stop offset="0" stopColor={N.beam} stopOpacity={0.7} />
          <stop offset="1" stopColor={N.beam} stopOpacity={0.3} />
        </radialGradient>
      </defs>
      <polygon points={`${r1(lx)},${r1(ly)} ${r1(lo[0])},${r1(lo[1])} ${r1(hi[0])},${r1(hi[1])}`} fill={`url(#cone${id})`} />
      <ellipse cx={pool.cx} cy={pool.cy} rx={pool.rx} ry={pool.ry} fill={`url(#pool${id})`} />
    </g>
  );
}

function FlatCone({ from: [lx, ly], pool }: { from: readonly [number, number]; pool: Pool }) {
  const edge = (rx: number, ry: number) => {
    const pts = Array.from({ length: 48 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2;
      return [pool.cx + Math.cos(a) * rx, pool.cy + Math.sin(a) * ry] as const;
    });
    const angles = pts.map(([x, y]) => Math.atan2(y - ly, x - lx));
    const lo = pts[angles.indexOf(Math.min(...angles))];
    const hi = pts[angles.indexOf(Math.max(...angles))];
    return `${r1(lx)},${r1(ly)} ${r1(lo[0])},${r1(lo[1])} ${r1(hi[0])},${r1(hi[1])}`;
  };
  return (
    <g pointerEvents="none">
      <polygon points={edge(pool.rx, pool.ry)} fill={N.beam} opacity={0.3} />
      <polygon points={edge(pool.rx * 0.55, pool.ry * 0.55)} fill={N.beam} opacity={0.22} />
      <ellipse cx={pool.cx} cy={pool.cy} rx={pool.rx} ry={pool.ry} fill={N.beam} opacity={0.42} />
      <ellipse cx={pool.cx} cy={pool.cy} rx={r1(pool.rx * 0.6)} ry={r1(pool.ry * 0.6)} fill={N.beam} opacity={0.4} />
    </g>
  );
}

function ClockHands({ cx, base, w, line }: { cx: number; base: number; w: number; line: number }) {
  const k = w / 80;
  const fx = cx;
  const fy = base - (40 - 12) * k;
  return (
    <g stroke={P.ink} strokeLinecap="round">
      <path d={`M${r1(fx)} ${r1(fy)} L${r1(fx)} ${r1(fy - 12 * k)}`} strokeWidth={line} />
      <path d={`M${r1(fx)} ${r1(fy)} L${r1(fx + 8.5 * k)} ${r1(fy)}`} strokeWidth={line * 1.25} />
      <circle cx={r1(fx)} cy={r1(fy)} r={r1(1.8 * k + 0.4)} fill={P.tomato} strokeWidth={0} />
    </g>
  );
}

function SoundArcs({ x, y, radii, from, to, color, width }: { x: number; y: number; radii: number[]; from: number; to: number; color: string; width: number }) {
  const at = (r: number, deg: number) => `${r1(x + Math.cos((deg * Math.PI) / 180) * r)} ${r1(y + Math.sin((deg * Math.PI) / 180) * r)}`;
  return (
    <g fill="none" stroke={color} strokeWidth={width} strokeLinecap="round">
      {radii.map((r, i) => (
        <path key={r} d={`M${at(r, from)} A${r} ${r} 0 0 1 ${at(r, to)}`} opacity={0.95 - i * 0.07} />
      ))}
    </g>
  );
}

function Note({ x, y, size, fill = P.sun }: { x: number; y: number; size: number; fill?: string }) {
  const k = size / 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M2 -9 L2 2 M2 -9 L8 -11 L8 -2" fill="none" stroke={P.ink} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 -9 L2 2 M2 -9 L8 -11 L8 -2" fill="none" stroke={fill} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="0" cy="2" rx="2.6" ry="2" fill={fill} stroke={P.ink} strokeWidth={1.2} />
      <ellipse cx="6" cy="-2" rx="2.6" ry="2" fill={fill} stroke={P.ink} strokeWidth={1.2} />
    </g>
  );
}

export function PastBedtimeCoverArt() {
  return (
    <>
      <Room width={320} height={240} floorY={150} line={COVER_LINE} colors={COVER_ROOM} plank={15} board={104}>
        <Sprite name="window-curtain-160x90" cx={190} base={80} w={100} line={COVER_LINE} />
        <Sprite name="clock-body" cx={108} base={64} w={38} line={COVER_LINE} />
        <ClockHands cx={108} base={64} w={38} line={COVER_LINE * 0.8} />
        <path d="M108 64 L108 84" stroke={P.ink} strokeWidth={COVER_LINE} />
        <circle cx={108} cy={88} r={4.2} fill={P.sun} stroke={P.ink} strokeWidth={COVER_LINE} />
        <Sprite name="clock-bird" cx={108} base={34} w={20} line={COVER_LINE} />
        <Sprite name="plates" cx={286} base={36} w={48} line={COVER_LINE} />
      </Room>
      <polygon points="150,82 230,82 258,150 124,150" fill={N.moon} opacity={0.14} />
      <ellipse cx={192} cy={158} rx={62} ry={8} fill={N.moon} opacity={0.14} />
      <rect x={248} y={136} width={80} height={70} fill={P.woodDark} stroke={P.ink} strokeWidth={COVER_LINE} />
      <Sprite name="prop-tv-1x1" cx={290} base={138} w={64} line={COVER_LINE} />
      <Sprite name="cat-idle" cx={270} base={78} w={40} line={COVER_LINE} flip />
      <Sprite name="prop-vcr-1x1" cx={292} base={202} w={52} line={COVER_LINE} />
      <Twinkle x={260} y={164} r={5} />
      <Twinkle x={276} y={146} r={3.4} />
      <FlatCone from={lensAt(COVER_GRANDMA)} pool={{ cx: 159, cy: 222, rx: 28, ry: 8.5 }} />
      <Shadow x={62} y={234} rx={34} />
      <Grandma {...COVER_GRANDMA} line={COVER_LINE} />
      <Shadow x={208} y={224} rx={24} />
      <path d="M168 210 l4 -4 l4 4 l4 -4 M172 199 l4 -4 l4 4 l4 -4" fill="none" stroke={N.creak} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      <Bruno scene="cover" cx={210} base={226} w={90} line={COVER_LINE} />
      <Shadow x={266} y={238} rx={36} ry={6} />
      <Sprite name="dog-sleep" cx={262} base={242} w={74} line={COVER_LINE} />
      <Zzz x={236} y={208} size={14} />
      <Twinkle x={172} y={34} r={3.2} />
    </>
  );
}

const CUCKOO = localized({ "pt-BR": "CUCO!", en: "CUCKOO!" });
const CREAK = localized({ "pt-BR": "NHÉC", en: "CREAK" });
const TARGET = localized({ "pt-BR": (n: number) => `Meta: ${n}`, en: (n: number) => `Target: ${n}` });

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden>
      {children}
    </svg>
  );
}

const PLAN_STEPS: Step[] = [
  { x: 46, y: 125 },
  { x: 74, y: 127 },
  { x: 102, y: 125 },
  { x: 130, y: 117 },
  { x: 160, y: 104 },
];

function PlanPanel() {
  return (
    <Panel>
      <Room width={200} height={130} floorY={92} line={CARD_LINE}>
        <Sprite name="door-plain-88x170" cx={176} base={92} w={36} line={CARD_LINE} />
        <Sprite name="frame-1-60x55" cx={118} base={52} w={24} line={CARD_LINE} />
        <Sprite name="crookedFrame" cx={58} base={44} w={22} line={CARD_LINE} />
      </Room>
      <rect width={200} height={130} fill={N.nightDeep} opacity={0.2} pointerEvents="none" />
      <Shadow x={112} y={101} rx={10} />
      <LightCone from={lensAt(CARD_GRANDMA)} pool={{ cx: 74, cy: 106, rx: 21, ry: 5.5 }} />
      <Eye x={74} y={106} />
      <Grandma {...CARD_GRANDMA} line={CARD_LINE} />
      <Route steps={[{ x: 26, y: 124 }, ...PLAN_STEPS]} />
      <Footprints steps={PLAN_STEPS} line={CARD_LINE} />
      <Shadow x={24} y={124} rx={9} />
      <Bruno scene="cardPlan" cx={24} base={127} w={36} line={CARD_LINE} />
      <Dark width={200} height={130} cx={100} cy={90} />
    </Panel>
  );
}

function Eye({ x, y }: { x: number; y: number }) {
  return (
    <g opacity={0.9}>
      <path d={`M${x - 6} ${y} Q${x} ${y - 4.6} ${x + 6} ${y} Q${x} ${y + 4.6} ${x - 6} ${y} Z`} fill={P.white} stroke={P.ink} strokeWidth={CARD_LINE} strokeLinejoin="round" />
      <circle cx={x} cy={y} r={1.9} fill={P.ink} />
    </g>
  );
}

function SideBed({ x, floor, line }: { x: number; floor: number; line: number }) {
  const ink = { stroke: P.ink, strokeWidth: line, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const top = floor - 22;
  return (
    <g>
      <rect x={x + 2} y={floor - 6} width={4} height={6} fill={P.woodDark} {...ink} />
      <rect x={x + 52} y={floor - 6} width={4} height={6} fill={P.woodDark} {...ink} />
      <path d={`M${x} ${floor - 6} L${x} ${top - 8} Q${x} ${top - 12} ${x + 4} ${top - 12} Q${x + 8} ${top - 12} ${x + 8} ${top - 8} L${x + 8} ${floor - 6} Z`} fill={P.wood} {...ink} />
      <path d={`M${x + 56} ${floor - 6} L${x + 56} ${top - 30} Q${x + 56} ${top - 36} ${x + 61} ${top - 36} Q${x + 66} ${top - 36} ${x + 66} ${top - 30} L${x + 66} ${floor - 6} Z`} fill={P.wood} {...ink} />
      <rect x={x + 6} y={top + 4} width={52} height={10} rx={2} fill={P.woodDark} {...ink} />
      <rect x={x + 6} y={top - 2} width={52} height={7} rx={3} fill={P.cream} {...ink} />
      <path d={`M${x + 38} ${top - 1} Q${x + 38} ${top - 12} ${x + 46} ${top - 12} L${x + 54} ${top - 12} Q${x + 57} ${top - 12} ${x + 57} ${top - 6} Q${x + 57} ${top - 1} ${x + 54} ${top - 1} Z`} fill={P.white} {...ink} />
      <Sprite name="dad-head-sleep" cx={x + 44} base={top + 2} w={19} line={line} turn={84} />
      <path d={`M${x + 6} ${top + 2} L${x + 6} ${top - 6} Q${x + 12} ${top - 15} ${x + 21} ${top - 14} Q${x + 29} ${top - 13} ${x + 33} ${top - 6} L${x + 35} ${top + 7} L${x + 6} ${top + 7} Z`} fill="#5d7cb0" {...ink} />
      <path d={`M${x + 13} ${top - 10} L${x + 13} ${top + 6} M${x + 21} ${top - 13} L${x + 21} ${top + 6} M${x + 28} ${top - 10} L${x + 28} ${top + 6}`} stroke="#7d98c6" strokeWidth={1.6} />
    </g>
  );
}

function FloorBoard({ x0, x1, top, bottom, line }: { x0: number; x1: number; top: number; bottom: number; line: number }) {
  const ink = { stroke: P.ink, strokeWidth: line, strokeLinejoin: "round" as const };
  return (
    <g>
      <path d={`M${x0 + 16} ${bottom} L${x1} ${bottom - 2.6} L${x1} ${bottom} Z`} fill={N.nightDeep} />
      <path d={`M${x0} ${top} L${x1} ${top - 2.6} L${x1} ${bottom - 2.6} L${x0} ${bottom} Z`} fill="#8c6145" {...ink} />
      <path d={`M${x0 + 2} ${top + 2} L${x1 - 6} ${top - 0.4}`} stroke="#ad7d58" strokeWidth={1.2} strokeLinecap="round" />
      <circle cx={x0 + 3} cy={(top + bottom) / 2} r={0.9} fill={P.ink} />
      <circle cx={x1 - 3} cy={(top + bottom) / 2 - 2.2} r={0.9} fill={P.ink} />
    </g>
  );
}

function QuietPanel({ locale }: { locale: Locale }) {
  return (
    <Panel>
      <Room width={200} height={130} floorY={92} line={CARD_LINE}>
        <Sprite name="clock-body" cx={34} base={58} w={34} line={CARD_LINE} />
        <ClockHands cx={34} base={58} w={34} line={CARD_LINE * 0.8} />
        <Sprite name="clock-bird" cx={48} base={36} w={18} line={CARD_LINE} />
      </Room>
      <rect width={200} height={130} fill={N.nightDeep} opacity={0.2} pointerEvents="none" />
      <FloorBoard x0={44} x1={88} top={116} bottom={128} line={CARD_LINE} />
      <g opacity={0.7}>
        <path d="M90 113 l2.4 -2.4 l2.4 2.4 l2.4 -2.4 M92 107.5 l2.4 -2.4 l2.4 2.4 l2.4 -2.4" fill="none" stroke={N.creak} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
        <text x={102} y={112} fontSize={7} fill={N.creak} style={display}>
          {CREAK[locale].toLowerCase()}
        </text>
      </g>
      <SoundArcs x={50} y={28} radii={[13, 25, 39, 55, 73, 94]} from={26} to={58} color={P.sun} width={1.3} />
      <Note x={92} y={50} size={8.5} />
      <Note x={118} y={80} size={7.5} />
      <Shout x={98} y={20} text={CUCKOO[locale]} size={14} color={P.sun} rotate={-8} />
      <SideBed x={128} floor={112} line={CARD_LINE} />
      <Zzz x={170} y={52} size={13} />
      <Shadow x={64} y={123} rx={9} />
      <Bruno scene="cardQuiet" cx={64} base={126} w={36} line={CARD_LINE} />
      <Dark width={200} height={130} cx={100} cy={80} />
    </Panel>
  );
}

const TARGET_STEPS: Step[] = [
  { x: 26, y: 124, label: "14" },
  { x: 48, y: 122, label: "15" },
  { x: 70, y: 120, label: "16" },
];

function TargetPanel({ locale }: { locale: Locale }) {
  return (
    <Panel>
      <Room width={200} height={130} floorY={96} line={CARD_LINE}>
        <Sprite name="frame-3-60x50" cx={36} base={48} w={24} line={CARD_LINE} />
        <rect x={120} y={66} width={66} height={30} fill={P.woodDark} stroke={P.ink} strokeWidth={CARD_LINE} />
        <g transform="rotate(-4 154 36)">
          <rect x={124} y={24} width={58} height={22} rx={2} fill={P.paper} stroke={P.ink} strokeWidth={CARD_LINE} />
          <rect x={145} y={20} width={16} height={6} fill="#e9dfc4" opacity={0.85} />
          <text x={151} y={39} textAnchor="middle" fontSize={10.5} fill={P.ink} style={hand}>
            {TARGET[locale](16)}
          </text>
          <circle cx={182} cy={46} r={5.5} fill={P.mint} stroke={P.ink} strokeWidth={CARD_LINE} />
          <path d="M179.4 46.2 L181.4 48.2 L184.8 44" fill="none" stroke={P.ink} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Room>
      <rect width={200} height={130} fill={N.nightDeep} opacity={0.2} pointerEvents="none" />
      <Halo x={153} y={84} r={30} color={P.sunPale} />
      <Shadow x={153} y={97} rx={20} ry={3} />
      <Sprite name="prop-vcr-1x1" cx={153} base={98} w={40} line={CARD_LINE} />
      <Glow x={160} y={74} r={12} color={P.tomato} />
      <Route steps={[...TARGET_STEPS, { x: 96, y: 121 }]} />
      <Footprints steps={TARGET_STEPS} line={CARD_LINE} fade={false} />
      <Shadow x={98} y={122} rx={9} />
      <Bruno scene="cardTarget" cx={98} base={125} w={36} line={CARD_LINE} />
      <Star x={78} y={50} r={8} rotate={-14} line={CARD_LINE} />
      <Star x={98} y={40} r={10} line={CARD_LINE} />
      <Star x={118} y={50} r={8} rotate={14} line={CARD_LINE} />
      <Twinkle x={66} y={64} r={2.4} />
      <Twinkle x={130} y={64} r={2} />
      <Dark width={200} height={130} cx={100} cy={80} />
    </Panel>
  );
}

export function PastBedtimeHowToPanel({ step, locale }: { step: 0 | 1 | 2; locale: Locale }) {
  if (step === 0) return <PlanPanel />;
  if (step === 1) return <QuietPanel locale={locale} />;
  return <TargetPanel locale={locale} />;
}

function CastIntro() {
  return (
    <>
      <circle cx={150} cy={104} r={96} fill={N.night} stroke={P.ink} strokeWidth={CAST_LINE} />
      <circle cx={196} cy={50} r={14} fill={N.moon} />
      <circle cx={203} cy={45} r={12} fill={N.night} />
      <Twinkle x={92} y={36} r={4} />
      <Twinkle x={226} y={86} r={3} />
      <Grandma {...CAST_GRANDMA} line={CAST_LINE} />
      <Beam points={beamFrom(lensAt(CAST_GRANDMA), "128,186 40,190", [3, 0])} />
      <Sprite name="dog-sleep" cx={226} base={196} w={64} line={CAST_LINE} />
      <Zzz x={238} y={160} size={16} />
      <ellipse cx={150} cy={196} rx={36} ry={6} fill={P.ink} opacity={0.25} />
      <Bruno scene="castIntro" cx={150} base={198} w={84} line={CAST_LINE} />
    </>
  );
}

function CastWin() {
  return (
    <>
      <circle cx={100} cy={94} r={82} fill={N.night} stroke={P.ink} strokeWidth={CAST_LINE} />
      <circle cx={100} cy={94} r={60} fill={P.sunPale} opacity={0.25} />
      <Sprite name="prop-vcr-1x1" cx={150} base={176} w={44} line={CAST_LINE} />
      <Glow x={158} y={150} r={14} color={P.tomato} />
      <ellipse cx={92} cy={178} rx={34} ry={5} fill={P.ink} opacity={0.25} />
      <Bruno scene="castWin" cx={90} base={180} w={84} line={CAST_LINE} />
      <Star x={36} y={56} r={11} rotate={-14} line={CAST_LINE} />
      <Star x={164} y={52} r={13} rotate={10} line={CAST_LINE} />
      <Star x={100} y={20} r={9} line={CAST_LINE} />
      <Twinkle x={40} y={126} r={4} />
      <Twinkle x={170} y={106} r={3} />
    </>
  );
}

function CastLose() {
  return (
    <>
      <circle cx={100} cy={94} r={82} fill={N.night} stroke={P.ink} strokeWidth={CAST_LINE} />
      <polygon points="200,40 70,110 120,190 200,150" fill={N.beam} opacity={0.4} />
      <ellipse cx={96} cy={178} rx={34} ry={5} fill={P.ink} opacity={0.25} />
      <Bruno scene="castLose" cx={94} base={180} w={84} line={CAST_LINE} />
      <Shout x={150} y={52} text="!" size={34} color={P.tomato} rotate={8} />
    </>
  );
}

export function PastBedtimeCast({ mood, className }: { mood: "intro" | "win" | "lose"; className?: string }) {
  return (
    <svg viewBox={mood === "intro" ? "0 0 300 210" : "0 0 200 190"} className={className} aria-hidden overflow="visible">
      {mood === "intro" ? <CastIntro /> : mood === "win" ? <CastWin /> : <CastLose />}
    </svg>
  );
}
