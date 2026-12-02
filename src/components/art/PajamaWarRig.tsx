import type React from "react";
import { PAJAMA_COLORS, PAJAMA_HEADS, type PajamaFace, type PajamaKidId } from "@/components/characters/PajamaKids";
import { P } from "@/lib/palette";

export type V = readonly [number, number];
export type HandKind = "open" | "grip" | "relaxed" | "release" | "hold";
export type Limb = { a: V; b: V; c: V; w: readonly [number, number, number]; side?: 1 | -1; bow?: number };
export type RigArm = Limb & { hand: HandKind; thumb: 1 | -1; turn?: number; size?: number };
export type RigLeg = Limb & { foot: number; toe: 1 | -1 };
export type RigTorso = { neck: V; tl: V; tr: V; hl: V; hr: V; placket: number; bulge?: readonly [number, number] };
export type RigPart = "farArm" | "legs" | "torso" | "head" | "nearArm" | "behind" | "front";
export type RigPose = {
  who: PajamaKidId;
  torso: RigTorso;
  head: { at: V; tilt: number; face: PajamaFace; flip?: boolean };
  farArm?: RigArm;
  nearArm?: RigArm;
  legs?: RigLeg[];
  order: RigPart[];
};

export const RIG_LINE = 3;

const SKIN: Record<PajamaKidId, string> = { deco: P.skinTan, bruno: P.skinLight, mila: "#f6dcc4" };
const SLIPPER: Record<PajamaKidId, { fill: string; band: string }> = {
  deco: { fill: "#fff3c4", band: P.sun },
  bruno: { fill: "#e6f4ff", band: P.sun },
  mila: { fill: "#fffaf0", band: P.mint },
};

const rd = (n: number) => Math.round(n * 100) / 100;
const pt = ([x, y]: V) => `${rd(x)} ${rd(y)}`;
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1];
const perp = (a: V): V => [-a[1], a[0]];
const dir = (deg: number): V => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
export const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a: V): V => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
const angle = (a: V, b: V) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;

export function limbPath({ a, b, c, w: [wa, wb, wc], side, bow = 1 }: Limb) {
  const d1 = unit(sub(b, a));
  const d2 = unit(sub(c, b));
  const n1 = perp(d1);
  const n2 = perp(d2);
  const s = side ?? (dot(d2, n1) > 0 ? -1 : 1);
  const bis = unit(add(n1, n2));
  const half = Math.max(0.62, Math.sqrt((1 + dot(d1, d2)) / 2));
  const ao = add(a, mul(n1, s * wa));
  const ai = add(a, mul(n1, -s * wa));
  const bo1 = add(b, mul(n1, s * wb));
  const bo2 = add(b, mul(n2, s * wb));
  const tip = add(b, mul(bis, (s * wb) / half));
  const bi = add(b, mul(bis, (-s * wb) / half));
  const co = add(c, mul(n2, s * wc));
  const ci = add(c, mul(n2, -s * wc));
  const cu = add(mix(ao, bo1, 0.5), mul(n1, s * bow));
  const cf = add(mix(bo2, co, 0.32), mul(n2, s * bow * 1.3));
  const cfi = add(mix(ci, bi, 0.62), mul(n2, -s * bow * 0.5));
  const cui = add(mix(bi, ai, 0.5), mul(n1, -s * bow * 0.4));
  return `M${pt(ao)} Q${pt(cu)} ${pt(bo1)} Q${pt(tip)} ${pt(bo2)} Q${pt(cf)} ${pt(co)} L${pt(ci)} Q${pt(cfi)} ${pt(bi)} Q${pt(cui)} ${pt(ai)} A${rd(wa)} ${rd(wa)} 0 0 ${s > 0 ? 0 : 1} ${pt(ao)} Z`;
}

export function Blob({ parts, fill, line = RIG_LINE }: { parts: string[]; fill: string; line?: number }) {
  return (
    <g>
      {parts.map((d, i) => (
        <path key={`o${i}`} d={d} fill={P.ink} stroke={P.ink} strokeWidth={line * 2} strokeLinejoin="round" />
      ))}
      {parts.map((d, i) => (
        <path key={`f${i}`} d={d} fill={fill} />
      ))}
    </g>
  );
}

