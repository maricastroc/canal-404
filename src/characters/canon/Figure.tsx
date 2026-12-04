import type React from "react";
import { P } from "@/lib/palette";
import { Hand, HandWrap, GRIP_POINT } from "./Hand";
import { PROPS } from "./props";
import { solve, type ArmJoints, type LegJoints, type Skeleton } from "./skeleton";
import { Blob, bowOut, limbPath } from "./shapes";
import type { BodySide, CharacterModel, Expression, Facing, Hold, Item, Layer, Outfit, Palette, Pose, Side, View } from "./types";
import { INK, LINE } from "./units";
import { add, dir, dist, mix, mul, perp, pt, rd, sub, unit, type V } from "./vec";

export const DEFAULT_LAYERS: Record<View, Layer[]> = {
  front: ["legs", "hairBack", "torso", "head", "collar", "arms"],
  back: ["legs", "arms", "torso", "head", "collar"],
  profile: ["farArm", "farLeg", "nearLeg", "hairBack", "torso", "head", "collar", "nearArm"],
  threeQuarter: ["farArm", "farLeg", "nearLeg", "hairBack", "torso", "head", "collar", "nearArm"],
};

export function bodySide(side: Side, view: View, facing: Facing): BodySide {
  const nearIsLeft = view === "front" ? facing === 1 : facing === -1;
  return (side === "near") === nearIsLeft ? "left" : "right";
}

function spotFor(view: View, facing: Facing, side: BodySide): { across: number; sx: number } | null {
  if (view === "back") return null;
  if (view === "front") return { across: (side === "left" ? 12 : -12) * facing, sx: 1 };
  const far = bodySide("far", view, facing) === side;
  if (view === "profile") return far ? null : { across: 6, sx: 0.5 };
  return far ? { across: 11, sx: 0.72 } : { across: -8, sx: 1 };
}

const CENTER: Record<View, number> = { front: 0.5, back: 0.5, threeQuarter: 0.66, profile: 0.86 };

function onChest(sk: Skeleton, across: number, drop: number): V {
  return add(add(sk.neck, mul(sk.across, across)), mul(sk.up, -drop));
}

function torsoGeometry(sk: Skeleton) {
  const [tl, tr] = sk.chest.back[0] < sk.chest.front[0] ? [sk.chest.back, sk.chest.front] : [sk.chest.front, sk.chest.back];
  const [bl, br] = sk.hem.back[0] < sk.hem.front[0] ? [sk.hem.back, sk.hem.front] : [sk.hem.front, sk.hem.back];
  const lTop = mix(tl, bl, 0.16);
  const rTop = mix(tr, br, 0.16);
  const tLeft = mix(tl, tr, 0.22);
  const tRight = mix(tr, tl, 0.22);
  const topMid: V = add(mix(tLeft, tRight, 0.5), mul(sk.up, 2.5));
  const sideR = bowOut(rTop, br, 2);
  const sideL = bowOut(bl, lTop, 2);
  const hemMid: V = add(mix(br, bl, 0.5), [0, 1.4]);
  const outline = `M${pt(lTop)} Q${pt(tl)} ${pt(tLeft)} Q${pt(topMid)} ${pt(tRight)} Q${pt(tr)} ${pt(rTop)} Q${pt(sideR)} ${pt(br)} Q${pt(hemMid)} ${pt(bl)} Q${pt(sideL)} ${pt(lTop)} Z`;
  const shadeRight = `M${pt(mix(tr, tl, 0.3))} L${pt(tRight)} Q${pt(tr)} ${pt(rTop)} Q${pt(sideR)} ${pt(br)} L${pt(mix(br, bl, 0.26))} Q${pt(add(mix(mix(tr, tl, 0.3), mix(br, bl, 0.26), 0.5), [1.5, 0]))} ${pt(mix(tr, tl, 0.3))} Z`;
  const shadeLeft = `M${pt(mix(tl, tr, 0.3))} L${pt(tLeft)} Q${pt(tl)} ${pt(lTop)} Q${pt(sideL)} ${pt(bl)} L${pt(mix(bl, br, 0.26))} Q${pt(add(mix(mix(tl, tr, 0.3), mix(bl, br, 0.26), 0.5), [-1.5, 0]))} ${pt(mix(tl, tr, 0.3))} Z`;
  return { tl, tr, bl, br, outline, shadeRight, shadeLeft };
}

function shadeSide(sk: Skeleton): "left" | "right" {
  if (sk.view === "front" || sk.view === "back") return "right";
  if (sk.view === "threeQuarter") return sk.facing === 1 ? "right" : "left";
  return sk.facing === 1 ? "left" : "right";
}

function Star({ at, r, fill }: { at: V; r: number; fill: string }) {
  const pts: V[] = Array.from({ length: 10 }, (_, i) => {
    const rr = i % 2 === 0 ? r : r * 0.45;
    const a = -90 + i * 36;
    return add(at, mul(dir(a), rr));
  });
  return <path d={`M${pts.map(pt).join(" L")} Z`} fill={fill} stroke={INK} strokeWidth={LINE.fine} strokeLinejoin="round" />;
}

