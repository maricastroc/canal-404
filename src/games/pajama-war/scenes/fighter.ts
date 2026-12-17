import * as Phaser from "phaser";
import { KID_INFO, KID_SCALE, PILLOW, type Dir, type KidId, type Pose } from "../config";
import { FighterCore, type FighterHooks } from "../core/fighter";
import { PILLOW_ANCHORS } from "../kidArt";
import { kidTexture } from "../sprites";
import type { PajamaSfx } from "../sounds";
import { KID_RES } from "./BootScene";
import { HEX } from "@/games/kit/colors";

export type FighterFx = {
  sfx: (name: PajamaSfx, volume?: number) => void;
  dust: (x: number, y: number, dir: number) => void;
};

const BASE = KID_SCALE / KID_RES;
const HELD = 0.62;
const REACT_HOP: Record<KidId, number> = { deco: 26, bruno: 0, mila: 8 };
const TWIRL_MS = 460;
const TWIRL_VIEWS: { until: number; dir: Dir; side: number }[] = [
  { until: 0.46, dir: "s", side: 1 },
  { until: 0.73, dir: "k", side: 1 },
  { until: 1, dir: "s", side: -1 },
];
const TWIRL_START = 0.2;

export class Fighter extends FighterCore {
  readonly sprite: Phaser.GameObjects.Image;
  readonly held: Phaser.GameObjects.Image;
  readonly shadow: Phaser.GameObjects.Image;
  readonly contact: Phaser.GameObjects.Image;
  readonly ring: Phaser.GameObjects.Graphics;
  depthFloor = -Infinity;
  tossed = false;
  private heldSpecial = false;
  private pose: Pose = "idle-f";
  private texture = "";
  dir: Dir = "f";
  private throwDir: Dir = "s";
  private runClock = 0;
  private lift = 0;
  private wasReady = true;
  private squash = 1;
  private lean = 0;
  private prevVx = 0;
  private twirlAt = -99999;
  private outer: FighterHooks | undefined = undefined;
  private readonly chain: FighterHooks = { release: (angle) => this.onRelease(angle), regen: () => this.outer?.regen?.() };

  constructor(
    private scene: Phaser.Scene,
    kid: KidId,
    isPlayer: boolean,
    x: number,
    y: number,
    private fx: FighterFx,
    private reduced: boolean,
  ) {
    super(kid, isPlayer, x, y);
    this.shadow = scene.add.image(x, y, "blob").setDisplaySize(118, 34).setAlpha(0.52).setDepth(30);
    this.contact = scene.add.image(x, y, "shade").setDisplaySize(80, 20).setAlpha(0.66).setDepth(30.5);
    this.ring = scene.add.graphics().setDepth(31);
    this.drawRing();
    this.sprite = scene.add.image(x, y, kidTexture(kid, "idle-f", 1).key).setScale(BASE);
    this.applyTexture();
    this.held = scene.add.image(x, y, "pillow").setScale(HELD / 1.25).setTint(KID_INFO[kid].tint);
  }

  private drawRing() {
    const g = this.ring;
    g.clear();
    const color = this.isPlayer ? HEX.sun : KID_INFO[this.kid].color;
    g.lineStyle(this.isPlayer ? 7 : 6, HEX.ink, this.isPlayer ? 0.9 : 0.7);
    g.strokeEllipse(0, 0, this.isPlayer ? 112 : 100, this.isPlayer ? 40 : 34);
    g.lineStyle(this.isPlayer ? 4 : 3, color, 1);
    g.strokeEllipse(0, 0, this.isPlayer ? 112 : 100, this.isPlayer ? 40 : 34);
  }

  private get heldScale() {
    return (HELD / 1.25) * (this.special ? 1.42 : 1);
  }

  requestThrow(t: number, angle: number, windup: number = PILLOW.windup) {
    if (!super.requestThrow(t, angle, windup)) return false;
    this.playWindup(angle, windup);
    return true;
  }

