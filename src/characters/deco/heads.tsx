import { P } from "@/lib/palette";
import { faceParts, ProfileBrow, ProfileEye, ProfileMouth, specFor, type FaceSpec } from "../canon/face";
import type { Expression, Facing, HeadArt, View } from "../canon/types";

export const DECO_SKIN = { main: P.skinTan, shade: P.skinTanShade };
export const DECO_HAIR = { main: P.tangerineDeep, shade: P.tangerine };
const LID = "#eebc8c";

const ink = { stroke: P.ink, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const ink4 = { ...ink, strokeWidth: 4 };

const SKIN = DECO_SKIN.main;
const SHADE = DECO_SKIN.shade;
const HAIR = DECO_HAIR.main;
const STREAK = DECO_HAIR.shade;

const EXPRESSIONS: Partial<Record<Expression, Partial<FaceSpec>>> = {
  neutral: { brows: "cocky", mouth: "grin", look: [1, 1] },
  happy: { eyes: "smile", brows: "cocky", mouth: "laugh" },
  angry: { mouth: "teeth" },
  celebrating: { mouth: "laugh" },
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

function Bandage({ x, y, rotate, sx = 1 }: { x: number; y: number; rotate: number; sx?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${sx} 1)`}>
      <rect x="-15" y="-7" width="30" height="14" rx="5" fill={P.cream} {...ink4} strokeWidth={3} />
      <path d="M-7 -5 L-7 5 M-1 -5 L-1 5 M5 -5 L5 5" stroke={P.cream3} strokeWidth="2" />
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

const SPIKES = "M44 96 L30 70 L54 72 L44 40 L74 56 L80 20 L100 48 L118 16 L126 52 L156 34 L148 66 L176 66 L156 92 Q150 76 132 74 Q118 84 100 74 Q82 86 66 76 Q52 82 44 96 Z";

function Front({ expression }: { expression: Expression }) {
  const f = faceParts(
    {
      eyes: [
        { at: [77, 110], sx: 1, inner: 1 },
        { at: [123, 110], sx: 1, inner: -1 },
      ],
      mouth: { at: [100, 146], sx: 1 },
      blush: [
        { at: [62, 132], rx: 9 },
        { at: [138, 132], rx: 9 },
      ],
      sweat: [162, 84],
      shake: [100, 10],
      skin: SKIN,
      lid: LID,
      browWidth: 6,
      toothGap: true,
    },
    spec(expression),
  );
  return (
    <g>
      <Neck />
      <ellipse cx="50" cy="114" rx="12" ry="15" fill={SKIN} {...ink4} />
      <ellipse cx="150" cy="114" rx="12" ry="15" fill={SKIN} {...ink4} />
      <path d="M50 106 Q48 54 100 52 Q152 54 150 106 Q152 162 100 164 Q48 162 50 106 Z" fill={SKIN} {...ink} />
      <path d="M140 84 Q156 118 136 152 Q122 162 104 162 Q140 142 140 84 Z" fill={SHADE} opacity="0.65" />
      <path d={SPIKES} fill={HAIR} {...ink} />
      <path d="M78 40 L90 56 M120 34 L118 54 M58 60 L70 68" stroke={STREAK} strokeWidth="4" strokeLinecap="round" />
      {f.extras}
      {f.eyes}
      {f.brows}
      <Freckles dots={[[68, 132], [62, 138], [132, 134]]} />
      <Bandage x={137} y={135} rotate={-24} />
      <path d="M100 118 Q94 128 104 130" fill="none" {...ink4} strokeWidth={3.5} />
      {f.mouth}
    </g>
  );
}

function ThreeQuarter({ expression, facing }: { expression: Expression; facing: Facing }) {
  const f = faceParts(
    {
      eyes: [
        { at: [97, 111], sx: 1, inner: 1 },
        { at: [140, 110], sx: 0.72, inner: -1 },
      ],
      mouth: { at: [120, 146], sx: 0.84, far: 0.68, tilt: 6, sy: 0.85 },
      blush: [
        { at: [80, 134], rx: 9 },
        { at: [148, 133], rx: 5.5 },
      ],
      sweat: [60, 80],
      shake: [112, 8],
      skin: SKIN,
      lid: LID,
      browWidth: 6,
      toothGap: true,
    },
    spec(expression),
  );
  const leftIsFar = facing === 1;
  return (
    <g>
      <Neck x={98} />
      <path d="M116 165 Q143 161 151 138 Q158 116 153 94 Q146 54 102 52 Q58 54 53 104 Q52 138 74 155 Q92 167 116 165 Z" fill={SKIN} {...ink} />
      <path d="M147 90 Q161 120 141 153 Q129 163 113 164 Q147 142 147 90 Z" fill={SHADE} opacity="0.65" />
      <path
        d="M52 138 L36 126 L50 116 L28 102 L48 94 L30 70 L56 68 L46 40 L76 54 L84 20 L106 46 L124 16 L132 52 L160 34 L154 66 L178 66 L160 92 L158 100 Q152 80 134 78 Q118 88 100 78 Q86 86 80 94 L80 112 Q76 116 72 110 L72 100 Q64 98 58 104 Q52 118 57 134 Q56 142 52 138 Z"
        fill={HAIR}
        {...ink}
      />
      <path d="M82 44 L94 60 M126 34 L124 56 M58 70 L70 76 M44 100 L58 104" stroke={STREAK} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="62" cy="115" rx="10" ry="14" fill={SKIN} {...ink4} strokeWidth={4.5} />
      <path d="M59 108 Q67 107 67 115 Q67 122 61 122" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      {f.extras}
      {f.eyes}
      {f.brows}
      {leftIsFar ? (
        <g>
          <Freckles dots={[[80, 134], [74, 140]]} />
          <Freckles dots={[[143, 136]]} />
          <Bandage x={146} y={134} rotate={-20} sx={0.72} />
        </g>
      ) : (
        <g>
          <Freckles dots={[[146, 134], [142, 140]]} />
          <Freckles dots={[[70, 138]]} />
          <Bandage x={82} y={136} rotate={-28} />
        </g>
      )}
      <path d="M126 120 Q121 131 130 133" fill="none" {...ink4} strokeWidth={3.5} />
      {f.mouth}
    </g>
  );
}

function Profile({ expression, facing }: { expression: Expression; facing: Facing }) {
  const s = spec(expression);
  const leftVisible = facing === -1;
  return (
    <g>
      <path d="M90 146 L90 190 L116 190 L116 146 Z" fill={SKIN} {...ink} />
      <path d="M93 150 L113 150 L113 162 Q102 168 93 160 Z" fill={SHADE} opacity="0.7" />
      <path
        d="M112 167 Q70 165 50 132 Q36 100 50 70 Q70 40 104 40 Q146 42 156 80 Q160 94 159 102 Q164 110 171 114 Q177 121 168 126 Q163 127 160 129 Q164 135 161 139 Q158 144 162 150 Q160 162 141 166 Q127 169 112 167 Z"
        fill={SKIN}
        {...ink}
        strokeWidth={5.5}
      />
      <path d="M58 126 Q78 158 118 162 Q82 150 66 124 Z" fill={SHADE} opacity="0.55" />
      <path d="M161 117 Q166 119 164 123" fill="none" stroke={SHADE} strokeWidth="3" strokeLinecap="round" />
      <path
        d="M60 142 Q36 112 44 80 L18 70 L48 60 L34 30 L68 42 L70 8 L96 34 L114 2 L124 36 L150 18 L148 48 L176 46 L160 72 Q152 64 142 70 Q132 62 120 68 Q110 60 100 70 Q86 66 80 80 Q72 96 78 116 Q74 134 60 142 Z"
        fill={HAIR}
        {...ink}
        strokeWidth={5.5}
      />
      <path d="M62 44 L76 62 M98 30 L102 54 M128 34 L122 58 M40 70 L60 76" stroke={STREAK} strokeWidth="4.5" strokeLinecap="round" />
      <ellipse cx="87" cy="114" rx="11" ry="15" fill={SKIN} {...ink4} strokeWidth={4.5} />
      <path d="M83 107 Q92 105 92 114 Q92 121 85 121" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      {s.blush && <ellipse cx="128" cy="130" rx="9" ry="8" fill={P.blush} opacity={0.6} />}
      <ProfileEye at={[143, 107]} spec={s} lid={LID} />
      <ProfileBrow shape={s.brows} width={6} />
      {leftVisible ? (
        <g>
          <Freckles dots={[[118, 138]]} />
          <Bandage x={134} y={128} rotate={-18} sx={0.92} />
        </g>
      ) : (
        <Freckles dots={[[120, 132], [126, 139]]} />
      )}
      <ProfileMouth shape={s.mouth} gap />
      {s.sweat && <path d="M58 96 Q67 110 58 116 Q49 110 58 96 Z" fill="#9fdcff" {...ink4} strokeWidth={3} />}
    </g>
  );
}

function Back() {
  return (
    <g>
      <Neck />
      <ellipse cx="50" cy="114" rx="12" ry="15" fill={SKIN} {...ink4} />
      <ellipse cx="150" cy="114" rx="12" ry="15" fill={SKIN} {...ink4} />
      <path d="M50 106 Q48 54 100 52 Q152 54 150 106 Q152 162 100 164 Q48 162 50 106 Z" fill={SKIN} {...ink} />
      <path d="M44 120 L28 96 L50 92 L34 62 L64 70 L62 34 L90 54 L100 18 L114 52 L140 32 L138 68 L170 60 L154 94 L174 100 L152 124 Q150 150 130 156 L118 142 L106 158 L94 142 L82 158 L70 142 Q50 146 44 120 Z" fill={HAIR} {...ink} />
      <path d="M70 70 L84 92 M100 40 L102 70 M130 62 L118 90 M60 110 L80 120 M140 108 L120 120" stroke={STREAK} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

const FRONT_SCALE = 76 / 124;

export const DECO_HEADS: Record<View, HeadArt> = {
  front: { box: { scale: FRONT_SCALE, anchor: [100, 181] }, mask: [100, 112, 50, 50], bounds: [28, 14, 150, 178], skull: [100, 106, 62], draw: ({ expression }) => <Front expression={expression} />, native: 1 },
  threeQuarter: { box: { scale: FRONT_SCALE, anchor: [98, 181] }, mask: [112, 112, 44, 50], bounds: [26, 12, 154, 180], skull: [104, 106, 62], draw: ({ expression, facing }) => <ThreeQuarter expression={expression} facing={facing} />, native: 1 },
  profile: { box: { scale: 76 / 137, anchor: [103, 188] }, mask: [138, 112, 40, 52], bounds: [16, 0, 166, 192], skull: [104, 100, 66], draw: ({ expression, facing }) => <Profile expression={expression} facing={facing} />, native: 1 },
  back: { box: { scale: FRONT_SCALE, anchor: [100, 181] }, mask: [100, 100, 0, 0], bounds: [26, 16, 150, 176], skull: [100, 106, 62], draw: () => <Back />, native: 1 },
};
