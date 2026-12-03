import { P } from "@/lib/palette";
import { faceParts, ProfileBrow, ProfileEye, ProfileMouth, specFor, type FaceSpec } from "../canon/face";
import type { Expression, Facing, HeadArt, View } from "../canon/types";

export const MILA_SKIN = { main: P.skinFair, shade: P.skinFairShade };
export const MILA_HAIR = { main: "#2a1f3d", shade: P.plum700 };

const ink = { stroke: P.ink, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const ink4 = { ...ink, strokeWidth: 4 };

const SKIN = MILA_SKIN.main;
const SHADE = MILA_SKIN.shade;
const HAIR = MILA_HAIR.main;
const STRAND = MILA_HAIR.shade;

const EXPRESSIONS: Partial<Record<Expression, Partial<FaceSpec>>> = {
  neutral: { eyes: "half", brows: "none", mouth: "flat", look: [1, 2] },
  happy: { eyes: "half", brows: "none", mouth: "smile", look: [1, 2] },
  smug: { brows: "none", look: [2, 1] },
  celebrating: { eyes: "smile", brows: "none", mouth: "grin", blush: false },
  tired: { eyes: "closed", brows: "none", mouth: "flat" },
  angry: { mouth: "teeth" },
};

const spec = (expression: Expression) => specFor(expression, EXPRESSIONS);

function Clip({ x, y, turn, sx = 1 }: { x: number; y: number; turn: number; sx?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${sx} 1)`}>
      <circle r="13" fill={P.white} {...ink4} />
      <circle r="6" fill={P.mint} stroke={P.ink} strokeWidth="2.5" />
      <circle r="2.6" fill={P.ink} />
      <path d="M-13 0 L-20 -6 M-13 4 L-21 4" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function Neck({ x = 100 }: { x?: number }) {
  return (
    <g>
      <path d={`M${x - 15} 150 L${x - 15} 184 Q${x} 192 ${x + 15} 184 L${x + 15} 150 Z`} fill={SKIN} {...ink4} />
      <path d={`M${x - 15} 158 Q${x} 170 ${x + 15} 158 L${x + 15} 168 Q${x} 178 ${x - 15} 168 Z`} fill={SHADE} />
    </g>
  );
}

function Blush({ at }: { at: [number, number, number][] }) {
  return (
    <g fill={P.bubblegum} opacity="0.4">
      {at.map(([x, y, rx]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={rx} ry="5" />
      ))}
    </g>
  );
}

function FrontBack() {
  return (
    <g>
      <path d="M36 110 Q30 40 100 36 Q170 40 164 110 L172 212 Q100 220 28 212 Z" fill={HAIR} {...ink} />
      <path d="M44 150 L42 204 M156 150 L158 204" stroke={STRAND} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function Front({ expression }: { expression: Expression }) {
  const f = faceParts(
    {
      eyes: [
        { at: [78, 112], sx: 1, inner: 1 },
        { at: [122, 112], sx: 1, inner: -1 },
      ],
      mouth: { at: [100, 144], sx: 1 },
      blush: [
        { at: [70, 132], rx: 9 },
        { at: [130, 132], rx: 9 },
      ],
      sweat: [158, 78],
      shake: [100, 22],
      skin: SKIN,
      lid: SKIN,
    },
    spec(expression),
  );
  return (
    <g>
      <Neck />
      <path d="M52 104 Q50 54 100 52 Q150 54 148 104 Q150 160 100 162 Q50 160 52 104 Z" fill={SKIN} {...ink} />
      <path d="M138 82 Q154 116 134 150 Q122 160 104 160 Q138 140 138 82 Z" fill={SHADE} opacity="0.6" />
      <Blush at={[[70, 132, 9], [130, 132, 9]]} />
      <path d="M46 96 Q46 44 100 44 Q154 44 154 96 L140 98 L136 82 L124 96 L118 80 L106 96 L100 80 L92 96 L84 80 L76 96 L66 82 L60 98 Z" fill={HAIR} {...ink} />
      <path d="M50 100 Q44 150 58 186 L46 190 Q34 150 42 100 Z M150 100 Q156 150 142 186 L154 190 Q166 150 158 100 Z" fill={HAIR} {...ink4} />
      <Clip x={138} y={64} turn={18} />
      {f.extras}
      {f.eyes}
      {f.brows}
      <path d="M100 120 Q97 128 103 129" fill="none" {...ink4} strokeWidth={3} />
      {f.mouth}
    </g>
  );
}

function ThreeQuarterBack() {
  return (
    <g>
      <path d="M38 118 Q32 44 102 38 Q162 42 162 100 L166 208 Q102 218 34 208 Z" fill={HAIR} {...ink} />
      <path d="M44 150 L42 200 M60 156 L60 204" stroke={STRAND} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function ThreeQuarter({ expression, facing }: { expression: Expression; facing: Facing }) {
  const f = faceParts(
    {
      eyes: [
        { at: [97, 112], sx: 1, inner: 1 },
        { at: [139, 111], sx: 0.72, inner: -1 },
      ],
      mouth: { at: [119, 145], sx: 0.84, far: 0.68, tilt: 6, sy: 0.85 },
      blush: [
        { at: [82, 133], rx: 9 },
        { at: [147, 132], rx: 5.5 },
      ],
      sweat: [56, 82],
      shake: [110, 20],
      skin: SKIN,
      lid: SKIN,
    },
    spec(expression),
  );
  const leftIsFar = facing === 1;
  return (
    <g>
      <Neck x={98} />
      {!leftIsFar && <Clip x={56} y={64} turn={-20} />}
      <path d="M116 163 Q143 159 151 136 Q158 114 153 92 Q146 50 102 48 Q58 50 53 102 Q52 136 74 153 Q92 165 116 163 Z" fill={SKIN} {...ink} />
      <path d="M147 88 Q161 118 141 151 Q129 161 113 162 Q147 140 147 88 Z" fill={SHADE} opacity="0.6" />
      <Blush at={[[82, 133, 9], [147, 132, 6]]} />
      <path d="M48 112 Q40 46 104 40 Q162 44 160 100 L151 101 L147 85 L137 98 L132 83 L122 97 L117 82 L107 96 L101 83 L93 97 L86 84 L78 99 L70 88 L64 104 Z" fill={HAIR} {...ink} />
      <path d="M64 102 Q54 150 66 190 L50 194 Q38 150 50 102 Z" fill={HAIR} {...ink4} />
      <path d="M156 100 Q162 146 153 184 L162 186 Q170 146 164 100 Z" fill={HAIR} {...ink4} />
      {leftIsFar ? <Clip x={148} y={60} turn={22} sx={0.8} /> : <Clip x={62} y={62} turn={-18} />}
      {f.extras}
      {f.eyes}
      {f.brows}
      <path d="M124 120 Q121 128 127 129" fill="none" {...ink4} strokeWidth={3} />
      {f.mouth}
    </g>
  );
}

const PROFILE_CAP = "M168 92 L160 80 L153 93 L145 80 L138 93 L130 80 L123 93 L115 80 L108 92 L101 86 Q95 116 100 150 Q103 168 98 180 L42 180 Q30 146 34 108 Q38 50 90 33 Q142 22 162 52 Q170 70 168 92 Z";
const PROFILE_SKULL = "M112 167 Q70 165 50 132 Q36 100 50 70 Q70 40 104 40 Q146 42 156 80 Q160 94 159 102 Q164 110 171 114 Q177 121 168 126 Q163 127 160 129 Q164 135 161 139 Q158 144 162 150 Q160 162 141 166 Q127 169 112 167 Z";

function ProfileBack() {
  return (
    <g>
      <path d="M40 150 Q34 186 40 214 Q74 220 106 212 Q100 188 100 160 Z" fill={HAIR} {...ink} strokeWidth={5.5} />
      <path d="M52 170 Q50 192 54 208 M70 172 Q68 194 72 210 M88 170 Q86 192 90 208" fill="none" stroke={STRAND} strokeWidth="3.5" strokeLinecap="round" />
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
      <ellipse cx="128" cy="134" rx="8" ry="4.5" fill={P.bubblegum} opacity="0.4" />
      {!leftVisible && <Clip x={110} y={28} turn={10} sx={0.8} />}
      <path
        d={PROFILE_CAP}
        fill={HAIR}
        {...ink}
        strokeWidth={5.5}
      />
      <path d="M82 46 Q110 32 140 38" fill="none" stroke={STRAND} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M50 104 Q46 140 52 172 M66 96 Q62 136 68 172 M84 104 Q80 140 86 172" fill="none" stroke={STRAND} strokeWidth="3.5" strokeLinecap="round" />
      {leftVisible && <Clip x={112} y={48} turn={14} />}
      {s.blush && <ellipse cx="128" cy="134" rx="9" ry="7" fill={P.blush} opacity={0.5} />}
      <ProfileEye at={[143, 107]} spec={s} lid={SKIN} />
      <ProfileBrow shape={s.brows} />
      <ProfileMouth shape={s.mouth} />
      {s.sweat && <path d="M60 64 Q69 78 60 84 Q51 78 60 64 Z" fill="#9fdcff" {...ink4} strokeWidth={3} />}
    </g>
  );
}

function Back() {
  return (
    <g>
      <Neck />
      <path d="M40 106 Q34 44 100 40 Q166 44 160 106 L168 212 Q100 220 32 212 Z" fill={HAIR} {...ink} />
      <path d="M62 64 Q56 130 62 204 M100 50 Q104 130 100 210 M138 64 Q144 130 138 204" fill="none" stroke={STRAND} strokeWidth="4" strokeLinecap="round" />
      <Clip x={62} y={64} turn={-18} />
    </g>
  );
}

const FRONT_SCALE = 76 / 124;

export const MILA_HEADS: Record<View, HeadArt> = {
  front: { box: { scale: FRONT_SCALE, anchor: [100, 181] }, mask: [100, 114, 46, 48], bounds: [24, 32, 152, 190], skull: [100, 106, 60], draw: ({ expression }) => <Front expression={expression} />, drawBack: () => <FrontBack />, native: 1 },
  threeQuarter: { box: { scale: FRONT_SCALE, anchor: [98, 181] }, mask: [112, 112, 42, 48], bounds: [28, 34, 146, 186], skull: [104, 106, 60], draw: ({ expression, facing }) => <ThreeQuarter expression={expression} facing={facing} />, drawBack: () => <ThreeQuarterBack />, native: 1 },
  profile: { box: { scale: 76 / 137, anchor: [103, 188] }, mask: [138, 112, 40, 52], bounds: [26, 18, 154, 204], skull: [104, 100, 66], hull: [PROFILE_CAP, PROFILE_SKULL], draw: ({ expression, facing }) => <Profile expression={expression} facing={facing} />, drawBack: () => <ProfileBack />, native: 1 },
  back: { box: { scale: FRONT_SCALE, anchor: [100, 181] }, mask: [100, 100, 0, 0], bounds: [26, 34, 148, 188], skull: [100, 106, 60], draw: () => <Back />, native: 1, coversCollar: true },
};
