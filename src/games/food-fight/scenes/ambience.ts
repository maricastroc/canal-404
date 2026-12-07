import * as Phaser from "phaser";
import { HEX } from "@/games/kit/colors";

type Flag = readonly [number, number, number, number, number, number, number];

const FLAGS: readonly Flag[] = [
  [0, 46, 80, 54, 40, 90, 0xef4f43],
  [80, 54, 160, 56, 120, 98, 0xffc83d],
  [160, 56, 240, 50, 200, 100, 0x63d6c1],
  [240, 50, 320, 42, 280, 94, 0x7b62c4],
  [320, 42, 400, 36, 360, 86, 0xf06ba8],
  [400, 36, 480, 38, 440, 80, 0x5cb9f0],
  [480, 38, 560, 46, 520, 82, 0xef4f43],
  [560, 46, 640, 54, 600, 90, 0xffc83d],
  [640, 54, 720, 56, 680, 98, 0x63d6c1],
  [720, 56, 800, 50, 760, 100, 0x7b62c4],
  [800, 50, 880, 41, 840, 94, 0xf06ba8],
  [880, 41, 960, 36, 920, 85, 0x5cb9f0],
  [960, 36, 1040, 38, 1000, 80, 0xef4f43],
  [1040, 38, 1120, 46, 1080, 82, 0xffc83d],
  [1120, 46, 1200, 54, 1160, 90, 0x63d6c1],
  [1200, 54, 1280, 56, 1240, 98, 0x7b62c4],
  [1280, 56, 1360, 50, 1320, 100, 0xf06ba8],
  [1360, 50, 1440, 41, 1400, 94, 0x5cb9f0],
  [1440, 41, 1520, 36, 1480, 85, 0xef4f43],
  [1520, 36, 1600, 38, 1560, 80, 0xffc83d],
  [1600, 38, 1680, 47, 1640, 82, 0x63d6c1],
  [1680, 47, 1760, 54, 1720, 91, 0x7b62c4],
  [1760, 54, 1840, 56, 1800, 98, 0xf06ba8],
  [1840, 56, 1920, 50, 1880, 100, 0x5cb9f0],
];

const SWAY = { deg: 4, period: 2600, step: 0.55, gust: 3.2, line: 2.45 };
const PANES = [
  [106, 136, 146, 111],
  [258, 136, 146, 111],
] as const;
const BEAMS = [
  [106, 404],
  [496, 794],
] as const;
const BEAM = { top: 392, bottom: 1080, shift: 330, alpha: 0.36, color: 0xfffaea, shimmer: 3600 };
const MOTES = { count: 14, life: [5200, 8200], alpha: 0.6 };
const BIRD = { every: [7000, 15000], fly: [2600, 3400], flap: 130, y: [160, 222] };
const CLOUD = { y: [160, 205], ms: 52000 };

function lerp(a: number, b: number, k: number) {
  return a + (b - a) * k;
}

export class Ambience {
  private flags: Phaser.GameObjects.Graphics;
  private beams: Phaser.GameObjects.Graphics;
  private gustUntil = 0;
  private gustMs = 1;

