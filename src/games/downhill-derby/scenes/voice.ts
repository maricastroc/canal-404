import * as Phaser from "phaser";
import { BALLOON_FONT, speechBalloon } from "../../kit/ui";
import type { CartId } from "../sim/carts";
import { CSS } from "@/games/kit/colors";
import { leanGraphics } from "./leanGraphics";

type Bubble = { who: CartId; root: Phaser.GameObjects.Container; g: Phaser.GameObjects.Graphics; label: Phaser.GameObjects.Text; w: number; h: number; shift: number; age: number; box: Phaser.Geom.Rectangle };

export type VoiceBounds = { left: number; right: number };

const LIFE = 1.9;
const POP = 0.16;
const FADE = 0.3;
const GAP = 1.2;
const COOLDOWN = 5;
const PAD_X = 16;
const PAD_Y = 8;
const TAIL = 14;
const FONT = 30;

export class RivalVoice {
  private readonly scene: Phaser.Scene;
  private readonly layer: Phaser.GameObjects.Layer;
  private readonly font: string;
  private bubbles: Bubble[] = [];
  private readonly last = new Map<CartId, number>();
  private readonly said = new Set<string>();
  private clock = 0;
  private quiet = 0;

  constructor(scene: Phaser.Scene, layer: Phaser.GameObjects.Layer, font: string) {
    this.scene = scene;
    this.layer = layer;
    this.font = font;
  }

  say(who: CartId, text: string, urgent = false) {
    const recent = this.clock - (this.last.get(who) ?? -Infinity) < COOLDOWN;
    const line = `${who}:${text}`;
    if (!urgent && (this.quiet > 0 || recent || this.said.has(line))) return false;
    this.said.add(line);
    this.drop(who);
    const label = this.scene.add.text(0, 0, text, { fontFamily: this.font, fontSize: `${FONT}px`, color: CSS.ink }).setOrigin(0.5, 1);
    const w = label.width + PAD_X * 2;
    const h = label.height + PAD_Y * 2;
    const g = this.scene.add.graphics();
    label.setPosition(0, -TAIL - PAD_Y);
    const root = this.scene.add.container(0, 0, [g, label]).setDepth(8.4).setVisible(false);
    this.layer.add(root);
    const bubble: Bubble = { who, root, g, label, w, h, shift: NaN, age: 0, box: new Phaser.Geom.Rectangle() };
    this.shift(bubble, 0);
    this.bubbles.push(bubble);
    this.last.set(who, this.clock);
    this.quiet = GAP;
    return true;
  }

  speaking(who: CartId) {
    return this.bubbles.some((b) => b.who === who && b.root.visible);
  }

  update(dt: number, spots: ReadonlyMap<CartId, { x: number; y: number }>, scale: number, bounds: VoiceBounds, avoid: readonly Phaser.Geom.Rectangle[] = []) {
    this.clock += dt;
    this.quiet = Math.max(0, this.quiet - dt);
    const placed: Phaser.Geom.Rectangle[] = [];
    for (let i = this.bubbles.length - 1; i >= 0; i -= 1) {
      const b = this.bubbles[i];
      b.age += dt;
      const spot = spots.get(b.who);
      if (!spot || b.age >= LIFE) {
        b.age = LIFE;
        continue;
      }
      const k = Math.min(1, b.age / POP);
      const pop = 0.7 + 0.3 * Phaser.Math.Easing.Back.Out(k);
      const size = scale * pop;
      const half = (b.w / 2 + 4) * size;
      const reach = Math.max(0, b.w / 2 - TAIL - 12);
      const shift = spot.x < bounds.left + half ? bounds.left + half - spot.x : spot.x > bounds.right - half ? bounds.right - half - spot.x : 0;
      const room = bounds.right - bounds.left >= half * 2;
      if (!room || Math.abs(shift) / size > reach) {
        b.root.setVisible(false);
        continue;
      }
      this.shift(b, shift / size);
      b.box.setTo(spot.x + (b.shift - b.w / 2) * size, spot.y - (b.h + TAIL) * size, b.w * size, (b.h + TAIL) * size);
      const hit = (r: Phaser.Geom.Rectangle) => Phaser.Geom.Intersects.RectangleToRectangle(r, b.box);
      if (avoid.some(hit) || placed.some(hit)) {
        b.root.setVisible(false);
        continue;
      }
      placed.push(b.box);
      b.root.setVisible(true).setPosition(spot.x, spot.y).setScale(size).setAlpha(Math.min(1, (LIFE - b.age) / FADE));
    }
    for (const b of this.bubbles) if (b.age >= LIFE) b.root.destroy();
    this.bubbles = this.bubbles.filter((b) => b.age < LIFE);
  }

  clear() {
    for (const b of this.bubbles) b.root.destroy();
    this.bubbles = [];
    this.last.clear();
    this.said.clear();
    this.quiet = 0;
  }

  private shift(b: Bubble, x: number) {
    if (Math.abs(x - b.shift) < 0.5) return;
    b.shift = x;
    b.label.setX(x);
    b.g.clear();
    speechBalloon(b.g, x - b.w / 2, -TAIL - b.h, b.w, b.h, { x: 0, y: 0 }, { k: FONT / BALLOON_FONT });
    leanGraphics(b.g);
  }

  private drop(who: CartId) {
    for (const b of this.bubbles) if (b.who === who) b.root.destroy();
    this.bubbles = this.bubbles.filter((b) => b.who !== who);
  }
}
