import * as Phaser from "phaser";
import { ACCEL, AIR_ACCEL, ATTACK, BODY_H, BODY_W, BUFFER_MS, COYOTE_MS, DECEL, FALL_MULT, GRAVITY, HERO_RES, HERO_SCALE, JUMP_CUT, JUMP_V, MAX_FALL, RUN, SLIP_ACCEL, STUN_MS } from "../config";

export type HeroInput = { left: boolean; right: boolean; jumpHeld: boolean; press?: JumpPress };
export type JumpPress = { now: number; frameMs: number; downAt: number; upAt: number | null };
type Pose = "idle" | "run-a" | "run-b" | "run-c" | "run-d" | "jump" | "fall" | "attack-a" | "attack-b" | "attack-c" | "hurt" | "cheer";

const RUN_FRAMES: Pose[] = ["run-a", "run-b", "run-c", "run-d"];

export type HeroFx = {
  sfx: (name: "jump" | "land" | "swing" | "step", volume?: number) => void;
  dust: (x: number, y: number, dir: number) => void;
  land: (x: number, drop: number) => void;
  leave: (x: number, feet: number) => void;
  surface: (x: number, y: number) => number | null;
};

const SLASH_SCALE = 1.06;
const REACT = { wait: 200, ms: 260, rise: 130 };
const BREATH = { ms: 1800, amp: 0.018, settle: 3400, settleMs: 520, deg: 2.2 };
const SOLE = 8;

export class Hero {
  readonly rect: Phaser.GameObjects.Rectangle;
  readonly body: Phaser.Physics.Arcade.Body;
  readonly sprite: Phaser.GameObjects.Image;
  private slash: Phaser.GameObjects.Image;
  private shadow: Phaser.GameObjects.Image;
  private k = 1;
  private hop = 0;
  private peak = 0;
  facing = 1;
  attackId = 0;
  private attackAt = -9999;
  private jumpAt = -9999;
  private lastGround = -9999;
  private jumping = false;
  private wasGround = true;
  private airSince = 0;
  private stunUntil = 0;
  private settleUntil = 0;
  private jumpFrom = 0;
  private recoilUntil = 0;
  private pose: Pose = "idle";
  private runClock = 0;
  private locked: Pose | null = null;
  private reduced: boolean;
  private calmFrom = -1;
  private cueAt: { at: number; hop: number } | null = null;
  private reactUntil = 0;

  constructor(
    private scene: Phaser.Scene,
    x: number,
    feet: number,
    private fx: HeroFx,
  ) {
    this.reduced = (scene.registry.get("ctx") as { reducedMotion: boolean }).reducedMotion;
    this.rect = scene.add.rectangle(x, feet - BODY_H / 2, BODY_W, BODY_H, 0xffffff, 0);
    scene.physics.add.existing(this.rect);
    this.body = this.rect.body as Phaser.Physics.Arcade.Body;
    this.body.setMaxVelocity(RUN + 400, MAX_FALL);
    this.body.setCollideWorldBounds(true);
    this.sprite = scene.add.image(x, feet, "hero-idle").setOrigin(0.5, 1).setScale(HERO_SCALE / HERO_RES).setDepth(20);
    this.slash = scene.add.image(x, feet, "slash").setDepth(21).setVisible(false).setScale(SLASH_SCALE);
    this.shadow = scene.add.image(x, feet + 2, "blob").setDepth(14).setDisplaySize(122, 29);
  }

  private get sc() {
    return (HERO_SCALE / HERO_RES) * this.k;
  }

  grow(k: number, ms: number) {
    this.k = k;
    if (this.reduced) {
      this.sprite.setScale(this.sc);
      this.slash.setScale(SLASH_SCALE * k);
      return;
    }
    this.scene.tweens.add({ targets: this.sprite, scaleX: this.sc, scaleY: this.sc, duration: ms, ease: "Sine.easeInOut" });
    this.scene.tweens.add({ targets: this.slash, scaleX: SLASH_SCALE * k, scaleY: SLASH_SCALE * k, duration: ms });
  }

  dizzy() {
    this.locked = "hurt";
    this.setPose("hurt");
    if (this.reduced) return;
    this.scene.tweens.add({ targets: this.sprite, angle: { from: -12, to: 12 }, duration: 160, yoyo: true, repeat: 5, onComplete: () => this.sprite.setAngle(0) });
  }

  cue(t: number, hop: number) {
    this.cueAt = { at: t + REACT.wait, hop };
  }

  private react(t: number, hop: number) {
    this.reactUntil = t + REACT.ms;
    if (this.reduced) return;
    this.scene.tweens.add({ targets: this, hop, duration: REACT.rise, yoyo: true, ease: "Quad.easeOut" });
  }

  private stopReact() {
    this.reactUntil = 0;
    if (this.locked) return;
    this.scene.tweens.killTweensOf(this);
    this.hop = 0;
  }

  get grounded() {
    return this.body.blocked.down || this.body.touching.down;
  }

  get x() {
    return this.body.center.x;
  }

  get feet() {
    return this.body.bottom;
  }

  private get sole() {
    return SOLE * this.sc;
  }

