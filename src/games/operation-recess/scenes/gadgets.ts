import * as Phaser from "phaser";
import { FLOOR_Y, KID_SCALE, TILE } from "../config";
import { KID_HANDS } from "../kidArt";
import type { LevelDef } from "../levels";
import { cartoonText } from "../../kit/ui";
import { makeTowerTextures } from "./bookTower";
import type { StageApi } from "./enemies";
import { cx, cy } from "./world";
import { CSS, HEX } from "@/games/kit/colors";

export type HeroState = { x: number; feet: number; top: number; vx: number; vy: number; grounded: boolean };

const LOCKER_COLORS = [HEX.tomato, HEX.sky, HEX.mint, HEX.sun];
const LOCKER_RATTLE_MS = 460;
const LOCKER_DEMO = { ms: 900, far: 820, near: 300 };
const LOCKER_SEEN = 40;
const LOCKER_REACH = 380;
const LOCKER_STEP = 40;
const BUMP = { every: 150, open: 60, close: 75, crack: 0.72, push: 16 };
const STUFF_DEPTH = { inside: 8.55, out: 13 };
const STUFF_FADE = { delay: 1300, ms: 400 };
const STUFF_OUT_MS = 60;

type StuffDef = { key: string; scale: number; x: number; y: number; angle: number; land: number; spin: number; peek?: boolean; roll?: number; flutter?: boolean };
type Stuff = StuffDef & { img: Phaser.GameObjects.Image };

const LOCKER_STUFF: StuffDef[] = [
  { key: "backpack", scale: 0.56, x: -6, y: -14, angle: 0, land: -66, spin: -28 },
  { key: "paper", scale: 0.7, x: -14, y: -150, angle: 8, land: -128, spin: -70, flutter: true },
  { key: "paper", scale: 0.7, x: 4, y: -178, angle: -6, land: -170, spin: 50, flutter: true },
  { key: "ball", scale: 0.55, x: 22, y: -116, angle: 0, land: -34, spin: -300, peek: true, roll: -96 },
];

const RETURNS_STUFF: StuffDef[] = [
  { key: "tower-book-3", scale: 0.55, x: -10, y: -30, angle: 0, land: -60, spin: -190 },
  { key: "tower-book-6", scale: 0.55, x: 6, y: -78, angle: 4, land: -104, spin: -240 },
  { key: "tower-book-1", scale: 0.55, x: -6, y: -128, angle: -4, land: -142, spin: -300 },
  { key: "tower-book-8", scale: 0.55, x: 4, y: -170, angle: 6, land: -176, spin: -200 },
  { key: "tower-book-4", scale: 0.55, x: 24, y: -100, angle: -78, land: -26, spin: -150, peek: true },
];
const LIGHT_TOP = 150;
const LIGHT_LOCK_MS = 600;
const LIGHT_ORANGE = 0xff9b3d;
const LIGHT_TRACK = { speed: 180, sweep: 900, margin: 120, slow: 120 };
const WATCH_SIT = FLOOR_Y + 24;
const WATCH_UP = FLOOR_Y - 34;
const EYE_Y = FLOOR_Y - 330;
const PAPER_DROP = 56;
const WATCH_REACH = 780;
const HEADLINE = { y: -30, gap: 17, size: 16, width: 112 };
const WATCH_HEAD = 10;
const WATCH_HMM_MS = 520;
const WATCH_SEEN = 40;
const WATCH_WARN_MS = 1700;

export function makeGadgetTextures(scene: Phaser.Scene) {
  const tex = scene.textures;
  const gfx = (key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) => {
    if (tex.exists(key)) return;
    const g = scene.make.graphics({}, false);
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  };
  LOCKER_COLORS.forEach((color, i) => {
    gfx(`locker-body-${i}`, 96, 226, (g) => {
      g.fillStyle(HEX.ink, 1);
      g.fillRoundedRect(2, 2, 92, 222, 8);
      g.fillStyle(HEX.plum800, 1);
      g.fillRoundedRect(8, 8, 80, 210, 5);
      g.fillStyle(color, 0.35);
      g.fillRect(14, 120, 68, 40);
      g.fillStyle(HEX.paper, 1);
      g.fillRect(20, 40, 24, 30);
      g.lineStyle(2, HEX.ink, 1);
      g.strokeRect(20, 40, 24, 30);
      g.fillStyle(HEX.tomato, 1);
      g.fillCircle(62, 172, 13);
      g.lineStyle(3, HEX.ink, 1);
      g.strokeCircle(62, 172, 13);
    });
    gfx(`locker-door-${i}`, 84, 214, (g) => {
      g.fillStyle(HEX.ink, 1);
      g.fillRoundedRect(0, 0, 84, 214, 6);
      g.fillStyle(color, 1);
      g.fillRoundedRect(4, 4, 76, 206, 4);
      g.fillStyle(0xffffff, 0.22);
      g.fillRect(8, 8, 10, 198);
      g.lineStyle(4, HEX.ink, 1);
      for (const y of [26, 38, 50, 62]) g.lineBetween(22, y, 62, y);
      g.fillStyle(HEX.paper, 1);
      g.fillRoundedRect(60, 96, 10, 30, 4);
      g.lineStyle(3, HEX.ink, 1);
      g.strokeRoundedRect(60, 96, 10, 30, 4);
    });
  });
  gfx("eye-big", 96, 60, (g) => {
    g.fillStyle(HEX.ink, 1);
    g.fillEllipse(48, 32, 90, 54);
    g.fillStyle(HEX.paper, 1);
    g.fillEllipse(48, 30, 80, 44);
    g.fillStyle(HEX.sky, 1);
    g.fillCircle(48, 30, 15);
    g.fillStyle(HEX.ink, 1);
    g.fillCircle(48, 30, 8);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(53, 25, 4);
  });
}

