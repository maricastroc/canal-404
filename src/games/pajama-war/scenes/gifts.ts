import * as Phaser from "phaser";
import { FOOT, GIFT } from "../config";
import { giftCenter, moving } from "../gifts";
import type { Box } from "../nav";
import type { PajamaSfx } from "../sounds";
import type { Prop } from "./room";
import { HEX } from "@/games/kit/colors";

type Sfx = (n: PajamaSfx, v?: number) => void;
type Point = { x: number; y: number };
type Wrap = { paper: number[]; bow?: { key: string; x: number; y: number }; ribbon: number; wheels?: [number, number][]; rolls?: boolean };

const RIP_AT = [2, 4];
const WHEEL_R = 33;
const RIBBON = { points: 9, length: 70, width: 8 };
const WRAPS: Record<string, Wrap> = {
  "gift-big": { paper: [HEX.tomato, HEX.tomato, 0xfffaf0], bow: { key: "bow-gold", x: 80, y: 32 }, ribbon: HEX.sun },
  "gift-tall": { paper: [0x35865a, 0xfff3d6, 0x35865a], bow: { key: "bow-red", x: 62, y: 28 }, ribbon: HEX.tomato },
  "gift-round": { paper: [0x8a6fd6, 0x8a6fd6, 0xfffaf0], bow: { key: "bow-gold", x: 78, y: 36 }, ribbon: HEX.sun },
  "gift-wide": { paper: [0xfff3d6, 0xfff3d6, HEX.tomato], bow: { key: "bow-red", x: 98, y: 30 }, ribbon: HEX.tomato },
  "gift-bike": { paper: [0x2f9c9c, 0x2f9c9c, HEX.sun], ribbon: HEX.tomato, wheels: [[50, 121], [176, 121]] },
  "gift-ball": { paper: [HEX.sun, HEX.sun, 0x35865a], ribbon: HEX.tomato, rolls: true },
};

export class GiftView {
  readonly prop: Prop;
  private readonly wrap: Wrap;
  private readonly off: Point;
  private readonly bow: Phaser.GameObjects.Image | null;
  private readonly bowAt: Point;
  private readonly wheels: { img: Phaser.GameObjects.Image; at: Point }[] = [];
  private readonly ribbon: Phaser.GameObjects.Graphics;
  private rip: Phaser.GameObjects.Image | null = null;
  private hits = 0;
  private stage = 0;
  private dustAt = 0;
  private lean = 0;
  private bowLean = 0;
  private bowSpin = 0;
  private bowRest = 0;
  private hop = 0;
  private rolled = 0;
  private flow: Point = { x: 0.3, y: 1 };
  private loose = false;
  private calm = 0;

  constructor(
    private scene: Phaser.Scene,
    prop: Prop,
    readonly box: Box,
    private reduced: boolean,
  ) {
    this.prop = prop;
    this.wrap = WRAPS[prop.def.key];
    const c = giftCenter(box);
    this.off = { x: prop.def.x - c.x, y: prop.def.y - box.y1 };
    const local = (x: number, y: number) => {
      const p = prop.artPoint(x, y);
      return { x: p.x - prop.def.x, y: p.y - prop.def.y };
    };
    const bow = this.wrap.bow;
    this.bow = bow ? scene.add.image(0, 0, bow.key).setOrigin(0.5, 1).setScale(prop.base.sx) : null;
    this.bowAt = bow ? local(bow.x, bow.y) : { x: 0, y: 0 };
    for (const [x, y] of this.wrap.wheels ?? []) this.wheels.push({ img: scene.add.image(0, 0, "gift-bike-wheel").setScale(prop.base.sx), at: local(x, y) });
    this.ribbon = scene.add.graphics();
    this.place();
  }

  get base() {
    return { x: giftCenter(this.box).x + this.off.x, y: this.box.y1 + this.off.y };
  }

  private spot(at: Point, stretch: number) {
    const b = this.base;
    const a = Phaser.Math.DegToRad(this.lean);
    const y = at.y * stretch;
    return { x: b.x + at.x * Math.cos(a) - y * Math.sin(a), y: b.y - this.hop + at.x * Math.sin(a) + y * Math.cos(a) };
  }

