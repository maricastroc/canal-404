import { P } from "@/lib/palette";
import type { Expression } from "./types";
import { add, pt, rotate, type V } from "./vec";

export type EyeShape = "open" | "wide" | "smile" | "closed" | "half" | "angry" | "squeeze" | "spiral" | "blank";
export type BrowShape = "calm" | "raised" | "angry" | "worried" | "low" | "cocky" | "none";
export type MouthShape = "smirk" | "smile" | "grin" | "laugh" | "o" | "gasp" | "frown" | "flat" | "teeth" | "ouch" | "wavy" | "grit" | "puff" | "phew";

export type FaceSpec = {
  eyes: EyeShape;
  look: V;
  brows: BrowShape;
  mouth: MouthShape;
  blush?: boolean;
  sweat?: boolean;
  shake?: boolean;
};

export const EXPRESSIONS: Record<Expression, FaceSpec> = {
  neutral: { eyes: "open", look: [2, 1], brows: "calm", mouth: "smirk" },
  happy: { eyes: "open", look: [2, 1], brows: "raised", mouth: "grin" },
  angry: { eyes: "angry", look: [3, 2], brows: "angry", mouth: "teeth" },
  scared: { eyes: "wide", look: [0, 0], brows: "worried", mouth: "gasp", sweat: true, shake: true },
  sad: { eyes: "open", look: [1, 4], brows: "worried", mouth: "frown" },
  tired: { eyes: "half", look: [1, 3], brows: "low", mouth: "flat" },
  surprised: { eyes: "wide", look: [1, 0], brows: "raised", mouth: "o" },
  celebrating: { eyes: "smile", look: [0, 0], brows: "raised", mouth: "laugh", blush: true },
  hurt: { eyes: "squeeze", look: [0, 0], brows: "worried", mouth: "ouch", sweat: true },
  dizzy: { eyes: "spiral", look: [0, 0], brows: "worried", mouth: "wavy" },
  defiant: { eyes: "half", look: [3, 1], brows: "angry", mouth: "teeth" },
  grimace: { eyes: "squeeze", look: [0, 0], brows: "worried", mouth: "grit" },
  watching: { eyes: "blank", look: [0, 0], brows: "raised", mouth: "o" },
  worried: { eyes: "wide", look: [0, 0], brows: "worried", mouth: "wavy", sweat: true },
  smug: { eyes: "half", look: [3, 1], brows: "cocky", mouth: "smile", blush: true },
  sneaky: { eyes: "open", look: [6, 2], brows: "low", mouth: "flat" },
  holdingBreath: { eyes: "squeeze", look: [0, 0], brows: "worried", mouth: "puff", blush: true },
  relieved: { eyes: "closed", look: [0, 0], brows: "raised", mouth: "phew", blush: true, sweat: true },
  curious: { eyes: "wide", look: [4, 1], brows: "raised", mouth: "smile" },
  puzzled: { eyes: "open", look: [4, -1], brows: "cocky", mouth: "wavy" },
  suspicious: { eyes: "half", look: [5, 1], brows: "angry", mouth: "flat" },
  satisfied: { eyes: "smile", look: [0, 0], brows: "raised", mouth: "smile", blush: true, sweat: true },
  asleep: { eyes: "closed", look: [0, 0], brows: "calm", mouth: "o" },
  yawning: { eyes: "squeeze", look: [0, 0], brows: "low", mouth: "gasp" },
};

export const EXPRESSION_LABELS: Record<Expression, string> = {
  neutral: "Neutra",
  happy: "Feliz",
  angry: "Bravo",
  scared: "Assustado",
  sad: "Triste",
  tired: "Cansado",
  surprised: "Surpreso",
  celebrating: "Comemorando",
  hurt: "Ai!",
  dizzy: "Tonto",
  defiant: "Desafiador",
  grimace: "Careta",
  watching: "Olhando (pupilas no jogo)",
  worried: "Preocupado",
  smug: "Convencido",
  sneaky: "Sorrateiro",
  holdingBreath: "Prendendo o ar",
  relieved: "Aliviado",
  curious: "Curioso",
  puzzled: "Intrigado",
  suspicious: "Desconfiado",
  satisfied: "Satisfeito",
  asleep: "Dormindo",
  yawning: "Bocejando",
};