export class Locker {
  readonly x: number;
  private body: Phaser.GameObjects.Image;
  private door: Phaser.GameObjects.Image;
  private swing: Phaser.GameObjects.Graphics;
  private lock: Phaser.GameObjects.Graphics;
  private state: "idle" | "rattle" | "open" | "closing" | "shut" = "idle";
  readonly returns: boolean;
  private until = 0;
  private rattleFrom = 0;
  private hitUntil = 0;
  private fromAfar = false;
  private harmless = false;
  private alarm: Phaser.GameObjects.Text | null = null;
  private stuff: Stuff[] = [];

  constructor(
    private api: StageApi,
    col: number,
    index: number,
    private demo = false,
    skin: "locker" | "returns" = "locker",
  ) {
    const scene = api.scene;
    const c = index % LOCKER_COLORS.length;
    this.x = cx(col) + TILE / 2;
    scene.add.image(this.x, FLOOR_Y + 3, "blob").setDepth(8.4).setDisplaySize(110, 26).setAlpha(0.7);
    this.swing = scene.add.graphics().setDepth(5.6).setVisible(false);
    this.swing.fillStyle(HEX.tomato, 1);
    this.swing.slice(this.hinge, FLOOR_Y + 2, 96, Math.PI * 0.5, Math.PI * 1.5, false);
    this.swing.fillPath();
    this.swing.lineStyle(4, HEX.ink, 0.8);
    this.swing.beginPath();
    this.swing.arc(this.hinge, FLOOR_Y + 2, 96, Math.PI * 0.5, Math.PI * 1.5, false);
    this.swing.strokePath();
    this.swing.setScale(1, 0.22).setY((FLOOR_Y + 2) * 0.78);
    const returns = skin === "returns";
    this.returns = returns;
    this.body = scene.add.image(this.x, FLOOR_Y, returns ? "returns-body" : `locker-body-${c}`).setOrigin(0.5, 1).setDepth(8.5);
    if (returns) makeTowerTextures(scene);
    this.stuff = (returns ? RETURNS_STUFF : LOCKER_STUFF).map((d) => ({ ...d, img: scene.add.image(0, 0, d.key).setOrigin(0.5, 1) }));
    this.packStuff();
    this.door = scene.add.image(this.hinge, FLOOR_Y - 6, returns ? "returns-door" : `locker-door-${c}`).setOrigin(0, 1).setDepth(8.6);
    this.lock = scene.add.graphics().setDepth(8.7).setVisible(false);
    const lx = 0;
    const ly = 0;
    this.lock.lineStyle(9, HEX.ink, 1);
    this.lock.beginPath();
    this.lock.arc(lx, ly - 6, 11, Math.PI, 0, false);
    this.lock.strokePath();
    this.lock.lineStyle(4, HEX.steel, 1);
    this.lock.beginPath();
    this.lock.arc(lx, ly - 6, 11, Math.PI, 0, false);
    this.lock.strokePath();
    this.lock.fillStyle(HEX.ink, 1);
    this.lock.fillRoundedRect(lx - 17, ly - 8, 34, 28, 6);
    this.lock.fillStyle(HEX.sun, 1);
    this.lock.fillRoundedRect(lx - 13, ly - 4, 26, 20, 4);
    this.lock.fillStyle(HEX.ink, 1);
    this.lock.fillCircle(lx, ly + 4, 3.5);
    this.lock.setPosition(this.hinge + 64, FLOOR_Y - 104);
  }

  get hinge() {
    return this.x - 40;
  }

  get shaking() {
    return this.state === "rattle";
  }

  private packStuff() {
    const scene = this.api.scene;
    for (const s of this.stuff) {
      scene.tweens.killTweensOf(s.img);
      s.img.setPosition(this.x + s.x, FLOOR_Y + s.y).setAngle(s.angle).setScale(s.scale).setAlpha(1).setDepth(STUFF_DEPTH.inside).setVisible(true);
    }
  }

  private get peek() {
    return this.stuff.find((s) => s.peek) ?? null;
  }

  private rattle(t: number, ms: number) {
    this.state = "rattle";
    this.rattleFrom = t;
    this.until = t + ms;
    this.alarm = this.api.warn(this.x, FLOOR_Y - 270, ms);
    this.api.sfx("alert", 0.55);
    this.swing.setVisible(true).setAlpha(0.15);
    this.packStuff();
    const peek = this.peek;
    if (this.api.reduced) {
      this.door.setScale(BUMP.crack, 1);
      peek?.img.setX(this.x + peek.x + BUMP.push);
      return;
    }
    const scene = this.api.scene;
    const bumps = Math.max(2, Math.floor(ms / BUMP.every));
    const gap = ms / bumps;
    for (let i = 0; i < bumps; i += 1) {
      const delay = i * gap;
      scene.tweens.add({ targets: this.door, scaleX: BUMP.crack, duration: BUMP.open, delay, yoyo: true, hold: 10, ease: "Quad.easeOut" });
      if (peek) scene.tweens.add({ targets: peek.img, x: this.x + peek.x + BUMP.push, angle: peek.angle + 8, duration: BUMP.open, delay, yoyo: true, hold: 10, ease: "Quad.easeOut" });
      scene.time.delayedCall(delay, () => {
        if (this.state === "rattle") this.api.sfx("land", 0.3);
      });
    }
    scene.tweens.add({ targets: this.body, angle: { from: -1.4, to: 1.4 }, duration: 70, yoyo: true, repeat: Math.round(ms / 140), onComplete: () => this.body.setAngle(0) });
  }

