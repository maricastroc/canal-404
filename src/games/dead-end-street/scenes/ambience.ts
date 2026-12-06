import * as Phaser from "phaser";
import { GROUND_Y, W } from "../config";
import { DAYLIGHT, HOURS, type Daylight, type Hour } from "./daylight";
import { HEX } from "@/games/kit/colors";

type Pane = { x: number; y: number; w: number; h: number; round?: boolean; bars?: readonly (readonly [number, number, number, number])[]; yard?: boolean };

const LIT_ORDER: Pane[] = [
  { x: 832, y: 432, w: 56, h: 42, bars: [[860, 432, 860, 474], [832, 453, 888, 453]] },
  { x: 208, y: 580, w: 56, h: 56, bars: [[236, 580, 236, 636], [208, 608, 264, 608]] },
  { x: 394, y: 602, w: 50, h: 48 },
  { x: 830, y: 620, w: 60, h: 58, bars: [[860, 620, 860, 678]] },
  { x: 1488, y: 408, w: 104, h: 94, bars: [[1540, 408, 1540, 502]], yard: true },
  { x: 470, y: 520, w: 20, h: 20, round: true, bars: [[470, 500, 470, 540]] },
  { x: 760, y: 540, w: 60, h: 58, bars: [[790, 540, 790, 598]] },
  { x: 1070, y: 600, w: 52, h: 50 },
  { x: 1420, y: 250, w: 26, h: 26, round: true, bars: [[1420, 224, 1420, 276], [1394, 250, 1446, 250]], yard: true },
];

const ALWAYS_DARK: Pane[] = [
  { x: 900, y: 540, w: 60, h: 58 },
  { x: 498, y: 600, w: 50, h: 50 },
];

const TV: Pane = { x: 96, y: 580, w: 56, h: 56 };
const STARS: [number, number, number][] = [
  [420, 236, 0.9],
  [560, 120, 1.1],
  [690, 214, 0.8],
  [812, 66, 1],
  [1104, 210, 0.9],
  [1104, 64, 1.2],
  [1318, 236, 0.8],
  [376, 60, 0.8],
  [980, 250, 0.7],
  [1460, 260, 0.9],
  [640, -160, 1],
  [1060, -320, 0.9],
  [300, -420, 1.1],
  [1500, -140, 0.8],
  [880, -620, 1],
];
const MOON = { x: 1192, y: 96 };
const LAMP = { x: 1624, y: 446 };
const PERCH = { x: 526, y: 668 };
const NEST_BIRD = { x: 1869, y: 310 };
const WARM = 0xffd56e;
const DUSKY = 0x8d8fca;

const GLOW = "street-glow";
const STAR = "street-star";

function glowTexture(scene: Phaser.Scene) {
  if (scene.textures.exists(GLOW)) return GLOW;
  const tex = scene.textures.createCanvas(GLOW, 128, 128);
  if (!tex) return GLOW;
  const ctx = tex.getContext();
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.4, "rgba(255,255,255,0.42)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  tex.refresh();
  return GLOW;
}

function starTexture(scene: Phaser.Scene) {
  if (scene.textures.exists(STAR)) return STAR;
  const g = scene.make.graphics({}, false);
  const pts = [
    [9, 0],
    [11, 7],
    [18, 9],
    [11, 11],
    [9, 18],
    [7, 11],
    [0, 9],
    [7, 7],
  ].map(([x, y]) => new Phaser.Math.Vector2(x, y));
  g.fillStyle(0xfff3cf, 1);
  g.fillPoints(pts, true);
  g.generateTexture(STAR, 18, 18);
  g.destroy();
  return STAR;
}

export class Ambience {
  private hour: Hour;
  private light: Daylight;
  private visitor: Phaser.GameObjects.Image | null = null;
  private visitorState: "none" | "in" | "perched" | "out" = "none";
  private nextVisit = 0;
  private nextLeaf = 0;
  private catTwitch: (() => void) | null = null;

  constructor(
    private scene: Phaser.Scene,
    index: number,
    act: 1 | 2 | 3,
    private reduced: boolean,
    private idle: () => boolean,
    private catAsleep: () => boolean,
  ) {
    this.hour = HOURS[Math.min(index, HOURS.length - 1)];
    this.light = DAYLIGHT[act];
    const now = scene.time.now;
    this.nextVisit = now + Phaser.Math.Between(7000, 12000);
    this.nextLeaf = now + Phaser.Math.Between(4000, 8000);
    this.paintSky();
    this.paintWindows();
    this.dressHouses();
    this.dressArlindo();
    this.dressTree();
  }