  private place() {
    const img = this.prop.img;
    const b = this.base;
    const depth = this.box.y0 - FOOT.ry + 0.5;
    img.setPosition(b.x, b.y).setDepth(depth).setAngle(this.lean);
    this.prop.follow();
    img.y -= this.hop;
    const stretch = img.scaleY / this.prop.base.sy;
    this.rip?.setPosition(img.x, img.y).setAngle(img.angle).setScale(img.scaleX, img.scaleY).setDepth(depth + 0.005);
    for (const w of this.wheels) {
      const p = this.spot(w.at, 1);
      w.img.setPosition(p.x, p.y).setAngle(this.rolled).setDepth(depth - 0.01);
    }
    if (!this.bow) return;
    const p = this.spot(this.bowAt, stretch);
    this.bow.setPosition(p.x, p.y).setAngle(this.lean + this.bowRest + this.bowLean).setDepth(depth + 0.02);
  }

  private tie(t: number, dt: number) {
    const gift = this.box.gift!;
    const speed = Math.hypot(gift.vx, gift.vy);
    const going = speed > 40;
    const want = going ? { x: -gift.vx / speed, y: 0.12 - (gift.vy / speed) * 0.6 } : { x: 0.28, y: 1 };
    const k = this.reduced ? 1 : Math.min(1, dt * (going ? 12 : 5));
    this.flow.x += (want.x - this.flow.x) * k;
    this.flow.y += (want.y - this.flow.y) * k;
    const at = this.spot({ x: this.bowAt.x + (this.bow ? 14 : 34), y: this.bowAt.y + (this.bow ? -10 : -70) }, 1);
    const wave = this.reduced ? 0 : Math.min(1, speed / GIFT.speed) * 11 + 1.6;
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i <= RIBBON.points; i += 1) {
      const u = i / RIBBON.points;
      const bend = Math.sin(t / (going ? 46 : 420) - u * 6) * wave * u;
      pts.push(new Phaser.Math.Vector2(at.x + this.flow.x * RIBBON.length * u - this.flow.y * bend, at.y + this.flow.y * RIBBON.length * u + this.flow.x * bend + Math.sin(u * Math.PI) * 6));
    }
    const g = this.ribbon;
    g.clear().setDepth(this.prop.img.depth + 0.03);
    g.lineStyle(RIBBON.width + 4.4, HEX.ink, 1);
    g.strokePoints(pts);
    g.lineStyle(RIBBON.width, this.wrap.ribbon, 1);
    g.strokePoints(pts);
  }

  wiggle(delay: number, sfx: Sfx) {
    this.scene.time.delayedCall(delay, () => {
      if (moving(this.box)) return;
      sfx("jingle", 0.5);
      if (this.reduced) return;
      this.jump(26, 130);
      this.scene.time.delayedCall(260, () => this.squash(0.86));
    });
  }

  private jump(height: number, ms: number) {
    if (this.reduced) return;
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({ targets: this, hop: { from: 0, to: height }, duration: ms, yoyo: true, ease: "Quad.easeOut", onUpdate: () => this.place(), onComplete: () => ((this.hop = 0), this.place()) });
  }

  private squash(k: number) {
    if (this.reduced) return;
    const { sx, sy } = this.prop.base;
    this.scene.tweens.killTweensOf(this.prop.img);
    this.scene.tweens.add({ targets: this.prop.img, scaleY: { from: sy * k, to: sy }, scaleX: { from: sx * (2 - k), to: sx }, duration: 440, ease: "Elastic.easeOut", easeParams: [1.1, 0.4], onUpdate: () => this.place() });
  }

  private dent(k: number) {
    if (this.reduced) return;
    const { sx, sy } = this.prop.base;
    this.scene.tweens.killTweensOf(this.prop.img);
    this.scene.tweens.add({ targets: this.prop.img, scaleX: { from: sx * k, to: sx }, scaleY: { from: sy * (2 - k), to: sy }, duration: 460, ease: "Elastic.easeOut", easeParams: [1.15, 0.36], onUpdate: () => this.place() });
  }

  launch(dir: number, sfx: Sfx, loud: number, pushed = false) {
    this.hits += 1;
    sfx("giftHit", 0.85 * loud);
    sfx("slide", 0.7 * loud);
    this.bowSpin = dir * 30;
    this.dent(0.82);
    this.jump(9, 90);
    this.bits(this.reduced ? 2 : 4, dir, 1);
    if (pushed) return;
    const stage = RIP_AT.filter((n) => this.hits >= n).length;
    if (stage > this.stage) this.tear(stage, dir, sfx, loud);
  }

  private tear(stage: number, dir: number, sfx: Sfx, loud: number) {
    const key = `${this.prop.def.key}-rip${stage}`;
    if (!this.scene.textures.exists(key)) return;
    this.stage = stage;
    const img = this.prop.img;
    if (this.rip) this.rip.setTexture(key);
    else this.rip = this.scene.add.image(img.x, img.y, key).setOrigin(img.originX, img.originY);
    this.bowRest = stage * 7 * dir;
    if (stage === 2) this.loose = true;
    sfx("rip", 0.75 * loud);
    this.bits(this.reduced ? 2 : 7, dir, 1.5);
    this.strip(dir);
    this.place();
  }

  private strip(dir: number) {
    if (this.reduced) return;
    const img = this.prop.img;
    for (const [i, side] of [dir, -dir].entries()) {
      const s = this.scene.add
        .image(img.x + side * img.displayWidth * 0.3, img.y - img.displayHeight * 0.55, "strip")
        .setTint(this.wrap.paper[i])
        .setDepth(img.depth + 60)
        .setAngle(side * 30);
      const x = s.x + side * Phaser.Math.Between(50, 110);
      const y = this.box.y1 + Phaser.Math.Between(-6, 22);
      const ms = Phaser.Math.Between(900, 1200);
      this.scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: ms,
        onUpdate: (tw) => {
          const u = tw.getValue() ?? 1;
          const rise = Math.sin(Math.min(1, u * 1.5) * Math.PI) * 60;
          s.setPosition(Phaser.Math.Linear(img.x + side * 40, x, u) + Math.sin(u * 11) * 14 * (1 - u), Phaser.Math.Linear(y - 110, y, u * u) - rise * (1 - u)).setAngle(side * 30 + Math.sin(u * 11) * 55 * (1 - u));
        },
        onComplete: () => {
          s.setDepth(25.6);
          this.scene.tweens.add({ targets: s, alpha: 0, delay: 1800, duration: 600, onComplete: () => s.destroy() });
        },
      });
    }
  }

  bump(speed: number, sfx: Sfx) {
    const k = Phaser.Math.Clamp(speed / GIFT.speed, 0.15, 1);
    sfx("giftBump", 0.4 + k * 0.5);
    if (k <= 0.25) return;
    this.dent(1 - k * 0.16);
    this.jump(12 * k, 80);
    this.bowSpin += (Math.random() < 0.5 ? -1 : 1) * 24 * k;
  }

  burst(dir: number) {
    this.dent(0.78);
    this.bits(this.reduced ? 3 : 9, dir, 1.7);
  }

  private bits(count: number, dir: number, power: number) {
    const img = this.prop.img;
    const x0 = img.x;
    const y0 = img.y - img.displayHeight * 0.75;
    const tints = this.wrap.paper;
    for (let i = 0; i < count; i += 1) {
      const x = x0 + Phaser.Math.FloatBetween(-0.35, 0.35) * img.displayWidth;
      const y = y0 + Phaser.Math.FloatBetween(-16, 30);
      const curl = i % 3 === 0;
      const bit = this.scene.add
        .image(x, y, curl ? "curl" : "scrap")
        .setTint(curl ? this.wrap.ribbon : tints[i % tints.length])
        .setDepth(img.depth + 60)
        .setAngle(Phaser.Math.Between(0, 360))
        .setScale(Phaser.Math.FloatBetween(0.75, 1.1));
      if (this.reduced) {
        this.scene.time.delayedCall(260, () => bit.destroy());
        continue;
      }
      const life = Phaser.Math.Between(520, 760);
      const rise = Phaser.Math.FloatBetween(36, 90) * power;
      this.scene.tweens.add({ targets: bit, x: x + (dir * Phaser.Math.FloatBetween(10, 90) + Phaser.Math.FloatBetween(-50, 50)) * power, angle: bit.angle + Phaser.Math.Between(-320, 320), duration: life });
      this.scene.tweens.chain({
        targets: bit,
        tweens: [
          { y: y - rise, duration: life * 0.36, ease: "Quad.easeOut" },
          { y: y + Phaser.Math.FloatBetween(50, 110), alpha: 0, duration: life * 0.64, ease: "Quad.easeIn" },
        ],
        onComplete: () => bit.destroy(),
      });
    }
  }

  update(t: number, dt: number) {
    const gift = this.box.gift!;
    const speed = Math.hypot(gift.vx, gift.vy);
    const k = speed / GIFT.speed;
    this.calm = speed > 8 ? 0 : this.calm + dt;
    const want = this.reduced ? 0 : -Math.sign(gift.vx) * Math.min(1, Math.abs(gift.vx) / GIFT.speed) * 6 + Math.sin(t / 34) * k * 2;
    this.lean += (want - this.lean) * Math.min(1, dt * 16);
    if (!this.reduced) {
      this.bowSpin += (-this.bowLean * 190 - this.bowSpin * 7 - gift.vx * k * 0.6) * dt;
      this.bowLean = Phaser.Math.Clamp(this.bowLean + this.bowSpin * dt * 9, -34, 34);
      this.rolled += ((gift.vx * dt) / WHEEL_R) * 57.3;
      if (this.wrap.rolls && speed > 60 && !this.scene.tweens.isTweening(this)) this.hop = Math.abs(Math.sin(t / 62)) * 13 * k;
      else if (this.wrap.rolls && speed <= 60 && !this.scene.tweens.isTweening(this)) this.hop = 0;
    }
    if (speed > 160 && !this.reduced && t >= this.dustAt) {
      this.dustAt = t + 64;
      const b = this.base;
      const dx = gift.vx / speed;
      const dy = gift.vy / speed;
      const hw = (this.box.x1 - this.box.x0) / 2;
      const puff = this.scene.add
        .image(b.x - dx * hw * 0.8 + Phaser.Math.Between(-18, 18), this.box.y1 - 8 - dy * 16, "dust")
        .setDepth(this.prop.img.depth - 0.2)
        .setScale(0.3 + k * 0.25)
        .setAlpha(0.7);
      this.scene.tweens.add({ targets: puff, x: puff.x - dx * 34, y: puff.y - 14, scale: 0.75, alpha: 0, duration: 380, onComplete: () => puff.destroy() });
    }
    if (this.calm < 1.6) this.place();
    if (this.loose && (this.calm < 3 || !this.reduced)) this.tie(t, dt);
  }
}