function Band({ g, band, side }: { g: ReturnType<typeof torsoGeometry>; band: NonNullable<Outfit["shirt"]["band"]>; side: "left" | "right" }) {
  const stripes = Array.from({ length: band.count ?? 1 }, (_, i) => band.at + i * (band.gap ?? 0));
  return (
    <g strokeWidth={band.width}>
      {stripes.map((at) => {
        const l = mix(g.tl, g.bl, at);
        const r = mix(g.tr, g.br, at);
        const split = side === "right" ? mix(mix(g.tr, g.tl, 0.3), mix(g.br, g.bl, 0.26), at) : mix(mix(g.tl, g.tr, 0.3), mix(g.bl, g.br, 0.26), at);
        return (
          <g key={at}>
            <path d={`M${pt(add(l, [-2, 0]))} L${pt(add(r, [2, 0]))}`} stroke={band.color} />
            <path d={`M${pt(split)} L${pt(side === "right" ? add(r, [2, 0]) : add(l, [-2, 0]))}`} stroke={band.shade} />
          </g>
        );
      })}
    </g>
  );
}

function Stripes({ sk, stripes }: { sk: Skeleton; stripes: NonNullable<Outfit["shirt"]["stripes"]> }) {
  return (
    <g stroke={stripes.color} strokeWidth={stripes.width} strokeLinecap="round">
      {stripes.at.map((at) => (
        <path key={at} d={`M${pt(torsoAt(sk, at, 0.12))} L${pt(torsoAt(sk, at, 0.97))}`} />
      ))}
    </g>
  );
}

function Dots({ at, sx, fill }: { at: V; sx: number; fill: string }) {
  return (
    <g fill={fill} transform={`translate(${pt(at)}) scale(${0.6 + sx * 0.4} 1)`}>
      <circle cx={-4} cy={-3} r={1.8} />
      <circle cx={3} cy={4} r={1.6} />
      <circle cx={9} cy={-5} r={1.6} />
      <circle cx={-9} cy={8} r={1.5} />
    </g>
  );
}

function Bolt({ at, sx, fill }: { at: V; sx: number; fill: string }) {
  return <path d="M-1.5 -6 L4 -6 L1.5 -1.5 L5 -1.5 L-3 7 L-1 1 L-4.5 1 Z" transform={`translate(${pt(at)}) scale(${0.6 + sx * 0.4} 1)`} fill={fill} stroke={INK} strokeWidth={LINE.fine} strokeLinejoin="round" />;
}

const GLYPHS: Record<string, string> = {
  "0": "M0 -4.6 Q2.6 -4.6 2.6 0 Q2.6 4.6 0 4.6 Q-2.6 4.6 -2.6 0 Q-2.6 -4.6 0 -4.6 Z",
  "4": "M1.4 4.6 L1.4 -4.6 L-2.8 1.6 L3 1.6",
};

function BackPrint({ at, angle, print }: { at: V; angle: number; print: NonNullable<Outfit["backPrint"]> }) {
  const chars = [...print.text];
  const step = 7.6;
  return (
    <g transform={`translate(${pt(at)}) rotate(${rd(angle)})`} fill="none" stroke={print.fill} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
      {chars.map((c, i) => (GLYPHS[c] ? <path key={i} d={GLYPHS[c]} transform={`translate(${rd((i - (chars.length - 1) / 2) * step)} 0)`} /> : null))}
    </g>
  );
}

function torsoAt(sk: Skeleton, across: number, down: number): V {
  return mix(mix(sk.chest.back, sk.chest.front, across), mix(sk.hem.back, sk.hem.front, across), down);
}

function skirtPath(sk: Skeleton, flare: number, drop: number) {
  const thighs = [sk.legs.near, sk.legs.far].map((l) => mix(l.h, l.k, drop));
  const [lo, hi] = thighs[0][0] < thighs[1][0] ? [thighs[0], thighs[1]] : [thighs[1], thighs[0]];
  const [hl, hr] = sk.hem.back[0] < sk.hem.front[0] ? [sk.hem.back, sk.hem.front] : [sk.hem.front, sk.hem.back];
  const bl: V = [Math.min(lo[0], hl[0]) - flare, Math.max(lo[1], hi[1]) + 2];
  const br: V = [Math.max(hi[0], hr[0]) + flare, Math.max(lo[1], hi[1]) + 2];
  const mid = add(mix(bl, br, 0.5), [0, 3]);
  return { d: `M${pt(add(hl, [0, -1]))} L${pt(add(hr, [0, -1]))} Q${pt(add(br, [-flare * 0.4, -10]))} ${pt(br)} Q${pt(mid)} ${pt(bl)} Q${pt(add(bl, [flare * 0.4, -10]))} ${pt(add(hl, [0, -1]))} Z`, bl, br };
}