  get top() {
    return this.body.bottom + 2 + this.sole - this.sprite.displayHeight;
  }

  get stunned() {
    return this.time < this.stunUntil;
  }

  private time = 0;

  requestJump(t: number) {
    this.jumpAt = t;
  }

  requestAttack(t: number) {
    if (t - this.attackAt < ATTACK.cooldown || t < this.stunUntil) return false;
    this.attackAt = t;
    this.attackId += 1;
    this.fx.sfx("swing", 0.8);
    if (this.grounded && Math.abs(this.body.velocity.x) < RUN * 0.9) this.body.setVelocityX(this.body.velocity.x + this.facing * ATTACK.lunge);
    return true;
  }

  attacking(t: number) {
    return t - this.attackAt < ATTACK.cooldown - 40;
  }

  attackBox(t: number) {
    const since = t - this.attackAt;
    if (since < ATTACK.windup || since > ATTACK.windup + ATTACK.active) return null;
    const b = this.body;
    const reach = ATTACK.reach * (1 + (this.k - 1) * 0.5);
    const x0 = this.facing > 0 ? b.center.x : b.center.x - reach;
    return new Phaser.Geom.Rectangle(x0, b.top - 30, reach, b.height + 10);
  }

  knock(fromX: number, t: number, kx: number, ky: number) {
    const dir = Math.sign(this.x - fromX) || -this.facing;
    this.body.setVelocity(dir * kx, -ky);
    this.stunUntil = t + STUN_MS;
    this.jumping = false;
    this.setPose("hurt");
  }

  settle(t: number, ms: number) {
    this.body.setVelocity(0, 0);
    this.stunUntil = t + ms;
    this.settleUntil = t + ms;
    this.jumping = false;
  }

  recoil(fromX: number, t: number, kx: number, ky: number) {
    const dir = Math.sign(this.x - fromX) || -this.facing;
    this.body.setVelocity(dir * kx, -ky);
    this.stunUntil = t + 170;
    this.recoilUntil = t + 230;
    this.jumping = false;
    this.setPose("attack-a");
  }

  bounce(v: number) {
    this.body.maxVelocity.y = Math.max(MAX_FALL, v);
    this.body.setVelocityY(-v);
    this.jumping = false;
  }

  cheer(hops = 4) {
    this.locked = "cheer";
    this.setPose("cheer");
    if (this.reduced) return;
    this.scene.tweens.add({ targets: this, hop: 30, duration: 190, delay: 120, yoyo: true, repeat: hops - 1, ease: "Quad.easeOut" });
  }

  update(t: number, dt: number, input: HeroInput, slippery: boolean, carry: number) {
    this.time = t;
    const b = this.body;
    const ground = this.grounded;
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (t >= this.stunUntil) {
      const vx = b.velocity.x;
      const target = dir * RUN * (this.attacking(t) && ground ? 0.55 : 1);
      let accel = !ground ? AIR_ACCEL : slippery ? SLIP_ACCEL : dir === 0 || Math.sign(target) !== Math.sign(vx) ? DECEL : ACCEL;
      if (slippery && ground) accel = SLIP_ACCEL;
      const step = accel * dt;
      b.setVelocityX(vx + Phaser.Math.Clamp(target - vx, -step, step));
      if (dir && !this.attacking(t)) this.facing = dir;
    }
    if (carry) this.rect.x += carry * dt;

    if (!ground) this.peak = Math.min(this.peak, b.bottom);
    if (ground) {
      if (!this.wasGround && t - this.airSince > 120) {
        this.fx.sfx("land", 0.5);
        this.fx.dust(this.x, this.feet, 0);
        this.fx.land(this.x, b.bottom - this.peak);
        if (!this.reduced) {
          this.sprite.setScale(this.sc * 1.1, this.sc * 0.88);
          this.scene.tweens.add({ targets: this.sprite, scaleX: this.sc, scaleY: this.sc, duration: 160, ease: "Back.easeOut" });
        }
      }
      this.lastGround = t;
      this.jumping = false;
      this.peak = b.bottom;
    } else if (this.wasGround) {
      this.airSince = t;
    }
    this.wasGround = ground;

    if (t - this.jumpAt < BUFFER_MS && t - this.lastGround < COYOTE_MS && t >= this.stunUntil) {
      this.jumpAt = -9999;
      this.lastGround = -9999;
      this.jumping = true;
      const p = input.press;
      this.jumpFrom = p ? (p.now - p.downAt <= p.frameMs ? p.downAt : p.now) : 0;
      b.setVelocityY(-JUMP_V);
      this.airSince = t;
      this.wasGround = false;
      this.fx.sfx("jump", 0.6);
      this.fx.dust(this.x, this.feet, 0);
      this.fx.leave(this.x, this.feet);
      if (!this.reduced) {
        this.sprite.setScale(this.sc * 0.88, this.sc * 1.12);
        this.scene.tweens.add({ targets: this.sprite, scaleX: this.sc, scaleY: this.sc, duration: 200, ease: "Back.easeOut" });
      }
    }
    if (this.jumping && b.velocity.y < 0 && !input.jumpHeld) {
      const up = input.press?.upAt;
      const cutAt = up == null ? t : this.airSince + Math.max(0, up - this.jumpFrom);
      if (t >= cutAt) {
        const late = (t - cutAt) / 1000;
        const atCut = b.velocity.y - GRAVITY * late;
        const cut = atCut * JUMP_CUT;
        b.y += (cut - atCut) * late;
        b.setVelocityY(cut + GRAVITY * late);
        this.jumping = false;
      }
    }
    if (this.cueAt && t >= this.cueAt.at) {
      const hop = this.cueAt.hop;
      this.cueAt = null;
      if (ground && dir === 0 && !this.locked && !this.attacking(t) && t >= this.stunUntil && t - this.jumpAt > BUFFER_MS) this.react(t, hop);
    }
    if (t < this.reactUntil && (dir !== 0 || !ground || this.attacking(t))) this.stopReact();
    b.setGravityY(b.velocity.y > 0 ? GRAVITY * (FALL_MULT - 1) : 0);
    if (b.velocity.y >= 0 && b.maxVelocity.y !== MAX_FALL) b.maxVelocity.y = MAX_FALL;

    this.animate(t, dt, ground);
  }