  private burst() {
    const scene = this.api.scene;
    scene.tweens.killTweensOf(this.door);
    for (const [i, s] of this.stuff.entries()) {
      const img = s.img;
      scene.tweens.killTweensOf(img);
      img.setDepth(STUFF_DEPTH.out);
      const landX = this.hinge + s.land;
      const done = () => scene.tweens.add({ targets: img, alpha: 0, delay: STUFF_FADE.delay + i * 90, duration: STUFF_FADE.ms, onComplete: () => img.setVisible(false) });
      if (this.api.reduced) {
        img.setPosition(landX, FLOOR_Y - 2).setAngle(s.angle + s.spin);
        done();
        continue;
      }
      const ms = 440 + i * 60;
      const rise = s.flutter ? 70 : 34 + i * 10;
      img.setDepth(STUFF_DEPTH.inside);
      scene.time.delayedCall(STUFF_OUT_MS, () => img.setDepth(STUFF_DEPTH.out));
      scene.tweens.add({ targets: img, x: landX, angle: s.angle + s.spin, duration: ms, delay: STUFF_OUT_MS, ease: s.flutter ? "Sine.easeOut" : "Quad.easeOut" });
      scene.tweens.add({ targets: img, y: img.y - rise, duration: ms * 0.3, delay: STUFF_OUT_MS, ease: "Quad.easeOut", onComplete: () => {
        scene.tweens.add({ targets: img, y: FLOOR_Y - 2, duration: ms * 0.7, ease: s.flutter ? "Sine.easeIn" : "Bounce.easeOut", onComplete: () => {
          if (s.roll) scene.tweens.add({ targets: img, x: img.x + s.roll, angle: img.angle - 220, duration: 520, ease: "Quad.easeOut", onComplete: done });
          else done();
        } });
      } });
    }
  }

  update(t: number, h: HeroState) {
    switch (this.state) {
      case "idle":
        if (h.x < this.x - LOCKER_REACH) this.fromAfar = true;
        if (!this.api.seen(this.x, LOCKER_SEEN)) return;
        if (this.demo && (this.fromAfar || h.vx > LOCKER_STEP) && h.x > this.x - LOCKER_DEMO.far && h.x < this.x - LOCKER_DEMO.near) {
          this.demo = false;
          this.harmless = true;
          this.rattle(t, LOCKER_DEMO.ms);
          return;
        }
        if (h.x > this.x - LOCKER_REACH && h.x < this.x - 70 && h.vx > LOCKER_STEP && h.grounded && Math.abs(h.feet - FLOOR_Y) < 10) {
          this.demo = false;
          this.harmless = false;
          this.rattle(t, LOCKER_RATTLE_MS);
        }
        return;
      case "rattle": {
        const k = Phaser.Math.Clamp((t - this.rattleFrom) / (this.until - this.rattleFrom), 0, 1);
        this.swing.setAlpha(0.15 + 0.4 * k + (Math.floor(t / 80) % 2) * 0.1 * k);
        if (t < this.until) return;
        this.state = "open";
        this.until = t + 1000;
        this.hitUntil = t + 300;
        this.alarm = null;
        this.swing.setAlpha(0.7);
        this.api.scene.tweens.add({ targets: this.swing, alpha: 0, delay: 200, duration: 260, onComplete: () => this.swing.setVisible(false) });
        this.api.sfx("door", 0.9);
        this.api.impact(this.x, 1);
        this.api.word("BAM!", this.hinge - 50, FLOOR_Y - 230, CSS.sun, 44);
        this.burst();
        if (this.api.reduced) this.door.setScale(-1, 1);
        else this.api.scene.tweens.add({ targets: this.door, scaleX: -1, duration: 110, ease: "Quad.easeOut" });
        return;
      }
      case "open":
        if (t < this.until) return;
        this.state = "closing";
        this.until = t + 1800;
        if (this.api.reduced) this.door.setScale(1, 1);
        else this.api.scene.tweens.add({ targets: this.door, scaleX: 1, duration: 220, ease: "Quad.easeIn" });
        return;
      case "closing":
        if (t >= this.until && (h.x < this.x - 360 || h.x > this.x + 60)) this.state = "idle";
        return;
    }
  }

  hitBox(t: number) {
    if (this.state !== "open" || t > this.hitUntil || this.harmless) return null;
    return new Phaser.Geom.Rectangle(this.hinge - 86, FLOOR_Y - 200, 86, 190);
  }

  bounds() {
    return new Phaser.Geom.Rectangle(this.hinge - 86, FLOOR_Y - 226, this.x + 48 - (this.hinge - 86), 226);
  }

  slam() {
    if (this.state !== "rattle") return false;
    this.state = "shut";
    this.alarm?.destroy();
    this.alarm = null;
    this.api.scene.tweens.killTweensOf([this.door, this.body, this.swing]);
    this.door.setX(this.hinge).setScale(1, 1);
    this.packStuff();
    this.body.setAngle(0);
    this.swing.setVisible(false);
    this.lock.setVisible(true);
    if (!this.api.reduced) {
      this.lock.setScale(1.4).setAlpha(0);
      this.api.scene.tweens.add({ targets: this.lock, scale: 1, alpha: 1, duration: 180, ease: "Back.easeOut" });
    }
    this.api.sfx("block", 0.9);
    this.api.impact(this.x, 0.7);
    this.api.word("BLAM!", this.x, FLOOR_Y - 250, CSS.screen, 42);
    return true;
  }
}

export class Watcher {
  readonly x: number;
  private sprite: Phaser.GameObjects.Image;
  private face: Phaser.GameObjects.Image;
  private paper: Phaser.GameObjects.Container;
  private eye: Phaser.GameObjects.Image;
  private phase: "asleep" | "read" | "peek" | "look" = "asleep";
  private until = 0;
  private caught = false;
  private warned = false;
  private turn = 0;
  private readonly paperY: number;