  setCatTwitch(fn: () => void) {
    this.catTwitch = fn;
  }

  private sway(target: Phaser.GameObjects.Image, props: Record<string, number | { from: number; to: number }>, duration: number, delay = 0, repeatDelay = 0) {
    if (this.reduced) return;
    this.scene.tweens.add({ targets: target, ...props, duration, delay, repeatDelay, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }

  private paintSky() {
    const { scene, hour } = this;
    if (hour.sky?.length) {
      const g = scene.add.graphics().setDepth(0.2);
      for (const b of hour.sky) {
        g.fillGradientStyle(b.color, b.color, b.color, b.color, b.a0, b.a0, b.a1, b.a1);
        g.fillRect(-W, b.y0, W * 3, b.y1 - b.y0);
      }
    }
    if (hour.stars) {
      const key = starTexture(scene);
      STARS.forEach(([x, y, s], i) => {
        const star = scene.add.image(x, y, key).setDepth(0.3).setScale(s).setAlpha(0.9);
        if (!this.reduced) scene.tweens.add({ targets: star, alpha: 0.35, scale: s * 0.7, duration: 900 + (i % 5) * 260, delay: i * 170, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      });
      scene.add.image(MOON.x, MOON.y, "moon").setDepth(0.4).setAngle(-12);
    }
    scene.add.image(hour.sun.x, hour.sun.y, hour.sun.key).setDepth(0.5);
  }

  private pane(g: Phaser.GameObjects.Graphics, p: Pane, inset: number) {
    if (p.round) g.fillCircle(p.x, p.y, p.w - inset);
    else g.fillRect(p.x + inset, p.y + inset, p.w - inset * 2, p.h - inset * 2);
  }

  private paintWindows() {
    const { scene, hour } = this;
    if (!hour.lit && !hour.tv) return;
    const night = hour.lamp > 0;
    const far = scene.add.graphics().setDepth(2.05);
    const near = scene.add.graphics().setDepth(3.01);
    const glowKey = glowTexture(scene);
    if (night) {
      const dim = scene.add.graphics().setDepth(2.05).setBlendMode(Phaser.BlendModes.MULTIPLY);
      dim.fillStyle(DUSKY, 1);
      for (const p of [...ALWAYS_DARK, ...LIT_ORDER.slice(hour.lit).filter((q) => !q.yard)]) this.pane(dim, p, 1.5);
    }
    LIT_ORDER.slice(0, hour.lit).forEach((p) => {
      const g = p.yard ? near : far;
      const inset = p.yard ? 2 : 1.5;
      g.fillStyle(WARM, 1);
      this.pane(g, p, inset);
      g.lineStyle(p.yard ? 2.4 : 1.8, p.yard ? HEX.ink : HEX.inkSoft, 1);
      for (const [x1, y1, x2, y2] of p.bars ?? []) g.lineBetween(x1, y1, x2, y2);
      const cx = p.round ? p.x : p.x + p.w / 2;
      const cy = p.round ? p.y : p.y + p.h / 2;
      const size = (p.round ? p.w * 2 : Math.max(p.w, p.h)) * 2.4;
      scene.add
        .image(cx, cy, glowKey)
        .setDepth(p.yard ? 3.02 : 2.06)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(0xffa63d)
        .setAlpha((night ? 0.5 : 0.32) * (p.round ? 0.6 : 1))
        .setDisplaySize(size, size);
    });
    if (hour.tv) this.paintTv();
  }

  private paintTv() {
    const { scene } = this;
    const g = scene.add.graphics().setDepth(2.06).setBlendMode(Phaser.BlendModes.ADD);
    const glow = scene.add
      .image(TV.x + TV.w / 2, TV.y + TV.h / 2, glowTexture(scene))
      .setDepth(2.06)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0x6fb4ff)
      .setDisplaySize(150, 150);
    const draw = (color: number, alpha: number) => {
      g.clear();
      g.fillStyle(color, alpha);
      this.pane(g, TV, 1.5);
      glow.setAlpha(alpha * 0.8);
    };
    draw(0x7fb6ff, 0.42);
    if (this.reduced) return;
    const flick = () => {
      draw(Phaser.Math.RND.pick([0x7fb6ff, 0x9fd0ff, 0x6a9cff, 0xb8e2ff]), Phaser.Math.FloatBetween(0.28, 0.6));
      scene.time.delayedCall(Phaser.Math.Between(140, 460), flick);
    };
    flick();
  }

  private dressHouses() {
    const { scene, hour } = this;
    const tint = this.light.houses ?? 0xffffff;
    const kite = scene.add.image(249, 362, "kite").setOrigin(17 / 66, 56 / 84).setDepth(2.03).setTint(tint);
    const tail = scene.add.image(268, 384, "kite-tail").setOrigin(8 / 34, 4 / 82).setDepth(2.02).setTint(tint);
    this.sway(tail, { angle: { from: -7, to: 9 }, scaleX: { from: 0.92, to: 1.1 } }, 1250);
    this.sway(kite, { angle: { from: -1.5, to: 2 } }, 2600);
    if (hour.smoke) {
      const smoke = scene.add.image(500, 440, "smoke").setOrigin(16 / 50, 92 / 96).setDepth(2.01).setTint(tint);
      this.sway(smoke, { scaleX: { from: 0.82, to: 1.14 }, angle: { from: -3, to: 4 } }, 2300);
    }
    const laundry: [string, number, number, number, number, number][] = hour.sock
      ? [["laundry-sock", 487, 673, 9 / 26, 9 / 36, 1900]]
      : [
          ["laundry-shirt", 399, 668, 23 / 46, 6 / 38, 2300],
          ["laundry-shorts", 444, 672, 17 / 34, 8 / 32, 2650],
          ["laundry-sock", 487, 673, 9 / 26, 9 / 36, 1900],
        ];
    laundry.forEach(([key, x, y, ox, oy, duration], i) => {
      const piece = scene.add.image(x, y, key).setOrigin(ox, oy).setDepth(2.02).setTint(tint);
      if (!this.reduced) piece.setAngle(-3);
      this.sway(piece, { angle: 5 }, duration, i * 380);
    });
  }

  private dressArlindo() {
    const { scene, hour } = this;
    const tint = this.light.yard ?? 0xffffff;
    const left = scene.add.image(1488, 408, "curtain").setOrigin(4 / 42, 4 / 102).setDepth(3.03).setTint(tint);
    const right = scene.add.image(1592, 408, "curtain").setOrigin(4 / 42, 4 / 102).setDepth(3.03).setTint(tint).setScale(-1, 1);
    this.sway(left, { scaleX: 1.14 }, 3100);
    this.sway(right, { scaleX: -1.14 }, 3400, 700);
    scene.add.image(1478, 462, "sill-pots").setOrigin(0).setDepth(3.04).setTint(tint);
    scene.add.image(1606, 404, hour.lamp ? "lantern-lit" : "lantern").setOrigin(0).setDepth(3.04).setTint(hour.lamp ? 0xffffff : tint);
    if (hour.lamp) {
      const glowKey = glowTexture(scene);
      const strong = hour.lamp > 1;
      scene.add
        .image(LAMP.x, LAMP.y, glowKey)
        .setDepth(3.035)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(0xffb04a)
        .setAlpha(strong ? 0.7 : 0.55)
        .setDisplaySize(strong ? 230 : 190, strong ? 230 : 190);
      scene.add
        .image(LAMP.x, LAMP.y + 2, glowKey)
        .setDepth(3.035)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(0xfff0c0)
        .setAlpha(0.7)
        .setDisplaySize(64, 80);
    }
  }

  private dressTree() {
    const { scene, hour } = this;
    if (!hour.nest) return;
    const tint = this.light.yard ?? 0xffffff;
    if (hour.nest > 1) {
      const chicks = scene.add.image(1848, 306, "nest-chicks").setOrigin(0.5, 1).setDepth(3.205).setTint(tint);
      this.sway(chicks, { scaleY: 1.14 }, 170, 900, 2300);
    }
    const bird = scene.add.image(NEST_BIRD.x, NEST_BIRD.y, "nest-bird").setOrigin(25 / 50, 36 / 36).setDepth(3.21).setTint(tint);
    scene.add.image(1832, 294, "nest").setOrigin(0).setDepth(3.22).setTint(tint);
    if (this.reduced) return;
    const look = () => {
      if (!bird.active) return;
      const turn = Phaser.Math.RND.frac() < 0.35;
      if (turn) {
        bird.setScale(-1, 1);
        scene.time.delayedCall(Phaser.Math.Between(900, 1600), () => bird.active && bird.setScale(1, 1));
      } else {
        scene.tweens.add({ targets: bird, angle: -9, duration: 160, yoyo: true, repeat: Phaser.Math.Between(0, 1), ease: "Quad.easeOut" });
      }
      scene.time.delayedCall(Phaser.Math.Between(2600, 5200), look);
    };
    scene.time.delayedCall(1400, look);
  }

  update(now: number) {
    if (this.reduced) return;
    if (this.visitorState !== "none" && this.visitorState !== "out" && (!this.idle() || !this.catAsleep())) this.leave();
    if (!this.idle()) {
      this.nextLeaf = Math.max(this.nextLeaf, now + 2500);
      this.nextVisit = Math.max(this.nextVisit, now + 4000);
      return;
    }
    if (now >= this.nextLeaf) {
      this.nextLeaf = now + Phaser.Math.Between(9000, 15000);
      this.dropLeaf();
    }
    if (now >= this.nextVisit && this.visitorState === "none" && this.catAsleep()) {
      this.nextVisit = now + Phaser.Math.Between(18000, 28000);
      this.visit();
    }
  }

  private dropLeaf() {
    const { scene } = this;
    const x0 = Phaser.Math.Between(1690, 1770);
    const y0 = Phaser.Math.Between(340, 420);
    const land = GROUND_Y + Phaser.Math.Between(14, 40);
    const drift = Phaser.Math.Between(50, 110);
    const leaf = scene.add.image(x0, y0, "leaf").setDepth(3.15).setScale(Phaser.Math.FloatBetween(0.85, 1.1)).setTint(this.light.yard ?? 0xffffff);
    const swings = Phaser.Math.FloatBetween(2.5, 3.5);
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: Phaser.Math.Between(5200, 6800),
      ease: "Sine.easeIn",
      onUpdate: (tw) => {
        const t = tw.getValue() ?? 0;
        const wave = Math.sin(t * Math.PI * 2 * swings);
        leaf.setPosition(x0 + drift * t + wave * 26, y0 + (land - y0) * t);
        leaf.setAngle(wave * 38);
      },
      onComplete: () => {
        leaf.setAngle(Phaser.Math.Between(-12, 12));
        scene.tweens.add({ targets: leaf, alpha: 0, delay: 2600, duration: 700, onComplete: () => leaf.destroy() });
      },
    });
  }

  private visit() {
    const { scene } = this;
    const bird = scene.add.image(-40, 500, "bird").setDepth(2.04).setScale(0.5).setTint(this.light.houses ?? 0xffffff);
    this.visitor = bird;
    this.visitorState = "in";
    const flap = scene.time.addEvent({ delay: 95, loop: true, callback: () => bird.active && bird.setTexture(bird.texture.key === "bird" ? "bird-down" : "bird") });
    const path = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(-40, 500), new Phaser.Math.Vector2(300, 470), new Phaser.Math.Vector2(PERCH.x, PERCH.y - 10));
    bird.setData("flap", flap);
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 1900,
      ease: "Sine.easeOut",
      onUpdate: (tw) => {
        if (this.visitorState !== "in") return;
        const p = path.getPoint(tw.getValue() ?? 0);
        bird.setPosition(p.x, p.y);
      },
      onComplete: () => {
        if (this.visitorState !== "in") return;
        flap.remove();
        this.visitorState = "perched";
        bird.setTexture("bird-perch").setOrigin(0.5, 42 / 44).setPosition(PERCH.x, PERCH.y);
        scene.tweens.add({ targets: bird, scaleY: { from: 0.42, to: 0.5 }, duration: 180, ease: "Back.easeOut" });
        this.catTwitch?.();
        const peck = (n: number) => {
          if (this.visitorState !== "perched") return;
          if (n <= 0) {
            this.leave();
            return;
          }
          scene.tweens.add({ targets: bird, angle: 22, duration: 120, yoyo: true, hold: 80, ease: "Quad.easeOut" });
          if (n === 2) scene.time.delayedCall(260, () => this.visitorState === "perched" && bird.setFlipX(!bird.flipX));
          scene.time.delayedCall(Phaser.Math.Between(900, 1500), () => peck(n - 1));
        };
        scene.time.delayedCall(700, () => peck(Phaser.Math.Between(3, 4)));
      },
    });
  }

  private leave() {
    const bird = this.visitor;
    if (!bird || this.visitorState === "out") return;
    const { scene } = this;
    this.visitorState = "out";
    scene.tweens.killTweensOf(bird);
    bird.setAngle(0).setFlipX(true).setOrigin(0.5).setTexture("bird");
    const flap = scene.time.addEvent({ delay: 85, loop: true, callback: () => bird.active && bird.setTexture(bird.texture.key === "bird" ? "bird-down" : "bird") });
    (bird.getData("flap") as Phaser.Time.TimerEvent | undefined)?.remove();
    scene.tweens.add({
      targets: bird,
      x: -80,
      y: bird.y - 260,
      duration: 1500,
      ease: "Sine.easeIn",
      onComplete: () => {
        flap.remove();
        bird.destroy();
        this.visitor = null;
        this.visitorState = "none";
      },
    });
  }
}
