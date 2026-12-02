export type V = readonly [number, number];

export const rd = (n: number) => Math.round(n * 100) / 100;
export const pt = ([x, y]: V) => `${rd(x)} ${rd(y)}`;
export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1];
export const cross = (a: V, b: V) => a[0] * b[1] - a[1] * b[0];
export const perp = (a: V): V => [-a[1], a[0]];
export const len = (a: V) => Math.hypot(a[0], a[1]);
export const dist = (a: V, b: V) => len(sub(a, b));
export const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const unit = (a: V): V => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l];
};
export const dir = (deg: number): V => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
export const angleOf = (a: V, b: V) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
export const rotate = (v: V, deg: number): V => {
  const [c, s] = dir(deg);
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c];
};

export function fromDown(deg: number, facing: 1 | -1): V {
  const r = (deg * Math.PI) / 180;
  return [facing * Math.sin(r), Math.cos(r)];
}

export function bendOf(upper: V, lower: V) {
  return (Math.atan2(cross(upper, lower), dot(upper, lower)) * 180) / Math.PI;
}
