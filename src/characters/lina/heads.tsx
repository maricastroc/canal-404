import { P } from "@/lib/palette";
import { faceParts, ProfileBrow, ProfileEye, ProfileMouth, specFor, type FaceSpec } from "../canon/face";
import type { Expression, Facing, HeadArt, View } from "../canon/types";

export const LINA_SKIN = { main: P.skinBrown, shade: P.skinBrownShade };
export const LINA_HAIR = { main: "#3b2216", shade: "#5a3a26" };

const ink = { stroke: P.ink, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const ink4 = { ...ink, strokeWidth: 4 };

const SKIN = LINA_SKIN.main;
const SHADE = LINA_SKIN.shade;
const HAIR = LINA_HAIR.main;
const SHINE = LINA_HAIR.shade;
const LID = "#c98a62";

const EXPRESSIONS: Partial<Record<Expression, Partial<FaceSpec>>> = {
  neutral: { mouth: "smile", look: [1, 1] },
  happy: { eyes: "smile", mouth: "grin" },
  celebrating: { eyes: "smile", mouth: "laugh" },
};

const spec = (expression: Expression) => specFor(expression, EXPRESSIONS);

function Neck({ x = 100 }: { x?: number }) {
  return (
    <g>
      <path d={`M${x - 16} 150 L${x - 16} 184 Q${x} 192 ${x + 16} 184 L${x + 16} 150 Z`} fill={SKIN} {...ink4} />
      <path d={`M${x - 16} 158 Q${x} 170 ${x + 16} 158 L${x + 16} 168 Q${x} 178 ${x - 16} 168 Z`} fill={SHADE} />
    </g>
  );
}

function Puffs({ at }: { at: [number, number, number][] }) {
  return (
    <g fill={HAIR} {...ink}>
      {at.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
      ))}
    </g>
  );
}

function Pencil({ x, y, turn, length = 46 }: { x: number; y: number; turn: number; length?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect x="-4.5" y={-length / 2} width="9" height={length} rx="2" fill={P.sun} {...ink4} strokeWidth={3.5} />
      <path d={`M-4.5 ${length / 2} L0 ${length / 2 + 12} L4.5 ${length / 2} Z`} fill={P.cream} {...ink4} strokeWidth={3} />
    </g>
  );
}

function Freckles({ dots }: { dots: [number, number][] }) {
  return (
    <g fill={SHADE}>
      {dots.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" />
      ))}
    </g>
  );
}