  playWindup(angle: number, windup: number) {
    const cx = Math.cos(angle);
    const sy = Math.sin(angle);
    if (Math.abs(cx) >= Math.abs(sy) * 0.85) this.throwDir = "s";
    else this.throwDir = sy > 0 ? "f" : "k";
    this.setPose(`windup-${this.throwDir}`);
    if (!this.reduced) this.scene.tweens.add({ targets: this.held, scale: { from: this.heldScale * 1.18, to: this.heldScale }, duration: windup, ease: "Quad.easeOut" });
  }

  steer(angle: number) {
    if (!this.windupUntil) return;
    super.steer(angle);
    this.playSteer(angle);
  }

  playSteer(angle: number) {
    const cx = Math.cos(angle);
    const sy = Math.sin(angle);
    const dir: Dir = Math.abs(cx) >= Math.abs(sy) * 0.85 ? "s" : sy > 0 ? "f" : "k";
    if (dir !== this.throwDir) {
      this.throwDir = dir;
      this.setPose(`windup-${dir}`);
    }
  }

  shove(t: number, dirX: number, dirY: number) {
    if (!this.alive) return;
    super.shove(t, dirX, dirY);
    this.playShove();
  }

  playShove() {
    this.setPose("hurt");
    if (!this.reduced) {
      this.scene.tweens.killTweensOf(this.sprite);
      this.sprite.setAngle(-this.facing * 10);
      this.scene.tweens.add({ targets: this.sprite, angle: 0, duration: 420, ease: "Back.easeOut" });
    }
  }

  gloat(t: number, ms: number) {
    if (!super.gloat(t, ms)) return false;
    this.playGloat(ms);
    return true;
  }

  playGloat(ms: number) {
    this.setPose("react");
    if (!this.reduced) {
      this.scene.tweens.killTweensOf(this);
      this.lift = 0;
      const hop = REACT_HOP[this.kid];
      if (hop) this.scene.tweens.add({ targets: this, lift: hop, duration: ms * 0.25, yoyo: true, repeat: 1, ease: "Quad.easeOut" });
    }
  }

  daze(t: number, ms: number) {
    if (!this.alive) return;
    super.daze(t, ms);
    this.playDaze();
  }

  playDaze() {
    this.wasReady = false;
    this.held.setVisible(false);
  }

  trip(t: number, ms: number) {
    if (!super.trip(t, ms)) return false;
    this.playTrip(ms);
    return true;
  }

  playTrip(ms: number) {
    this.setPose("hurt");
    if (!this.reduced) {
      const lurch = -this.facing * 16;
      this.scene.tweens.killTweensOf(this.sprite);
      this.sprite.setAngle(0);
      this.scene.tweens.chain({
        targets: this.sprite,
        tweens: [
          { angle: lurch, duration: ms * 0.3, ease: "Quad.easeOut" },
          { angle: -lurch * 0.4, duration: ms * 0.35, ease: "Sine.easeInOut" },
          { angle: 0, duration: ms * 0.35, ease: "Sine.easeOut" },
        ],
      });
      this.squash = 1.12;
      this.scene.tweens.add({ targets: this, squash: 1, lift: { from: 12, to: 0 }, duration: ms, ease: "Bounce.easeOut" });
    }
  }

  bowl(t: number, ms: number) {
    if (!this.alive) return;
    super.bowl(t, ms);
    this.playBowl(ms);
  }

  playBowl(ms: number) {
    this.held.setVisible(false);
    if (this.reduced) return;
    const spin = -this.facing;
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.killTweensOf(this.sprite);
    this.squash = 1.1;
    this.lift = 0;
    this.scene.tweens.add({ targets: this, lift: 54, duration: ms * 0.38, yoyo: true, ease: "Quad.easeOut" });
    this.scene.tweens.add({ targets: this, squash: 1, duration: ms * 0.5, delay: ms * 0.5, ease: "Back.easeOut" });
    this.scene.tweens.chain({
      targets: this.sprite,
      tweens: [
        { angle: spin * 34, duration: ms * 0.4, ease: "Quad.easeOut" },
        { angle: spin * 12, duration: ms * 0.3, ease: "Quad.easeIn" },
        { angle: 0, duration: ms * 0.3, ease: "Back.easeOut" },
      ],
    });
  }

  hurt(t: number, dirX: number, dirY: number, by: Fighter | null, power = 1, damage = 1) {
    if (!super.hurt(t, dirX, dirY, by, power, damage)) return false;
    this.playHurt(t, dirX);
    return true;
  }