  constructor(
    private api: StageApi,
    col: number,
    private look: number,
    font: string,
    label: string,
    headline: readonly string[],
    private onCaught: (x: number, dir: number, rehearsal: boolean) => void,
  ) {
    const scene = api.scene;
    this.x = cx(col) + TILE / 2;
    this.sprite = scene.add.image(this.x, WATCH_SIT, "mon-common-walk-a").setOrigin(0.5, 1).setScale(0.86).setDepth(4.95);
    this.face = scene.add.image(this.x, WATCH_SIT, "mon-common-face-watch").setOrigin(0.5, 1).setScale(0.86).setDepth(4.951).setVisible(false);
    const booth = scene.add.graphics().setDepth(8.7);
    booth.fillStyle(HEX.ink, 1);
    booth.fillRoundedRect(this.x - 92, FLOOR_Y - 118, 184, 120, 10);
    booth.fillStyle(HEX.plum500, 1);
    booth.fillRoundedRect(this.x - 86, FLOOR_Y - 112, 172, 110, 7);
    booth.fillStyle(0x5a46a0, 1);
    booth.fillRect(this.x + 46, FLOOR_Y - 112, 40, 110);
    booth.fillStyle(HEX.ink, 1);
    booth.fillRoundedRect(this.x - 100, FLOOR_Y - 130, 200, 18, 6);
    booth.fillStyle(0x9a86e0, 1);
    booth.fillRoundedRect(this.x - 96, FLOOR_Y - 127, 192, 12, 4);
    const plaqueBg = scene.add.graphics().setDepth(8.75);
    plaqueBg.fillStyle(HEX.ink, 1);
    plaqueBg.fillRoundedRect(this.x - 52, FLOOR_Y - 90, 104, 40, 8);
    plaqueBg.fillStyle(HEX.sun, 1);
    plaqueBg.fillRoundedRect(this.x - 48, FLOOR_Y - 86, 96, 32, 6);
    cartoonText(scene, this.x, FLOOR_Y - 70, label, { size: 22, color: CSS.ink, font, stroke: 0, shadow: false }).setOrigin(0.5).setDepth(8.8);
    this.paperY = FLOOR_Y - 140;
    const pg = scene.add.graphics();
    pg.fillStyle(HEX.ink, 1);
    pg.fillRoundedRect(-66, -48, 132, 96, 6);
    pg.fillStyle(HEX.paper, 1);
    pg.fillRoundedRect(-62, -44, 124, 88, 4);
    pg.fillStyle(0xe6dcc4, 1);
    pg.fillRect(-2, -44, 4, 88);
    pg.fillStyle(HEX.steel, 1);
    for (const y of [4, 13, 22, 31]) {
      pg.fillRect(-52, y, 44, 4);
      pg.fillRect(8, y, 44, 4);
    }
    const title = headline.map((line, i) => cartoonText(scene, 0, HEADLINE.y + i * HEADLINE.gap, line, { size: HEADLINE.size, color: CSS.ink, font, stroke: 0, shadow: false }).setOrigin(0.5));
    for (const t of title) if (t.width > HEADLINE.width) t.setScale(HEADLINE.width / t.width);
    this.paper = scene.add.container(this.x, this.paperY, [pg, ...title]).setDepth(8.9);
    this.eye = scene.add.image(this.x, EYE_Y, "eye-big").setDepth(41).setVisible(false);
  }

  get watching() {
    return this.phase === "look";
  }

  sees(x: number, margin = 0) {
    return Math.abs(x - this.x) < WATCH_REACH + margin;
  }

  get awake() {
    return this.phase !== "asleep";
  }

  get alert() {
    return this.phase === "peek" || this.phase === "look";
  }

  private eyeY(h: HeroState) {
    const under = Math.abs(h.x - this.x) < 120 && h.top < EYE_Y + 40 && h.feet > EYE_Y - 40;
    return under ? h.top - 50 : EYE_Y;
  }

