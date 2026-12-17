import { FORT, HIT, HP, KID_SCALE, PILLOW, STATS, type KidId, type KidStats } from "../config";
import { coast, drive, move } from "../motion";
import { SPECIAL } from "../special";

export type FighterHooks = {
  release?: (angle: number) => void;
  regen?: () => void;
};

export class FighterCore {
  readonly stats: KidStats;
  x: number;
  y: number;
  vx = 0;
  vy = 0;
  facing = 1;
  hp = HP;
  alive = true;
  hits = 0;
  throws = 0;
  kos = 0;
  hurtBy: FighterCore | null = null;
  lastHurtAt = -99999;
  stunUntil = 0;
  gloatUntil = 0;
  tripSafeUntil = 0;
  invulnUntil = 0;
  readyAt = 0;
  regenScale = 1;
  rest = 0;
  lastThrowAt = -99999;
  koAt = 0;
  special = false;
  windupUntil = 0;
  aim = 0;
  throwPoseUntil = 0;
  regenAt = 0;
  windupMs: number = PILLOW.windup;
  locked: string | null = null;

  constructor(
    readonly kid: KidId,
    readonly isPlayer: boolean,
    x: number,
    y: number,
  ) {
    this.stats = STATS[kid];
    this.x = x;
    this.y = y;
  }

  static facingAway(dirX: number, facing: number) {
    return Math.abs(dirX) > 0.2 ? (dirX > 0 ? -1 : 1) : facing;
  }

  get windingUp() {
    return this.windupUntil > 0;
  }

  get speed() {
    return this.stats.speed;
  }

  get top() {
    return this.y - 200 * KID_SCALE;
  }

  canThrow(t: number) {
    return this.alive && t >= this.readyAt && !this.windupUntil && t >= this.stunUntil && t >= this.gloatUntil;
  }

  requestThrow(t: number, angle: number, windup: number = PILLOW.windup) {
    if (!this.canThrow(t)) return false;
    this.startWindup(t, angle, windup);
    return true;
  }

  startWindup(t: number, angle: number, windup: number) {
    this.windupMs = windup;
    this.windupUntil = t + windup;
    this.aim = angle;
    const cx = Math.cos(angle);
    if (Math.abs(cx) > 0.15) this.facing = cx > 0 ? 1 : -1;
  }

  cancelThrow() {
    this.windupUntil = 0;
  }

  steer(angle: number) {
    if (!this.windupUntil) return;
    this.aim = angle;
    const cx = Math.cos(angle);
    if (Math.abs(cx) > 0.15) this.facing = cx > 0 ? 1 : -1;
  }

  shove(t: number, dirX: number, dirY: number) {
    if (!this.alive) return;
    const len = Math.hypot(dirX, dirY) || 1;
    this.windupUntil = 0;
    this.stunUntil = Math.max(this.stunUntil, t + SPECIAL.wave.stun);
    this.vx = (dirX / len) * SPECIAL.wave.push;
    this.vy = (dirY / len) * SPECIAL.wave.push * 0.7;
    this.facing = FighterCore.facingAway(dirX, this.facing);
  }

  gloat(t: number, ms: number) {
    if (!this.alive || this.locked || this.windupUntil || t < this.stunUntil || t < this.gloatUntil) return false;
    this.startGloat(t, ms);
    return true;
  }

  startGloat(t: number, ms: number) {
    this.gloatUntil = t + ms;
    this.vx *= 0.3;
    this.vy *= 0.3;
  }

  daze(t: number, ms: number) {
    if (!this.alive) return;
    this.gloatUntil = 0;
    this.stunUntil = Math.max(this.stunUntil, t + ms);
    this.readyAt = Math.max(this.readyAt, t + this.stats.cooldown);
  }

  trip(t: number, ms: number) {
    if (!this.alive || t < this.tripSafeUntil || t < this.stunUntil) return false;
    this.stumble(t, ms);
    return true;
  }

  stumble(t: number, ms: number) {
    this.gloatUntil = 0;
    this.tripSafeUntil = t + FORT.immune;
    this.windupUntil = 0;
    this.stunUntil = t + ms;
    this.vx *= 0.2;
    this.vy *= 0.2;
  }

  bowl(t: number, ms: number) {
    if (!this.alive) return;
    this.stunUntil = Math.max(this.stunUntil, t + ms);
    this.invulnUntil = Math.max(this.invulnUntil, t + ms);
  }

  hurt(t: number, dirX: number, dirY: number, by: FighterCore | null, power = 1, damage = 1) {
    if (!this.alive || t < this.invulnUntil) return false;
    this.takeHit(t, dirX, dirY, by, power, damage);
    return true;
  }

  takeHit(t: number, dirX: number, dirY: number, by: FighterCore | null, power: number, damage: number) {
    this.hp = Math.max(0, this.hp - damage);
    this.gloatUntil = 0;
    this.lastHurtAt = t;
    this.regenAt = t + this.stats.regenDelay * this.regenScale;
    this.hurtBy = by;
    this.windupUntil = 0;
    this.stunUntil = t + HIT.stun;
    this.invulnUntil = t + (this.isPlayer ? HIT.invulnPlayer : HIT.invuln);
    const len = Math.hypot(dirX, dirY) || 1;
    this.vx = (dirX / len) * HIT.knock * power;
    this.vy = (dirY / len) * HIT.knock * 0.7 * power;
    this.facing = FighterCore.facingAway(dirX, this.facing);
    if (this.hp <= 0) {
      this.alive = false;
      this.koAt = t;
      this.special = false;
      this.windupUntil = 0;
      this.vx = 0;
      this.vy = 0;
    }
  }

  finishThrow(t: number) {
    this.windupUntil = 0;
    this.readyAt = t + this.stats.cooldown;
    this.throwPoseUntil = t + 170;
    this.throws += 1;
    this.lastThrowAt = t;
  }

  moveBody(t: number, dt: number, mx: number, my: number) {
    if (t >= this.stunUntil && t >= this.gloatUntil) {
      const k = this.windupUntil ? 0.4 : t < this.throwPoseUntil ? 0.7 : 1;
      drive(this, mx, my, this.speed * k, dt);
      if (!this.windupUntil && t >= this.throwPoseUntil && Math.abs(this.vx) > 60) this.facing = this.vx > 0 ? 1 : -1;
    } else coast(this, dt);
    move(this, dt);
  }

  update(t: number, dt: number, mx: number, my: number, hooks?: FighterHooks) {
    if (!this.alive) return;
    if (this.locked) {
      this.vx = 0;
      this.vy = 0;
      return;
    }
    if (this.windupUntil && t >= this.windupUntil) {
      this.finishThrow(t);
      hooks?.release?.(this.aim);
    }
    this.moveBody(t, dt, mx, my);
    if (this.hp < HP && this.regenScale > 0 && t - this.lastHurtAt > this.stats.regenDelay * this.regenScale && t - this.lastThrowAt >= this.rest && t >= this.regenAt) {
      this.hp += 1;
      this.regenAt = t + this.stats.regenEvery * this.regenScale;
      hooks?.regen?.();
    }
  }
}