function Strap({ from, to, color }: { from: V; to: V; color: string }) {
  const d = `M${pt(from)} L${pt(to)}`;
  return (
    <g strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={6.6} />
      <path d={d} stroke={color} strokeWidth={3.4} />
    </g>
  );
}

function Pinafore({ sk, p }: { sk: Skeleton; p: NonNullable<Outfit["pinafore"]> }) {
  const skirt = skirtPath(sk, 7, 0.78);
  const c = CENTER[sk.view];
  const a0 = Math.max(0.08, c - 0.22);
  const a1 = Math.min(0.92, c + 0.22);
  const bib = [torsoAt(sk, a0, 0.42), torsoAt(sk, a1, 0.42), torsoAt(sk, a1, 1.02), torsoAt(sk, a0, 1.02)];
  const shade = shadeSide(sk) === "right" ? `M${pt(mix(skirt.bl, skirt.br, 0.74))} L${pt(skirt.br)} L${pt(add(sk.hem.back[0] > sk.hem.front[0] ? sk.hem.back : sk.hem.front, [0, -1]))} Z` : `M${pt(mix(skirt.bl, skirt.br, 0.26))} L${pt(skirt.bl)} L${pt(add(sk.hem.back[0] < sk.hem.front[0] ? sk.hem.back : sk.hem.front, [0, -1]))} Z`;
  return (
    <g>
      <path d={skirt.d} fill={p.main} />
      <path d={shade} fill={p.shade} />
      <path d={skirt.d} fill="none" stroke={INK} strokeWidth={LINE.outline} strokeLinejoin="round" />
      {sk.view === "back" ? (
        <g>
          <Strap from={torsoAt(sk, 0.3, 0.02)} to={torsoAt(sk, 0.62, 1)} color={p.strap} />
          <Strap from={torsoAt(sk, 0.7, 0.02)} to={torsoAt(sk, 0.38, 1)} color={p.strap} />
        </g>
      ) : (
        <g>
          <path d={`M${bib.map(pt).join(" L")} Z`} fill={p.main} stroke={INK} strokeWidth={LINE.inner} strokeLinejoin="round" />
          <Strap from={bib[0]} to={torsoAt(sk, a0 + 0.03, 0.02)} color={p.strap} />
          {sk.view !== "profile" && <Strap from={bib[1]} to={torsoAt(sk, a1 - 0.03, 0.02)} color={p.strap} />}
          {[bib[0], ...(sk.view !== "profile" ? [bib[1]] : [])].map((b) => (
            <circle key={pt(b)} cx={rd(b[0])} cy={rd(b[1])} r={2.4} fill={p.button} stroke={INK} strokeWidth={LINE.fine} />
          ))}
        </g>
      )}
    </g>
  );
}

function alongLeg(leg: LegJoints, t: number): V {
  const thigh = dist(leg.h, leg.k);
  const shin = dist(leg.k, leg.a);
  const d = t * (thigh + shin);
  return d <= thigh ? mix(leg.h, leg.k, d / thigh) : mix(leg.k, leg.a, (d - thigh) / shin);
}

function insidePolygon(poly: V[], [x, y]: V) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function DotsIn({ poly, color, step = 11, r = 2.2 }: { poly: V[]; color: string; step?: number; r?: number }) {
  const ys = poly.map((p) => p[1]);
  const xs = poly.map((p) => p[0]);
  const dots: V[] = [];
  for (let row = 0, y = Math.min(...ys) + step * 0.6; y < Math.max(...ys) - r; row++, y += step * 0.86) {
    for (let x = Math.min(...xs) + (row % 2 ? step * 0.5 : 0) + step * 0.3; x < Math.max(...xs); x += step) {
      const p: V = [x, y];
      if (insidePolygon(poly, p) && insidePolygon(poly, add(p, [r + 1.6, 0])) && insidePolygon(poly, add(p, [-r - 1.6, 0])) && insidePolygon(poly, add(p, [0, r + 1.6]))) dots.push(p);
    }
  }
  return (
    <g fill={color}>
      {dots.map((d) => (
        <circle key={pt(d)} cx={rd(d[0])} cy={rd(d[1])} r={r} />
      ))}
    </g>
  );
}

function gownShape(sk: Skeleton, gown: NonNullable<Outfit["gown"]>) {
  const ends = [sk.legs.near, sk.legs.far].map((l) => alongLeg(l, gown.length));
  const [hl, hr] = sk.hem.back[0] < sk.hem.front[0] ? [sk.hem.back, sk.hem.front] : [sk.hem.front, sk.hem.back];
  const y = Math.max(ends[0][1], ends[1][1]) + 2;
  const xs = ends.map((e) => e[0]);
  const tl = add(hl, [0.4, -3]);
  const tr = add(hr, [-0.4, -3]);
  const bl: V = [Math.min(...xs, hl[0]) - gown.flare, y];
  const br: V = [Math.max(...xs, hr[0]) + gown.flare, y];
  const mid = add(mix(bl, br, 0.5), [0, 3]);
  const sideR = bowOut(tr, br, 2);
  const sideL = bowOut(bl, tl, 2);
  const d = `M${pt(tl)} L${pt(tr)} Q${pt(sideR)} ${pt(br)} Q${pt(mid)} ${pt(bl)} Q${pt(sideL)} ${pt(tl)} Z`;
  return { d, tl, tr, bl, br, mid, poly: [tl, tr, sideR, br, mid, bl, sideL] as V[] };
}

