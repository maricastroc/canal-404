import type * as Phaser from "phaser";

type Point = { x: number; y: number };

export function fillStrip(g: Phaser.GameObjects.Graphics, upper: readonly Point[], lower: readonly Point[]) {
  for (let i = 0; i < upper.length - 1; i += 1) {
    const a = upper[i];
    const b = upper[i + 1];
    const c = lower[i + 1];
    const d = lower[i];
    g.fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
    g.fillTriangle(a.x, a.y, c.x, c.y, d.x, d.y);
  }
}

export function fillOval(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, sides = 18) {
  const rx = w / 2;
  const ry = h / 2;
  let px = x + rx;
  let py = y;
  for (let k = 1; k <= sides; k += 1) {
    const t = (k / sides) * Math.PI * 2;
    const nx = x + Math.cos(t) * rx;
    const ny = y + Math.sin(t) * ry;
    g.fillTriangle(x, y, px, py, nx, ny);
    px = nx;
    py = ny;
  }
}
