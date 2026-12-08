import { P } from "../../src/lib/palette";

export { P };

export type Sheet = Record<string, string>;

const INK_STROKE = new RegExp(`stroke="${P.ink}" stroke-width="([0-9.]+)"`, "g");

export function thin(svg: string, k: number) {
  return svg.replace(INK_STROKE, (_, raw: string) => {
    const w = Number(raw);
    const next = w >= 12 ? w - 9 + 9 * k : w * k;
    return `stroke="${P.ink}" stroke-width="${Math.round(next * 10) / 10}"`;
  });
}

export const KID_LINE = 0.85;
export const ADULT_LINE = 0.9;

export const SIDE = 44;
export const PAD = 8;

export const ink = (w = 5) => `stroke="${P.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

export const framed = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-SIDE} ${-PAD} ${w + SIDE * 2} ${h + PAD * 2}" width="${w + SIDE * 2}" height="${h + PAD * 2}">${body}</svg>`;

export const plain = (w: number, h: number, body: string, x = 0, y = 0) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;

export const limb = (d: string, fill: string, w = 19) =>
  `<path d="${d}" fill="none" stroke="${P.ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w - 9}" stroke-linecap="round" stroke-linejoin="round"/>`;

export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const r1 = (n: number) => Math.round(n * 10) / 10;
