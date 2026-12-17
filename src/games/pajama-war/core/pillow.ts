import { PILLOW } from "../config";
import { BOUNCE } from "../nav";
import { SPECIAL } from "../special";
import type { FighterCore } from "./fighter";

export class PillowCore {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  alive = true;
  flying = true;
  dist = 0;
  nearPlayer = false;
  nearHuman: FighterCore | null = null;
  nearFoe: FighterCore | null = null;
  hitSomeone = false;
  bounces = 0;
  range: number = PILLOW.range;
  readonly lift: number;

  constructor(
    readonly owner: FighterCore,
    x: number,
    y: number,
    angle: number,
    speedMul = 1,
    readonly special = false,
  ) {
    this.x = x;
    this.y = y;
    this.lift = PILLOW.lift * (special ? SPECIAL.lift : 1);
    this.z = this.lift;
    const speed = PILLOW.speed * owner.stats.pillow * speedMul * (special ? SPECIAL.speed : 1);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed * 0.86;
  }

  get progress() {
    return this.dist / this.range;
  }

  bounce(side: number, x: number, y: number) {
    this.x = x;
    this.y = y;
    if (side === 0 || side === 1) this.vx = -this.vx;
    else this.vy = -this.vy;
    this.vx *= BOUNCE.slow;
    this.vy *= BOUNCE.slow;
    this.bounces += 1;
    this.range += BOUNCE.bonus;
    this.nearPlayer = false;
    this.nearHuman = null;
    this.nearFoe = null;
  }

  protected advance(dt: number) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.dist += Math.hypot(this.vx, this.vy) * dt;
    const p = this.progress;
    const drop = p > 0.72 ? ((p - 0.72) / 0.28) ** 2 : 0;
    this.z = Math.max(0, this.lift + Math.sin(Math.min(1, p) * Math.PI) * (this.special ? 70 : 22) - drop * this.lift);
  }

  update(dt: number) {
    if (!this.flying) return;
    this.advance(dt);
    if (this.progress >= 1 || this.z <= 0) this.land();
  }

  land() {
    if (!this.flying) return;
    this.flying = false;
    this.vx = 0;
    this.vy = 0;
    this.z = 0;
  }

  stop(x: number, y: number, z: number) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.flying = false;
  }

  kill() {
    if (!this.alive) return;
    this.alive = false;
    this.flying = false;
  }
}
