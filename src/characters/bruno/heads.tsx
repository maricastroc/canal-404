import { P } from "@/lib/palette";
import { faceParts, ProfileBrow, ProfileEye, ProfileMouth, specFor, type FaceLayout } from "../canon/face";
import type { Expression, HeadArt, View } from "../canon/types";

export const BRUNO_SKIN = { main: P.skinLight, shade: P.skinLightShade };
export const BRUNO_HAIR = { main: "#4a2c1c", shade: "#6b4430" };
const LID = "#f8c79c";

const ink = { stroke: P.ink, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const ink4 = { ...ink, strokeWidth: 4 };

const SKIN = BRUNO_SKIN.main;
const SHADE = BRUNO_SKIN.shade;
const HAIR = BRUNO_HAIR.main;
const HAIR_HI = BRUNO_HAIR.shade;

function Neck({ x = 100 }: { x?: number }) {
  return (
    <g>
      <path d={`M${x - 16} 150 L${x - 16} 184 Q${x} 192 ${x + 16} 184 L${x + 16} 150 Z`} fill={SKIN} {...ink4} />
      <path d={`M${x - 16} 158 Q${x} 170 ${x + 16} 158 L${x + 16} 168 Q${x} 178 ${x - 16} 168 Z`} fill={SHADE} />
    </g>
  );
}

const FRONT_FACE: FaceLayout = {
  eyes: [
    { at: [77, 108], sx: 1, inner: 1 },
    { at: [123, 108], sx: 1, inner: -1 },
  ],
  mouth: { at: [100, 142], sx: 1 },
  blush: [
    { at: [62, 130], rx: 9 },
    { at: [138, 130], rx: 9 },
  ],
  sweat: [160, 72],
  shake: [100, 26],
  skin: SKIN,
  lid: LID,
};

function Front({ expression, blink }: { expression: Expression; blink?: boolean }) {
  const f = faceParts(FRONT_FACE, specFor(expression, undefined, blink));
  return (
    <g>
      <Neck />
      <ellipse cx="50" cy="112" rx="11" ry="14" fill={SKIN} {...ink4} />
      <ellipse cx="150" cy="112" rx="11" ry="14" fill={SKIN} {...ink4} />
      <path d="M50 104 Q48 50 100 48 Q152 50 150 104 Q152 160 100 162 Q48 160 50 104 Z" fill={SKIN} {...ink} />
      <path d="M140 80 Q156 116 136 150 Q122 160 104 160 Q140 140 140 80 Z" fill={SHADE} opacity="0.6" />
      <path d="M46 100 Q38 50 92 38 Q146 30 158 80 Q160 96 152 100 Q148 72 118 70 Q98 82 70 74 Q58 84 56 104 Z" fill={HAIR} {...ink} />
      <path d="M96 40 Q104 22 118 26 Q108 30 106 42" fill={HAIR} {...ink4} />
      <path d="M70 60 Q92 52 118 58" fill="none" stroke={HAIR_HI} strokeWidth="4" strokeLinecap="round" />
      {f.extras}
      {f.eyes}
      <g fill="none">
        <circle cx="77" cy="108" r="21" fill={P.skyPale} fillOpacity="0.35" {...ink} />
        <circle cx="123" cy="108" r="21" fill={P.skyPale} fillOpacity="0.35" {...ink} />
        <path d="M98 106 Q100 102 102 106" {...ink4} />
        <path d="M56 104 L50 100 M144 104 L150 100" {...ink4} />
        <path d="M64 96 Q70 90 78 92" stroke={P.white} strokeWidth="3.5" strokeLinecap="round" />
      </g>
      {f.brows}
      <path d="M100 116 Q96 128 104 129" fill="none" {...ink4} strokeWidth={3.5} />
      {f.mouth}
    </g>
  );
}

const TQ_FACE: FaceLayout = {
  eyes: [
    { at: [97, 109], sx: 1, inner: 1 },
    { at: [140, 108], sx: 0.72, inner: -1 },
  ],
  mouth: { at: [120, 143], sx: 0.84, far: 0.68, tilt: 6, sy: 0.85 },
  blush: [
    { at: [80, 132], rx: 9 },
    { at: [148, 131], rx: 5.5 },
  ],
  sweat: [64, 74],
  shake: [112, 24],
  skin: SKIN,
  lid: LID,
};

function ThreeQuarter({ expression, blink }: { expression: Expression; blink?: boolean }) {
  const f = faceParts(TQ_FACE, specFor(expression, undefined, blink));
  return (
    <g>
      <Neck x={98} />
      <path d="M116 163 Q143 159 151 136 Q158 114 153 92 Q146 50 102 48 Q58 50 53 102 Q52 136 74 153 Q92 165 116 163 Z" fill={SKIN} {...ink} />
      <path d="M147 88 Q161 118 141 151 Q129 161 113 162 Q147 140 147 88 Z" fill={SHADE} opacity="0.6" />
      <path d="M60 128 Q70 150 92 158 Q74 146 68 126 Z" fill={SHADE} opacity="0.45" />
      <path d="M49 138 Q33 100 45 68 Q60 35 103 34 Q147 32 161 78 Q164 95 156 100 Q151 77 130 75 Q113 86 95 78 Q82 80 79 92 L79 111 Q75 116 71 109 L71 99 Q64 96 58 102 Q52 116 57 132 Q55 141 49 138 Z" fill={HAIR} {...ink} />
      <path d="M104 37 Q113 17 129 22 Q118 27 117 39" fill={HAIR} {...ink4} />
      <path d="M74 58 Q98 47 128 53" fill="none" stroke={HAIR_HI} strokeWidth="4" strokeLinecap="round" />
      <path d="M50 92 Q54 72 66 63" fill="none" stroke={HAIR_HI} strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="62" cy="113" rx="10" ry="14" fill={SKIN} {...ink4} strokeWidth={4.5} />
      <path d="M59 106 Q67 105 67 113 Q67 120 61 120" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      {f.extras}
      {f.eyes}
      <g fill="none">
        <path d="M78 104 L66 101" {...ink4} strokeWidth={4.5} />
        <ellipse cx="97" cy="109" rx="20.5" ry="21" fill={P.skyPale} fillOpacity="0.35" {...ink} />
        <ellipse cx="141" cy="108" rx="14.5" ry="20.5" fill={P.skyPale} fillOpacity="0.35" {...ink} />
        <path d="M117.5 106 Q122 101 126.5 105" {...ink4} />
        <path d="M155 102 L159 100" {...ink4} />
        <path d="M84 97 Q90 91 98 93" stroke={P.white} strokeWidth="3.5" strokeLinecap="round" />
      </g>
      {f.brows}
      <path d="M126 117 Q121 128 130 130" fill="none" {...ink4} strokeWidth={3.5} />
      {f.mouth}
    </g>
  );
}

function Profile({ expression, blink }: { expression: Expression; blink?: boolean }) {
  const spec = specFor(expression, undefined, blink);
  return (
    <g>
      <path d="M90 146 L90 190 L116 190 L116 146 Z" fill={SKIN} {...ink} />
      <path d="M93 150 L113 150 L113 162 Q102 168 93 160 Z" fill={SHADE} opacity="0.7" />
      <path
        d="M112 167 Q70 165 50 132 Q36 100 50 70 Q70 40 104 40 Q146 42 156 80 Q160 94 160 102 Q166 110 175 115 Q181 123 171 127 Q164 128 161 130 Q165 136 162 140 Q159 145 163 150 Q161 162 141 166 Q127 169 112 167 Z"
        fill={SKIN}
        {...ink}
        strokeWidth={5.5}
      />
      <path d="M58 126 Q78 158 118 162 Q82 150 66 124 Z" fill={SHADE} opacity="0.55" />
      <path d="M164 118 Q170 120 168 124" fill="none" stroke={SHADE} strokeWidth="3" strokeLinecap="round" />
      <path
        d="M56 140 Q34 108 42 74 Q54 36 100 31 Q150 29 167 70 Q172 86 163 93 Q158 80 148 78 Q143 89 132 86 Q126 78 117 80 Q108 84 103 92 L103 112 Q99 116 95 110 L95 98 Q85 94 76 100 Q70 114 76 134 Q68 145 56 140 Z"
        fill={HAIR}
        {...ink}
        strokeWidth={5.5}
      />
      <path d="M91 34 Q97 13 116 16 Q104 22 104 34" fill={HAIR} {...ink4} />
      <path d="M66 54 Q92 40 126 44" fill="none" stroke={HAIR_HI} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M50 88 Q56 72 68 66" fill="none" stroke={HAIR_HI} strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="87" cy="114" rx="11" ry="15" fill={SKIN} {...ink4} strokeWidth={4.5} />
      <path d="M83 107 Q92 105 92 114 Q92 121 85 121" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      {spec.blush && <ellipse cx="138" cy="130" rx="9" ry="8" fill={P.blush} opacity={0.6} />}
      <ProfileEye at={[143, 107]} spec={spec} lid={LID} />
      <path d="M129 101 L92 105" fill="none" {...ink4} strokeWidth={4.5} />
      <ellipse cx="145" cy="107" rx="15.5" ry="20.5" fill={P.skyPale} fillOpacity="0.35" {...ink} />
      <path d="M160 101 L166 103" {...ink4} />
      <path d="M137 95 Q141 90 147 91" fill="none" stroke={P.white} strokeWidth="3.5" strokeLinecap="round" />
      <ProfileBrow shape={spec.brows} />
      <ProfileMouth shape={spec.mouth} />
      {spec.sweat && <path d="M66 60 Q75 74 66 80 Q57 74 66 60 Z" fill="#9fdcff" {...ink4} strokeWidth={3} />}
      {spec.shake && <path d="M100 22 l-2 -16 M124 24 l6 -14 M78 28 l-8 -12" fill="none" {...ink4} />}
    </g>
  );
}

function Back() {
  return (
    <g>
      <Neck />
      <path d="M44 100 L60 104 M156 100 L140 104" stroke={P.ink} strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="50" cy="112" rx="11" ry="14" fill={SKIN} {...ink4} />
      <ellipse cx="150" cy="112" rx="11" ry="14" fill={SKIN} {...ink4} />
      <path d="M46 108 Q40 46 100 42 Q160 46 154 108 Q156 150 138 160 Q118 154 100 164 Q82 154 62 160 Q44 150 46 108 Z" fill={HAIR} {...ink} />
      <path d="M70 66 Q80 104 76 144 M100 56 Q106 100 100 150 M130 66 Q122 104 126 144" fill="none" stroke={HAIR_HI} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M96 44 Q104 24 118 28 Q108 32 108 44" fill={HAIR} {...ink4} />
    </g>
  );
}

const FRONT_SCALE = 76 / 124;

export const BRUNO_HEADS: Record<View, HeadArt> = {
  front: { box: { scale: FRONT_SCALE, anchor: [100, 181] }, mask: [100, 108, 50, 50], bounds: [36, 18, 128, 176], skull: [100, 102, 62], draw: ({ expression, blink }) => <Front expression={expression} blink={blink} />, native: 1 },
  threeQuarter: { box: { scale: FRONT_SCALE, anchor: [98, 181] }, mask: [112, 110, 44, 50], bounds: [32, 14, 132, 180], skull: [104, 102, 62], draw: ({ expression, blink }) => <ThreeQuarter expression={expression} blink={blink} />, native: 1 },
  profile: { box: { scale: 76 / 137, anchor: [103, 188] }, mask: [138, 112, 40, 52], bounds: [28, 8, 156, 184], skull: [104, 100, 66], draw: ({ expression, blink }) => <Profile expression={expression} blink={blink} />, native: 1 },
  back: { box: { scale: FRONT_SCALE, anchor: [100, 181] }, mask: [100, 100, 0, 0], bounds: [36, 20, 128, 172], skull: [100, 102, 62], draw: () => <Back />, native: 1 },
};
