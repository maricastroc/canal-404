import type React from "react";
import { P } from "@/lib/palette";
import { faceParts, ProfileBrow, ProfileEye, ProfileMouth, specFor, type FaceLayout, type FaceSpec } from "../canon/face";
import type { Expression, HeadArt, View } from "../canon/types";

export const GRANDMA_SKIN = { main: P.skinLight, shade: P.skinLightShade };
export const GRANDMA_HAIR = { main: "#e9e5f2", shade: "#bdb6d0" };

const ink = { stroke: P.ink, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const ink4 = { ...ink, strokeWidth: 4 };

const SKIN = GRANDMA_SKIN.main;
const SHADE = GRANDMA_SKIN.shade;
const HAIR = GRANDMA_HAIR.main;
const CURL = GRANDMA_HAIR.shade;
const BROW = "#9d95b5";
const LID = "#f8c79c";
const FRAME = "#b7893f";
const TIE = P.tomato;

const EXPRESSIONS: Partial<Record<Expression, Partial<FaceSpec>>> = {
  neutral: { mouth: "smile", look: [1, 1] },
};

const spec = (expression: Expression) => specFor(expression, EXPRESSIONS);

type Puff = readonly [number, number, number];

function Cloud({ puffs }: { puffs: readonly Puff[] }) {
  return (
    <g>
      {puffs.map(([x, y, r]) => (
        <circle key={`o${x}-${y}`} cx={x} cy={y} r={r} fill={P.ink} stroke={P.ink} strokeWidth={10} />
      ))}
      {puffs.map(([x, y, r]) => (
        <circle key={`f${x}-${y}`} cx={x} cy={y} r={r} fill={HAIR} />
      ))}
    </g>
  );
}

function Curls({ d }: { d: string }) {
  return <path d={d} fill="none" stroke={CURL} strokeWidth={3.5} strokeLinecap="round" />;
}

function Bun({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={17} fill={HAIR} {...ink} />
      <path d={`M${x - 9} ${y - 4} Q${x} ${y - 12} ${x + 9} ${y - 4}`} fill="none" stroke={CURL} strokeWidth={3.5} strokeLinecap="round" />
      <rect x={x - 13} y={y + 12} width={26} height={8} rx={4} fill={TIE} {...ink4} strokeWidth={3.5} />
    </g>
  );
}

function Neck({ x = 100 }: { x?: number }) {
  return (
    <g>
      <path d={`M${x - 15} 152 L${x - 15} 184 Q${x} 192 ${x + 15} 184 L${x + 15} 152 Z`} fill={SKIN} {...ink4} />
      <path d={`M${x - 15} 160 Q${x} 172 ${x + 15} 160 L${x + 15} 170 Q${x} 180 ${x - 15} 170 Z`} fill={SHADE} />
    </g>
  );
}

function Pearl({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r={4.2} fill={P.white} stroke={P.ink} strokeWidth={2.6} />;
}

function Rim({ children }: { children: React.ReactElement<{ fill?: string }>[] | React.ReactElement<{ fill?: string }> }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g stroke={P.ink} strokeWidth={6.5}>{children}</g>
      <g stroke={FRAME} strokeWidth={2.6}>{children}</g>
    </g>
  );
}

function Chain({ d }: { d: string }) {
  return <path d={d} fill="none" stroke={FRAME} strokeWidth={2.6} strokeDasharray="1 4.2" strokeLinecap="round" />;
}

const FRONT_FACE: FaceLayout = {
  eyes: [
    { at: [78, 112], sx: 0.94, inner: 1 },
    { at: [122, 112], sx: 0.94, inner: -1 },
  ],
  mouth: { at: [100, 147], sx: 0.94 },
  blush: [
    { at: [62, 134], rx: 9 },
    { at: [138, 134], rx: 9 },
  ],
  sweat: [160, 86],
  shake: [100, 2],
  skin: SKIN,
  lid: LID,
  browColor: BROW,
  browWidth: 5.5,
  browDrop: 4,
};

const FRONT_HAIR: readonly Puff[] = [
  [44, 104, 13],
  [44, 84, 15],
  [54, 64, 17],
  [74, 50, 18],
  [100, 44, 20],
  [126, 50, 18],
  [146, 64, 17],
  [156, 84, 15],
  [156, 104, 13],
];

function Front({ expression }: { expression: Expression }) {
  const f = faceParts(FRONT_FACE, spec(expression));
  return (
    <g>
      <Neck />
      <Bun x={100} y={22} />
      <ellipse cx="49" cy="118" rx="10" ry="13" fill={SKIN} {...ink4} />
      <ellipse cx="151" cy="118" rx="10" ry="13" fill={SKIN} {...ink4} />
      <path d="M50 108 Q48 58 100 56 Q152 58 150 108 Q152 164 100 166 Q48 164 50 108 Z" fill={SKIN} {...ink} />
      <path d="M140 86 Q156 120 136 154 Q122 164 104 164 Q140 144 140 86 Z" fill={SHADE} opacity="0.6" />
      <Cloud puffs={FRONT_HAIR} />
      <Curls d="M64 58 Q72 52 80 56 M92 42 Q100 36 108 42 M120 56 Q128 52 136 58 M40 86 Q44 80 50 82 M150 82 Q156 80 160 86" />
      <Pearl x={47} y={133} />
      <Pearl x={153} y={133} />
      <circle cx="64" cy="136" r="9" fill={P.blush} opacity="0.45" />
      <circle cx="136" cy="136" r="9" fill={P.blush} opacity="0.45" />
      {f.extras}
      {f.eyes}
      <g fill="none">
        <circle cx="78" cy="112" r="17" fill={P.skyPale} fillOpacity="0.3" />
        <circle cx="122" cy="112" r="17" fill={P.skyPale} fillOpacity="0.3" />
        <Rim>
          <circle cx="78" cy="112" r="17" />
          <circle cx="122" cy="112" r="17" />
          <path d="M95 110 Q100 105 105 110" />
          <path d="M61 108 L52 104 M139 108 L148 104" />
        </Rim>
        <path d="M67 102 Q72 98 78 99" stroke={P.white} strokeWidth="3" strokeLinecap="round" />
        <path d="M56 118 L52 120 M144 118 L148 120" stroke={SHADE} strokeWidth="2.6" strokeLinecap="round" />
      </g>
      <Chain d="M52 106 Q40 150 66 176 M148 106 Q160 150 134 176" />
      {f.brows}
      <path d="M100 120 Q96 132 104 133" fill="none" {...ink4} strokeWidth={3.5} />
      {f.mouth}
    </g>
  );
}

const TQ_FACE: FaceLayout = {
  eyes: [
    { at: [97, 112], sx: 0.94, inner: 1 },
    { at: [140, 111], sx: 0.68, inner: -1 },
  ],
  mouth: { at: [120, 147], sx: 0.8, far: 0.68, tilt: 6, sy: 0.85 },
  blush: [
    { at: [80, 136], rx: 9 },
    { at: [148, 135], rx: 5.5 },
  ],
  sweat: [62, 82],
  shake: [104, 2],
  skin: SKIN,
  lid: LID,
  browColor: BROW,
  browWidth: 5.5,
  browDrop: 4,
};

const TQ_HAIR: readonly Puff[] = [
  [50, 116, 12],
  [48, 96, 15],
  [54, 74, 17],
  [70, 56, 18],
  [94, 46, 20],
  [118, 46, 18],
  [138, 54, 16],
  [154, 70, 13],
];

function ThreeQuarter({ expression }: { expression: Expression }) {
  const f = faceParts(TQ_FACE, spec(expression));
  return (
    <g>
      <Neck x={98} />
      <Bun x={92} y={22} />
      <path d="M116 166 Q143 162 151 139 Q158 117 153 95 Q146 54 102 52 Q58 54 53 106 Q52 140 74 156 Q92 168 116 166 Z" fill={SKIN} {...ink} />
      <path d="M147 91 Q161 121 141 154 Q129 164 113 165 Q147 143 147 91 Z" fill={SHADE} opacity="0.6" />
      <ellipse cx="62" cy="118" rx="10" ry="13" fill={SKIN} {...ink4} strokeWidth={4.5} />
      <Cloud puffs={TQ_HAIR} />
      <Curls d="M60 64 Q68 58 76 62 M86 42 Q94 36 102 42 M116 44 Q124 40 132 46 M42 98 Q46 92 52 94" />
      <Pearl x={62} y={134} />
      <circle cx="82" cy="138" r="9" fill={P.blush} opacity="0.45" />
      <circle cx="149" cy="137" r="5.5" fill={P.blush} opacity="0.45" />
      {f.extras}
      {f.eyes}
      <g fill="none">
        <ellipse cx="97" cy="112" rx="16.5" ry="17" fill={P.skyPale} fillOpacity="0.3" />
        <ellipse cx="141" cy="111" rx="11.5" ry="16.5" fill={P.skyPale} fillOpacity="0.3" />
        <Rim>
          <ellipse cx="97" cy="112" rx="16.5" ry="17" />
          <ellipse cx="141" cy="111" rx="11.5" ry="16.5" />
          <path d="M114 109 Q120 104 129 108" />
          <path d="M80 108 L66 104" />
        </Rim>
        <path d="M86 102 Q91 97 98 98" stroke={P.white} strokeWidth="3" strokeLinecap="round" />
        <path d="M76 118 L72 121" stroke={SHADE} strokeWidth="2.6" strokeLinecap="round" />
      </g>
      <Chain d="M66 104 Q50 148 80 176" />
      {f.brows}
      <path d="M126 120 Q121 131 130 133" fill="none" {...ink4} strokeWidth={3.5} />
      {f.mouth}
    </g>
  );
}

const PROFILE_HAIR: readonly Puff[] = [
  [54, 128, 12],
  [48, 106, 15],
  [52, 82, 18],
  [66, 60, 19],
  [90, 46, 20],
  [116, 44, 18],
  [138, 52, 15],
  [152, 66, 11],
];

function Profile({ expression }: { expression: Expression }) {
  const s = spec(expression);
  return (
    <g>
      <path d="M90 148 L90 190 L116 190 L116 148 Z" fill={SKIN} {...ink} />
      <path d="M93 152 L113 152 L113 164 Q102 170 93 162 Z" fill={SHADE} opacity="0.7" />
      <Bun x={70} y={30} />
      <path
        d="M112 167 Q70 165 50 132 Q36 100 50 70 Q70 40 104 40 Q146 42 156 80 Q160 94 160 102 Q166 110 175 115 Q181 123 171 127 Q164 128 161 130 Q165 136 162 140 Q159 145 163 150 Q161 162 141 166 Q127 169 112 167 Z"
        fill={SKIN}
        {...ink}
        strokeWidth={5.5}
      />
      <path d="M58 128 Q78 160 118 164 Q82 152 66 126 Z" fill={SHADE} opacity="0.55" />
      <ellipse cx="87" cy="117" rx="11" ry="15" fill={SKIN} {...ink4} strokeWidth={4.5} />
      <path d="M83 110 Q92 108 92 117 Q92 124 85 124" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      <Cloud puffs={PROFILE_HAIR} />
      <Curls d="M56 70 Q62 64 70 66 M82 44 Q90 38 98 42 M112 40 Q120 36 128 42 M38 104 Q42 98 48 100" />
      <Pearl x={88} y={134} />
      <ellipse cx="136" cy="134" rx="9" ry="8" fill={P.blush} opacity={0.45} />
      {s.blush && <ellipse cx="138" cy="132" rx="9" ry="8" fill={P.blush} opacity={0.6} />}
      <ProfileEye at={[143, 107]} spec={s} lid={LID} />
      <ellipse cx="145" cy="107" rx="11.5" ry="16" fill={P.skyPale} fillOpacity="0.3" />
      <Rim>
        <path d="M133 104 L94 107" />
        <ellipse cx="145" cy="107" rx="11.5" ry="16" />
      </Rim>
      <path d="M126 113 L121 115" stroke={SHADE} strokeWidth="2.6" strokeLinecap="round" />
      <Chain d="M94 107 Q84 150 104 178" />
      <path d="M138 96 Q142 91 148 92" fill="none" stroke={P.white} strokeWidth="3.5" strokeLinecap="round" />
      <ProfileBrow shape={s.brows} drop={2} color={BROW} width={5.5} />
      <ProfileMouth shape={s.mouth} />
      {s.sweat && <path d="M66 64 Q75 78 66 84 Q57 78 66 64 Z" fill="#9fdcff" {...ink4} strokeWidth={3} />}
      {s.shake && <path d="M104 18 l-2 -16 M128 22 l6 -14 M82 26 l-8 -12" fill="none" {...ink4} />}
    </g>
  );
}

const BACK_HAIR: readonly Puff[] = [
  [48, 112, 14],
  [44, 90, 16],
  [54, 68, 18],
  [74, 52, 19],
  [100, 46, 20],
  [126, 52, 19],
  [146, 68, 18],
  [156, 90, 16],
  [152, 112, 14],
  [70, 132, 15],
  [100, 140, 16],
  [130, 132, 15],
  [100, 96, 40],
];

function Back() {
  return (
    <g>
      <Neck />
      <ellipse cx="49" cy="118" rx="10" ry="13" fill={SKIN} {...ink4} />
      <ellipse cx="151" cy="118" rx="10" ry="13" fill={SKIN} {...ink4} />
      <Cloud puffs={BACK_HAIR} />
      <Curls d="M66 66 Q74 60 82 64 M92 50 Q100 44 108 50 M118 64 Q126 60 134 66 M62 104 Q70 98 78 102 M96 116 Q104 110 112 116 M122 102 Q130 98 138 104 M82 136 Q90 130 98 134" />
      <Pearl x={47} y={133} />
      <Pearl x={153} y={133} />
      <Bun x={100} y={22} />
    </g>
  );
}

const SCALE = 0.58;

export const GRANDMA_HEADS: Record<View, HeadArt> = {
  front: { box: { scale: SCALE, anchor: [100, 181] }, mask: [100, 116, 48, 48], bounds: [28, 3, 144, 175], skull: [100, 104, 64], draw: ({ expression }) => <Front expression={expression} />, native: 1 },
  threeQuarter: { box: { scale: SCALE, anchor: [98, 181] }, mask: [112, 114, 42, 48], bounds: [32, 3, 140, 177], skull: [104, 104, 64], draw: ({ expression }) => <ThreeQuarter expression={expression} />, native: 1 },
  profile: { box: { scale: SCALE * (124 / 137), anchor: [103, 188] }, mask: [138, 116, 40, 50], bounds: [30, 11, 152, 181], skull: [104, 102, 66], draw: ({ expression }) => <Profile expression={expression} />, native: 1 },
  back: { box: { scale: SCALE, anchor: [100, 181] }, mask: [100, 100, 0, 0], bounds: [28, 3, 144, 175], skull: [100, 104, 64], draw: () => <Back />, native: 1 },
};
