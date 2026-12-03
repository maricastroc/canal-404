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

const COVER_LINE = 1.9;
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

const COVER_GRANDMA: GrandmaSpot = { scene: "cover", x: 42, y: 217, k: 0.56 };
const CARD_GRANDMA: GrandmaSpot = { scene: "cardPlan", x: 61, y: 98, k: 0.25 };
const CAST_GRANDMA: GrandmaSpot = { scene: "castIntro", x: 69, y: 168, k: 0.42 };

function Room({ width, height, floorY, line, children }: { width: number; height: number; floorY: number; line: number; children?: React.ReactNode }) {
  const stripes = Array.from({ length: Math.ceil(width / 16) }, (_, i) => i * 16 + 8);
  const planks = Array.from({ length: Math.ceil((height - floorY) / 12) }, (_, i) => floorY + 12 + i * 12);
  return (
    <g>
      <rect width={width} height={height} fill={N.wall} />
      {stripes.map((x) => (
        <path key={x} d={`M${x} 0 L${x} ${floorY}`} stroke={N.stripe} strokeWidth={5} />
      ))}
      {children}
      <rect y={floorY} width={width} height={height - floorY} fill={N.floor} />
      {planks.map((y, i) => (
        <g key={y}>
          <path d={`M0 ${y} L${width} ${y}`} stroke={N.plank} strokeWidth={1.6} />
          {Array.from({ length: Math.ceil(width / 44) + 1 }, (_, k) => (
            <path key={k} d={`M${k * 44 + (i % 2) * 22} ${y - 12} L${k * 44 + (i % 2) * 22} ${y}`} stroke={N.plank} strokeWidth={1.2} />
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

function Footprints({ steps, line }: { steps: { x: number; y: number }[]; line: number }) {
  return (
    <g>
      {steps.map((s, i) => (
        <g key={i}>
          <ellipse cx={s.x} cy={s.y} rx={6} ry={3} fill={P.sun} stroke={P.ink} strokeWidth={line} opacity={1 - i * 0.16} />
          <text x={s.x} y={s.y - 6} textAnchor="middle" fontSize={9} fill={P.sunPale} style={hand}>
            {i + 1}
          </text>
        </g>
      ))}
    </g>
  );
}

export function PastBedtimeCoverArt() {
  return (
    <>
      <Room width={320} height={240} floorY={168} line={COVER_LINE}>
        <polygon points="128,72 206,72 236,168 104,168" fill={N.moon} opacity={0.1} />
        <Sprite name="window-curtain-160x90" cx={167} base={76} w={96} line={COVER_LINE} />
        <Sprite name="clock-body" cx={94} base={70} w={38} line={COVER_LINE} />
        <path d="M94 70 L94 92" stroke={P.ink} strokeWidth={COVER_LINE} />
        <circle cx={94} cy={95} r={4} fill={P.sun} stroke={P.ink} strokeWidth={COVER_LINE} />
        <Sprite name="clock-bird" cx={94} base={40} w={20} line={COVER_LINE} />
        <Sprite name="frame-0-80x75" cx={38} base={54} w={34} line={COVER_LINE} />
        <Sprite name="calendar-50x58" cx={236} base={76} w={22} line={COVER_LINE} />
        <Sprite name="plates" cx={288} base={40} w={46} line={COVER_LINE} />
        <rect x={252} y={150} width={68} height={56} fill={P.woodDark} stroke={P.ink} strokeWidth={COVER_LINE} />
        <Sprite name="prop-tv-1x1" cx={284} base={152} w={54} line={COVER_LINE} />
      </Room>
      <Glow x={283} y={110} r={26} color={P.mint} />
      <Sprite name="cat-idle" cx={267} base={98} w={34} line={COVER_LINE} flip />
      <Halo x={286} y={182} r={38} color={P.sunPale} />
      <Sprite name="prop-vcr-1x1" cx={286} base={204} w={46} line={COVER_LINE} />
      <Glow x={296} y={174} r={20} color={P.tomato} />
      <Beam points={beamFrom(lensAt(COVER_GRANDMA), "196,184 190,238")} spot={{ cx: 170, cy: 214, rx: 32, ry: 12 }} />
      <Grandma {...COVER_GRANDMA} line={COVER_LINE} />
      <Sprite name="dog-sleep" cx={244} base={236} w={60} line={COVER_LINE} />
      <Zzz x={248} y={212} size={12} />
      <path d="M178 172 Q182 164 188 168 M174 184 Q178 176 184 180" fill="none" stroke={P.sunPale} strokeWidth={2} strokeLinecap="round" />
      <Bruno scene="cover" cx={208} base={204} w={62} line={COVER_LINE} />
      <Dark width={320} height={240} cx={214} cy={150} />
      <Twinkle x={268} y={156} r={3} />
      <Twinkle x={308} y={162} r={2.4} />
      <Twinkle x={142} y={42} r={3} />
      <Twinkle x={190} y={34} r={2.4} />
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

function PlanPanel() {
  return (
    <Panel>
      <Room width={200} height={130} floorY={92} line={CARD_LINE}>
        <Sprite name="door-plain-88x170" cx={176} base={92} w={36} line={CARD_LINE} />
        <Sprite name="frame-1-60x55" cx={114} base={54} w={26} line={CARD_LINE} />
        <Sprite name="crookedFrame" cx={30} base={44} w={22} line={CARD_LINE} />
      </Room>
      <Grandma {...CARD_GRANDMA} line={CARD_LINE} />
      <Beam points={beamFrom(lensAt(CARD_GRANDMA), "96,128 30,128", [2, 0])} spot={{ cx: 63, cy: 124, rx: 30, ry: 6 }} />
      <Footprints steps={[{ x: 96, y: 112 }, { x: 116, y: 108 }, { x: 136, y: 104 }, { x: 156, y: 100 }]} line={CARD_LINE} />
      <Bruno scene="cardPlan" cx={22} base={118} w={34} line={CARD_LINE} />
      <Dark width={200} height={130} cx={110} cy={90} />
    </Panel>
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

function LooseBoard({ x, y, line }: { x: number; y: number; line: number }) {
  const ink = { stroke: P.ink, strokeWidth: line, strokeLinejoin: "round" as const };
  return (
    <g>
      <path d={`M${x} ${y} L${x + 36} ${y - 3} L${x + 37} ${y + 2} L${x + 1} ${y + 5} Z`} fill="#d9ab73" {...ink} />
      <circle cx={x + 4} cy={y + 2} r={0.9} fill={P.ink} />
      <circle cx={x + 32} cy={y - 0.5} r={0.9} fill={P.ink} />
      <path d={`M${x + 38} ${y - 9} q2 -2 4 0 t4 0 M${x + 36} ${y - 13} q2 -2 4 0 t4 0`} fill="none" stroke={N.creak} strokeWidth={1.3} strokeLinecap="round" />
    </g>
  );
}

function QuietPanel({ locale }: { locale: Locale }) {
  return (
    <Panel>
      <Room width={200} height={130} floorY={92} line={CARD_LINE}>
        <Sprite name="clock-body" cx={34} base={58} w={34} line={CARD_LINE} />
        <Sprite name="clock-bird" cx={48} base={36} w={18} line={CARD_LINE} />
        <Sprite name="frame-3-60x50" cx={118} base={60} w={24} line={CARD_LINE} />
      </Room>
      <Shout x={98} y={22} text={CUCKOO[locale]} size={15} color={P.sun} rotate={-8} />
      <SideBed x={128} floor={112} line={CARD_LINE} />
      <Zzz x={170} y={52} size={13} />
      <LooseBoard x={54} y={114} line={CARD_LINE} />
      <Bruno scene="cardQuiet" cx={72} base={118} w={34} line={CARD_LINE} />
      <Shout x={106} y={96} text={CREAK[locale]} size={11} color={N.creak} rotate={-6} />
      <Dark width={200} height={130} cx={100} cy={80} />
    </Panel>
  );
}

function TargetPanel({ locale }: { locale: Locale }) {
  return (
    <Panel>
      <Room width={200} height={130} floorY={96} line={CARD_LINE}>
        <rect x={120} y={66} width={66} height={30} fill={P.woodDark} stroke={P.ink} strokeWidth={CARD_LINE} />
      </Room>
      <Sprite name="prop-vcr-1x1" cx={153} base={96} w={40} line={CARD_LINE} />
      <Glow x={160} y={72} r={14} color={P.tomato} />
      <Footprints steps={[{ x: 26, y: 122 }, { x: 46, y: 119 }, { x: 66, y: 116 }]} line={CARD_LINE} />
      <Bruno scene="cardTarget" cx={98} base={126} w={46} line={CARD_LINE} />
      <Star x={34} y={30} r={11} rotate={-12} line={CARD_LINE} />
      <Star x={62} y={20} r={13} line={CARD_LINE} />
      <Star x={92} y={30} r={11} rotate={12} line={CARD_LINE} />
      <g transform="rotate(-4 150 30)">
        <rect x={120} y={16} width={62} height={26} rx={3} fill={P.paper} stroke={P.ink} strokeWidth={CARD_LINE} />
        <text x={151} y={34} textAnchor="middle" fontSize={13} fill={P.ink} style={hand}>
          {TARGET[locale](16)}
        </text>
      </g>
      <Dark width={200} height={130} cx={90} cy={80} />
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