export type MouthLayout = { at: V; sx: number; far?: number; tilt?: number; sy?: number };

export type FaceLayout = {
  eyes: readonly { at: V; sx: number; inner: 1 | -1 }[];
  mouth: MouthLayout;
  blush: readonly { at: V; rx: number }[];
  sweat: V;
  shake: V;
  skin: string;
  lid: string;
  browWidth?: number;
  browDrop?: number;
  browColor?: string;
  toothGap?: boolean;
};

const INK = P.ink;
const s4 = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const s5 = { ...s4, strokeWidth: 5 };

function map(at: V, sx: number, flip: 1 | -1 = 1) {
  return ([x, y]: V): V => [at[0] + x * sx * flip, at[1] + y];
}

function path(at: V, sx: number, flip: 1 | -1, parts: (string | V)[]) {
  const m = map(at, sx, flip);
  return parts.map((p) => (typeof p === "string" ? p : pt(m(p)))).join(" ");
}

function spiral([x, y]: V, sx: number, r: number, turns: number, phase = 0) {
  const steps = Math.round(turns * 18);
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = phase + t * turns * Math.PI * 2;
    pts.push(pt([x + Math.cos(a) * r * t * sx, y + Math.sin(a) * r * t]));
  }
  return `M${pts.join(" L")}`;
}

function Eye({ at, sx, inner, spec, lid }: { at: V; sx: number; inner: 1 | -1; spec: FaceSpec; lid: string }) {
  const [x, y] = at;
  if (spec.eyes === "squeeze") return <path d={path(at, sx, inner, ["M", [-10, -10], "L", [9, 0], "L", [-10, 9]])} fill="none" {...s5} strokeWidth={5.5} />;
  if (spec.eyes === "spiral")
    return (
      <g>
        <ellipse cx={x} cy={y} rx={12 * sx} ry={13.5} fill={P.white} {...s4} />
        <path d={spiral(at, sx * inner, 9.5, 2.2)} fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      </g>
    );
  if (spec.eyes === "smile") return <path d={path(at, sx, 1, ["M", [-11, 3], "Q", [0, -10], [11, 3]])} fill="none" {...s5} strokeWidth={5.5} />;
  if (spec.eyes === "closed") return <path d={path(at, sx, 1, ["M", [-11, 1], "Q", [0, 9], [11, 1]])} fill="none" {...s5} />;
  const wide = spec.eyes === "wide" || spec.eyes === "blank";
  const ry = wide ? 16 : 13.5;
  if (spec.eyes === "blank") return <ellipse cx={x} cy={y} rx={12 * sx} ry={ry} fill={P.white} {...s4} />;
  const pr = wide ? 4.2 : 6;
  const [lx, ly] = spec.look;
  const px = x + lx * sx;
  const py = y + ly + (spec.eyes === "half" ? 3 : 0);
  return (
    <g>
      <ellipse cx={x} cy={y} rx={12 * sx} ry={ry} fill={P.white} {...s4} />
      <circle cx={px} cy={py} r={pr} fill={INK} />
      <circle cx={px + 2 * sx} cy={py - 3} r={1.8} fill={P.white} />
      {spec.eyes === "half" && <path d={path(at, sx, 1, ["M", [-13.5, 0], "Q", [0, -20], [13.5, 0], "Q", [0, -3], [-13.5, 0], "Z"])} fill={lid} {...s4} />}
      {spec.eyes === "angry" && <path d={path(at, sx, inner, ["M", [-13.5, -8], "Q", [0, -26], [13.5, 0], "L", [-13.5, -8], "Z"])} fill={lid} {...s4} />}
    </g>
  );
}