function Gown({ sk, gown }: { sk: Skeleton; gown: NonNullable<Outfit["gown"]> }) {
  const g = gownShape(sk, gown);
  const shade = shadeSide(sk) === "right" ? [mix(g.tl, g.tr, 0.72), g.tr, g.br, mix(g.bl, g.br, 0.72)] : [mix(g.tr, g.tl, 0.72), g.tl, g.bl, mix(g.br, g.bl, 0.72)];
  const inset = (p: V, k: 1 | -1): V => add(p, [k * gown.flare * 0.35, -4.6]);
  const trim = `M${pt(inset(g.bl, 1))} Q${pt(add(g.mid, [0, -4.6]))} ${pt(inset(g.br, -1))}`;
  return (
    <g>
      <path d={g.d} fill={gown.main} />
      <path d={`M${shade.map(pt).join(" L")} Z`} fill={gown.shade} opacity={0.75} />
      {gown.dots && <DotsIn poly={g.poly} color={gown.dots} />}
      <path d={trim} fill="none" stroke={gown.trim} strokeWidth={4.4} strokeLinecap="round" />
      <path d={g.d} fill="none" stroke={INK} strokeWidth={LINE.outline} strokeLinejoin="round" />
    </g>
  );
}

function Coat({ sk, c }: { sk: Skeleton; c: Palette }) {
  const tails = skirtPath(sk, 9, 1.05);
  const open = CENTER[sk.view];
  const gap = sk.view === "back" ? 0 : sk.view === "profile" ? 0.1 : 0.16;
  const backIsLeft = sk.hem.back[0] < sk.hem.front[0];
  const [lowBack, lowFront] = backIsLeft ? [tails.bl, tails.br] : [tails.br, tails.bl];
  const panel = (from: number, to: number) => {
    const top = [torsoAt(sk, from, -0.02), torsoAt(sk, to, -0.02)];
    const low = [mix(lowBack, lowFront, from), mix(lowBack, lowFront, to)];
    const lowY = Math.max(low[0][1], low[1][1]);
    return `M${pt(top[0])} L${pt(top[1])} L${pt([low[1][0], lowY])} L${pt([low[0][0], lowY])} Z`;
  };
  const panels = sk.view === "back" ? [panel(0, 1)] : [panel(0, Math.max(0.05, open - gap)), panel(Math.min(0.95, open + gap), 1)].filter((_, i) => !(sk.view === "profile" && i === 1));
  return (
    <g>
      {panels.map((d) => (
        <g key={d}>
          <path d={d} fill={c.main} stroke={INK} strokeWidth={LINE.outline} strokeLinejoin="round" />
        </g>
      ))}
      {sk.view !== "back" && <path d={`M${pt(torsoAt(sk, Math.min(0.95, open + gap), 0.1))} L${pt(torsoAt(sk, Math.min(0.95, open + gap) + 0.12, 0.34))}`} stroke={c.shade} strokeWidth={LINE.inner} strokeLinecap="round" />}
    </g>
  );
}