  playHurt(t: number, dirX: number) {
    this.setPose("hurt");
    this.sprite.setTintFill(0xffffff);
    this.scene.time.delayedCall(70, () => this.sprite.active && this.sprite.clearTint());
    if (!this.reduced) {
      this.scene.tweens.killTweensOf(this.sprite);
      this.scene.tweens.killTweensOf(this);
      this.sprite.setAngle(-this.facing * 14);
      this.scene.tweens.add({ targets: this.sprite, angle: 0, duration: 380, ease: "Back.easeOut" });
      if (this.kid === "deco" && this.hp > 0) this.twirlAt = t;
      this.squash = 1.2;
      this.scene.tweens.add({ targets: this, squash: 1, duration: 300, ease: "Elastic.easeOut", easeParams: [1.1, 0.4] });
      if (this.hp > 0) this.scene.tweens.add({ targets: this, lift: 16, duration: 110, yoyo: true, ease: "Quad.easeOut" });
    }
    if (this.hp <= 0) this.knockOut(dirX);
  }

  private knockOut(dirX: number) {
    this.locked = "hurt";
    this.held.setVisible(false);
    this.ring.setVisible(false);
    const dir = Math.sign(dirX) || -this.facing;
    const scene = this.scene;
    const land = () => {
      this.locked = "ko";
      this.setPose("ko", true);
      this.sprite.setAngle(0);
      this.fx.dust(this.x, this.y, 0);
      this.fx.sfx("plop", 0.8);
      if (!this.reduced) {
        this.sprite.setScale(BASE * 1.18, BASE * 0.82);
        scene.tweens.add({ targets: this.sprite, scaleX: BASE, scaleY: BASE, duration: 260, ease: "Back.easeOut" });
      }
    };
    if (this.reduced) {
      land();
      return;
    }
    const dx = Phaser.Math.Clamp(this.x + dir * 140, 160, 1760) - this.x;
    scene.tweens.add({ targets: this, x: this.x + dx, duration: 620, ease: "Quad.easeOut" });
    scene.tweens.add({ targets: this, lift: 150, duration: 300, ease: "Quad.easeOut", yoyo: true, onComplete: land });
    scene.tweens.add({ targets: this.sprite, angle: dir * 360, duration: 600, ease: "Quad.easeOut" });
  }

  cheer() {
    this.locked = "cheer";
    this.windupUntil = 0;
    this.setPose("cheer", true);
    if (this.reduced) return;
    this.scene.tweens.add({ targets: this, lift: 46, duration: 230, yoyo: true, repeat: -1, ease: "Quad.easeOut" });
  }

  listen() {
    this.stopCheer();
    this.locked = "idle-f";
    this.setPose("idle-f", true);
    this.sprite.setAngle(0);
    if (!this.reduced) this.scene.tweens.add({ targets: this, lift: 22, duration: 110, yoyo: true, ease: "Quad.easeOut" });
  }

  boast(wish: "react" | "hush" = "react") {
    const pose = wish === "hush" && !this.scene.textures.exists(kidTexture(this.kid, wish, 1).key) ? "react" : wish;
    this.locked = pose;
    this.setPose(pose, true);
    if (this.reduced) return;
    this.scene.tweens.killTweensOf(this);
    this.lift = 0;
    this.scene.tweens.add({ targets: this, lift: REACT_HOP[this.kid] + 14, duration: 170, yoyo: true, ease: "Quad.easeOut" });
  }

  lieDown() {
    const wasUp = this.locked !== "ko";
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.killTweensOf(this.sprite);
    const pose = this.scene.textures.exists(kidTexture(this.kid, "sleep", 1).key) ? "sleep" : "ko";
    this.locked = pose;
    this.lift = 0;
    this.tossed = true;
    this.ring.setVisible(false);
    this.setPose(pose, true);
    this.sprite.setAngle(0);
    if (wasUp) {
      this.fx.dust(this.x, this.y, 0);
      this.fx.sfx("plop", 0.8);
    }
    if (this.reduced) {
      this.sprite.setScale(BASE);
      return;
    }
    this.sprite.setScale(BASE * (wasUp ? 1.18 : 1.06), BASE * (wasUp ? 0.82 : 0.94));
    this.scene.tweens.add({ targets: this.sprite, scaleX: BASE, scaleY: BASE, duration: 260, ease: "Back.easeOut" });
  }