const BROWS: Record<Exclude<BrowShape, "none">, (string | V)[]> = {
  calm: ["M", [-15, -28], "Q", [-1, -34], [13, -28]],
  raised: ["M", [-15, -34], "Q", [-1, -44], [13, -35]],
  angry: ["M", [-16, -34], "L", [13, -21]],
  worried: ["M", [-15, -26], "Q", [-2, -28], [12, -38]],
  low: ["M", [-15, -23], "Q", [0, -25], [14, -23]],
  cocky: ["M", [-13, -22], "L", [13, -16]],
};

function Brow({ at, sx, inner, shape, width, color }: { at: V; sx: number; inner: 1 | -1; shape: BrowShape; width?: number; color?: string }) {
  if (shape === "none") return null;
  return <path d={path(at, sx, inner, BROWS[shape])} fill="none" {...s4} stroke={color ?? INK} strokeWidth={width ?? (shape === "angry" ? 5.5 : 4.5)} />;
}

function Mouth({ layout, shape, gap }: { layout: MouthLayout; shape: MouthShape; gap?: boolean }) {
  const { at, sx } = layout;
  const place = ([x, y]: V): V => add(at, rotate([x * sx * (x > 0 ? (layout.far ?? 1) : 1), y * (layout.sy ?? 1)], layout.tilt ?? 0));
  const d = (parts: (string | V)[]) => parts.map((p) => (typeof p === "string" ? p : pt(place(p)))).join(" ");
  switch (shape) {
    case "smirk":
      return <path d={d(["M", [-14, 2], "Q", [0, 6], [16, -4]])} fill="none" {...s5} />;
    case "smile":
      return <path d={d(["M", [-12, -2], "Q", [0, 8], [12, -4]])} fill="none" {...s5} strokeWidth={4.5} />;
    case "grin":
      return (
        <g>
          <path d={d(["M", [-19, -4], "Q", [0, 20], [19, -4], "Z"])} fill={INK} {...s4} />
          <path d={d(["M", [-14, -2], "L", [14, -2], "L", [12, 3], "L", [-12, 3], "Z"])} fill={P.white} />
          {gap && <path d={d(["M", [-3, -3], "L", [3, -3], "L", [3, 4], "L", [-3, 4], "Z"])} fill={INK} />}
          <path d={d(["M", [-7, 9], "Q", [0, 5], [7, 9], "Q", [0, 13], [-7, 9], "Z"])} fill={P.bubblegum} />
        </g>
      );
    case "laugh":
      return (
        <g>
          <path d={d(["M", [-21, -6], "Q", [0, 28], [21, -6], "Z"])} fill={INK} {...s4} />
          <path d={d(["M", [-16, -4], "L", [16, -4], "L", [14, 1], "L", [-14, 1], "Z"])} fill={P.white} />
          {gap && <path d={d(["M", [-3, -5], "L", [3, -5], "L", [3, 2], "L", [-3, 2], "Z"])} fill={INK} />}
          <path d={d(["M", [-9, 11], "Q", [0, 5], [9, 11], "Q", [0, 17], [-9, 11], "Z"])} fill={P.bubblegum} />
        </g>
      );
    case "o":
      return <ellipse cx={at[0]} cy={at[1] + 2} rx={8 * sx} ry={10} fill={INK} />;
    case "gasp":
      return (
        <g>
          <path d={d(["M", [-10, -4], "Q", [0, -8], [10, -4], "Q", [12, 12], [0, 13], "Q", [-12, 12], [-10, -4], "Z"])} fill={INK} {...s4} />
          <path d={d(["M", [-6, 8], "Q", [0, 5], [6, 8], "Q", [0, 11], [-6, 8], "Z"])} fill={P.bubblegum} />
        </g>
      );
    case "frown":
      return <path d={d(["M", [-13, 6], "Q", [0, -4], [13, 5]])} fill="none" {...s5} />;
    case "flat":
      return <path d={d(["M", [-10, 2], "Q", [1, 4], [11, 1]])} fill="none" {...s5} strokeWidth={4.5} />;
    case "teeth":
      return (
        <g>
          <path d={d(["M", [-16, -4], "Q", [2, 12], [20, -8], "Q", [4, 0], [-16, -4], "Z"])} fill={INK} {...s4} />
          <path d={d(["M", [-11, -2], "Q", [3, 4], [16, -5], "L", [14, -1], "Q", [3, 6], [-10, 1], "Z"])} fill={P.white} />
        </g>
      );
    case "ouch":
      return (
        <g>
          <path d={d(["M", [-15, 0], "Q", [-8, -7], [0, -4], "Q", [8, -7], [15, 0], "Q", [9, 13], [0, 11], "Q", [-9, 13], [-15, 0], "Z"])} fill={INK} {...s4} />
          <path d={d(["M", [-10, -2], "Q", [0, -6], [10, -2], "L", [9, 1], "Q", [0, -2], [-9, 1], "Z"])} fill={P.white} />
          <path d={d(["M", [-6, 8], "Q", [0, 5], [6, 8], "Q", [0, 10], [-6, 8], "Z"])} fill={P.bubblegum} />
        </g>
      );
    case "grit":
      return (
        <g>
          <path d={d(["M", [-16, -5], "Q", [0, -9], [16, -5], "Q", [19, 1], [16, 7], "Q", [0, 11], [-16, 7], "Q", [-19, 1], [-16, -5], "Z"])} fill={P.white} {...s4} />
          <path d={d(["M", [-16, 1], "Q", [0, 3], [16, 1], "M", [-8, -6], "L", [-8, 8], "M", [0, -7], "L", [0, 9], "M", [8, -6], "L", [8, 8]])} fill="none" {...s4} strokeWidth={2.4} />
        </g>
      );
    case "wavy":
      return <path d={d(["M", [-15, 2], "Q", [-10, -5], [-5, 2], "Q", [0, 9], [5, 2], "Q", [10, -5], [15, 2]])} fill="none" {...s5} strokeWidth={4.5} />;
    case "puff":
      return (
        <g fill="none">
          <path d={d(["M", [-7, 0], "L", [7, 0]])} {...s5} strokeWidth={4.5} />
          <path d={d(["M", [-13, -7], "Q", [-19, 0], [-13, 7], "M", [13, -7], "Q", [19, 0], [13, 7]])} {...s4} strokeWidth={3} />
        </g>
      );
    case "phew":
      return (
        <g>
          <ellipse cx={place([3, 0])[0]} cy={place([3, 0])[1]} rx={5.5 * sx} ry={5} fill={INK} />
          <path d={d(["M", [15, -2], "Q", [22, -9], [29, -3], "Q", [37, -6], [39, 2], "Q", [36, 10], [27, 8], "Q", [19, 10], [15, 4], "Z"])} fill={P.white} {...s4} strokeWidth={2.5} />
        </g>
      );
  }
}

