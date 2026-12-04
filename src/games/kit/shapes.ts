import type * as Phaser from "phaser";

function corner(g: Phaser.GameObjects.Graphics, cx: number, cy: number, r: number, from: number, sides: number) {
  let px = cx + Math.cos(from) * r;
  let py = cy + Math.sin(from) * r;
  for (let k = 1; k <= sides; k += 1) {
    const t = from + (k / sides) * (Math.PI / 2);
    const nx = cx + Math.cos(t) * r;
    const ny = cy + Math.sin(t) * r;
    g.fillTriangle(cx, cy, px, py, nx, ny);
    px = nx;
    py = ny;
  }
}

export function fillRound(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, radius: number) {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  if (r === 0) {
    g.fillRect(x, y, w, h);
    return;
  }
  const sides = r > 12 ? 6 : 4;
  g.fillRect(x + r, y, w - 2 * r, h);
  g.fillRect(x, y + r, r, h - 2 * r);
  g.fillRect(x + w - r, y + r, r, h - 2 * r);
  corner(g, x + r, y + r, r, Math.PI, sides);
  corner(g, x + w - r, y + r, r, Math.PI * 1.5, sides);
  corner(g, x + w - r, y + h - r, r, 0, sides);
  corner(g, x + r, y + h - r, r, Math.PI / 2, sides);
}