export function makeGiftTextures(scene: Phaser.Scene) {
  const gfx = (key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({}, false);
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  };
  const v = (x: number, y: number) => new Phaser.Math.Vector2(x, y);
  gfx("scrap", 22, 18, (g) => {
    const pts = [v(3, 5), v(9, 2), v(13, 5), v(19, 4), v(18, 13), v(12, 15), v(8, 12), v(4, 15)];
    g.fillStyle(0xffffff, 1);
    g.fillPoints(pts, true);
    g.lineStyle(2.4, HEX.ink, 1);
    g.strokePoints(pts, true);
  });
  gfx("strip", 58, 24, (g) => {
    const pts = [v(3, 10), v(9, 5), v(15, 8), v(22, 4), v(30, 7), v(38, 3), v(46, 6), v(55, 4), v(52, 12), v(55, 18), v(46, 20), v(37, 17), v(29, 21), v(20, 18), v(12, 21), v(5, 17)];
    g.fillStyle(0xffffff, 1);
    g.fillPoints(pts, true);
    g.fillStyle(HEX.ink, 0.14);
    g.fillPoints([v(5, 16), v(54, 13), v(54, 18), v(46, 20), v(37, 17), v(29, 21), v(20, 18), v(12, 21)], true);
    g.lineStyle(2.6, HEX.ink, 1);
    g.strokePoints(pts, true);
  });
  gfx("curl", 30, 20, (g) => {
    for (const [w, c] of [[6.4, HEX.ink], [3, 0xffffff]] as const) {
      g.lineStyle(w, c, 1);
      g.beginPath();
      for (let i = 0; i <= 20; i += 1) {
        const x = 4 + (i / 20) * 22;
        const y = 10 + Math.sin((i / 20) * Math.PI * 3) * 5;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokePath();
    }
  });
}