function Sweat({ at }: { at: V }) {
  const [x, y] = at;
  return (
    <g>
      <path d={`M${x} ${y - 12} Q${x + 9} ${y + 2} ${x} ${y + 6} Q${x - 9} ${y + 2} ${x} ${y - 12} Z`} fill="#9fdcff" {...s4} strokeWidth={3} />
      <path d={`M${x - 2} ${y - 2} Q${x - 3} ${y + 2} ${x} ${y + 3}`} stroke={P.white} strokeWidth={2} fill="none" strokeLinecap="round" />
    </g>
  );
}

const BLINKS: readonly EyeShape[] = ["open", "wide", "half", "angry", "blank"];

export function specFor(expression: Expression, overrides?: Partial<Record<Expression, Partial<FaceSpec>>>, blink?: boolean, look?: V): FaceSpec {
  const spec = { ...EXPRESSIONS[expression], ...overrides?.[expression], ...(look ? { look } : {}) };
  return blink && BLINKS.includes(spec.eyes) ? { ...spec, eyes: "closed" } : spec;
}

export function faceParts(layout: FaceLayout, spec: FaceSpec) {
  return {
    eyes: layout.eyes.map((e, i) => <Eye key={i} at={e.at} sx={e.sx} inner={e.inner} spec={spec} lid={layout.lid} />),
    brows: layout.eyes.map((e, i) => <Brow key={i} at={[e.at[0], e.at[1] + (layout.browDrop ?? 0)]} sx={e.sx} inner={e.inner} shape={spec.brows} width={layout.browWidth} color={layout.browColor} />),
    mouth: <Mouth layout={layout.mouth} shape={spec.mouth} gap={layout.toothGap} />,
    extras: (
      <g>
        {spec.blush && layout.blush.map((b, i) => <ellipse key={i} cx={b.at[0]} cy={b.at[1]} rx={b.rx} ry={8} fill={P.blush} opacity={0.6} />)}
        {spec.sweat && <Sweat at={layout.sweat} />}
        {spec.shake && <path d={`M${layout.shake[0] - 30} ${layout.shake[1]} l-4 -16 M${layout.shake[0]} ${layout.shake[1] - 6} l0 -18 M${layout.shake[0] + 30} ${layout.shake[1]} l4 -16`} fill="none" {...s4} />}
      </g>
    ),
  };
}

