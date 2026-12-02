import { INK, LINE } from "./units";
import { add, dot, mix, mul, perp, pt, rd, sub, unit, type V } from "./vec";

export type LimbShape = { a: V; b: V; c: V; w: readonly [number, number, number]; side?: 1 | -1; bow?: number };

export function limbPath({ a, b, c, w: [wa, wb, wc], side, bow = 1 }: LimbShape) {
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

export function Blob({ parts, fill, line = LINE.outline }: { parts: string[]; fill: string; line?: number }) {
  return (
    <g>
      {parts.map((d, i) => (
        <path key={`o${i}`} d={d} fill={INK} stroke={INK} strokeWidth={line * 2} strokeLinejoin="round" />
      ))}
      {parts.map((d, i) => (
        <path key={`f${i}`} d={d} fill={fill} />
      ))}
    </g>
  );
}

export const bowOut = (p: V, q: V, k: number): V => add(mix(p, q, 0.5), mul(perp(unit(sub(q, p))), k));

export function quadOutline(tl: V, tr: V, br: V, bl: V, bulge: readonly [number, number] = [2, 2], round = 0.16) {
  const lTop = mix(tl, bl, round);
  const tLeft = mix(tl, tr, 0.22);
  const tRight = mix(tr, tl, 0.22);
  const rTop = mix(tr, br, round);
  const topMid: V = add(mix(tLeft, tRight, 0.5), mul(perp(unit(sub(tr, tl))), -2.5));
  const sideR = bowOut(rTop, br, bulge[1]);
  const sideL = bowOut(bl, lTop, bulge[0]);
  const hemMid: V = add(mix(br, bl, 0.5), [0, 1.6]);
  return `M${pt(lTop)} Q${pt(tl)} ${pt(tLeft)} Q${pt(topMid)} ${pt(tRight)} Q${pt(tr)} ${pt(rTop)} Q${pt(sideR)} ${pt(br)} Q${pt(hemMid)} ${pt(bl)} Q${pt(sideL)} ${pt(lTop)} Z`;
}