  update(t: number, h: HeroState) {
    if (this.eye.visible) this.eye.setY(Phaser.Math.Linear(this.eye.y, this.eyeY(h), 0.25));
    const near = Math.abs(h.x - this.x) < 1150;
    if (this.phase === "asleep") {
      if (!near) return;
      this.phase = "read";
      this.until = t + 1500;
      return;
    }
    if (this.phase === "read") {
      if (t < this.until) return;
      if (!near) {
        this.until = t + 600;
        return;
      }
      this.phase = "peek";
      this.until = t + 760;
      this.api.sfx("alert", 0.45);
      this.api.say("HMM...", () => ({ x: this.x, y: this.sprite.y - this.sprite.displayHeight + WATCH_HEAD }), false, WATCH_HMM_MS);
      if (!this.api.reduced) this.api.scene.tweens.add({ targets: this.paper, angle: { from: -6, to: 6 }, duration: 90, yoyo: true, repeat: 3, onComplete: () => this.paper.setAngle(0) });
      return;
    }
    if (this.phase === "peek") {
      if (t < this.until) return;
      this.phase = "look";
      this.until = t + this.look;
      this.caught = false;
      this.eye.setVisible(true).setScale(0.4).setY(this.eyeY(h));
      this.showFace("watch");
      if (this.api.reduced) {
        this.eye.setScale(1);
        this.paper.setY(this.paperY + PAPER_DROP);
        this.stand(WATCH_UP);
      } else {
        this.api.scene.tweens.add({ targets: this.eye, scale: 1, duration: 160, ease: "Back.easeOut" });
        this.api.scene.tweens.add({ targets: this.paper, y: this.paperY + PAPER_DROP, duration: 150, ease: "Quad.easeOut" });
        this.api.scene.tweens.add({ targets: [this.sprite, this.face], y: WATCH_UP, duration: 170, ease: "Back.easeOut" });
      }
      this.api.word(this.api.words.freeze, this.x, this.eye.y - 70, CSS.sun, 40);
      return;
    }
    if (!this.caught && this.sees(h.x) && this.api.seen(this.x, WATCH_SEEN) && this.api.groundAt(h.x) && (Math.abs(h.vx) > 45 || !h.grounded)) {
      this.caught = true;
      const dir = Math.sign(h.x - this.x) || 1;
      const rehearsal = !this.warned;
      this.warned = true;
      this.eye.setTint(0xff9b8a);
      this.sprite.setTexture("mon-common-point").setFlipX(dir < 0);
      this.showFace("spot");
      if (rehearsal) {
        this.api.sfx("alert", 0.6);
        this.api.say(this.api.words.letSlide, () => ({ x: this.x, y: this.sprite.y - this.sprite.displayHeight + WATCH_HEAD }), true, WATCH_WARN_MS);
      } else {
        this.api.word(this.api.words.sawYou, this.x, this.eye.y - 70, CSS.tomato, 48);
        this.api.sfx("bigWhistle", 0.8);
      }
      this.api.scene.time.delayedCall(320, () => this.onCaught(this.x + dir * 90, dir, rehearsal));
    }
    if (t < this.until) return;
    this.phase = "read";
    this.turn += 1;
    this.until = t + [2600, 2100, 3000][this.turn % 3];
    this.eye.clearTint();
    this.sprite.setTexture("mon-common-walk-a").setFlipX(false);
    this.showFace(null);
    if (this.api.reduced) {
      this.eye.setVisible(false);
      this.paper.setY(this.paperY);
      this.stand(WATCH_SIT);
      return;
    }
    this.api.scene.tweens.add({ targets: this.eye, scale: 0.3, duration: 120, onComplete: () => this.eye.setVisible(false) });
    this.api.scene.tweens.add({ targets: this.paper, y: this.paperY, duration: 180, ease: "Quad.easeIn" });
    this.api.scene.tweens.add({ targets: [this.sprite, this.face], y: WATCH_SIT, duration: 260, ease: "Sine.easeInOut" });
  }

  private showFace(face: "watch" | "spot" | null) {
    this.face.setVisible(face !== null).setFlipX(this.sprite.flipX);
    if (face) this.face.setTexture(`mon-common-face-${face}`);
  }

  private stand(y: number) {
    this.sprite.setY(y);
    this.face.setY(y);
  }
}

const ROPE_HAND = KID_HANDS.rope;
const ROPE_TRAIL = 0.035;

export class Rope {
  readonly x0: number;
  readonly x1: number;
  private g: Phaser.GameObjects.Graphics;
  private kids: Phaser.GameObjects.Image[];
  private swept = -1;
  private slapped = -1;
  private shadow: Phaser.GameObjects.Image;
  private handY = FLOOR_Y - ROPE_HAND.y * KID_SCALE;
  private period: number;
  private curve: Phaser.Curves.QuadraticBezier;
  private trail: Phaser.Curves.QuadraticBezier;
  private streak = 0;
  private hop = [0, 0];
  private lift = { a: 0, b: 0 };
  private flinch = 0;

