import * as Phaser from "phaser";
import type { TreeSpot } from "./christmas";
import { leanGraphics } from "./leanGraphics";

const ROW_STEP = 0.075;
const BULB_FADE = 0.1;
const STAR_AT = 0.85;
const RING = 0.6;
const FLASH = 0.25;
const GLOW = 0xfff2b0;
const SPARK = 0xfff6d8;
const GOLD = 0xffd23f;

export class TreeLights {
  private readonly g: Phaser.GameObjects.Graphics;
  private spot: TreeSpot | null = null;
  private t = -1;
  private starred = false;
  private onStar: () => void;

  constructor(scene: Phaser.Scene, layer: Phaser.GameObjects.Layer, depth: number, onStar: () => void) {
    this.g = scene.add.graphics().setDepth(depth).setBlendMode(Phaser.BlendModes.ADD);
    layer.add(this.g);
    this.onStar = onStar;
  }

  light(spot: TreeSpot, reduced: boolean) {
    this.spot = spot;
    this.t = reduced ? STAR_AT + RING : 0;
    this.starred = reduced;
  }

  update(dt: number, time: number) {
    if (!this.spot || this.t < 0) return;
    this.t += dt;
    this.paint(this.spot, time);
    leanGraphics(this.g);
  }

  private paint(spot: TreeSpot, time: number) {
    const g = this.g;
    g.clear();
    spot.bulbs.forEach((b, i) => {
      const k = Phaser.Math.Clamp((this.t - (11 - b.row) * ROW_STEP) / BULB_FADE, 0, 1);
      if (k <= 0) return;
      const twinkle = 0.7 + 0.3 * Math.sin(time * 6 + i * 2.3);
      g.fillStyle(b.color, 0.3 * k * twinkle);
      g.fillCircle(b.x, b.y, 17);
      g.fillStyle(b.color, 0.9 * k);
      g.fillCircle(b.x, b.y, 7);
      g.fillStyle(0xffffff, 0.55 * k);
      g.fillCircle(b.x - 2, b.y - 2, 3);
    });
    const s = this.t - STAR_AT;
    if (s < 0) return;
    if (!this.starred) {
      this.starred = true;
      this.onStar();
    }
    const { x, y } = spot.star;
    const grow = Phaser.Math.Easing.Back.Out(Math.min(1, s / 0.3));
    g.fillStyle(GLOW, (0.28 + 0.08 * Math.sin(time * 5)) * Math.min(1, s / 0.3));
    g.fillCircle(x, y, 60 + 30 * grow);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + time * 0.6;
      const len = (i % 2 ? 46 : 74) * grow * (0.9 + 0.1 * Math.sin(time * 4 + i));
      g.lineStyle(i % 2 ? 4 : 6, i % 2 ? SPARK : GOLD, 0.55);
      g.lineBetween(x + Math.cos(a) * 34, y + Math.sin(a) * 34, x + Math.cos(a) * (34 + len), y + Math.sin(a) * (34 + len));
    }
    if (s < RING) {
      const u = s / RING;
      g.lineStyle(8 * (1 - u), SPARK, 1 - u);
      g.strokeCircle(x, y, 30 + 230 * Phaser.Math.Easing.Cubic.Out(u));
    }
    if (s < FLASH) {
      g.fillStyle(0xffffff, 0.8 * (1 - s / FLASH));
      g.fillCircle(x, y, 64);
    }
  }

  clear() {
    this.t = -1;
    this.spot = null;
    this.g.clear();
  }

  destroy() {
    this.g.destroy();
  }
}