function Torso({ sk, outfit }: { sk: Skeleton; outfit: Outfit }) {
  const g = torsoGeometry(sk);
  const center = mix(sk.hem.back, sk.hem.front, CENTER[sk.view]);
  const centerTop = mix(sk.chest.back, sk.chest.front, CENTER[sk.view]);
  const placketTop = mix(centerTop, center, 0.2);
  const pocket = outfit.pocket && spotFor(sk.view, sk.facing, outfit.pocket.side);
  const emblem = outfit.emblem && spotFor(sk.view, sk.facing, outfit.emblem.side);
  const belt = outfit.belt;
  const beltDrop: V = [0, 5];
  return (
    <g>
      {outfit.gown && <Gown sk={sk} gown={outfit.gown} />}
      <path d={g.outline} fill={outfit.shirt.main} />
      <path d={shadeSide(sk) === "right" ? g.shadeRight : g.shadeLeft} fill={outfit.shirt.shade} />
      {outfit.gown?.dots && <DotsIn poly={[g.tl, g.tr, g.br, g.bl]} color={outfit.gown.dots} />}
      {outfit.shirt.band && <Band g={g} band={outfit.shirt.band} side={shadeSide(sk)} />}
      {outfit.shirt.stripes && <Stripes sk={sk} stripes={outfit.shirt.stripes} />}
      {outfit.buttons && sk.view !== "back" && sk.view !== "profile" && (
        <g>
          <path d={`M${pt(placketTop)} L${pt(center)}`} stroke={INK} strokeWidth={LINE.fine} opacity={0.35} />
          {[0.38, 0.68].map((t) => {
            const b = mix(placketTop, center, t);
            return <circle key={t} cx={rd(b[0])} cy={rd(b[1])} r={1.7} fill={outfit.buttons} stroke={INK} strokeWidth={LINE.fine * 0.8} />;
          })}
        </g>
      )}
      <path d={g.outline} fill="none" stroke={INK} strokeWidth={LINE.outline} strokeLinejoin="round" />
      {outfit.pinafore && <Pinafore sk={sk} p={outfit.pinafore} />}
      {outfit.coat && <Coat sk={sk} c={outfit.coat} />}
      {pocket && outfit.pocket && (
        <g transform={`translate(${pt(onChest(sk, pocket.across, 13))}) rotate(${rd(sk.facing * sk.lean)}) scale(${pocket.sx} 1)`}>
          <rect x="-3.4" y="-9" width="2.4" height="9" rx="1" fill={outfit.pocket.pens[0]} stroke={INK} strokeWidth={LINE.fine} />
          <rect x="0.6" y="-7.5" width="2.4" height="8" rx="1" fill={outfit.pocket.pens[1] ?? outfit.pocket.pens[0]} stroke={INK} strokeWidth={LINE.fine} />
          <rect x="-6" y="-1" width="12" height="11" rx="1.5" fill={outfit.pocket.fill} stroke={INK} strokeWidth={LINE.fine * 1.2} />
        </g>
      )}
      {emblem && outfit.emblem && (outfit.emblem.kind === "star" ? <Star at={onChest(sk, emblem.across, 18)} r={4.6 * (0.6 + emblem.sx * 0.4)} fill={outfit.emblem.fill} /> : outfit.emblem.kind === "bolt" ? <Bolt at={onChest(sk, emblem.across, 18)} sx={emblem.sx} fill={outfit.emblem.fill} /> : <Dots at={onChest(sk, emblem.across, 22)} sx={emblem.sx} fill={outfit.emblem.fill} />)}
      {outfit.backPrint && sk.view === "back" && <BackPrint at={onChest(sk, 0, 15)} angle={sk.facing * sk.lean} print={outfit.backPrint} />}
      {belt && (
        <g>
          <path d={`M${pt(add(g.bl, [0.6, -0.6]))} L${pt(add(g.br, [-0.6, -0.6]))} L${pt(add(g.br, beltDrop))} L${pt(add(g.bl, beltDrop))} Z`} fill={belt.fill} stroke={INK} strokeWidth={LINE.outline} strokeLinejoin="round" />
          {sk.view !== "back" && <rect x={rd(center[0] - (sk.view === "profile" ? 2.5 : 4.5))} y={rd(center[1] - 0.8)} width={sk.view === "profile" ? 5 : 9} height={6} rx={1.5} fill={belt.buckle} stroke={INK} strokeWidth={LINE.fine * 1.2} />}
        </g>
      )}
    </g>
  );
}

function Collar({ sk, outfit }: { sk: Skeleton; outfit: Outfit }) {
  const squash = sk.view === "threeQuarter" ? 0.78 : 1;
  const shift = sk.view === "threeQuarter" ? 3 : 0;
  const at = ([x, y]: V) => onChest(sk, x * squash + shift, y);
  if (sk.view === "back") {
    return <path d={`M${pt(at([-15, -5]))} Q${pt(at([0, -1]))} ${pt(at([15, -5]))}`} fill="none" stroke={INK} strokeWidth={6.4} strokeLinecap="round" />;
  }
  if (outfit.collar === "crew") {
    const d = sk.view === "profile" ? `M${pt(at([0, -6]))} Q${pt(at([8, 1]))} ${pt(at([12, -4]))}` : `M${pt(at([-11, -5]))} Q${pt(at([0, 5]))} ${pt(at([11, -5]))}`;
    return (
      <g fill="none" strokeLinecap="round">
        <path d={d} stroke={INK} strokeWidth={4.6} />
        <path d={d} stroke={outfit.shirt.shade} strokeWidth={1.6} />
      </g>
    );
  }
  if (outfit.collar === "vee") {
    const d = sk.view === "profile" ? `M${pt(at([2, -5]))} L${pt(at([11, 6]))}` : `M${pt(at([-10, -5]))} L${pt(at([0, 9]))} L${pt(at([10, -5]))}`;
    return (
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={d} stroke={INK} strokeWidth={5.4} />
        <path d={d} stroke={outfit.shirt.trim} strokeWidth={2.3} />
      </g>
    );
  }
  const pts: V[] = sk.view === "profile" ? [[2, -6], [11, 4], [10, -7]] : [[-16, -5.5], [0, 9], [16, -5.5], [8.6, -8], [0, 0.6], [-8.6, -8]];
  return <path d={`M${pts.map((p) => pt(at(p))).join(" L")} Z`} fill={outfit.shirt.trim} stroke={INK} strokeWidth={LINE.inner} strokeLinejoin="round" />;
}