type Finger = { at: V; deg: number; len: number; w: number };

const HANDS: Record<HandKind, { fingers: Finger[]; thumb: Finger; wrist: number }> = {
  open: {
    wrist: 4.6,
    fingers: [
      { at: [8.4, 3], deg: 20, len: 5.2, w: 3.9 },
      { at: [9.2, 0], deg: 2, len: 6.2, w: 4 },
      { at: [8.6, -3], deg: -18, len: 5.6, w: 3.9 },
    ],
    thumb: { at: [4.2, -4.4], deg: -62, len: 5, w: 3.8 },
  },
  hold: {
    wrist: 4.6,
    fingers: [{ at: [7.6, 0.2], deg: 0, len: 3.6, w: 9 }],
    thumb: { at: [4.8, -4.3], deg: -34, len: 4.8, w: 3.8 },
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
  relaxed: {
    wrist: 4.6,
    fingers: [
      { at: [8.4, 2.8], deg: 12, len: 4.8, w: 3.9 },
      { at: [9.2, 0], deg: 4, len: 5.6, w: 4 },
      { at: [8.8, -2.8], deg: -6, len: 5.2, w: 3.9 },
    ],
    thumb: { at: [4.6, -4.3], deg: -34, len: 4.6, w: 3.7 },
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
};

function handPath(kind: HandKind) {
  const { fingers, thumb, wrist } = HANDS[kind];
  const first = fingers[0];
  let d = `M${pt([-0.5, wrist])} Q${pt([first.at[0] * 0.55, wrist + 1.6])} ${pt(add(first.at, mul(perp(dir(first.deg)), first.w / 2)))}`;
  for (const f of [...fingers, thumb]) {
    const u = dir(f.deg);
    const p = perp(u);
    const h = f.w / 2;
    const tip = add(f.at, mul(u, f.len));
    d += ` L${pt(add(f.at, mul(p, h)))} L${pt(add(tip, mul(p, h)))} A${rd(h)} ${rd(h)} 0 0 0 ${pt(add(tip, mul(p, -h)))} L${pt(add(f.at, mul(p, -h)))}`;
  }
  return `${d} Q${pt([1.4, -wrist - 0.6])} ${pt([-0.5, -wrist])} Z`;
}

function Hand({ at, deg, kind, thumb, who, size = 1 }: { at: V; deg: number; kind: HandKind; thumb: 1 | -1; who: PajamaKidId; size?: number }) {
  const f = HANDS.grip.fingers;
  const creases: V[] = kind === "grip" ? [0, 1].map((i) => mix(f[i].at, f[i + 1].at, 0.5)) : kind === "hold" ? [[9.4, 1.6], [9.4, -1.4]] : [];
  return (
    <g transform={`translate(${pt(at)}) rotate(${rd(deg)}) scale(${size} ${thumb * size})`}>
      <path d={handPath(kind)} fill={SKIN[who]} stroke={P.ink} strokeWidth={RIG_LINE * 0.8} strokeLinejoin="round" />
      {creases.map((c) => (
        <path key={pt(c)} d={`M${pt(add(c, [-1.6, 0]))} L${pt(add(c, [2.2, 0]))}`} stroke={P.ink} strokeWidth={RIG_LINE * 0.45} strokeLinecap="round" />
      ))}
    </g>
  );
}

function Arm({ arm, who }: { arm: RigArm; who: PajamaKidId }) {
  const c = PAJAMA_COLORS[who];
  const fore = angle(arm.b, arm.c);
  const d2 = dir(fore);
  const n2 = perp(d2);
  const cuff = add(arm.c, mul(d2, -3));
  const half = arm.w[2] + 0.2;
  return (
    <g>
      <Hand at={add(arm.c, mul(d2, -0.6))} deg={fore + (arm.turn ?? 0)} kind={arm.hand} thumb={arm.thumb} who={who} size={arm.size} />
      <Blob parts={[limbPath(arm)]} fill={c.main} />
      <path d={`M${pt(add(cuff, mul(n2, half)))} L${pt(add(cuff, mul(n2, -half)))}`} stroke={c.trim} strokeWidth={1.8} strokeLinecap="round" />
    </g>
  );
}

function Slipper({ who, at, foot, toe }: { who: PajamaKidId; at: V; foot: number; toe: 1 | -1 }) {
  const s = SLIPPER[who];
  return (
    <g transform={`translate(${pt(at)}) scale(${toe} 1) rotate(${foot})`}>
      <path d="M-8 -5 L-9 4 Q-9 10 -3 10 L11 10 Q17 10 16.4 4.6 Q15 -0.4 6.4 -1.4 L5.6 -5 Z" fill={s.fill} stroke={P.ink} strokeWidth={RIG_LINE * 0.85} strokeLinejoin="round" />
      <path d="M-7.6 -1 L5.4 -1" stroke={s.band} strokeWidth={2.8} />
    </g>
  );
}

function Legs({ legs, who }: { legs: RigLeg[]; who: PajamaKidId }) {
  const c = PAJAMA_COLORS[who];
  const [l, r] = legs;
  const seat = r ? `M${pt(add(l.a, [-2, -7]))} L${pt(add(r.a, [2, -7]))} L${pt(mix(r.a, r.b, 0.35))} L${pt(add(mix(l.a, r.a, 0.5), [0, 7]))} L${pt(mix(l.a, l.b, 0.35))} Z` : null;
  return (
    <g>
      <Blob parts={[...(seat ? [seat] : []), ...legs.map((leg) => limbPath(leg))]} fill={c.shade} />
      {legs.map((leg) => (
        <Slipper key={pt(leg.c)} who={who} at={leg.c} foot={leg.foot} toe={leg.toe} />
      ))}
    </g>
  );
}

function Emblem({ who, at }: { who: PajamaKidId; at: V }) {
  const c = PAJAMA_COLORS[who];
  const [x, y] = [rd(at[0]), rd(at[1])];
  if (who === "deco") return <path d={`M${x - 3} ${y + 2} L${x + 3} ${y - 4} L${x + 2} ${y + 2} L${x + 8} ${y} L${x + 1} ${y + 10} L${x + 2} ${y + 4} Z`} fill={c.accent} stroke={P.ink} strokeWidth={1.5} strokeLinejoin="round" />;
  if (who === "bruno") return <path d={`M${x} ${y - 5} l2 4 l4.5 .5 l-3.5 3 l1 4.5 l-4 -2.5 l-4 2.5 l1 -4.5 l-3.5 -3 l4.5 -.5 z`} fill={c.accent} stroke={P.ink} strokeWidth={1.4} strokeLinejoin="round" />;
  return (
    <g fill={c.accent}>
      <circle cx={x} cy={y} r={2.6} />
      <circle cx={x + 9} cy={y + 13} r={2.2} />
      <circle cx={x + 26} cy={y + 3} r={2.2} />
    </g>
  );
}

function Torso({ who, t }: { who: PajamaKidId; t: RigTorso }) {
  const c = PAJAMA_COLORS[who];
  const [bl, br] = t.bulge ?? [2, 2];
  const lTop = mix(t.tl, t.hl, 0.14);
  const tLeft = mix(t.tl, t.tr, 0.2);
  const tRight = mix(t.tr, t.tl, 0.2);
  const rTop = mix(t.tr, t.hr, 0.14);
  const bowOut = (p: V, q: V, k: number): V => add(mix(p, q, 0.5), mul(perp(unit(sub(q, p))), k));
  const sideR = bowOut(rTop, t.hr, br);
  const sideL = bowOut(t.hl, lTop, bl);
  const topMid: V = add(mix(tLeft, tRight, 0.5), [0, -3]);
  const hemMid: V = add(mix(t.hr, t.hl, 0.5), [0, 2.4]);
  const outline = `M${pt(lTop)} Q${pt(t.tl)} ${pt(tLeft)} Q${pt(topMid)} ${pt(tRight)} Q${pt(t.tr)} ${pt(rTop)} Q${pt(sideR)} ${pt(t.hr)} Q${pt(hemMid)} ${pt(t.hl)} Q${pt(sideL)} ${pt(lTop)} Z`;
  const topAt = mix(t.tl, t.tr, t.placket);
  const hemAt = mix(t.hl, t.hr, t.placket - 0.03);
  const vee = mix(topAt, hemAt, 0.27);
  const shadeTop = mix(t.tr, t.tl, 0.3);
  const shadeHem = mix(t.hr, t.hl, 0.24);
  const shade = `M${pt(shadeTop)} L${pt(tRight)} Q${pt(t.tr)} ${pt(rTop)} Q${pt(sideR)} ${pt(t.hr)} L${pt(shadeHem)} Q${pt(add(mix(shadeTop, shadeHem, 0.5), [1.5, 0]))} ${pt(shadeTop)} Z`;
  const collarL: V = add(t.neck, [-11, 0.5]);
  const collarR: V = add(t.neck, [11, 0.5]);
  const trimL = mix(t.hl, lTop, 0.08);
  const trimR = mix(t.hr, rTop, 0.08);
  const chest = mix(mix(t.tl, t.hl, 0.42), mix(t.tr, t.hr, 0.42), Math.max(0.16, t.placket - 0.3));
  const b1 = mix(vee, hemAt, 0.4);
  const b2 = mix(vee, hemAt, 0.66);
  return (
    <g>
      <path d={outline} fill={c.main} />
      <path d={shade} fill={c.shade} />
      <path d={`M${pt(vee)} L${pt(hemAt)}`} stroke={P.ink} strokeWidth={1.5} opacity={0.35} />
      <g fill={c.trim} stroke={P.ink} strokeWidth={1.3}>
        <circle cx={rd(b1[0])} cy={rd(b1[1])} r={2.3} />
        <circle cx={rd(b2[0])} cy={rd(b2[1])} r={2.3} />
      </g>
      <Emblem who={who} at={chest} />
      <path d={`M${pt(trimL)} Q${pt(add(hemMid, [0, -4.4]))} ${pt(trimR)}`} fill="none" stroke={c.trim} strokeWidth={3.4} />
      <path d={outline} fill="none" stroke={P.ink} strokeWidth={RIG_LINE} strokeLinejoin="round" />
      <path d={`M${pt(collarL)} L${pt(vee)} L${pt(collarR)}`} fill="none" stroke={P.ink} strokeWidth={5.4} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M${pt(collarL)} L${pt(vee)} L${pt(collarR)}`} fill="none" stroke={c.trim} strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
}

function RigHead({ pose }: { pose: RigPose }) {
  const H = PAJAMA_HEADS[pose.who];
  const { at, tilt, face, flip } = pose.head;
  return (
    <g transform={`translate(${pt(at)}) rotate(${tilt}) scale(0.6) translate(-100 -181)`}>
      <g transform={flip ? "translate(200 0) scale(-1 1)" : undefined}>
        <H face={face} view="front" bare />
      </g>
    </g>
  );
}

export function PosedKid({ pose, x, y, s, behind, front }: { pose: RigPose; x: number; y: number; s: number; behind?: React.ReactNode; front?: React.ReactNode }) {
  const parts: Record<RigPart, React.ReactNode> = {
    behind,
    front,
    farArm: pose.farArm && <Arm arm={pose.farArm} who={pose.who} />,
    nearArm: pose.nearArm && <Arm arm={pose.nearArm} who={pose.who} />,
    legs: pose.legs && <Legs legs={pose.legs} who={pose.who} />,
    torso: <Torso who={pose.who} t={pose.torso} />,
    head: <RigHead pose={pose} />,
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {pose.order.map((p) => (
        <g key={p}>{parts[p]}</g>
      ))}
    </g>
  );
}
