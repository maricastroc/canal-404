import * as Phaser from "phaser";
import { HEX } from "./colors";

const TYPE = { cps: 48, tick: 16, blip: 3 };
const PORTRAIT = { shadowX: 6, shadowY: 8, grow: 4, ring: 6, inset: 3 };
const RULE = { color: 0xe2cc9f, alpha: 0.75, h: 3 };
const BOB = { rise: 6, ms: 420 };

export class Typewriter {
  private full = "";
  private shown = 0;
  private from = 0;
  private blip: (() => void) | null = null;
  private timer?: Phaser.Time.TimerEvent;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly text: Phaser.GameObjects.Text,
    private readonly reduced: boolean,
    private readonly onDone: () => void = () => undefined,
  ) {}

  get typing() {
    return Boolean(this.timer);
  }

  start(full: string, blip: (() => void) | null = null) {
    this.stop();
    this.full = full;
    this.blip = blip;
    if (this.reduced) {
      this.finish();
      return;
    }
    this.shown = 0;
    this.from = this.scene.time.now;
    this.text.setText("");
    this.timer = this.scene.time.addEvent({ delay: TYPE.tick, loop: true, callback: () => this.tick() });
  }

  finish(full = this.full) {
    this.stop();
    this.full = full;
    this.shown = full.length;
    this.text.setText(full);
    this.onDone();
  }

  stop() {
    this.timer?.remove();
    this.timer = undefined;
  }

  private tick() {
    const next = Math.min(this.full.length, Math.floor(((this.scene.time.now - this.from) * TYPE.cps) / 1000));
    if (next > this.shown) {
      if (Math.floor(this.shown / TYPE.blip) !== Math.floor(next / TYPE.blip)) this.blip?.();
      this.shown = next;
      this.text.setText(this.full.slice(0, next));
    }
    if (this.shown >= this.full.length) this.finish();
  }
}

export function portraitDisc(g: Phaser.GameObjects.Graphics, mask: Phaser.GameObjects.Graphics, cx: number, cy: number, r: number, fill: number, k = 1) {
  g.fillStyle(HEX.ink, 1);
  g.fillCircle(cx + PORTRAIT.shadowX * k, cy + PORTRAIT.shadowY * k, r + PORTRAIT.grow * k);
  g.fillStyle(fill, 1);
  g.fillCircle(cx, cy, r);
  g.lineStyle(PORTRAIT.ring * k, HEX.ink, 1);
  g.strokeCircle(cx, cy, r);
  mask.clear();
  mask.fillStyle(0xffffff, 1);
  mask.fillCircle(cx, cy, r - PORTRAIT.inset * k);
}

export function ruledLines(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, step: number, count: number, k = 1) {
  g.fillStyle(RULE.color, RULE.alpha);
  for (let i = 0; i < count; i += 1) g.fillRect(x, Math.round(y + i * step), w, RULE.h * k);
}

export function bobMore(scene: Phaser.Scene, arrow: Phaser.GameObjects.Image, x: number, y: number, k: number, reduced: boolean) {
  scene.tweens.killTweensOf(arrow);
  arrow.setPosition(x, y).setVisible(true);
  if (!reduced) scene.tweens.add({ targets: arrow, y: y + BOB.rise * k, duration: BOB.ms, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
}