function Shoe({ leg, sk, outfit, far }: { leg: LegJoints; sk: Skeleton; outfit: Outfit; far?: boolean }) {
  const s = outfit.shoe;
  const fill = far ? s.shade : s.main;
  const at = leg.a;
  if (sk.view === "front" || sk.view === "back") {
    return (
      <g transform={`translate(${pt(at)})`}>
        <path d="M-10.5 7 Q-11.5 -3 0 -4 Q11.5 -3 10.5 7 Z" fill={fill} stroke={INK} strokeWidth={LINE.outline * 0.9} strokeLinejoin="round" />
        {s.kind === "sneaker" ? <path d="M-9.6 4.8 L9.6 4.8" stroke={s.sole} strokeWidth={2.2} strokeLinecap="round" /> : <path d="M-7 0 Q0 -4 7 0" fill="none" stroke={s.band ?? s.sole} strokeWidth={2.6} strokeLinecap="round" />}
      </g>
    );
  }
  const sx = sk.view === "threeQuarter" ? 0.82 : 1;
  return (
    <g transform={`translate(${pt(at)}) scale(${leg.toe * sx} 1) rotate(${rd(leg.foot)})`}>
      {s.kind === "sneaker" ? (
        <g>
          <path d="M-5 -5 Q-9 -4.6 -9 0.6 L-9 4.4 Q-9 7 -6 7 L15.4 7 Q18.6 7 18 3.4 Q17 -0.6 10 -1.4 L6.4 -2.6 Q5 -6.4 0 -6.2 Z" fill={fill} stroke={INK} strokeWidth={LINE.outline * 0.9} strokeLinejoin="round" />
          <path d="M-8.2 4.8 L16.8 4.8" stroke={s.sole} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M3 -3 L6.4 -0.6 M6.4 -4 L9 -1.4" stroke={INK} strokeWidth={LINE.fine * 0.8} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <path d="M-6 -4 L-8 3 Q-8.6 7 -4 7 L13 7 Q18 7 17 3 Q15.6 -1 8 -2 L6 -4.4 Z" fill={fill} stroke={INK} strokeWidth={LINE.outline * 0.9} strokeLinejoin="round" />
          <path d="M-6.8 -0.6 L6.6 -0.6" stroke={s.band ?? s.sole} strokeWidth={2.6} />
        </g>
      )}
    </g>
  );
}

function seatPath(sk: Skeleton, legs: LegJoints[]) {
  const back = sk.hem.back;
  const front = sk.hem.front;
  if (sk.view === "front" || sk.view === "back") {
    const [l, r] = legs[0].h[0] < legs[1].h[0] ? [legs[0], legs[1]] : [legs[1], legs[0]];
    return `M${pt(add(l.h, [-2.4, -7]))} L${pt(add(r.h, [2.4, -7]))} L${pt(mix(r.h, r.k, 0.35))} L${pt(add(mix(l.h, r.h, 0.5), [0, 7.5]))} L${pt(mix(l.h, l.k, 0.35))} Z`;
  }
  const f = sk.facing;
  return `M${pt(add(back, [0, 0]))} L${pt(add(front, [0, 0]))} Q${pt(add(front, [f * 1.5, 7]))} ${pt(add(front, [-f * 3, 10]))} L${pt(add(back, [f * 3, 10]))} Q${pt(add(back, [-f * 1.5, 7]))} ${pt(back)} Z`;
}

function shortsPath(leg: LegJoints, w: readonly [number, number, number]) {
  const end = mix(leg.h, leg.k, 0.62);
  return limbPath({ a: leg.h, b: mix(leg.h, end, 0.5), c: end, w: [w[0] + 1, w[0] + 1.3, w[1] + 2.2], bow: 0.4 });
}

function LegsLayer({ sk, model, outfit, which }: { sk: Skeleton; model: CharacterModel; outfit: Outfit; which: "both" | Side }) {
  const w = model.body.leg.w;
  const shorts = outfit.pants.length === "shorts";
  const bare = outfit.pants.length === "bare";
  const path = (leg: LegJoints) => limbPath({ a: leg.h, b: leg.k, c: leg.a, w: shorts ? [w[0], w[1] - 1.2, w[2] - 1.6] : w });
  if (which === "both") {
    const legs = [sk.legs.near, sk.legs.far];
    return (
      <g>
        {(shorts || bare) && <Blob parts={legs.map(path)} fill={model.skin.main} />}
        {!bare && <Blob parts={[seatPath(sk, legs), ...legs.map(shorts ? (l) => shortsPath(l, w) : path)]} fill={outfit.pants.main} />}
        {legs.map((leg) => (
          <Shoe key={leg.side} leg={leg} sk={sk} outfit={outfit} />
        ))}
      </g>
    );
  }
  const leg = sk.legs[which];
  const near = which === "near";
  const cloth = shorts ? shortsPath(leg, w) : path(leg);
  return (
    <g>
      {(shorts || bare) && <Blob parts={[path(leg)]} fill={near ? model.skin.main : model.skin.shade} />}
      {!bare && <Blob parts={near ? [seatPath(sk, [sk.legs.near, sk.legs.far]), cloth] : [cloth]} fill={near ? outfit.pants.main : outfit.pants.shade} />}
      <Shoe leg={leg} sk={sk} outfit={outfit} far={!near} />
    </g>
  );
}