  constructor(
    private api: StageApi,
    def: NonNullable<LevelDef["ropes"]>[number],
  ) {
    const scene = api.scene;
    this.x0 = cx(def.col);
    this.x1 = cx(def.col + def.w);
    this.period = def.period;
    this.kids = [
      scene.add.image(this.x0 - ROPE_HAND.x * KID_SCALE, FLOOR_Y, "kid-lina-rope-a").setOrigin(0.5, 1).setDepth(8.6).setScale(KID_SCALE),
      scene.add.image(this.x1 + ROPE_HAND.x * KID_SCALE, FLOOR_Y, "kid-mila-rope-a").setOrigin(0.5, 1).setDepth(8.6).setScale(KID_SCALE),
    ];
    for (const kid of this.kids) scene.add.image(kid.x, FLOOR_Y + 3, "blob").setDepth(5.4).setDisplaySize(110, 22).setAlpha(0.55);
    this.shadow = scene.add.image((this.x0 + this.x1) / 2, FLOOR_Y - 4, "blob").setDepth(5.4).setDisplaySize(this.x1 - this.x0 + 40, 30).setAlpha(0);
    this.g = scene.add.graphics().setDepth(13);
    const mid = (this.x0 + this.x1) / 2;
    this.curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(this.x0, this.handY), new Phaser.Math.Vector2(mid, this.handY), new Phaser.Math.Vector2(this.x1, this.handY));
    this.trail = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(this.x0, this.handY), new Phaser.Math.Vector2(mid, this.handY), new Phaser.Math.Vector2(this.x1, this.handY));
  }

  private ctrl(k: number) {
    const low = Math.cos(k * Math.PI * 2);
    const mid = this.handY + (FLOOR_Y - 6 - this.handY) * low;
    return 2 * mid - this.handY;
  }

  update(t: number, h: HeroState) {
    const k = (t % this.period) / this.period;
    const a = k * Math.PI * 2;
    const low = Math.cos(a);
    const front = Math.sin(a) > 0;
    const g = this.g;
    g.clear().setDepth(front ? 21 : 13);
    if (!this.api.reduced) {
      this.trail.p1.y = this.ctrl(k - ROPE_TRAIL);
      g.lineStyle(5, front ? HEX.bubblegum : 0xc24f86, 0.28);
      this.trail.draw(g, 20);
    }
    this.curve.p1.y = this.ctrl(k);
    g.lineStyle(9, HEX.ink, 1);
    this.curve.draw(g, 24);
    g.lineStyle(4, front ? HEX.bubblegum : 0xc24f86, 1);
    this.curve.draw(g, 24);
    this.poseKids(low);
    this.shadow.setAlpha(0.1 + 0.75 * Math.max(0, low) ** 3);
    const mid = (this.x0 + this.x1) / 2;
    const inside = h.x > this.x0 + 16 && h.x < this.x1 - 16;
    if (Math.abs(h.x - mid) > (this.x1 - this.x0) / 2 + 260) this.streak = 0;
    const slap = Math.round(t / this.period);
    if (low > 0.97 && slap !== this.slapped) {
      this.slapped = slap;
      if (Math.abs(h.x - mid) < 1100) {
        this.api.sfx("step", 0.7);
        if (!this.api.reduced) for (const x of [mid - 90, mid + 90]) this.api.dust(x, FLOOR_Y, x < mid ? 1 : -1);
      }
      if (inside && h.feet < FLOOR_Y - 30) this.count(mid);
    }
    if (low > 0.93 && slap !== this.swept && inside && h.feet > FLOOR_Y - 30) {
      this.swept = slap;
      this.streak = 0;
      this.startle();
      return true;
    }
    return false;
  }

  private poseKids(low: number) {
    const pose = low > 0 ? "a" : "b";
    const reduced = this.api.reduced;
    this.kids.forEach((kid, i) => {
      const key = `kid-${i === 0 ? "lina" : "mila"}-rope-${pose}`;
      if (kid.texture.key !== key) kid.setTexture(key);
      if (reduced) return;
      const lean = (i === 0 ? 1 : -1) * (2.5 * low - 7 * this.flinch);
      const bob = 0.035 * Math.max(0, low);
      kid.setAngle(lean).setScale(KID_SCALE * (1 + bob * 0.5), KID_SCALE * (1 - bob)).setY(FLOOR_Y - this.hop[i]);
    });
  }

  private count(mid: number) {
    this.streak += 1;
    const n = this.streak;
    const cheer = n % 3 === 0;
    const kid = this.kids[n % 2];
    if (cheer) this.api.word(this.api.words.ropeCheer, mid, FLOOR_Y - 280, CSS.sun, 42);
    else this.api.word(`${n}!`, kid.x, FLOOR_Y - 250, CSS.bubblegum, 38);
    this.jump(cheer ? 2 : 1, cheer ? 22 : 12);
  }

  cheer() {
    this.jump(2, 20);
  }

  private jump(times: number, px: number) {
    if (this.api.reduced) return;
    const scene = this.api.scene;
    const lift = this.lift;
    scene.tweens.killTweensOf(lift);
    lift.a = 0;
    lift.b = 0;
    this.hop = [0, 0];
    scene.tweens.add({ targets: lift, a: px, duration: 130, yoyo: true, repeat: times - 1, ease: "Quad.easeOut", onUpdate: () => (this.hop[0] = lift.a) });
    scene.tweens.add({ targets: lift, b: px, delay: 70, duration: 130, yoyo: true, repeat: times - 1, ease: "Quad.easeOut", onUpdate: () => (this.hop[1] = lift.b), onComplete: () => (this.hop = [0, 0]) });
  }

  private startle() {
    if (this.api.reduced) return;
    const state = { f: 1 };
    this.flinch = 1;
    this.api.scene.tweens.add({ targets: state, f: 0, duration: 520, ease: "Quad.easeOut", onUpdate: () => (this.flinch = state.f) });
  }

  get mid() {
    return (this.x0 + this.x1) / 2;
  }
}

export class Pad {
  readonly x: number;
  readonly top = FLOOR_Y - 40;
  readonly zone: Phaser.GameObjects.Zone;
  private mat: Phaser.GameObjects.Container;

  constructor(
    private api: StageApi,
    col: number,
  ) {
    const scene = api.scene;
    this.x = cx(col) + TILE / 2;
    scene.add.image(this.x, FLOOR_Y + 3, "blob").setDepth(5.3).setDisplaySize(170, 26).setAlpha(0.7);
    const g = scene.add.graphics();
    g.lineStyle(10, HEX.ink, 1);
    g.lineBetween(-56, 0, -64, 40);
    g.lineBetween(56, 0, 64, 40);
    g.lineStyle(5, HEX.steel, 1);
    g.lineBetween(-56, 0, -64, 40);
    g.lineBetween(56, 0, 64, 40);
    g.fillStyle(HEX.ink, 1);
    g.fillEllipse(0, 0, 160, 34);
    g.fillStyle(HEX.tomato, 1);
    g.fillEllipse(0, -2, 150, 26);
    g.fillStyle(HEX.sky, 1);
    g.fillEllipse(0, -3, 118, 16);
    g.fillStyle(0xffffff, 0.35);
    g.fillEllipse(-20, -6, 50, 6);
    this.mat = scene.add.container(this.x, this.top, [g]).setDepth(6.5);
    this.zone = scene.add.zone(this.x, this.top + 8, 140, 16);
    scene.physics.add.existing(this.zone, true);
    const body = this.zone.body as Phaser.Physics.Arcade.StaticBody;
    body.checkCollision.down = false;
    body.checkCollision.left = false;
    body.checkCollision.right = false;
  }

  landed(h: HeroState) {
    return h.grounded && Math.abs(h.x - this.x) < 74 && Math.abs(h.feet - this.top) < 10;
  }

  boing() {
    this.api.sfx("boing", 1);
    if (this.api.reduced) return;
    this.api.scene.tweens.killTweensOf(this.mat);
    this.mat.setScale(1.12, 0.6);
    this.api.scene.tweens.add({ targets: this.mat, scaleX: 1, scaleY: 1, duration: 420, ease: "Elastic.easeOut", easeParams: [1.3, 0.35] });
  }
}