  stopCheer() {
    this.scene.tweens.killTweensOf(this);
    this.lift = 0;
  }

  private onRelease(angle: number) {
    this.wasReady = false;
    this.outer?.release?.(angle);
    this.releaseTail();
  }

  playRelease() {
    this.wasReady = false;
    this.releaseTail();
  }

  private releaseTail() {
    this.fx.sfx("throw", this.isPlayer ? 0.9 : 0.55);
    if (!this.reduced) {
      this.scene.tweens.killTweensOf(this);
      this.squash = 0.88;
      this.scene.tweens.add({ targets: this, squash: 1, duration: 220, ease: "Back.easeOut" });
    }
  }

  update(t: number, dt: number, mx: number, my: number, hooks?: FighterHooks) {
    if (!this.alive) {
      this.held.setVisible(false);
      return;
    }
    if (this.locked) {
      super.update(t, dt, mx, my);
      return;
    }
    this.outer = hooks;
    super.update(t, dt, mx, my, this.chain);
    this.animate(t, dt);
  }

  present(t: number, dt: number) {
    if (!this.alive) {
      this.held.setVisible(false);
      return;
    }
    if (this.locked) return;
    this.animate(t, dt);
  }

  private animate(t: number, dt: number) {
    if (t >= this.stunUntil && t >= this.gloatUntil && Math.hypot(this.vx, this.vy) > 50) {
      const ax = Math.abs(this.vx);
      const ay = Math.abs(this.vy) / 0.86;
      if (this.dir === "s") {
        if (ay > ax * 1.35) this.dir = this.vy > 0 ? "f" : "k";
      } else if (ax > ay * 1.35) this.dir = "s";
      else this.dir = this.vy > 0 ? "f" : "k";
    }

    const ready = t >= this.readyAt;
    if (ready && !this.wasReady) {
      this.wasReady = true;
      if (!this.reduced) {
        this.held.setScale(0);
        this.scene.tweens.add({ targets: this.held, scale: this.heldScale, duration: 170, ease: "Back.easeOut" });
      }
      if (this.isPlayer) this.fx.sfx("ready", 0.6);
    }

    if (this.windupUntil && !this.reduced) this.squash += (1.07 - this.squash) * Math.min(1, dt * 30);
    const speed = Math.hypot(this.vx, this.vy);
    let pose: Pose = `idle-${this.dir}`;
    if (t < this.stunUntil) pose = "hurt";
    else if (t < this.gloatUntil) pose = "react";
    else if (this.windupUntil) pose = `windup-${this.throwDir}`;
    else if (t < this.throwPoseUntil) pose = `throw-${this.throwDir}`;
    else if (speed > 50) {
      this.runClock += speed * dt;
      const step = (["run-a", "run-b", "run-c", "run-d"] as const)[Math.floor(this.runClock / 34) % 4];
      pose = `${step}-${this.dir}`;
      if (pose !== this.pose && this.pose.startsWith("run") && (step === "run-a" || step === "run-c")) {
        if (this.isPlayer) this.fx.sfx("step", 0.5);
        if (this.isPlayer || Math.random() < 0.5) this.fx.dust(this.x - this.facing * 18, this.y, this.dir === "s" ? this.facing : 0);
      }
    }
    const ax = (this.vx - this.prevVx) / Math.max(dt, 0.001);
    this.prevVx = this.vx;
    const target = pose.startsWith("run") || pose.startsWith("idle") ? Phaser.Math.Clamp(ax / 9000, -1, 1) * 9 + (pose.startsWith("run") && this.dir === "s" ? this.facing * 5 : 0) : 0;
    this.lean += (target - this.lean) * Math.min(1, dt * 10);
    this.setPose(pose);
  }

  private setPose(p: Pose, force = false) {
    if (this.locked && !force && p !== this.locked) return;
    if (this.pose === p) return;
    this.pose = p;
    this.applyTexture();
  }