  private setPose(p: Pose) {
    if (this.pose === p) return;
    this.pose = p;
    this.skin();
  }

  private skin() {
    const key = `hero-${this.pose}${this.facing < 0 ? "-l" : ""}`;
    if (this.sprite.texture.key !== key) this.sprite.setTexture(key);
  }

  private animate(t: number, dt: number, ground: boolean) {
    if (this.locked) return;
    const since = t - this.attackAt;
    if (t < this.recoilUntil) this.setPose("attack-a");
    else if (t < this.stunUntil && t >= this.settleUntil) this.setPose("hurt");
    else if (since < ATTACK.windup) this.setPose("attack-a");
    else if (since < ATTACK.windup + ATTACK.active * 0.6) this.setPose("attack-b");
    else if (since < ATTACK.windup + ATTACK.active + 70) this.setPose("attack-c");
    else if (!ground) this.setPose(this.body.velocity.y < 0 ? "jump" : "fall");
    else if (t < this.reactUntil) this.setPose("cheer");
    else if (Math.abs(this.body.velocity.x) > 50) {
      this.runClock += dt * Math.abs(this.body.velocity.x);
      const frame = RUN_FRAMES[Math.floor(this.runClock / 52) % 4];
      if (frame !== this.pose && (frame === "run-a" || frame === "run-c") && this.pose.startsWith("run")) this.fx.sfx("step", 0.35);
      this.setPose(frame);
    } else this.setPose("idle");
    const active = t >= this.recoilUntil && since >= ATTACK.windup && since < ATTACK.windup + ATTACK.active + 40;
    this.slash.setVisible(active);
    if (active) {
      const k = (since - ATTACK.windup) / (ATTACK.active + 40);
      this.slash.setFlipX(this.facing < 0).setAlpha(1 - k * 0.6);
    }
  }

  private breathe(t: number) {
    const calm = this.pose === "idle" && this.grounded && !this.locked && !this.reduced;
    if (!calm) {
      if (this.calmFrom >= 0) {
        this.calmFrom = -1;
        this.sprite.setAngle(0);
        if (!this.scene.tweens.isTweening(this.sprite)) this.sprite.setScale(this.sc);
      }
      return;
    }
    if (this.calmFrom < 0) this.calmFrom = t;
    if (this.scene.tweens.isTweening(this.sprite)) return;
    const since = t - this.calmFrom;
    const k = 0.5 - 0.5 * Math.cos((since / BREATH.ms) * Math.PI * 2);
    this.sprite.setScale(this.sc * (1 - BREATH.amp * 0.3 * k), this.sc * (1 + BREATH.amp * k));
    const into = since - BREATH.settle;
    const p = into < 0 ? 1 : (into % BREATH.settle) / BREATH.settleMs;
    this.sprite.setAngle(p < 1 ? -this.facing * BREATH.deg * Math.sin(Math.PI * p) : 0);
  }

  sync(t: number, invulnUntil: number) {
    const b = this.body;
    this.sprite.setPosition(b.center.x, b.bottom + 2 + this.sole - this.hop);
    this.skin();
    this.breathe(t);
    this.slash.setPosition(b.center.x + this.facing * 104 * this.k, b.center.y + 4 - (this.k - 1) * 50);
    if (t < invulnUntil && !this.locked) this.sprite.setAlpha(Math.floor(t / 70) % 2 ? 0.35 : 1);
    else this.sprite.setAlpha(1);
    const floor = this.grounded ? b.bottom : this.fx.surface(b.center.x, b.bottom - 6);
    if (floor === null) {
      this.shadow.setVisible(false);
      return;
    }
    const lift = Phaser.Math.Clamp((floor - b.bottom + this.hop) / 320, 0, 1);
    this.shadow.setVisible(true).setPosition(b.center.x, floor + 3).setDisplaySize(122 * this.k * (1 - lift * 0.5), 29 * this.k * (1 - lift * 0.4)).setAlpha(1 - lift * 0.6);
  }
}