export function ProfileEye({ at, spec, lid }: { at: V; spec: FaceSpec; lid: string }) {
  const [x, y] = at;
  if (spec.eyes === "squeeze") return <path d={`M${x - 7} ${y - 10} L${x + 8} ${y} L${x - 7} ${y + 9}`} fill="none" {...s5} strokeWidth={5.5} />;
  if (spec.eyes === "spiral")
    return (
      <g>
        <ellipse cx={x} cy={y} rx={9} ry={13} fill={P.white} {...s4} />
        <path d={spiral([x + 1, y], 0.75, 9, 2)} fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
      </g>
    );
  if (spec.eyes === "smile") return <path d={`M${x - 12} ${y + 6} Q${x} ${y - 10} ${x + 12} ${y + 6}`} fill="none" {...s5} strokeWidth={5.5} />;
  if (spec.eyes === "closed") return <path d={`M${x - 11} ${y + 2} Q${x} ${y + 9} ${x + 11} ${y + 2}`} fill="none" {...s5} />;
  const wide = spec.eyes === "wide" || spec.eyes === "blank";
  const ry = wide ? 15.5 : 13;
  if (spec.eyes === "blank") return <ellipse cx={x} cy={y} rx={9} ry={ry} fill={P.white} {...s4} />;
  const px = x + 3.5 + Math.max(0, spec.look[0]) * 0.4;
  const py = y + 1 + spec.look[1] + (spec.eyes === "half" ? 3 : 0);
  return (
    <g>
      <ellipse cx={x} cy={y} rx={9} ry={ry} fill={P.white} {...s4} />
      <circle cx={px} cy={py} r={wide ? 4.4 : 5.4} fill={INK} />
      <circle cx={px + 1.7} cy={py - 3.4} r={1.8} fill={P.white} />
      {spec.eyes === "half" && <path d={`M${x - 10} ${y} Q${x - 2} ${y - 20} ${x + 10} ${y - 1} Q${x} ${y - 3} ${x - 10} ${y} Z`} fill={lid} {...s4} />}
      {spec.eyes === "angry" && <path d={`M${x - 10} ${y - 8} Q${x - 2} ${y - 25} ${x + 10} ${y + 1} L${x - 10} ${y - 8} Z`} fill={lid} {...s4} />}
    </g>
  );
}

const PROFILE_BROWS: Record<Exclude<BrowShape, "none">, string> = {
  calm: "M130 81 Q143 75 157 82",
  raised: "M130 73 Q143 63 157 72",
  angry: "M128 76 L156 90",
  worried: "M130 74 Q144 78 156 86",
  low: "M130 86 Q143 83 157 86",
  cocky: "M127 87 Q140 81 154 88",
};