export class Searchlight {
  private g: Phaser.GameObjects.Graphics;
  private lamp: Phaser.GameObjects.Image;
  private state: "sweep" | "spot" | "alarm" = "sweep";
  private until = 0;
  private since = 0;
  private clock = 0;
  spotX: number;
  private dim = 0;
  readonly mid: number;
  private readonly span: number;

  constructor(
    private api: StageApi,
    private def: NonNullable<LevelDef["lights"]>[number],
  ) {
    const scene = api.scene;
    this.mid = cx(def.col) + TILE / 2;
    this.span = def.span * TILE;
    this.spotX = this.mid;
    this.lamp = scene.add.image(this.mid, 96, "lamp-warm").setOrigin(0.5, 0).setDepth(1.4).setScale(0.9).setTint(0xfff0a0);
    this.g = scene.add.graphics().setDepth(5.6);
  }

  private cone(y: number) {
    const k = Phaser.Math.Clamp((y - LIGHT_TOP) / (FLOOR_Y - LIGHT_TOP), 0, 1);
    return { x: this.mid + (this.spotX - this.mid) * k, half: 22 + 96 * k };
  }

  private covers(h: HeroState) {
    const c = this.cone(h.feet - 30);
    return Math.abs(h.x - c.x) < c.half * 0.85;
  }

  update(t: number, dt: number, h: HeroState, ghost = false, hush = false) {
    this.dim = Phaser.Math.Clamp(this.dim + (hush ? dt : -dt) * 5, 0, 1);
    if (hush && this.state === "spot") this.state = "sweep";
    if (this.state === "sweep" && !hush) {
      this.clock += dt * 1000;
      const near = Math.abs(h.x - this.mid) < this.span + LIGHT_TRACK.margin && Math.abs(h.vx) < LIGHT_TRACK.slow;
      const target = near ? Phaser.Math.Clamp(h.x, this.mid - this.span, this.mid + this.span) : this.mid + Math.sin((this.clock / this.def.period) * Math.PI * 2) * this.span;
      const step = (near ? LIGHT_TRACK.speed : LIGHT_TRACK.sweep) * dt;
      this.spotX += Phaser.Math.Clamp(target - this.spotX, -step, step);
    }
    const inside = !ghost && !hush && this.covers(h);
    let caught = false;
    if (this.state === "sweep" && inside) {
      this.state = "spot";
      this.since = t;
      this.until = t + LIGHT_LOCK_MS;
      this.api.warn(h.x, h.top - 70, LIGHT_LOCK_MS);
      this.api.sfx("alert", 0.6);
    } else if (this.state === "spot") {
      if (!inside) this.state = "sweep";
      else if (t >= this.until) {
        this.state = "alarm";
        this.since = t;
        this.until = t + 900;
        caught = true;
        this.api.word(this.api.words.caught, h.x, h.top - 90, CSS.tomato, 44);
      }
    } else if (this.state === "alarm" && t >= this.until) this.state = "sweep";
    this.draw(t);
    return caught;
  }

  private draw(t: number) {
    const g = this.g;
    g.clear();
    const lock = this.state === "spot" ? Phaser.Math.Clamp((t - this.since) / LIGHT_LOCK_MS, 0, 1) : 0;
    const red = this.state === "alarm";
    const blink = this.state === "spot" && Math.floor(t / 90) % 2 === 0;
    const color = red ? HEX.tomato : this.state === "spot" ? (blink ? LIGHT_ORANGE : 0xffd36b) : 0xfff2a8;
    const edge = red ? HEX.tomato : this.state === "spot" ? LIGHT_ORANGE : HEX.sun;
    const fade = (red ? 1 - Phaser.Math.Clamp((t - this.since) / 900, 0, 1) * 0.5 : 1) * (1 - 0.75 * this.dim);
    g.fillStyle(color, (red ? 0.22 : this.state === "spot" ? 0.26 : 0.16) * fade);
    g.fillTriangle(this.mid - 22, LIGHT_TOP, this.mid + 22, LIGHT_TOP, this.spotX - 118, FLOOR_Y);
    g.fillTriangle(this.mid + 22, LIGHT_TOP, this.spotX - 118, FLOOR_Y, this.spotX + 118, FLOOR_Y);
    g.fillStyle(color, (red ? 0.5 : this.state === "spot" ? 0.58 : 0.38) * fade);
    g.fillEllipse(this.spotX, FLOOR_Y + 6, 236, 34);
    g.lineStyle(3, edge, 0.9 * (1 - 0.7 * this.dim));
    g.strokeEllipse(this.spotX, FLOOR_Y + 6, 236, 34);
    if (this.state === "spot") {
      const w = 236 - 150 * lock;
      g.lineStyle(9, HEX.ink, 0.9);
      g.strokeEllipse(this.spotX, FLOOR_Y + 6, w, 34 - 16 * lock);
      g.lineStyle(5, HEX.tomato, 1);
      g.strokeEllipse(this.spotX, FLOOR_Y + 6, w, 34 - 16 * lock);
    }
    this.lamp.setTint(red ? 0xff8a7a : this.state === "spot" ? 0xffc06a : this.dim > 0.5 ? 0x9a8f7a : 0xfff0a0);
  }

  get reach() {
    return this.span + 118;
  }
}

const SHELF_LOAD: [x: number, w: number, h: number, color: number, tilt: number][] = [
  [8, 13, 40, 0x3a4f9f, 0],
  [22, 12, 46, HEX.tomato, 0],
  [35, 14, 36, HEX.mint, 14],
  [-62, 16, 44, HEX.sun, -12],
  [-44, 13, 50, HEX.plum500, 0],
  [-30, 14, 42, HEX.lime, 0],
];