  private look(t: number): { pose: Pose; facing: number } {
    const p = (t - this.twirlAt) / TWIRL_MS;
    const move = this.pose === "hurt" ? "idle" : this.pose.slice(0, -2);
    const turning = this.alive && !this.locked && p >= TWIRL_START && p < 1 && (move === "idle" || move.startsWith("run"));
    const view = turning && TWIRL_VIEWS.find((v) => p < v.until);
    if (!view) return { pose: this.pose, facing: this.facing };
    return { pose: `${move}-${view.dir}` as Pose, facing: this.facing * view.side };
  }

  private applyTexture(pose = this.pose, facing = this.facing) {
    const t = kidTexture(this.kid, pose, facing);
    if (t.key === this.texture) return;
    this.texture = t.key;
    this.sprite.setTexture(t.key).setOrigin(t.ox, t.oy);
  }

  sync(t: number) {
    const idle = this.pose.startsWith("idle");
    const running = this.pose.startsWith("run");
    const bob = idle && this.alive && !this.reduced ? 1 + Math.sin(t / 240 + this.x) * 0.018 : 1;
    const sx = this.squash;
    const sy = (2 - sx) * bob;
    const look = this.look(t);
    if (this.alive && !this.locked) this.sprite.setScale(BASE * sx, BASE * sy);
    this.applyTexture(look.pose, look.facing);
    const hop = running && !this.reduced ? Math.abs(Math.sin((this.runClock / 68) * Math.PI)) * 3 : 0;
    if (this.alive && !this.locked && !this.scene.tweens.isTweening(this.sprite)) this.sprite.setAngle(this.reduced ? 0 : this.lean);
    const depth = Math.max(this.y, this.depthFloor);
    this.sprite.setPosition(this.x, this.y - this.lift - hop).setDepth(depth);
    this.sprite.setAlpha(this.alive && t < this.invulnUntil && t > this.stunUntil ? (Math.floor(t / 70) % 2 ? 0.55 : 1) : 1);
    const lift = Phaser.Math.Clamp(this.lift / 160, 0, 1);
    const lying = this.pose === "ko" || this.pose === "sleep";
    this.shadow.setPosition(this.x, this.y + 2).setDisplaySize((lying ? 150 : 118) * (1 - lift * 0.45), 34 * (1 - lift * 0.3)).setAlpha(0.52 - lift * 0.24);
    this.contact.setPosition(this.x + (lying ? this.facing * 6 : 0), this.y + 1).setDisplaySize((lying ? 132 : 80) * (1 - lift * 0.6), (lying ? 24 : 20) * (1 - lift * 0.5)).setAlpha(0.66 * (1 - lift * 0.85));
    this.ring.setPosition(this.x, this.y + 2);
    const anchor = PILLOW_ANCHORS[look.pose];
    const show = this.alive && !this.tossed && !!anchor && (t >= this.readyAt || this.pose.startsWith("windup")) && this.pose !== "hurt";
    this.held.setVisible(show);
    if (this.heldSpecial !== this.special) {
      this.heldSpecial = this.special;
      this.held.setTint(this.special ? HEX.sun : KID_INFO[this.kid].tint);
      this.scene.tweens.killTweensOf(this.held);
      if (this.reduced) this.held.setScale(this.heldScale);
      else this.scene.tweens.add({ targets: this.held, scale: { from: this.heldScale * 1.4, to: this.heldScale }, duration: 320, ease: "Back.easeOut" });
    }
    if (show && anchor) {
      const k = BASE * KID_RES;
      this.held
        .setPosition(this.x + anchor.x * k * look.facing, this.y - this.lift - hop + anchor.y * k)
        .setAngle(anchor.angle * look.facing)
        .setFlipX(look.facing < 0)
        .setDepth(depth + (anchor.layer === "front" ? 0.5 : -0.5));
    }
  }

  hand() {
    const k = BASE * KID_RES;
    return { x: this.x + this.facing * 40 * k, y: this.y - 120 * k };
  }

  destroy() {
    this.sprite.destroy();
    this.held.destroy();
    this.shadow.destroy();
    this.contact.destroy();
    this.ring.destroy();
  }
}