  constructor(
    private scene: Phaser.Scene,
    private reduced: boolean,
  ) {
    this.makeTextures();
    this.flags = scene.add.graphics().setDepth(0.15);
    this.beams = scene.add.graphics().setDepth(1.6);
    this.drawBeams();
    this.drawFlags(0);
    if (reduced) return;
    scene.tweens.add({ targets: this.beams, alpha: 0.78, duration: BEAM.shimmer, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    for (let i = 0; i < MOTES.count; i += 1) this.mote(scene.add.image(0, 0, "ff-mote").setDepth(1.65).setAlpha(0), Phaser.Math.Between(0, 4000));
    const sky = this.windowMask();
    this.cloud(scene.add.image(0, 0, "ff-cloud").setDepth(0.04).setMask(sky), true);
    this.birdLater(scene.add.image(0, 0, "ff-bird-0").setDepth(0.05).setMask(sky).setVisible(false), Phaser.Math.Between(2500, 6000));
  }

  setTop(y: number) {
    this.flags.setY(y);
  }

  gust(ms: number) {
    this.gustUntil = this.scene.time.now + ms;
    this.gustMs = ms;
  }

  update(now: number) {
    if (!this.reduced) this.drawFlags(now);
  }

  private makeTextures() {
    const tx = this.scene.textures;
    if (!tx.exists("ff-mote")) {
      const g = this.scene.make.graphics({}, false);
      g.fillStyle(0xfffbea, 1).fillCircle(4, 4, 3.2);
      g.generateTexture("ff-mote", 8, 8);
      g.destroy();
    }
    if (!tx.exists("ff-cloud")) {
      const g = this.scene.make.graphics({}, false);
      const puffs: [number, number, number][] = [
        [26, 30, 16],
        [48, 22, 20],
        [72, 30, 15],
      ];
      g.fillStyle(HEX.ink, 1);
      for (const [x, y, r] of puffs) g.fillCircle(x, y, r + 2.5);
      g.fillRoundedRect(10, 30, 78, 18, 9);
      g.fillStyle(0xfbf5e6, 1);
      for (const [x, y, r] of puffs) g.fillCircle(x, y, r);
      g.fillRoundedRect(12.5, 31, 73, 14.5, 7);
      g.generateTexture("ff-cloud", 98, 52);
      g.destroy();
    }
    for (const [key, up] of [
      ["ff-bird-0", true],
      ["ff-bird-1", false],
    ] as const) {
      if (tx.exists(key)) continue;
      const g = this.scene.make.graphics({}, false);
      g.lineStyle(3.2, HEX.ink, 1);
      const wing = (sx: number) => new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(18 + sx * 15, up ? 6 : 15), new Phaser.Math.Vector2(18 + sx * 7, up ? -1 : 16), new Phaser.Math.Vector2(18, 10));
      g.strokePoints(wing(-1).getPoints(10));
      g.strokePoints(wing(1).getPoints(10));
      g.generateTexture(key, 36, 20);
      g.destroy();
    }
  }

  private windowMask() {
    const g = this.scene.make.graphics({}, false);
    g.fillStyle(0xffffff, 1);
    for (const [x, y, w, h] of PANES) g.fillRect(x, y, w, h);
    return g.createGeometryMask();
  }

  private drawBeams() {
    const g = this.beams;
    g.clear();
    const c = BEAM.color;
    const a = BEAM.alpha;
    for (const [x0, x1] of BEAMS) {
      const tl = { x: x0, y: BEAM.top };
      const tr = { x: x1, y: BEAM.top };
      const br = { x: x1 + BEAM.shift, y: BEAM.bottom };
      const bl = { x: x0 + BEAM.shift, y: BEAM.bottom };
      g.fillGradientStyle(c, c, c, c, a, a, 0, 0);
      g.fillTriangle(tl.x, tl.y, tr.x, tr.y, br.x, br.y);
      g.fillGradientStyle(c, c, c, c, a, 0, 0, 0);
      g.fillTriangle(tl.x, tl.y, br.x, br.y, bl.x, bl.y);
    }
  }

  private drawFlags(now: number) {
    const g = this.flags;
    g.clear();
    const left = this.gustUntil - now;
    const amp = this.reduced ? 0 : 1 + (left > 0 ? (SWAY.gust - 1) * Math.min(1, left / Math.max(1, this.gustMs) + 0.4) : 0);
    const speed = left > 0 ? 2.4 : 1;
    FLAGS.forEach(([ax, ay, bx, by, cx, cy, color], i) => {
      const px = (ax + bx) / 2;
      const py = (ay + by) / 2;
      const a = Phaser.Math.DegToRad(SWAY.deg * amp * Math.sin((now * speed * Math.PI * 2) / SWAY.period + i * SWAY.step));
      const dx = cx - px;
      const dy = cy - py;
      const tx = px + dx * Math.cos(a) - dy * Math.sin(a);
      const ty = py + dx * Math.sin(a) + dy * Math.cos(a);
      g.fillStyle(color, 1).fillTriangle(ax, ay, bx, by, tx, ty);
      g.lineStyle(SWAY.line, HEX.ink, 1).strokeTriangle(ax, ay, bx, by, tx, ty);
    });
  }

  private mote(img: Phaser.GameObjects.Image, delay = 0) {
    const [x0, x1] = Phaser.Utils.Array.GetRandom([...BEAMS]) as readonly [number, number];
    const v = Phaser.Math.FloatBetween(0.05, 0.55);
    const u = Phaser.Math.FloatBetween(0.1, 0.9);
    const x = lerp(x0, x1, u) + BEAM.shift * v;
    const y = lerp(BEAM.top, BEAM.bottom, v);
    const life = Phaser.Math.Between(MOTES.life[0], MOTES.life[1]);
    img.setPosition(x, y).setAlpha(0).setScale(Phaser.Math.FloatBetween(0.6, 1.2));
    this.scene.tweens.add({ targets: img, x: x + Phaser.Math.Between(20, 70), y: y + Phaser.Math.Between(30, 110), duration: life, delay, ease: "Sine.easeInOut" });
    this.scene.tweens.chain({
      targets: img,
      delay,
      tweens: [
        { alpha: MOTES.alpha, duration: life * 0.35, ease: "Sine.easeOut" },
        { alpha: 0, duration: life * 0.65, ease: "Sine.easeIn" },
      ],
      onComplete: () => this.mote(img),
    });
  }

  private cloud(img: Phaser.GameObjects.Image, first = false) {
    const [x0] = PANES[0];
    const [x1, , w1] = PANES[PANES.length - 1];
    const from = x0 - 60;
    const to = x1 + w1 + 60;
    const start = first ? lerp(from, to, Math.random()) : from;
    img.setPosition(start, Phaser.Math.Between(CLOUD.y[0], CLOUD.y[1])).setScale(Phaser.Math.FloatBetween(0.55, 0.8));
    this.scene.tweens.add({ targets: img, x: to, duration: (CLOUD.ms * (to - start)) / (to - from), onComplete: () => this.cloud(img) });
  }

  private birdLater(img: Phaser.GameObjects.Image, ms: number) {
    this.scene.time.delayedCall(ms, () => this.bird(img));
  }

  private bird(img: Phaser.GameObjects.Image) {
    const [x0] = PANES[0];
    const [x1, , w1] = PANES[PANES.length - 1];
    const ltr = Math.random() < 0.5;
    const y = Phaser.Math.Between(BIRD.y[0], BIRD.y[1]);
    img.setPosition(ltr ? x0 - 30 : x1 + w1 + 30, y).setVisible(true).setScale(Phaser.Math.FloatBetween(1, 1.3));
    const flap = this.scene.time.addEvent({ delay: BIRD.flap, loop: true, callback: () => img.setTexture(img.texture.key === "ff-bird-0" ? "ff-bird-1" : "ff-bird-0") });
    this.scene.tweens.add({ targets: img, y: y - Phaser.Math.Between(10, 30), duration: 700, yoyo: true, repeat: 2, ease: "Sine.easeInOut" });
    this.scene.tweens.add({
      targets: img,
      x: ltr ? x1 + w1 + 30 : x0 - 30,
      duration: Phaser.Math.Between(BIRD.fly[0], BIRD.fly[1]),
      onComplete: () => {
        flap.remove();
        img.setVisible(false);
        this.birdLater(img, Phaser.Math.Between(BIRD.every[0], BIRD.every[1]));
      },
    });
  }
}