export function ProfileBrow({ shape, width, drop = 0, color }: { shape: BrowShape; width?: number; drop?: number; color?: string }) {
  if (shape === "none") return null;
  return <path d={PROFILE_BROWS[shape]} transform={drop ? `translate(0 ${drop})` : undefined} fill="none" {...s4} stroke={color ?? INK} strokeWidth={width ?? (shape === "angry" ? 5.5 : 4.5)} />;
}

export function ProfileMouth({ shape, gap }: { shape: MouthShape; gap?: boolean }) {
  switch (shape) {
    case "smirk":
      return <path d="M143 147 Q153 150 161 141" fill="none" {...s5} />;
    case "smile":
      return <path d="M144 145 Q153 151 161 142" fill="none" {...s5} strokeWidth={4.5} />;
    case "grin":
    case "laugh": {
      const k = shape === "laugh" ? 4 : 0;
      return (
        <g>
          <path d={`M164 ${137 - k / 2} Q150 142 137 ${136 - k / 2} Q139 ${155 + k} 157 ${156 + k} Q165 ${151 + k} 164 ${137 - k / 2} Z`} fill={INK} {...s4} />
          <path d={`M161 ${139 - k / 2} Q151 143 141 ${140 - k / 2} L142 ${145 - k / 2} Q152 148 161 145 Z`} fill={P.white} />
          {gap && <path d={`M151 ${141 - k / 2} L151 147`} stroke={INK} strokeWidth="4" />}
          <path d={`M145 ${151 + k} Q151 ${147 + k} 158 ${151 + k} Q152 ${156 + k} 145 ${151 + k} Z`} fill={P.bubblegum} />
        </g>
      );
    }
    case "o":
      return <ellipse cx="156" cy="146" rx="5.5" ry="8" fill={INK} />;
    case "gasp":
      return (
        <g>
          <path d="M162 137 Q151 135 146 143 Q149 156 161 154 Z" fill={INK} {...s4} />
          <path d="M150 150 Q155 147 159 150" stroke={P.bubblegum} strokeWidth="3" fill="none" />
        </g>
      );
    case "frown":
      return <path d="M144 151 Q152 142 161 147" fill="none" {...s5} />;
    case "flat":
      return <path d="M146 147 Q154 147 160 145" fill="none" {...s5} strokeWidth={4.5} />;
    case "teeth":
      return (
        <g>
          <path d="M164 135 Q151 146 137 138 L140 149 Q152 157 162 150 Z" fill={INK} {...s4} />
          <path d="M160 139 Q151 147 142 142 L143 146 Q152 152 160 147 Z" fill={P.white} />
        </g>
      );
    case "ouch":
      return (
        <g>
          <path d="M164 136 Q154 133 144 139 Q145 156 162 155 Z" fill={INK} {...s4} />
          <path d="M161 138 Q153 136 147 140 L148 143 Q154 140 161 141 Z" fill={P.white} />
          <path d="M150 151 Q155 148 160 151" stroke={P.bubblegum} strokeWidth="3" fill="none" />
        </g>
      );
    case "grit":
      return (
        <g>
          <path d="M162 139 Q151 136 141 141 Q140 149 143 153 Q152 156 162 151 Z" fill={P.white} {...s4} />
          <path d="M141 147 Q151 146 162 145 M148 139 L148 154 M155 138 L155 153" fill="none" {...s4} strokeWidth={2.4} />
        </g>
      );
    case "wavy":
      return <path d="M143 147 Q147 141 151 147 Q155 153 161 144" fill="none" {...s5} strokeWidth={4.5} />;
    case "puff":
      return (
        <g fill="none">
          <path d="M152 146 L162 145" {...s5} strokeWidth={4.5} />
          <path d="M147 139 Q140 146 147 153" {...s4} strokeWidth={3} />
        </g>
      );
    case "phew":
      return (
        <g>
          <ellipse cx="159" cy="146" rx="4.5" ry="5" fill={INK} />
          <path d="M168 144 Q174 137 181 142 Q189 139 191 147 Q188 155 179 153 Q171 155 168 149 Z" fill={P.white} {...s4} strokeWidth={2.5} />
        </g>
      );
  }
}
