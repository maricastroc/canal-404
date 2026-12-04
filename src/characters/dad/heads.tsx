import { P } from "@/lib/palette";
import { faceParts, ProfileBrow, ProfileEye, ProfileMouth, specFor, type FaceLayout, type FaceSpec } from "../canon/face";
import type { Expression, HeadArt, View } from "../canon/types";
import type { V } from "../canon/vec";

export const DAD_SKIN = { main: P.skinTan, shade: P.skinTanShade };
export const DAD_HAIR = { main: "#2a1d1a", shade: "#4a3630" };

const ink = { stroke: P.ink, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const ink4 = { ...ink, strokeWidth: 4 };

const SKIN = DAD_SKIN.main;
const SHADE = DAD_SKIN.shade;
const FLUSH = "#e98a6e";
const HAIR = DAD_HAIR.main;
const HAIR_HI = DAD_HAIR.shade;
const LID = "#d9935f";

const EXPRESSIONS: Partial<Record<Expression, Partial<FaceSpec>>> = {
  surprised: { shake: true, mouth: "gasp" },
  asleep: { mouth: "flat" },
};

type Draw = { expression: Expression; blink?: boolean; look?: V };

const spec = ({ expression, blink, look }: Draw) => specFor(expression, EXPRESSIONS, blink, look);
const spiky = (e: Expression) => e === "surprised" || e === "scared" || e === "angry";
const skinFor = (e: Expression) => (e === "angry" ? FLUSH : SKIN);

function Neck({ x = 100 }: { x?: number }) {
  return (
    <g>
      <path d={`M${x - 20} 150 L${x - 20} 186 Q${x} 194 ${x + 20} 186 L${x + 20} 150 Z`} fill={SKIN} {...ink4} />
      <path d={`M${x - 20} 160 Q${x} 174 ${x + 20} 160 L${x + 20} 170 Q${x} 182 ${x - 20} 170 Z`} fill={SHADE} />
    </g>
  );
}

function Fume({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke={P.tomato} strokeWidth="6" strokeLinecap="round">
      <path d="M-12 -4 Q-4 -4 -4 -12 M4 -12 Q4 -4 12 -4 M12 4 Q4 4 4 12 M-4 12 Q-4 4 -12 4" />
    </g>
  );
}

const FRONT_FACE: FaceLayout = {
  eyes: [
    { at: [77, 108], sx: 1, inner: 1 },
    { at: [123, 108], sx: 1, inner: -1 },
  ],
  mouth: { at: [100, 156], sx: 0.9 },
  blush: [
    { at: [62, 132], rx: 9 },
    { at: [138, 132], rx: 9 },
  ],
  sweat: [160, 80],
  shake: [100, 6],
  skin: SKIN,
  lid: LID,
  browColor: HAIR,
  browWidth: 7,
  browDrop: 6,
};

const FRONT_HAIR = "M44 100 Q36 52 70 40 L76 26 L88 38 L100 20 L110 38 L126 26 L128 42 Q162 52 156 100 Q150 80 134 74 Q118 84 100 74 Q82 84 66 74 Q52 82 50 104 Z";
const FRONT_SPIKES = "M44 100 Q36 52 66 40 L64 16 L84 34 L96 8 L108 34 L126 12 L130 40 Q164 52 156 100 Q150 80 134 74 Q118 84 100 74 Q82 84 66 74 Q52 82 50 104 Z";

function Front(props: Draw) {
  const s = spec(props);
  const f = faceParts({ ...FRONT_FACE, skin: skinFor(props.expression) }, s);
  return (
    <g>
      <Neck />
      <ellipse cx="48" cy="112" rx="11" ry="14" fill={SKIN} {...ink4} />
      <ellipse cx="152" cy="112" rx="11" ry="14" fill={SKIN} {...ink4} />
      <path d="M48 106 Q46 50 100 46 Q154 50 152 106 Q154 166 100 168 Q46 166 48 106 Z" fill={skinFor(props.expression)} {...ink} />
      <path d="M140 82 Q158 120 136 156 Q122 166 104 166 Q140 144 140 82 Z" fill={SHADE} opacity="0.6" />
      <path d={spiky(props.expression) ? FRONT_SPIKES : FRONT_HAIR} fill={HAIR} {...ink} />
      <path d="M44 100 L44 126 Q51 126 53 112 Z M156 100 L156 126 Q149 126 147 112 Z" fill={HAIR} {...ink4} strokeWidth={3} />
      <path d="M74 60 Q96 52 122 58" fill="none" stroke={HAIR_HI} strokeWidth="4" strokeLinecap="round" />
      {f.extras}
      {f.eyes}
      {f.brows}
      <path d="M96 112 Q92 130 104 130 Q112 128 106 118" fill={SHADE} {...ink4} />
      {f.mouth}
      <path d="M100 133 Q87 127 72 136 Q79 143 92 140 Q98 138 100 135.5 Q102 138 108 140 Q121 143 128 136 Q113 127 100 133 Z" fill={HAIR} {...ink4} strokeWidth={3.5} />
      {props.expression === "angry" && <Fume x={152} y={48} />}
    </g>
  );
}

const TQ_FACE: FaceLayout = {
  eyes: [
    { at: [96, 110], sx: 0.94, inner: 1 },
    { at: [138, 109], sx: 0.7, inner: -1 },
  ],
  mouth: { at: [120, 156], sx: 0.8, far: 0.7, tilt: 6, sy: 0.85 },
  blush: [
    { at: [80, 134], rx: 9 },
    { at: [148, 133], rx: 5.5 },
  ],
  sweat: [62, 80],
  shake: [104, 6],
  skin: SKIN,
  lid: LID,
  browColor: HAIR,
  browWidth: 7,
  browDrop: 6,
};

const TQ_HAIR = "M52 112 Q42 58 80 42 L88 28 L98 40 L110 22 L118 40 L134 30 L134 46 Q160 58 156 98 Q148 80 134 76 Q120 84 104 76 Q88 84 74 78 Q62 88 62 110 Z";
const TQ_SPIKES = "M52 112 Q42 58 78 42 L78 18 L96 36 L108 10 L118 36 L136 16 L136 44 Q162 58 156 98 Q148 80 134 76 Q120 84 104 76 Q88 84 74 78 Q62 88 62 110 Z";

function ThreeQuarter(props: Draw) {
  const s = spec(props);
  const f = faceParts({ ...TQ_FACE, skin: skinFor(props.expression) }, s);
  return (
    <g>
      <Neck x={98} />
      <path d="M116 168 Q144 164 152 140 Q159 118 154 96 Q147 52 102 50 Q56 52 52 106 Q51 142 74 158 Q92 170 116 168 Z" fill={skinFor(props.expression)} {...ink} />
      <path d="M148 92 Q162 122 142 156 Q130 166 114 167 Q148 145 148 92 Z" fill={SHADE} opacity="0.6" />
      <ellipse cx="60" cy="116" rx="10" ry="14" fill={SKIN} {...ink4} strokeWidth={4.5} />
      <path d={spiky(props.expression) ? TQ_SPIKES : TQ_HAIR} fill={HAIR} {...ink} />
      <path d="M58 104 L58 128 Q65 128 67 114 Z" fill={HAIR} {...ink4} strokeWidth={3} />
      <path d="M84 60 Q106 52 132 60" fill="none" stroke={HAIR_HI} strokeWidth="4" strokeLinecap="round" />
      {f.extras}
      {f.eyes}
      {f.brows}
      <path d="M124 112 Q120 130 132 131 Q140 129 134 119" fill={SHADE} {...ink4} />
      {f.mouth}
      <path d="M124 134 Q111 128 98 137 Q105 144 116 141 Q122 139 124 136.5 Q127 139 132 141 Q141 144 148 136 Q137 128 124 134 Z" fill={HAIR} {...ink4} strokeWidth={3.5} />
      {props.expression === "angry" && <Fume x={150} y={46} />}
    </g>
  );
}

const PROFILE_HAIR = "M54 136 Q34 104 42 72 Q54 36 98 32 L104 18 L114 32 L126 20 L130 36 L142 30 L142 44 Q162 56 164 86 Q156 80 148 80 Q140 90 128 84 Q118 80 108 88 L106 112 Q100 118 94 110 L94 98 Q84 94 76 100 Q70 116 76 134 Q66 144 54 136 Z";
const PROFILE_SPIKES = "M54 136 Q34 104 42 72 Q54 36 96 30 L96 8 L112 28 L124 6 L130 30 L148 18 L144 42 Q164 56 164 86 Q156 80 148 80 Q140 90 128 84 Q118 80 108 88 L106 112 Q100 118 94 110 L94 98 Q84 94 76 100 Q70 116 76 134 Q66 144 54 136 Z";

function Profile(props: Draw) {
  const s = spec(props);
  return (
    <g>
      <path d="M88 148 L88 192 L118 192 L118 148 Z" fill={SKIN} {...ink} />
      <path d="M91 152 L115 152 L115 164 Q102 170 91 162 Z" fill={SHADE} opacity="0.7" />
      <path
        d="M112 167 Q70 165 50 132 Q36 100 50 70 Q70 40 104 40 Q146 42 156 80 Q160 94 160 102 Q168 110 178 116 Q184 124 173 128 Q164 129 161 131 Q165 137 162 141 Q159 146 163 151 Q161 163 141 167 Q127 170 112 167 Z"
        fill={skinFor(props.expression)}
        {...ink}
        strokeWidth={5.5}
      />
      <path d="M58 126 Q78 158 118 162 Q82 150 66 124 Z" fill={SHADE} opacity="0.55" />
      <path d={spiky(props.expression) ? PROFILE_SPIKES : PROFILE_HAIR} fill={HAIR} {...ink} strokeWidth={5.5} />
      <path d="M64 58 Q90 44 124 46" fill="none" stroke={HAIR_HI} strokeWidth="4.5" strokeLinecap="round" />
      <ellipse cx="86" cy="116" rx="11" ry="15" fill={SKIN} {...ink4} strokeWidth={4.5} />
      <path d="M82 109 Q91 107 91 116 Q91 123 84 123" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      {s.blush && <ellipse cx="136" cy="132" rx="9" ry="8" fill={P.blush} opacity={0.6} />}
      <ProfileEye at={[143, 107]} spec={s} lid={LID} />
      <ProfileBrow shape={s.brows} drop={4} color={HAIR} width={7} />
      <ProfileMouth shape={s.mouth} />
      <path d="M170 133 Q158 128 146 136 Q150 143 158 141 Q166 141 172 137 Z" fill={HAIR} {...ink4} strokeWidth={3.5} />
      {s.sweat && <path d="M66 60 Q75 74 66 80 Q57 74 66 60 Z" fill="#9fdcff" {...ink4} strokeWidth={3} />}
      {s.shake && <path d="M100 4 l-2 -14 M126 6 l6 -12 M80 14 l-8 -10" fill="none" {...ink4} />}
      {props.expression === "angry" && <Fume x={62} y={44} />}
    </g>
  );
}

function Back() {
  return (
    <g>
      <Neck />
      <ellipse cx="48" cy="112" rx="11" ry="14" fill={SKIN} {...ink4} />
      <ellipse cx="152" cy="112" rx="11" ry="14" fill={SKIN} {...ink4} />
      <path d="M44 110 Q36 52 70 40 L76 26 L88 38 L100 20 L110 38 L126 26 L128 42 Q164 52 156 110 Q154 146 136 152 Q118 148 100 156 Q82 148 64 152 Q46 146 44 110 Z" fill={HAIR} {...ink} />
      <path d="M72 70 Q80 104 76 136 M100 60 Q106 100 100 144 M128 70 Q122 104 126 136" fill="none" stroke={HAIR_HI} strokeWidth="4.5" strokeLinecap="round" />
    </g>
  );
}

const SCALE = 0.6;

export const DAD_HEADS: Record<View, HeadArt> = {
  front: { box: { scale: SCALE, anchor: [100, 185] }, mask: [100, 112, 50, 52], bounds: [32, 8, 136, 178], skull: [100, 106, 62], draw: (p) => <Front {...p} />, native: 1 },
  threeQuarter: { box: { scale: SCALE, anchor: [98, 185] }, mask: [112, 112, 44, 52], bounds: [40, 6, 124, 180], skull: [104, 106, 62], draw: (p) => <ThreeQuarter {...p} />, native: 1 },
  profile: { box: { scale: SCALE * (124 / 137), anchor: [103, 190] }, mask: [138, 116, 40, 50], bounds: [30, 4, 156, 188], skull: [104, 102, 66], draw: (p) => <Profile {...p} />, native: 1 },
  back: { box: { scale: SCALE, anchor: [100, 185] }, mask: [100, 100, 0, 0], bounds: [32, 18, 136, 168], skull: [100, 106, 62], draw: () => <Back />, native: 1 },
};