export class WobblyShelf {
  readonly zone: Phaser.GameObjects.Zone;
  private img: Phaser.GameObjects.Graphics;
  private load: Phaser.GameObjects.Graphics;
  private state: "solid" | "wobble" | "fall" = "solid";
  private until = 0;
  readonly x0: number;
  readonly w: number;
  readonly y: number;

  constructor(
    private api: StageApi,
    pl: LevelDef["platforms"][number],
  ) {
    const scene = api.scene;
    this.x0 = cx(pl.col);
    this.w = pl.w * TILE;
    this.y = cy(pl.row);
    const g = scene.add.graphics();
    const w = this.w;
    for (const bx of [14, w - 14]) {
      const d = bx < w / 2 ? 1 : -1;
      g.fillStyle(HEX.ink, 1);
      g.fillTriangle(bx - d * 3, 18, bx + d * 30, 18, bx - d * 3, 56);
      g.fillStyle(0x7d4526, 1);
      g.fillTriangle(bx + d * 2, 22, bx + d * 20, 22, bx + d * 2, 44);
    }
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(-4, -5, w + 8, 32, 8);
    g.fillStyle(HEX.woodDeep, 1);
    g.fillRoundedRect(0, -1, w, 24, 6);
    g.fillStyle(0xb5794a, 1);
    g.fillRoundedRect(0, -1, w, 10, { tl: 6, tr: 6, bl: 0, br: 0 });
    g.lineStyle(4, HEX.ink, 1);
    g.lineBetween(w * 0.45, -1, w * 0.52, 10);
    g.lineBetween(w * 0.52, 10, w * 0.47, 22);
    g.fillStyle(HEX.sun, 1);
    g.fillRoundedRect(w / 2 - 24, 30, 48, 18, 4);
    g.lineStyle(2.5, HEX.ink, 1);
    g.strokeRoundedRect(w / 2 - 24, 30, 48, 18, 4);
    g.lineBetween(w / 2 - 14, 39, w / 2 + 14, 39);
    this.img = g.setPosition(this.x0, this.y).setDepth(4.2);
    const load = scene.add.graphics();
    for (const [bx, bw, bh, color, tilt] of SHELF_LOAD) {
      const x = bx < 0 ? w + bx : bx;
      const rad = Phaser.Math.DegToRad(tilt);
      const quad = (x0: number, y0: number, x1: number, y1: number) =>
        [
          [x0, y0],
          [x1, y0],
          [x1, y1],
          [x0, y1],
        ].map(([px, py]) => new Phaser.Math.Vector2(x + px * Math.cos(rad) - py * Math.sin(rad), -3 + px * Math.sin(rad) + py * Math.cos(rad)));
      load.fillStyle(HEX.ink, 1);
      load.fillPoints(quad(0, 0, bw, -bh), true);
      load.fillStyle(color, 1);
      load.fillPoints(quad(2.5, -2.5, bw - 2.5, -bh + 2.5), true);
      load.fillStyle(HEX.paper, 0.9);
      load.fillPoints(quad(4, -bh + 8, bw - 4, -bh + 11), true);
    }
    this.load = load.setPosition(this.x0, this.y).setDepth(4.19);
    this.zone = scene.add.zone(this.x0 + this.w / 2, this.y + 10, this.w, 20);
    scene.physics.add.existing(this.zone, true);
    const body = this.zone.body as Phaser.Physics.Arcade.StaticBody;
    body.checkCollision.down = false;
    body.checkCollision.left = false;
    body.checkCollision.right = false;
  }

  update(t: number, h: HeroState) {
    const body = this.zone.body as Phaser.Physics.Arcade.StaticBody;
    if (this.state === "solid") {
      if (h.grounded && h.x > this.x0 - 10 && h.x < this.x0 + this.w + 10 && Math.abs(h.feet - this.y) < 10) {
        this.state = "wobble";
        this.until = t + 520;
        this.api.sfx("roll", 0.7);
        if (!this.api.reduced) {
          const parts = [this.img, this.load];
          this.api.scene.tweens.add({ targets: parts, angle: { from: -2, to: 2 }, duration: 60, yoyo: true, repeat: 3, onComplete: () => parts.forEach((o) => o.setAngle(0)) });
        }
      }
      return;
    }
    if (this.state === "wobble") {
      if (t < this.until) return;
      this.state = "fall";
      this.until = t + 3200;
      body.enable = false;
      this.api.sfx("crash", 0.6);
      if (this.api.reduced) {
        this.img.setVisible(false);
        this.load.setVisible(false);
      } else {
        this.api.scene.tweens.add({ targets: this.img, y: this.y + 520, angle: 24, alpha: 0, duration: 700, ease: "Quad.easeIn" });
        this.api.scene.tweens.add({ targets: this.load, y: this.y + 560, x: this.x0 + 26, angle: -38, alpha: 0, delay: 70, duration: 640, ease: "Quad.easeIn" });
      }
      return;
    }
    if (t < this.until) return;
    this.restore();
  }

  restore() {
    if (this.state === "solid") return;
    this.state = "solid";
    (this.zone.body as Phaser.Physics.Arcade.StaticBody).enable = true;
    this.api.scene.tweens.killTweensOf([this.img, this.load]);
    for (const o of [this.img, this.load]) o.setPosition(this.x0, this.y).setAngle(0).setVisible(true).setAlpha(this.api.reduced ? 1 : 0);
    if (!this.api.reduced) this.api.scene.tweens.add({ targets: [this.img, this.load], alpha: 1, duration: 300 });
  }

  near(x: number) {
    return x > this.x0 - 500 && x < this.x0 + this.w;
  }
}