function holdTransform(arm: ArmJoints, hold: Hold, facing: Facing) {
  const angle = facing === 1 ? hold.angle : 180 - hold.angle;
  const grip = add(arm.w, mul(dir(arm.dir), GRIP_POINT[0]));
  return `translate(${pt(grip)}) rotate(${rd(angle)}) scale(1 ${facing}) translate(${-(hold.slide ?? 0)} 0)`;
}

type ArmPart = "all" | "sleeve" | "hand";

function ArmLayer({ arm, sk, model, outfit, holds, far, part = "all" }: { arm: ArmJoints; sk: Skeleton; model: CharacterModel; outfit: Outfit; holds: Hold[]; far: boolean; part?: ArmPart }) {
  const held = holds.find((h) => h.side === arm.side);
  const prop = held ? PROPS[held.prop] : undefined;
  const hand = { at: arm.w, deg: arm.dir, kind: arm.hand, thumb: arm.thumb, skin: model.skin.main };
  const d2 = unit(sub(arm.w, arm.e));
  const n2 = perp(d2);
  const cuff = add(arm.w, mul(d2, -3));
  const half = model.body.arm.w[2] + 0.2;
  const propArt = held && prop && <g transform={holdTransform(arm, held, sk.facing)}>{prop.draw({ tint: held.tint })}</g>;
  const edge = prop?.grip === "edge";
  if (part === "hand") return <Hand {...hand} />;
  return (
    <g>
      {edge && propArt}
      {part === "all" && <Hand {...hand} />}
      {!edge && propArt}
      {held && !edge && <HandWrap {...hand} />}
      <Blob parts={[limbPath({ a: arm.s, b: arm.e, c: arm.w, w: model.body.arm.w })]} fill={outfit.coat ? (far ? outfit.coat.shade : outfit.coat.main) : far ? outfit.shirt.shade : outfit.shirt.main} />
      <path d={`M${pt(add(cuff, mul(n2, half)))} L${pt(add(cuff, mul(n2, -half)))}`} stroke={outfit.cuff} strokeWidth={1.8} strokeLinecap="round" />
    </g>
  );
}

function headTransform(sk: Skeleton, model: CharacterModel) {
  const art = model.heads[sk.head.view];
  const k = art.box.scale;
  const [ax, ay] = art.box.anchor;
  return `translate(${pt(sk.head.at)}) rotate(${rd(sk.head.rotate)}) scale(${rd((sk.head.flip ? -1 : 1) * k * 1000) / 1000} ${rd(k * 1000) / 1000}) translate(${-ax} ${-ay})`;
}

function HairBackLayer({ sk, model }: { sk: Skeleton; model: CharacterModel }) {
  const art = model.heads[sk.head.view];
  if (!art.drawBack || Math.abs(sk.lean) >= 60) return null;
  return <g transform={headTransform(sk, model)}>{art.drawBack({ facing: sk.head.facing })}</g>;
}

function HeadLayer({ sk, model, expression, blink, look, mask }: { sk: Skeleton; model: CharacterModel; expression: Expression; blink?: boolean; look?: V; mask?: boolean }) {
  const art = model.heads[sk.head.view];
  const [mx, my, mrx, mry] = art.mask;
  return (
    <g transform={headTransform(sk, model)}>
      {art.draw({ expression, facing: sk.head.facing, blink, look })}
      {mask && mrx > 0 && <ellipse cx={mx} cy={my} rx={mrx} ry={mry} fill="#9a95a8" />}
    </g>
  );
}

function ItemArt({ item, facing }: { item: Item; facing: Facing }) {
  const prop = PROPS[item.prop];
  if (!prop) return null;
  return <g transform={`translate(${pt(item.at)}) scale(${facing} 1) rotate(${item.angle ?? 0})`}>{prop.draw({ tint: item.tint })}</g>;
}

export type FigureProps = {
  model: CharacterModel;
  pose: Pose;
  outfit?: string;
  expression?: Expression;
  blink?: boolean;
  look?: V;
  x?: number;
  y?: number;
  height?: number;
  maskFace?: boolean;
  overlay?: boolean;
  only?: Layer[];
};

