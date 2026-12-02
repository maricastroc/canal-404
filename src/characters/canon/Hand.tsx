import type { Facing, HandKind } from "./types";
import { INK, LINE } from "./units";
import { add, dir, mix, mul, perp, pt, rd, type V } from "./vec";

type Finger = { at: V; deg: number; len: number; w: number };
type HandShape = { fingers: Finger[]; thumb: Finger; wrist: number };

const HANDS: Record<HandKind, HandShape> = {
  open: {
    wrist: 4.6,
    fingers: [
      { at: [8.4, 3], deg: 20, len: 5.2, w: 3.9 },
      { at: [9.2, 0], deg: 2, len: 6.2, w: 4 },
      { at: [8.6, -3], deg: -18, len: 5.6, w: 3.9 },
    ],
    thumb: { at: [4.2, -4.4], deg: -62, len: 5, w: 3.8 },
  },
  relaxed: {
    wrist: 4.6,
    fingers: [{ at: [7.4, 0.4], deg: 6, len: 4.4, w: 8.6 }],
    thumb: { at: [4.6, -4.3], deg: -26, len: 4.2, w: 3.8 },
  },
  grip: {
    wrist: 4.6,
    fingers: [
      { at: [7.6, 2.9], deg: 14, len: 2.6, w: 3.9 },
      { at: [8.3, 0], deg: 3, len: 3, w: 4 },
      { at: [7.9, -2.9], deg: -10, len: 2.7, w: 3.9 },
    ],
    thumb: { at: [5, -4.2], deg: -22, len: 4.6, w: 3.8 },
  },
  fist: {
    wrist: 4.6,
    fingers: [
      { at: [7.2, 2.9], deg: 30, len: 2.2, w: 3.9 },
      { at: [8, 0], deg: 8, len: 2.4, w: 4 },
      { at: [7.6, -2.9], deg: -14, len: 2.2, w: 3.9 },
    ],
    thumb: { at: [5.6, -3.4], deg: 10, len: 3.4, w: 3.8 },
  },
  release: {
    wrist: 4.6,
    fingers: [
      { at: [8.6, 3.1], deg: 15, len: 6, w: 4 },
      { at: [9.4, 0], deg: 3, len: 6.9, w: 4.1 },
      { at: [8.8, -3.1], deg: -10, len: 6.3, w: 4 },
    ],
    thumb: { at: [4.6, -4.4], deg: -46, len: 5.3, w: 3.9 },
  },
  hold: {
    wrist: 4.6,
    fingers: [{ at: [7.6, 0.2], deg: 0, len: 3.6, w: 9 }],
    thumb: { at: [4.8, -4.3], deg: -34, len: 4.8, w: 3.8 },
  },
  point: {
    wrist: 4.6,
    fingers: [
      { at: [7.4, 2.8], deg: 30, len: 2.4, w: 3.9 },
      { at: [8, 0.2], deg: 14, len: 2.6, w: 4 },
      { at: [8.8, -2.6], deg: -4, len: 8.4, w: 3.8 },
    ],
    thumb: { at: [5, -4.2], deg: -30, len: 4.2, w: 3.7 },
  },
};

function fingerSkin(f: Finger) {
  const u = dir(f.deg);
  const p = perp(u);
  const h = f.w / 2;
  const tip = add(f.at, mul(u, f.len));
  return ` L${pt(add(f.at, mul(p, h)))} L${pt(add(tip, mul(p, h)))} A${rd(h)} ${rd(h)} 0 0 0 ${pt(add(tip, mul(p, -h)))} L${pt(add(f.at, mul(p, -h)))}`;
}

export function handPath(kind: HandKind) {
  const { fingers, thumb, wrist } = HANDS[kind];
  const first = fingers[0];
  let d = `M${pt([-0.5, wrist])} Q${pt([first.at[0] * 0.55, wrist + 1.6])} ${pt(add(first.at, mul(perp(dir(first.deg)), first.w / 2)))}`;
  for (const f of [...fingers, thumb]) d += fingerSkin(f);
  return `${d} Q${pt([1.4, -wrist - 0.6])} ${pt([-0.5, -wrist])} Z`;
}

function wrapPath(kind: HandKind) {
  const { fingers } = HANDS[kind];
  const a = fingers[0];
  const z = fingers[fingers.length - 1];
  const tipA = add(a.at, mul(dir(a.deg), a.len));
  const tipZ = add(z.at, mul(dir(z.deg), z.len));
  return `M${pt([a.at[0] - 2.4, a.at[1] + a.w / 2])} L${pt(add(tipA, [0, a.w / 2]))} Q${pt([tipA[0] + 3, 0])} ${pt(add(tipZ, [0, -z.w / 2]))} L${pt([z.at[0] - 2.4, z.at[1] - z.w / 2])} Z`;
}

export const HAND_SIZE = 1.15;

export type HandProps = { at: V; deg: number; kind: HandKind; thumb: Facing; skin: string; size?: number };

function frame({ at, deg, thumb, size = HAND_SIZE }: HandProps) {
  return `translate(${pt(at)}) rotate(${rd(deg)}) scale(${size} ${thumb * size})`;
}

export function Hand(props: HandProps) {
  const { kind, skin } = props;
  const f = HANDS[kind].fingers;
  const creases: V[] = kind === "grip" || kind === "fist" ? [0, 1].map((i) => mix(f[i].at, f[i + 1].at, 0.5)) : kind === "hold" ? [[9.4, 1.6], [9.4, -1.4]] : kind === "relaxed" ? [[9.8, 1.9], [10, -1.1]] : [];
  return (
    <g transform={frame(props)}>
      <path d={handPath(kind)} fill={skin} stroke={INK} strokeWidth={LINE.outline * 0.8} strokeLinejoin="round" />
      {creases.map((c) => (
        <path key={pt(c)} d={`M${pt(add(c, [-1.6, 0]))} L${pt(add(c, [2.2, 0]))}`} stroke={INK} strokeWidth={LINE.fine * 0.9} strokeLinecap="round" />
      ))}
    </g>
  );
}

export function HandWrap(props: HandProps) {
  const { kind, skin } = props;
  if (kind !== "grip" && kind !== "fist") return null;
  const f = HANDS[kind].fingers;
  const creases = [0, 1].map((i) => mix(f[i].at, f[i + 1].at, 0.5));
  return (
    <g transform={frame(props)}>
      <path d={wrapPath(kind)} fill={skin} stroke={INK} strokeWidth={LINE.outline * 0.8} strokeLinejoin="round" />
      <path d={`M${pt([f[0].at[0] - 2.2, f[0].at[1] + f[0].w / 2 - 0.2])} L${pt([f[2].at[0] - 2.2, f[2].at[1] - f[2].w / 2 + 0.2])}`} stroke={skin} strokeWidth={LINE.outline * 0.9} />
      {creases.map((c) => (
        <path key={pt(c)} d={`M${pt(add(c, [-0.8, 0]))} L${pt(add(c, [2.6, 0]))}`} stroke={INK} strokeWidth={LINE.fine * 0.9} strokeLinecap="round" />
      ))}
    </g>
  );
}

export const GRIP_POINT: V = [7 * HAND_SIZE, 0];
