import * as Phaser from "phaser";
import { HEX } from "@/games/kit/colors";
import { fillOval } from "./tris";

type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; color: number; kind: "puff" | "chip" | "star" | "spark"; spin: number; rot: number; gravity: number };

const MAX = 420;
const BUDGETS = [MAX, 180, 90];

export class WorldFx {
  private readonly back: Phaser.GameObjects.Graphics;
  private readonly front: Phaser.GameObjects.Graphics;
  private readonly parts: Particle[] = [];
  private seed = 7;
  private cap = MAX;
  spawn = 1;

  constructor(scene: Phaser.Scene, layer: Phaser.GameObjects.Layer) {
    this.back = scene.add.graphics();
    this.back.setDepth(9.4);
    this.front = scene.add.graphics();
    this.front.setDepth(12);
    layer.add(this.back);
    layer.add(this.front);
  }

  private rnd() {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  setTier(tier: number) {
    this.cap = BUDGETS[Math.min(tier, BUDGETS.length - 1)];
    this.spawn = tier >= 2 ? 0.4 : tier >= 1 ? 0.65 : 1;
    if (this.parts.length > this.cap) this.parts.splice(0, this.parts.length - this.cap);
  }

  private push(p: Particle) {
    if (this.spawn < 1 && p.kind !== "star" && this.rnd() > this.spawn) return;
    if (this.parts.length >= this.cap) this.parts.shift();
    this.parts.push(p);
  }

  dust(x: number, y: number, speed: number, color = 0xe9dcc0, amount = 1) {
    for (let i = 0; i < amount; i += 1) {
      const life = 0.28 + this.rnd() * 0.3;
      this.push({ x: x + (this.rnd() - 0.5) * 20, y: y - 4, vx: -speed * (0.12 + this.rnd() * 0.12), vy: -40 - this.rnd() * 90, life, max: life, size: 7 + this.rnd() * 9, color, kind: "puff", spin: 0, rot: 0, gravity: -30 });
    }
  }

  impact(x: number, y: number, power: number, color = 0xe9dcc0) {
    const n = Math.round(6 + power * 10);
    for (let i = 0; i < n; i += 1) {
      const dir = this.rnd() < 0.5 ? -1 : 1;
      const life = 0.3 + this.rnd() * 0.25;
      this.push({ x, y: y - 6, vx: dir * (140 + this.rnd() * 320) * (0.6 + power), vy: -50 - this.rnd() * 160, life, max: life, size: 8 + this.rnd() * 10, color, kind: "puff", spin: 0, rot: 0, gravity: 120 });
    }
  }

  sparkle(x: number, y: number) {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const life = 0.4;
      this.push({ x, y: y - 40, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420 - 80, life, max: life, size: 12, color: HEX.sun, kind: "star", spin: 6, rot: a, gravity: 300 });
    }
  }

  debris(x: number, y: number, vx: number, colors: number[]) {
    for (let i = 0; i < 9; i += 1) {
      const life = 0.8 + this.rnd() * 0.5;
      this.push({ x, y: y - 40, vx: vx * 0.4 + (this.rnd() - 0.3) * 520, vy: -300 - this.rnd() * 500, life, max: life, size: 10 + this.rnd() * 14, color: colors[i % colors.length], kind: "chip", spin: (this.rnd() - 0.5) * 18, rot: 0, gravity: 1800 });
    }
  }

  stars(x: number, y: number) {
    for (let i = 0; i < 4; i += 1) {
      const life = 0.7;
      const a = (i / 4) * Math.PI * 2;
      this.push({ x: x + Math.cos(a) * 36, y: y + Math.sin(a) * 14, vx: Math.cos(a + 1.6) * 90, vy: Math.sin(a + 1.6) * 30, life, max: life, size: 11, color: HEX.sun, kind: "star", spin: 5, rot: a, gravity: 0 });
    }
  }

  confetti(x: number, y: number, count: number) {
    const colors = [HEX.sun, 0xf27aa8, HEX.mint, 0x6fb6ff, 0xff7a4a];
    for (let i = 0; i < count; i += 1) {
      const life = 1.4 + this.rnd() * 0.8;
      const a = -Math.PI / 2 + (this.rnd() - 0.5) * 2.2;
      const v = 500 + this.rnd() * 700;
      this.push({ x: x + (this.rnd() - 0.5) * 200, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, size: 7 + this.rnd() * 6, color: colors[i % colors.length], kind: "chip", spin: (this.rnd() - 0.5) * 20, rot: 0, gravity: 700 });
    }
  }