export function Figure({ model, pose, outfit, expression = "neutral", blink, look, x = 0, y = 0, height, maskFace, overlay, only }: FigureProps) {
  const sk = solve(model.body, pose);
  const o = model.outfits[outfit ?? model.defaultOutfit];
  const s = (height ?? model.height) / model.height;
  const holds = pose.hold ?? [];
  const base = pose.layers ?? DEFAULT_LAYERS[pose.view];
  const ordered = base.includes("hairBack") || pose.view === "back" ? base : base.flatMap((l) => (l === "torso" ? (["hairBack", "torso"] as Layer[]) : [l]));
  const layers = ordered.filter((l) => !only || only.includes(l));
  const items = pose.items ?? [];
  const handsAt = layers.find((l) => l === "arms" || l === "nearArm");
  const farSide = pose.view === "profile" || pose.view === "threeQuarter";
  const grips = items.filter((i) => i.depth === "grip");
  const arm = (a: ArmJoints, part: ArmPart) => <ArmLayer key={`${a.side}-${part}`} arm={a} sk={sk} model={model} outfit={o} holds={holds} far={false} part={part} />;
  const gripped = (arms: ArmJoints[]) => {
    if (!grips.length) return arms.length === 1 ? arm(arms[0], "all") : <g>{arms.map((a) => arm(a, "all"))}</g>;
    return (
      <g>
        {arms.map((a) => arm(a, "sleeve"))}
        {grips.map((i, n) => <ItemArt key={n} item={i} facing={sk.facing} />)}
        {arms.map((a) => arm(a, "hand"))}
      </g>
    );
  };
  const parts: Record<Layer, React.ReactNode> = {
    legs: <LegsLayer sk={sk} model={model} outfit={o} which="both" />,
    farLeg: <LegsLayer sk={sk} model={model} outfit={o} which="far" />,
    nearLeg: <LegsLayer sk={sk} model={model} outfit={o} which="near" />,
    hairBack: <HairBackLayer sk={sk} model={model} />,
    torso: <Torso sk={sk} outfit={o} />,
    head: <HeadLayer sk={sk} model={model} expression={expression} blink={blink} look={look} mask={maskFace} />,
    collar: pose.view === "back" && model.heads.back.coversCollar ? null : <Collar sk={sk} outfit={o} />,
    farArm: <ArmLayer arm={sk.arms.far} sk={sk} model={model} outfit={o} holds={holds} far={farSide} />,
    nearArm: gripped([sk.arms.near]),
    arms: gripped([sk.arms.far, sk.arms.near]),
  };
  return (
    <g transform={`translate(${rd(x)} ${rd(y)}) scale(${rd(s * 10000) / 10000})`}>
      {!only && items.filter((i) => (i.depth ?? "behind") === "behind").map((i, n) => <ItemArt key={n} item={i} facing={sk.facing} />)}
      {layers.map((l) => (
        <g key={l} data-layer={l}>
          {l === handsAt && items.filter((i) => i.depth === "hands").map((i, n) => <ItemArt key={n} item={i} facing={sk.facing} />)}
          {parts[l]}
        </g>
      ))}
      {!only && items.filter((i) => i.depth === "front").map((i, n) => <ItemArt key={n} item={i} facing={sk.facing} />)}
      {overlay && <SkeletonOverlay sk={sk} />}
    </g>
  );
}

export function SkeletonOverlay({ sk }: { sk: Skeleton }) {
  const bone = (a: V, b: V, key: string, color: string) => <path key={key} d={`M${pt(a)} L${pt(b)}`} stroke={color} strokeWidth={1.4} strokeLinecap="round" />;
  const joint = (p: V, key: string, color: string) => <circle key={key} cx={rd(p[0])} cy={rd(p[1])} r={2.4} fill={P.white} stroke={color} strokeWidth={1.4} />;
  const colors: Record<Side, string> = { near: "#e0337a", far: "#2f86c9" };
  return (
    <g opacity={0.9}>
      {bone(sk.pelvis, sk.neck, "spine", "#1f9d55")}
      {(["far", "near"] as Side[]).map((side) => {
        const a = sk.arms[side];
        const l = sk.legs[side];
        const c = colors[side];
        return (
          <g key={side}>
            {bone(sk.neck, a.s, `${side}-clav`, c)}
            {bone(a.s, a.e, `${side}-ua`, c)}
            {bone(a.e, a.w, `${side}-fa`, c)}
            {bone(sk.pelvis, l.h, `${side}-hip`, c)}
            {bone(l.h, l.k, `${side}-th`, c)}
            {bone(l.k, l.a, `${side}-sh`, c)}
            {[a.s, a.e, a.w, l.h, l.k, l.a].map((p, i) => joint(p, `${side}-j${i}`, c))}
            <path d={`M${pt(add(a.grip, [-3, 0]))} L${pt(add(a.grip, [3, 0]))} M${pt(add(a.grip, [0, -3]))} L${pt(add(a.grip, [0, 3]))}`} stroke="#ff8a3d" strokeWidth={1.2} />
          </g>
        );
      })}
      {joint(sk.neck, "neck", "#1f9d55")}
      {joint(sk.pelvis, "pelvis", "#1f9d55")}
    </g>
  );
}
