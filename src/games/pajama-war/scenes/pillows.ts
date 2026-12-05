import * as Phaser from "phaser";
import { KID_INFO, PILLOW } from "../config";
import { BOUNCE } from "../nav";
import { SPECIAL } from "../special";
import type { Fighter } from "./fighter";
import { HEX } from "@/games/kit/colors";

const SIZE = 0.7 / 1.25;
const MUTED = 0xb8aec8;

export class Pillow {
  readonly img: Phaser.GameObjects.Image;
  readonly shadow: Phaser.GameObjects.Image;
  private halo: Phaser.GameObjects.Image;
  private ghosts: Phaser.GameObjects.Image[] = [];
  private trail: { x: number; y: number; a: number }[] = [];
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  alive = true;
  flying = true;
  dist = 0;
  nearPlayer = false;
  nearFoe: Fighter | null = null;
  hitSomeone = false;
  bounces = 0;
  range: number = PILLOW.range;
  readonly lift: number;
  readonly size: number;
  private spin: number;
  private resting: number;

  constructor(
    private scene: Phaser.Scene,
    readonly owner: Fighter,
    x: number,
    y: number,
    angle: number,
    private reduced: boolean,
    speedMul = 1,
    readonly special = false,
  ) {
    this.x = x;
    this.y = y;
    this.lift = PILLOW.lift * (special ? SPECIAL.lift : 1);
    this.size = SIZE * (special ? SPECIAL.scale : 1);
    this.z = this.lift;
    const speed = PILLOW.speed * owner.stats.pillow * speedMul * (special ? SPECIAL.speed : 1);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed * 0.86;
    this.spin = (Math.cos(angle) >= 0 ? 1 : -1) * (reduced ? 0 : special ? 420 : 720);
    const big = special ? 1.5 : 1;
    this.shadow = scene.add.image(x, y, "blob").setDisplaySize(74 * big, 22 * big).setAlpha(0.55).setDepth(30);
    const color = special ? HEX.ink : KID_INFO[owner.kid].color;
    const tint = special ? HEX.sun : KID_INFO[owner.kid].tint;
    const mix = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(special ? HEX.sun : KID_INFO[owner.kid].pale), Phaser.Display.Color.ValueToColor(MUTED), 100, 45);
    this.resting = Phaser.Display.Color.GetColor(mix.r, mix.g, mix.b);
    this.halo = scene.add.image(x, y - this.z, "pillow").setScale(this.size * (special ? 1.16 : 1.24)).setTintFill(color).setAlpha(0.95).setDepth(y + 2.9);
    if (!reduced) {
      for (const a of [0.34, 0.2, 0.1]) this.ghosts.push(scene.add.image(x, y - this.z, "pillow").setScale(this.size * 0.92).setTint(tint).setAlpha(a).setDepth(y + 2.8));
    }
    this.img = scene.add.image(x, y - this.z, "pillow").setScale(this.size).setTint(tint).setDepth(y + 3);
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
    this.spin = -this.spin * 1.4;
    this.nearPlayer = false;
    this.nearFoe = null;
  }

  update(dt: number) {
    if (!this.flying) return;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.dist += Math.hypot(this.vx, this.vy) * dt;
    const p = this.progress;
    const drop = p > 0.72 ? ((p - 0.72) / 0.28) ** 2 : 0;
    this.z = Math.max(0, this.lift + Math.sin(Math.min(1, p) * Math.PI) * (this.special ? 70 : 22) - drop * this.lift);
    this.img.setPosition(this.x, this.y - this.z).setDepth(this.y + 3);
    this.img.angle += this.spin * dt;
    this.halo.setPosition(this.x, this.y - this.z).setAngle(this.img.angle).setDepth(this.y + 2.9);
    if (this.ghosts.length) {
      this.trail.unshift({ x: this.img.x, y: this.img.y, a: this.img.angle });
      if (this.trail.length > 10) this.trail.pop();
      this.ghosts.forEach((gh, i) => {
        const tr = this.trail[Math.min(this.trail.length - 1, (i + 1) * 3)];
        gh.setPosition(tr.x, tr.y).setAngle(tr.a).setDepth(this.y + 2.8);
      });
    }
    const k = (1 - Math.min(1, this.z / 260) * 0.4) * (this.special ? 1.5 : 1);
    this.shadow.setPosition(this.x, this.y + 2).setDisplaySize(70 * k, 20 * k);
    if (p >= 1 || this.z <= 0) this.land();
  }

  land() {
    if (!this.flying) return;
    this.flying = false;
    this.vx = 0;
    this.vy = 0;
    this.z = 0;
    const big = this.size / SIZE;
    this.img.setPosition(this.x, this.y - 10).setDepth(40 + this.y / 100).setTint(this.resting).setAlpha(0.95);
    this.shadow.setPosition(this.x, this.y - 1).setDisplaySize(62 * big, 14 * big).setAlpha(0.3);
    this.clearTrail();
    const angle = Phaser.Math.Between(-10, 10);
    if (this.reduced) {
      this.img.setAngle(angle).setScale(this.size, this.size * 0.88);
    } else {
      this.img.setAngle(angle * 0.4).setScale(this.size * 1.14, this.size * 0.62);
      this.scene.tweens.add({ targets: this.img, angle, scaleX: this.size, scaleY: this.size * 0.88, duration: 240, ease: "Back.easeOut" });
    }
    this.scene.tweens.add({ targets: [this.img, this.shadow], alpha: 0, delay: 700, duration: 400, onComplete: () => this.kill() });
  }

  private clearTrail() {
    this.halo.setVisible(false);
    for (const gh of this.ghosts) gh.destroy();
    this.ghosts = [];
  }

  stop(x: number, y: number, z: number, squish = false) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.flying = false;
    this.shadow.setVisible(false);
    this.clearTrail();
    if (this.reduced) {
      this.kill();
      return;
    }
    if (squish) {
      const a = Math.atan2(this.vy, this.vx) * (180 / Math.PI);
      this.img.setAngle(a + 90).setScale(this.size * 1.45, this.size * 0.5);
      this.scene.tweens.add({ targets: this.img, scaleX: this.size * 0.9, scaleY: this.size * 1.1, duration: 90, delay: 50, ease: "Back.easeOut" });
      this.scene.tweens.add({ targets: this.img, x: x - this.vx * 0.08, y: y - 40, angle: this.img.angle + 160, duration: 240, delay: 120, ease: "Quad.easeOut" });
      this.img.setTint(this.resting);
      this.scene.tweens.add({ targets: this.img, alpha: 0, delay: 380, duration: 260, onComplete: () => this.kill() });
      this.vx = 0;
      this.vy = 0;
      return;
    }
    this.scene.tweens.add({
      targets: this.img,
      x: x - this.vx * 0.06,
      y: y - 6,
      angle: this.img.angle + 50,
      scaleY: this.size * 0.84,
      duration: 260,
      ease: "Quad.easeIn",
    });
    this.img.setTint(this.resting);
    this.scene.tweens.add({ targets: this.img, alpha: 0, delay: 700, duration: 400, onComplete: () => this.kill() });
    this.vx = 0;
    this.vy = 0;
  }

  kill() {
    if (!this.alive) return;
    this.alive = false;
    this.flying = false;
    this.img.destroy();
    this.shadow.destroy();
    this.halo.destroy();
    for (const gh of this.ghosts) gh.destroy();
    this.ghosts = [];
  }
}
