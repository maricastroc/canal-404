import * as Phaser from "phaser";
import { CSS, HEX } from "./colors";
import { cartoonText } from "./ui";

const WORD = { size: 48, pop: 170, tilt: 8, hold: 460, rise: 50, fade: 360, calm: 760, max: 2, reach: 240 };
const SCORE = { size: 32, rise: 60, life: 800, calm: 800 };
const HEADLINE = { size: 108, sub: 40, gap: 22, half: 58, subGap: 84, pop: 240, fade: 260, burst: 180, plate: 0.82, pad: 18, radius: 22 };
const TONES = { alert: 0.78, headline: 1 };

export type HeadlineTone = keyof typeof TONES;

export type HeadlineShow = { color?: string; sub?: string; hold?: number; tone?: HeadlineTone; exit?: "fade" | "burst" };

type Text = Phaser.GameObjects.Text;

type Popping = Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform & Phaser.GameObjects.Components.AlphaSingle;

export function popMotion(scene: Phaser.Scene, target: Popping, reduced: boolean) {
  if (reduced) {
    scene.time.delayedCall(WORD.calm, () => target.destroy());
    return;
  }
  const k = target.scaleX;
  target.setScale(0.3 * k);
  scene.tweens.add({ targets: target, scale: k, duration: WORD.pop, ease: "Back.easeOut" });
  scene.tweens.add({ targets: target, y: target.y - WORD.rise, alpha: 0, delay: WORD.hold, duration: WORD.fade, onComplete: () => target.destroy() });
}

export class PopWords {
  private live: Text[] = [];

  constructor(
    private scene: Phaser.Scene,
    private font: string,
    private reduced: boolean,
    private depth = 15,
  ) {}

  word(text: string, x: number, y: number, color: string, size = WORD.size) {
    const scene = this.scene;
    this.live = this.live.filter((w) => w.active);
    const near = this.live.filter((w) => Math.abs(w.x - x) < WORD.reach && Math.abs(w.y - y) < WORD.reach * 0.6);
    for (const old of near.slice(0, Math.max(0, near.length - WORD.max + 1))) this.drop(old, 90);
    const t = this.make(text, x, y, color, size);
    for (const other of this.live) {
      if (Math.abs(other.x - t.x) > (other.width + t.width) / 2 || Math.abs(other.y - y) > (other.height + t.height) / 2) continue;
      this.lift(other, y - (other.height + t.height) / 2 - 4);
    }
    this.live.push(t);
    if (!this.reduced) t.setAngle(Phaser.Math.Between(-WORD.tilt, WORD.tilt));
    popMotion(scene, t, this.reduced);
    return t;
  }

  avoid(area: { x: number; y: number; w: number; h: number }, gap: number) {
    for (const t of this.live) {
      if (!t.active || t.x + t.width / 2 < area.x || t.x - t.width / 2 > area.x + area.w) continue;
      if (t.y + t.height / 2 < area.y || t.y - t.height / 2 > area.y + area.h) continue;
      this.lift(t, area.y - t.height / 2 - gap);
    }
  }

  score(text: string, x: number, y: number, color: string, rise = SCORE.rise) {
    const t = this.make(text, x, y, color, SCORE.size);
    if (this.reduced) {
      this.scene.tweens.add({ targets: t, alpha: 0, delay: SCORE.calm, duration: 200, onComplete: () => t.destroy() });
      return t;
    }
    this.scene.tweens.add({ targets: t, y: y - rise, alpha: 0, duration: SCORE.life, ease: "Quad.easeOut", onComplete: () => t.destroy() });
    return t;
  }

  private make(text: string, x: number, y: number, color: string, size: number) {
    const t = cartoonText(this.scene, x, y, text, { size, color, font: this.font, stroke: 0.2 }).setOrigin(0.5).setDepth(this.depth);
    const view = this.scene.cameras.main.worldView;
    if (view.width > t.width) t.setX(Phaser.Math.Clamp(x, view.x + t.width / 2 + 8, view.right - t.width / 2 - 8));
    return t;
  }

  private lift(t: Text, y: number) {
    if (this.reduced) {
      this.drop(t, 0);
      return;
    }
    const tweens = this.scene.tweens;
    tweens.killTweensOf(t);
    t.setScale(1);
    tweens.add({ targets: t, y, duration: 90, ease: "Quad.easeOut" });
    tweens.add({ targets: t, alpha: 0, delay: 260, duration: 240, onComplete: () => t.destroy() });
  }

