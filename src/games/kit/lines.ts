export const LINE = {
  kid: { ratio: 0.015, min: 2.8, max: 4.2 },
  cast: { min: 4, max: 5.5 },
  fine: { min: 1.5, max: 2 },
  outline: { small: 4.5, medium: 6.2, large: 7.5 },
  size: { small: 130, medium: 320 },
  backdrop: 0.7,
  inner: 0.6,
  ink: 70,
  coverage: 9.5,
} as const;

export function kidLine(heightPx: number) {
  return Math.min(LINE.kid.max, Math.max(LINE.kid.min, heightPx * LINE.kid.ratio));
}

export function outlineCap(heightPx: number, backdrop = false) {
  const cap = heightPx < LINE.size.small ? LINE.outline.small : heightPx <= LINE.size.medium ? LINE.outline.medium : LINE.outline.large;
  return backdrop ? cap * LINE.backdrop : cap;
}
