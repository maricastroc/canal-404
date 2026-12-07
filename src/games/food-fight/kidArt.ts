export const KID_FRAMES: Record<string, readonly [number, number, number, number]> = {
  "deco-cheer": [-66, -221, 132, 227],
  "deco-duck": [-51, -237, 105, 243],
  "deco-idle": [-55, -221, 117, 227],
  "deco-phew": [-58, -221, 116, 227],
  "deco-splat": [-60, -225, 120, 231],
  "deco-throw": [-82, -221, 156, 227],
  "deco-throw-l": [-74, -220, 156, 226],
  "mila-cheer": [-66, -210, 132, 216],
  "mila-duck": [-53, -210, 106, 216],
  "mila-peek": [-53, -210, 106, 216],
  "mila-shout": [-53, -210, 120, 216],
  "mila-toss": [-50, -210, 105, 216],
};

export const KID_HANDS: Record<string, { near: readonly [number, number]; far: readonly [number, number] }> = {
  "mila-toss": { near: [24.1, -57.2], far: [-34.5, -157.5] },
};