  private drop(old: Text, duration: number) {
    this.live = this.live.filter((w) => w !== old);
    this.scene.tweens.killTweensOf(old);
    if (!duration) {
      old.destroy();
      return;
    }
    this.scene.tweens.add({ targets: old, alpha: 0, duration, onComplete: () => old.destroy() });
  }
}

export class Headline {
  private title: Text;
  private sub: Text;
  private plate: Phaser.GameObjects.Graphics;
  private cx = 0;
  private y = 0;
  private scale = 1;
  private room = 1840;
  private anchor: "top" | "center" = "top";
  private tone: HeadlineTone = "alert";
  private timer?: Phaser.Time.TimerEvent;

  constructor(
    private scene: Phaser.Scene,
    font: string,
    private reduced: boolean,
    depth = 26,
  ) {
    this.plate = scene.add.graphics().setDepth(depth).setScrollFactor(0).setVisible(false);
    this.title = cartoonText(scene, 0, 0, "", { size: HEADLINE.size, color: CSS.sun, font, stroke: 0.2 }).setOrigin(0.5).setDepth(depth).setScrollFactor(0).setVisible(false);
    this.sub = cartoonText(scene, 0, 0, "", { size: HEADLINE.sub, color: CSS.paper, font, stroke: 0.2 }).setOrigin(0.5).setDepth(depth).setScrollFactor(0).setVisible(false);
  }

  place(cx: number, y: number, scale: number, room: number, anchor: "top" | "center" = "top") {
    this.cx = cx;
    this.y = y;
    this.scale = scale;
    this.room = room;
    this.anchor = anchor;
    this.arrange(false);
  }

  get visible() {
    return this.title.visible;
  }

  get objects() {
    return [this.plate, this.title, this.sub];
  }

  destroy() {
    this.timer?.remove();
    for (const part of this.objects) part.destroy();
  }

  show(text: string, opts: HeadlineShow = {}) {
    const { color = CSS.sun, sub = "", hold = 900, tone = "alert", exit = "fade" } = opts;
    const parts = [this.title, this.sub, this.plate];
    this.timer?.remove();
    this.scene.tweens.killTweensOf(parts);
    this.tone = tone;
    this.title.setText(text).setColor(color).setVisible(true).setAlpha(1);
    this.sub.setText(sub).setVisible(Boolean(sub)).setAlpha(1);
    const s = this.arrange(true);
    if (this.reduced) this.title.setScale(s);
    else {
      this.title.setScale(s * 0.3);
      this.scene.tweens.add({ targets: this.title, scale: s, duration: HEADLINE.pop, ease: "Back.easeOut" });
    }
    if (hold <= 0) return;
    this.timer = this.scene.time.delayedCall(hold, () => {
      const burst = exit === "burst" && !this.reduced;
      this.scene.tweens.add({ targets: parts, alpha: 0, duration: burst ? HEADLINE.burst : HEADLINE.fade, onComplete: () => parts.forEach((p) => p.setVisible(false)) });
      if (burst) this.scene.tweens.add({ targets: this.title, scale: s * 1.25, duration: HEADLINE.burst, ease: "Quad.easeIn" });
    });
  }

  private fit(text: Text) {
    const s = Math.min(this.scale, 1.2) * TONES[this.tone];
    return Math.min(s, this.room / Math.max(1, text.width));
  }

  private arrange(pop: boolean) {
    const s = this.fit(this.title);
    const y = this.anchor === "top" ? this.y + HEADLINE.gap + HEADLINE.half * s : this.y;
    this.title.setPosition(this.cx, y);
    if (!pop) this.title.setScale(s);
    this.sub.setScale(this.fit(this.sub)).setPosition(this.cx, y + HEADLINE.subGap * s);
    this.drawPlate(s);
    return s;
  }

  private drawPlate(s: number) {
    const g = this.plate.clear();
    if (!this.sub.visible || !this.sub.text) {
      g.setVisible(false);
      return;
    }
    const pad = HEADLINE.pad * s;
    const w = Math.max(this.title.width * s, this.sub.width * this.sub.scaleX) + pad * 4;
    const top = this.title.y - (this.title.height * s) / 2 - pad;
    const bottom = this.sub.y + (this.sub.height * this.sub.scaleY) / 2 + pad;
    g.fillStyle(HEX.ink, HEADLINE.plate).fillRoundedRect(this.cx - w / 2, top, w, bottom - top, HEADLINE.radius * s);
    g.setVisible(this.title.visible).setAlpha(this.title.alpha);
  }
}
