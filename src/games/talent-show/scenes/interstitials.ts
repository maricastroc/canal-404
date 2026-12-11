import * as Phaser from "phaser";
import { cartoonText, fitText, plate } from "@/games/kit/ui";
import { AD_BOX } from "./figure";
import type { Layout } from "./layout";
import { CSS, HEX } from "@/games/kit/colors";

export type AdId = "pudding" | "gnome" | "earplugs" | "antenna";
export type AdText = { product: string; line: string };

type Fonts = { display: string; body: string };

export const AD_ORDER: AdId[] = ["pudding", "gnome", "earplugs", "antenna"];

export function adKeys(id: AdId) {
  return [`ad-${id}`, `ad-${id}-front`];
}

const AD_COLORS: Record<AdId, [number, number]> = {
  pudding: [HEX.sun, HEX.tangerine],
  gnome: [HEX.mint, HEX.sky],
  earplugs: [HEX.plum300, HEX.bubblegum],
  antenna: [HEX.sky, HEX.sun],
};

const AD_RADIUS = 40;
const AD_STACK_RATIO = 1.4;
const AD_MAX_SCALE = 1.4;
const AD_SHOWN = AD_BOX.h - AD_BOX.bleed - AD_BOX.top;
const AD_FACE_Y = 120;
const AD_GAP = 8;
const SIDE_VALANCE = 52;
const VALANCE_DROP = 30;

const BUMPER_MS = 2400;
const BUMPER_STILL_MS = 1700;
const SLIDE_MS = 360;

function region(L: Layout) {
  const top = L.ceiling + L.title.size * 0.4;
  const bottom = L.stage.front - 12;
  return { top, bottom, mid: (top + bottom) / 2, h: bottom - top };
}

function adRegion(L: Layout) {
  const { art } = L;
  const valance = Math.max(art.valance * (SIDE_VALANCE + VALANCE_DROP), art.y + (L.valance + VALANCE_DROP) * art.k);
  return { top: valance + AD_GAP, bottom: L.stage.front - 12 };
}

function rays(g: Phaser.GameObjects.Graphics, radius: number, count: number, color: number, alpha: number) {
  g.clear();
  g.fillStyle(color, alpha);
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2;
    const b = a + Math.PI / count;
    g.fillTriangle(0, 0, Math.cos(a) * radius, Math.sin(a) * radius, Math.cos(b) * radius, Math.sin(b) * radius);
  }
}

function pill(g: Phaser.GameObjects.Graphics, w: number, h: number, fill: number) {
  g.clear();
  plate(g, -w / 2, -h / 2, w, h, { tier: "chip", radius: h / 2, fill });
}