  drip(x: number, y: number, speed: number) {
    const life = 0.35 + this.rnd() * 0.25;
    this.push({ x: x + (this.rnd() - 0.5) * 90, y, vx: -speed * (0.05 + this.rnd() * 0.08), vy: 40 + this.rnd() * 80, life, max: life, size: 8 + this.rnd() * 6, color: 0x6fc3ef, kind: "puff", spin: 0, rot: 0, gravity: 900 });
  }

  sparks(x: number, y: number, speed: number) {
    for (let i = 0; i < 2; i += 1) {
      const life = 0.18 + this.rnd() * 0.12;
      this.push({ x, y: y - 2, vx: -speed * (0.3 + this.rnd() * 0.3), vy: -80 - this.rnd() * 160, life, max: life, size: 4, color: 0xfff1a8, kind: "spark", spin: 0, rot: 0, gravity: 900 });
    }
  }

  update(dt: number) {
    this.back.clear();
    this.front.clear();
    for (let i = this.parts.length - 1; i >= 0; i -= 1) {
      const p = this.parts[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.parts.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.vx *= 1 - Math.min(1, dt * 2.2);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      const u = p.life / p.max;
      const g = p.kind === "puff" ? this.back : this.front;
      if (p.kind === "puff") {
        const r = p.size * (1.6 - u * 0.6);
        g.fillStyle(p.color, 0.75 * u);
        fillOval(g, p.x, p.y, r * 2, r * 2, 16);
      } else if (p.kind === "chip") {
        const c = Math.cos(p.rot);
        const s = Math.sin(p.rot);
        const w = p.size;
        const h = p.size * 0.45;
        const ax = -w * c + h * s;
        const ay = -w * s - h * c;
        const bx = w * c + h * s;
        const by = w * s - h * c;
        g.fillStyle(HEX.ink, Math.min(1, u * 2));
        quad(g, p.x, p.y, ax, ay, bx, by, 1, 1);
        g.fillStyle(p.color, Math.min(1, u * 2));
        quad(g, p.x, p.y, ax, ay, bx, by, 0.7, 0.5);
      } else if (p.kind === "star") {
        star(g, p.x, p.y, p.size, p.rot, p.color, Math.min(1, u * 1.6));
      } else {
        g.fillStyle(p.color, u);
        fillOval(g, p.x, p.y, p.size * 2, p.size * 2, 8);
      }
    }
  }

  clear() {
    this.parts.length = 0;
    this.back.clear();
    this.front.clear();
  }
}

function quad(g: Phaser.GameObjects.Graphics, x: number, y: number, ax: number, ay: number, bx: number, by: number, kx: number, ky: number) {
  const x0 = x + ax * kx;
  const y0 = y + ay * ky;
  const x1 = x + bx * kx;
  const y1 = y + by * ky;
  const x2 = x - ax * kx;
  const y2 = y - ay * ky;
  const x3 = x - bx * kx;
  const y3 = y - by * ky;
  g.fillTriangle(x0, y0, x1, y1, x2, y2);
  g.fillTriangle(x0, y0, x2, y2, x3, y3);
}

const STAR_COS: number[] = [];
const STAR_SIN: number[] = [];

function starFan(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, rot: number) {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  let px = 0;
  let py = 0;
  for (let i = 0; i <= 10; i += 1) {
    const k = i % 10;
    const rr = k % 2 === 0 ? r : r * 0.45;
    const qx = x + (STAR_COS[k] * c - STAR_SIN[k] * s) * rr;
    const qy = y + (STAR_SIN[k] * c + STAR_COS[k] * s) * rr;
    if (i > 0) g.fillTriangle(x, y, px, py, qx, qy);
    px = qx;
    py = qy;
  }
}

for (let i = 0; i < 10; i += 1) {
  STAR_COS.push(Math.cos((i / 10) * Math.PI * 2));
  STAR_SIN.push(Math.sin((i / 10) * Math.PI * 2));
}

export function star(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, rot: number, color: number, alpha: number) {
  g.fillStyle(HEX.ink, alpha);
  starFan(g, x, y, r * 1.35, rot);
  g.fillStyle(color, alpha);
  starFan(g, x, y, r, rot);
}
