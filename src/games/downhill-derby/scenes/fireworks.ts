import * as Phaser from "phaser";
import { HEX } from "@/games/kit/colors";

type Rocket = { x0: number; y0: number; x1: number; y1: number; t: number; color: number; radius: number; trail: { x: number; y: number }[] };

type Spark = { x: number; y: number; px: number; py: number; vx: number; vy: number; life: number; max: number; color: number; size: number; twinkle: number };

type Flash = { x: number; y: number; life: number; color: number; size: number };

export const FIREWORK_COLORS = [HEX.sun, HEX.tomato, HEX.mint, HEX.bubblegum, HEX.sky] as const;

const FLIGHT = 0.55;
const GRAVITY = 170;
const DRAG = 1.6;

export class Fireworks {
  private readonly g: Phaser.GameObjects.Graphics;
  private rockets: Rocket[] = [];
  private sparks: Spark[] = [];
  private flashes: Flash[] = [];
  private onBurst: (x: number, y: number) => void;

  constructor(scene: Phaser.Scene, layer: Phaser.GameObjects.Layer, depth: number, onBurst: (x: number, y: number) => void) {
    this.g = scene.add.graphics().setDepth(depth).setBlendMode(Phaser.BlendModes.ADD);
    layer.add(this.g);
    this.onBurst = onBurst;
  }

  launch(x0: number, y0: number, x1: number, y1: number, color: number, radius: number, reduced: boolean) {
    if (reduced) {
      this.burst(x1, y1, color, radius * 0.6, true);
      return;
    }
    this.rockets.push({ x0, y0, x1, y1, t: 0, color, radius, trail: [] });
  }

  private burst(x: number, y: number, color: number, radius: number, still: boolean) {
    this.onBurst(x, y);
    const scale = radius / 150;
    this.flashes.push({ x, y, life: still ? 0.5 : 0.22, color, size: scale });
    const n = still ? 16 : 44;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
      const ring = i % 2 === 0 ? 1 : 0.62;
      const speed = radius * DRAG * ring * (0.92 + Math.random() * 0.16);
      const max = still ? 0.9 : 1.05 + Math.random() * 0.45;
      const tone = i % 5 === 0 ? HEX.white : color;
      const sx = still ? x + Math.cos(a) * radius * ring : x;
      const sy = still ? y + Math.sin(a) * radius * ring : y;
      this.sparks.push({ x: sx, y: sy, px: sx, py: sy, vx: still ? 0 : Math.cos(a) * speed, vy: still ? 0 : Math.sin(a) * speed, life: max, max, color: tone, size: (still ? 6 : 4.5 + Math.random() * 2) * Math.max(0.7, scale), twinkle: Math.random() * 6 });
    }
  }

  get busy() {
    return this.rockets.length + this.sparks.length + this.flashes.length > 0;
  }

  update(dt: number, time: number) {
    if (!this.busy) return;
    const g = this.g;
    g.clear();
    this.rockets = this.rockets.filter((r) => {
      r.t = Math.min(1, r.t + dt / FLIGHT);
      const k = 1 - (1 - r.t) * (1 - r.t);
      const x = r.x0 + (r.x1 - r.x0) * k + Math.sin(r.t * 9) * 4 * (1 - r.t);
      const y = r.y0 + (r.y1 - r.y0) * k;
      r.trail.push({ x, y });
      if (r.trail.length > 9) r.trail.shift();
      for (let i = 1; i < r.trail.length; i += 1) {
        const a = r.trail[i - 1];
        const b = r.trail[i];
        g.lineStyle(5 * (i / r.trail.length), 0xffe2a8, (i / r.trail.length) * 0.8);
        g.lineBetween(a.x, a.y, b.x, b.y);
      }
      g.fillStyle(0xfff4d6, 1);
      g.fillCircle(x, y, 5);
      if (r.t < 1) return true;
      this.burst(r.x1, r.y1, r.color, r.radius, false);
      return false;
    });
    this.flashes = this.flashes.filter((f) => {
      f.life -= dt;
      if (f.life <= 0) return false;
      const k = f.life / 0.22;
      g.fillStyle(f.color, 0.16 * Math.min(1, k));
      g.fillCircle(f.x, f.y, 150 * f.size * (1.4 - Math.min(1, k) * 0.4));
      g.fillStyle(HEX.white, 0.5 * Math.min(1, k));
      g.fillCircle(f.x, f.y, 26 * f.size);
      return true;
    });
    const drag = Math.exp(-DRAG * dt);
    this.sparks = this.sparks.filter((s) => {
      s.life -= dt;
      if (s.life <= 0) return false;
      s.px = s.x;
      s.py = s.y;
      s.vx *= drag;
      s.vy = s.vy * drag + GRAVITY * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const k = s.life / s.max;
      const glint = 0.75 + 0.25 * Math.sin(time * 22 + s.twinkle);
      const alpha = Math.min(1, k * 1.6) * glint;
      g.lineStyle(s.size * 0.8, s.color, alpha * 0.55);
      g.lineBetween(s.px - (s.x - s.px) * 3, s.py - (s.y - s.py) * 3, s.x, s.y);
      g.fillStyle(s.color, alpha);
      g.fillCircle(s.x, s.y, s.size * (0.5 + 0.5 * k));
      return true;
    });
    if (!this.busy) g.clear();
  }

  clear() {
    this.rockets = [];
    this.sparks = [];
    this.flashes = [];
    this.g.clear();
  }

  destroy() {
    this.g.destroy();
  }
}