export class RoundBumper {
  private readonly root: Phaser.GameObjects.Container;
  private readonly band: Phaser.GameObjects.Graphics;
  private readonly burst: Phaser.GameObjects.Graphics;
  private readonly kickerBg: Phaser.GameObjects.Graphics;
  private readonly kicker: Phaser.GameObjects.Text;
  private readonly title: Phaser.GameObjects.Text;
  private readonly sub: Phaser.GameObjects.Text;
  private until = 0;
  private outAt = 0;
  private leaving = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly L: Layout,
    fonts: Fonts,
    private readonly still: boolean,
  ) {
    const size = Math.round(L.text.cardTitle * 1.7);
    this.band = scene.add.graphics();
    this.burst = scene.add.graphics();
    this.kickerBg = scene.add.graphics();
    this.kicker = cartoonText(scene, 0, 0, "", { size: L.text.cardSmall, color: CSS.ink, font: fonts.display, stroke: 0, shadow: false }).setOrigin(0.5);
    this.title = cartoonText(scene, 0, 0, "", { size, color: CSS.sun, font: fonts.display, stroke: 0.16 }).setOrigin(0.5);
    this.sub = cartoonText(scene, 0, 0, "", { size: L.text.cardBody + 4, color: CSS.cream, font: fonts.display, stroke: 0.2, shadow: false }).setOrigin(0.5);
    this.root = scene.add.container(0, 0, [this.band, this.burst, this.kickerBg, this.kicker, this.title, this.sub]).setDepth(28).setVisible(false);
  }

  show(kicker: string, title: string, sub: string) {
    const { W } = this.L;
    const r = region(this.L);
    const h = Math.min(r.h * 0.78, Math.max(300, r.h * 0.56));
    const cx = W / 2;
    this.title.setText(title.toUpperCase());
    fitText(this.title, W - 120, Math.round(this.L.text.cardTitle * 1.7), 40);
    this.kicker.setText(kicker.toUpperCase());
    this.sub.setText(sub.toUpperCase());
    const g = this.band;
    g.clear();
    g.fillStyle(HEX.ink, 0.55).fillRect(0, r.mid - h / 2 + 10, W, h);
    g.fillStyle(HEX.plum900, 1).fillRect(0, r.mid - h / 2, W, h);
    g.fillStyle(HEX.sun, 1).fillRect(0, r.mid - h / 2, W, 14).fillRect(0, r.mid + h / 2 - 14, W, 14);
    g.lineStyle(5, HEX.ink, 1).lineBetween(0, r.mid - h / 2, W, r.mid - h / 2).lineBetween(0, r.mid + h / 2, W, r.mid + h / 2);
    g.lineBetween(0, r.mid - h / 2 + 14, W, r.mid - h / 2 + 14).lineBetween(0, r.mid + h / 2 - 14, W, r.mid + h / 2 - 14);
    this.burst.clearMask(true);
    rays(this.burst, Math.max(W, h) * 0.9, 18, HEX.plum700, 0.55);
    this.burst.setPosition(cx, r.mid).setRotation(0);
    const kh = Math.round(this.L.text.cardSmall * 1.5);
    const titleY = r.mid + h * 0.02;
    this.kicker.setPosition(cx, titleY - this.title.height / 2 - kh * 0.7);
    pill(this.kickerBg, this.kicker.width + 40, kh, HEX.mint);
    this.kickerBg.setPosition(cx, this.kicker.y);
    this.title.setPosition(cx, titleY).setScale(1);
    this.sub.setPosition(cx, titleY + this.title.height / 2 + this.sub.height * 0.45);
    const mask = this.burst.createGeometryMask(this.scene.make.graphics({}, false).fillRect(0, r.mid - h / 2 + 14, W, h - 28));
    this.burst.setMask(mask);
    const now = performance.now();
    const ms = this.still ? BUMPER_STILL_MS : BUMPER_MS;
    this.until = now + ms;
    this.outAt = now + ms - SLIDE_MS;
    this.leaving = false;
    this.scene.tweens.killTweensOf([this.root, this.title]);
    this.root.setVisible(true).setAlpha(1).setX(0);
    if (!this.still) {
      this.root.setX(-W);
      this.scene.tweens.add({ targets: this.root, x: 0, duration: SLIDE_MS, ease: "Back.easeOut" });
      this.scene.tweens.add({ targets: this.title, scale: { from: 0.55, to: 1 }, duration: 420, delay: 140, ease: "Back.easeOut" });
    }
    return ms;
  }

  update(now: number) {
    if (!this.root.visible) return;
    if (!this.still) this.burst.rotation += 0.004;
    if (!this.still && !this.leaving && now >= this.outAt) {
      this.leaving = true;
      this.scene.tweens.add({ targets: this.root, x: this.L.W, duration: SLIDE_MS - 40, ease: "Cubic.easeIn" });
    }
  }

  done(now: number) {
    return this.root.visible && now >= this.until;
  }

  hide() {
    this.scene.tweens.killTweensOf([this.root, this.title]);
    this.burst.clearMask(true);
    this.root.setVisible(false);
  }
}