function Goggles({ band, lenses }: { band: string; lenses: [number, number, number, number][] }) {
  return (
    <g>
      <path d={band} fill="none" stroke={P.ink} strokeWidth="13" strokeLinecap="round" />
      <path d={band} fill="none" stroke={P.plum500} strokeWidth="7" strokeLinecap="round" />
      {lenses.map(([cx, cy, rx, ry]) => (
        <g key={cx}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={P.screen} {...ink} />
          <path d={`M${cx - rx * 0.47} ${cy - 6} Q${cx - rx * 0.2} ${cy - 11} ${cx + rx * 0.2} ${cy - 10}`} stroke={P.white} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

export const LINA_FRONT_FACE = {
  eyes: [
    { at: [78, 108] as [number, number], sx: 1, inner: 1 as const },
    { at: [122, 108] as [number, number], sx: 1, inner: -1 as const },
  ],
  mouth: { at: [100, 142] as [number, number], sx: 1 },
  blush: [
    { at: [66, 130] as [number, number], rx: 9 },
    { at: [134, 130] as [number, number], rx: 9 },
  ],
  sweat: [168, 60] as [number, number],
  shake: [100, 18] as [number, number],
  skin: SKIN,
  lid: LID,
  browDrop: 9,
};

function Front({ expression }: { expression: Expression }) {
  const f = faceParts(LINA_FRONT_FACE, spec(expression));
  return (
    <g>
      <Neck />
      <Puffs at={[[42, 66, 26], [158, 66, 26], [30, 96, 20], [170, 96, 20]]} />
      <path d="M28 62 Q32 52 42 48 M172 62 Q168 52 158 48" fill="none" stroke={SHINE} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="50" cy="112" rx="11" ry="14" fill={SKIN} {...ink4} />
      <ellipse cx="150" cy="112" rx="11" ry="14" fill={SKIN} {...ink4} />
      <path d="M48 104 Q46 52 100 48 Q154 52 152 104 Q154 160 100 162 Q46 160 48 104 Z" fill={SKIN} {...ink} />
      <path d="M140 80 Q156 116 136 150 Q122 160 104 160 Q140 140 140 80 Z" fill={SHADE} opacity="0.7" />
      <path d="M50 82 Q60 40 100 40 Q140 40 150 82 Q130 62 112 72 Q100 56 84 70 Q66 60 50 82 Z" fill={HAIR} {...ink} />
      <Goggles band="M46 78 Q100 62 154 78" lenses={[[80, 70, 15, 15], [120, 70, 15, 15]]} />
      <Pencil x={146.7} y={108} turn={-30} />
      {f.extras}
      {f.eyes}
      {f.brows}
      <Freckles dots={[[70, 128], [77, 133], [64, 134], [130, 128], [123, 133], [136, 134]]} />
      <path d="M98 116 Q94 126 102 128" fill="none" {...ink4} strokeWidth={3.5} />
      {f.mouth}
    </g>
  );
}

function ThreeQuarter({ expression, facing }: { expression: Expression; facing: Facing }) {
  const f = faceParts(
    {
      eyes: [
        { at: [97, 109], sx: 1, inner: 1 },
        { at: [139, 108], sx: 0.72, inner: -1 },
      ],
      mouth: { at: [119, 143], sx: 0.84, far: 0.68, tilt: 6, sy: 0.85 },
      blush: [
        { at: [80, 132], rx: 9 },
        { at: [148, 131], rx: 5.5 },
      ],
      sweat: [52, 60],
      shake: [108, 16],
      skin: SKIN,
      lid: LID,
      browDrop: 9,
    },
    spec(expression),
  );
  const leftIsFar = facing === 1;
  return (
    <g>
      <Neck x={98} />
      <Puffs at={[[152, 58, 22], [164, 88, 16]]} />
      {leftIsFar && <Pencil x={160} y={100} turn={-24} length={42} />}
      <Puffs at={[[42, 64, 27], [32, 98, 21]]} />
      <path d="M116 163 Q143 159 151 136 Q158 114 153 92 Q146 50 102 48 Q58 50 53 102 Q52 136 74 153 Q92 165 116 163 Z" fill={SKIN} {...ink} />
      <path d="M147 88 Q161 118 141 151 Q129 161 113 162 Q147 140 147 88 Z" fill={SHADE} opacity="0.7" />
      <path d="M52 112 Q46 70 66 52 Q86 38 106 40 Q146 40 156 84 Q138 64 122 72 Q110 60 96 70 Q82 70 77 88 L77 108 Q73 112 70 106 L70 98 Q62 96 58 102 Q54 108 52 112 Z" fill={HAIR} {...ink} />
      <path d="M64 58 Q74 48 88 46" fill="none" stroke={SHINE} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="62" cy="113" rx="10" ry="14" fill={SKIN} {...ink4} strokeWidth={4.5} />
      <path d="M59 106 Q67 105 67 113 Q67 120 61 120" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      {!leftIsFar && <Pencil x={66} y={98} turn={-58} length={42} />}
      <Goggles band="M54 92 Q100 60 158 74" lenses={[[98, 68, 15, 15], [139, 67, 11, 15]]} />
      {f.extras}
      {f.eyes}
      {f.brows}
      <Freckles dots={[[86, 130], [92, 135], [80, 136], [146, 129], [142, 134], [149, 135]]} />
      <path d="M124 116 Q120 126 128 128" fill="none" {...ink4} strokeWidth={3.5} />
      {f.mouth}
    </g>
  );
}

function Profile({ expression, facing }: { expression: Expression; facing: Facing }) {
  const s = spec(expression);
  const leftVisible = facing === -1;
  return (
    <g>
      <circle cx="112" cy="30" r="20" fill={HAIR} {...ink} />
      <path d="M90 146 L90 190 L116 190 L116 146 Z" fill={SKIN} {...ink} />
      <path d="M93 150 L113 150 L113 160 Q102 166 93 158 Z" fill={SHADE} opacity="0.7" />
      <path
        d="M112 167 Q70 165 50 132 Q36 100 50 70 Q70 40 104 40 Q146 42 156 80 Q160 94 160 102 Q166 110 175 115 Q181 123 171 127 Q164 128 161 130 Q165 136 162 140 Q159 145 163 150 Q161 162 141 166 Q127 169 112 167 Z"
        fill={SKIN}
        {...ink}
        strokeWidth={5.5}
      />
      <path d="M58 126 Q78 158 118 162 Q82 150 66 124 Z" fill={SHADE} opacity="0.55" />
      <path d="M58 140 Q36 110 46 76 Q60 42 102 38 Q140 36 156 68 Q142 60 128 64 Q112 56 98 66 Q82 68 78 84 Q72 108 80 132 Q72 144 58 140 Z" fill={HAIR} {...ink} strokeWidth={5.5} />
      <Puffs at={[[56, 58, 30], [40, 92, 22]]} />
      <path d="M48 50 Q56 42 66 44" fill="none" stroke={SHINE} strokeWidth="4" strokeLinecap="round" />
      <Goggles band="M66 98 Q80 46 152 62" lenses={[[136, 58, 16, 16]]} />
      <ellipse cx="87" cy="116" rx="11" ry="15" fill={SKIN} {...ink4} strokeWidth={4.5} />
      <path d="M83 109 Q92 107 92 116 Q92 123 85 123" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      {leftVisible && <Pencil x={90} y={102} turn={-58} length={40} />}
      {s.blush && <ellipse cx="124" cy="132" rx="9" ry="7" fill={P.blush} opacity={0.5} />}
      <ProfileEye at={[143, 105]} spec={s} lid={LID} />
      <ProfileBrow shape={s.brows} drop={6} />
      <Freckles dots={[[124, 130], [130, 135], [118, 136]]} />
      <path d="M167 117 Q172 122 167 125" fill="none" stroke={SHADE} strokeWidth="3" strokeLinecap="round" />
      <ProfileMouth shape={s.mouth} />
      {s.sweat && <path d="M60 104 Q69 118 60 124 Q51 118 60 104 Z" fill="#9fdcff" {...ink4} strokeWidth={3} />}
    </g>
  );
}

function Back() {
  return (
    <g>
      <Neck />
      <Puffs at={[[42, 66, 26], [158, 66, 26], [30, 96, 20], [170, 96, 20]]} />
      <ellipse cx="50" cy="112" rx="11" ry="14" fill={SKIN} {...ink4} />
      <ellipse cx="150" cy="112" rx="11" ry="14" fill={SKIN} {...ink4} />
      <path d="M46 108 Q40 46 100 42 Q160 46 154 108 Q154 142 136 150 Q118 144 100 152 Q82 144 64 150 Q46 142 46 108 Z" fill={HAIR} {...ink} />
      <path d="M72 68 Q80 100 76 136 M100 56 Q104 100 100 142 M128 68 Q120 100 124 136" fill="none" stroke={SHINE} strokeWidth="4" strokeLinecap="round" />
      <path d="M44 86 Q100 104 156 86" fill="none" stroke={P.ink} strokeWidth="13" strokeLinecap="round" />
      <path d="M44 86 Q100 104 156 86" fill="none" stroke={P.plum500} strokeWidth="7" strokeLinecap="round" />
      <Pencil x={53.3} y={108} turn={30} />
    </g>
  );
}

const PROFILE_SKULL = "M112 167 Q70 165 50 132 Q36 100 50 70 Q70 40 104 40 Q146 42 156 80 Q160 94 160 102 Q166 110 175 115 Q181 123 171 127 Q164 128 161 130 Q165 136 162 140 Q159 145 163 150 Q161 162 141 166 Q127 169 112 167 Z";

const FRONT_SCALE = 76 / 124;

export const LINA_HEADS: Record<View, HeadArt> = {
  front: { box: { scale: FRONT_SCALE, anchor: [100, 181] }, mask: [100, 112, 46, 46], bounds: [4, 30, 192, 160], skull: [100, 106, 62], draw: ({ expression }) => <Front expression={expression} />, native: 1 },
  threeQuarter: { box: { scale: FRONT_SCALE, anchor: [98, 181] }, mask: [112, 112, 42, 46], bounds: [10, 28, 172, 164], skull: [104, 106, 62], draw: ({ expression, facing }) => <ThreeQuarter expression={expression} facing={facing} />, native: 1 },
  profile: { box: { scale: 76 / 137, anchor: [103, 188] }, mask: [138, 112, 40, 50], bounds: [14, 6, 172, 184], skull: [104, 100, 66], hull: [PROFILE_SKULL, "M26 58 L56 28 L86 58 L56 88 Z", "M18 92 L40 70 L62 92 L40 114 Z", "M92 30 L112 10 L132 30 L112 50 Z"], draw: ({ expression, facing }) => <Profile expression={expression} facing={facing} />, native: 1 },
  back: { box: { scale: FRONT_SCALE, anchor: [100, 181] }, mask: [100, 100, 0, 0], bounds: [4, 34, 192, 158], skull: [100, 106, 62], draw: () => <Back />, native: 1 },
};
