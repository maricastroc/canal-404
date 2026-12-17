export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export const wrapAngle = (angle: number) => {
  const range = Math.PI - -Math.PI;
  return -Math.PI + ((((angle - -Math.PI) % range) + range) % range);
};