export class CommercialBreak {
  private readonly root: Phaser.GameObjects.Container;
  private readonly frame: Phaser.GameObjects.Graphics;
  private readonly burst: Phaser.GameObjects.Graphics;
  private readonly presenter: Phaser.GameObjects.Image;
  private readonly counter: Phaser.GameObjects.Image;
  private readonly edge: Phaser.GameObjects.Graphics;
  private readonly product: Phaser.GameObjects.Text;
  private readonly line: Phaser.GameObjects.Text;
  private readonly tagBg: Phaser.GameObjects.Graphics;
  private readonly tag: Phaser.GameObjects.Text;
  private readonly backBg: Phaser.GameObjects.Graphics;
  private readonly back: Phaser.GameObjects.Text;
  private readonly flash: Phaser.GameObjects.Rectangle;
  private shape: Phaser.GameObjects.Graphics | null = null;
  private mask: Phaser.Display.Masks.GeometryMask | null = null;
  private turn: number;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly L: Layout,
    fonts: Fonts,
    private readonly still: boolean,
    firstTurn: number,
  ) {
    this.turn = firstTurn;
    const [presenter, counter] = adKeys(AD_ORDER[firstTurn % AD_ORDER.length]);
    this.frame = scene.add.graphics();
    this.burst = scene.add.graphics();
    this.presenter = scene.add.image(0, 0, presenter).setOrigin(0.5, AD_BOX.counter / AD_BOX.h);
    this.counter = scene.add.image(0, 0, counter).setOrigin(0.5, 1);
    this.edge = scene.add.graphics();
    this.product = cartoonText(scene, 0, 0, "", { size: L.text.cardTitle, color: CSS.cream, font: fonts.display, stroke: 0.16, align: "center" }).setOrigin(0.5);
    this.line = scene.add.text(0, 0, "", { fontFamily: fonts.body, fontStyle: "700", fontSize: `${L.text.cardBody + 2}px`, color: CSS.ink, align: "center" }).setOrigin(0.5, 0);
    this.tagBg = scene.add.graphics();
    this.tag = cartoonText(scene, 0, 0, "", { size: L.text.cardSmall, color: CSS.cream, font: fonts.display, stroke: 0.2, shadow: false }).setOrigin(0.5);
    this.backBg = scene.add.graphics();
    this.back = cartoonText(scene, 0, 0, "", { size: L.text.cardSmall, color: CSS.ink, font: fonts.display, stroke: 0, shadow: false }).setOrigin(0.5);
    this.flash = scene.add.rectangle(0, 0, 10, 10, 0xffffff, 1).setOrigin(0, 0).setVisible(false);
    this.root = scene.add
      .container(0, 0, [this.frame, this.burst, this.presenter, this.counter, this.edge, this.product, this.line, this.tagBg, this.tag, this.backBg, this.back, this.flash])
      .setDepth(28)
      .setVisible(false);
  }

  private setText(text: AdText, width: number) {
    const base = this.L.text.cardTitle;
    this.product.setText(text.product.toUpperCase()).setWordWrapWidth(null);
    fitText(this.product, width, base, Math.round(base * 0.72));
    if (this.product.width > width) {
      this.product.setWordWrapWidth(width);
      fitText(this.product, width, Math.round(base * 0.86), 30);
    }
    this.line.setText(text.line).setWordWrapWidth(width);
    return this.product.height + 14 + this.line.height;
  }

  private placeText(cx: number, top: number) {
    this.product.setPosition(cx, top + this.product.height / 2);
    this.line.setPosition(cx, top + this.product.height + 14);
  }

  show(id: AdId, text: AdText, tag: string, back: string) {
    const L = this.L;
    const colors = AD_COLORS[id];
    const r = adRegion(L);
    const pad = 24;
    const x = pad;
    const y = r.top;
    const w = L.W - pad * 2;
    const h = r.bottom - y;
    const g = this.frame;
    g.clear();
    g.fillStyle(HEX.ink, 1).fillRoundedRect(x + 8, y + 10, w, h, AD_RADIUS);
    g.fillStyle(colors[0], 1).fillRoundedRect(x, y, w, h, AD_RADIUS);
    this.edge.clear().lineStyle(8, HEX.ink, 1).strokeRoundedRect(x, y, w, h, AD_RADIUS);

    this.tag.setText(tag.toUpperCase());
    const th = Math.round(L.text.cardSmall * 1.55);
    const tw = this.tag.width + 40;
    pill(this.tagBg, tw, th, HEX.tomato);
    const tx = x + 30 + tw / 2;
    const ty = y + 30 + th / 2;
    this.tagBg.setPosition(tx, ty);
    this.tag.setPosition(tx, ty);
    this.back.setText(back.toUpperCase());
    const bw = this.back.width + 40;
    pill(this.backBg, bw, th, HEX.cream);

    const stacked = w / h < AD_STACK_RATIO;
    const bx = x + w - 30 - bw / 2;
    const by = stacked ? ty : y + h - 30 - th / 2;
    this.backBg.setPosition(bx, by);
    this.back.setPosition(bx, by);

    let scale: number;
    let artX: number;
    if (stacked) {
      const textTop = y + 30 + th + 20;
      const blockH = this.setText(text, w - 80);
      this.placeText(L.W / 2, textTop);
      const artTop = textTop + blockH + 12;
      scale = Math.min((y + h - artTop) / AD_SHOWN, (w * 0.9) / AD_BOX.w, AD_MAX_SCALE);
      artX = L.W / 2;
    } else {
      scale = Math.min((h - 28) / AD_SHOWN, (w * 0.44) / AD_BOX.w, AD_MAX_SCALE);
      const roomy = w - AD_BOX.w * scale > 900;
      if (!roomy) scale = Math.min((h - 40 - th) / AD_SHOWN, (w * 0.5) / AD_BOX.w, AD_MAX_SCALE);
      const artW = AD_BOX.w * scale;
      artX = x + (roomy ? w * 0.3 : 30 + artW / 2);
      const textLeft = Math.max(x + w * 0.4, artX + artW / 2 + 20);
      const textRight = x + w - 40;
      const blockH = this.setText(text, textRight - textLeft);
      this.placeText((textLeft + textRight) / 2, y + h / 2 - blockH / 2);
    }
    const artBottom = y + h + AD_BOX.bleed * scale;
    const counterY = artBottom - (AD_BOX.h - AD_BOX.counter) * scale;
    this.presenter.setTexture(`ad-${id}`).setScale(scale / 2).setPosition(artX, counterY);
    this.counter.setTexture(`ad-${id}-front`).setScale(scale / 2).setPosition(artX, artBottom);

    this.clearMasks();
    this.shape = this.scene.make.graphics({}, false).fillRoundedRect(x, y, w, h, AD_RADIUS);
    const mask = this.shape.createGeometryMask();
    this.mask = mask;
    rays(this.burst, Math.max(w, h), 20, colors[1], 0.45);
    this.burst.setPosition(artX, artBottom - (AD_BOX.h - AD_FACE_Y) * scale).setRotation(0);
    for (const item of [this.burst, this.presenter, this.counter]) item.setMask(mask);

    this.flash.setPosition(x, y).setSize(w, h).setVisible(!this.still).setAlpha(1);
    this.root.setVisible(true).setAlpha(1);
    this.scene.tweens.killTweensOf([this.flash, this.presenter]);
    if (!this.still) {
      this.scene.tweens.add({ targets: this.flash, alpha: 0, duration: 220, ease: "Quad.easeOut", onComplete: () => this.flash.setVisible(false) });
      this.scene.tweens.add({ targets: this.presenter, scaleY: (scale / 2) * 1.035, scaleX: (scale / 2) * 0.99, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }
  }

  next(): AdId {
    const id = AD_ORDER[this.turn % AD_ORDER.length];
    this.turn += 1;
    return id;
  }

  upcoming(): AdId {
    return AD_ORDER[this.turn % AD_ORDER.length];
  }

  update() {
    if (this.root.visible && !this.still) this.burst.rotation += 0.003;
  }

  private clearMasks() {
    for (const item of [this.burst, this.presenter, this.counter]) item.clearMask();
    this.mask?.destroy();
    this.shape?.destroy();
    this.mask = null;
    this.shape = null;
  }

  hide() {
    if (!this.root.visible) return;
    this.scene.tweens.killTweensOf([this.flash, this.presenter]);
    this.clearMasks();
    this.root.setVisible(false);
  }
}
