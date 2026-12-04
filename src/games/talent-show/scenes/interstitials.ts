import * as Phaser from "phaser";
import { cartoonText, fitText } from "@/games/kit/ui";
import { JURY_ART } from "./figure";
import type { Layout } from "./layout";
import { CSS, HEX } from "@/games/kit/colors";

export type AdId = "pudding" | "gnome" | "earplugs" | "antenna";
export type AdText = { product: string; line: string };

type Fonts = { display: string; body: string };
type AdLook = { art: string; crop: number | null; colors: [number, number] };

export const AD_ORDER: AdId[] = ["pudding", "gnome", "earplugs", "antenna"];

const AD_LOOK: Record<AdId, AdLook> = {
  pudding: { art: "jury-lunch-happy", crop: JURY_ART.lunch.crop / JURY_ART.lunch.h, colors: [HEX.sun, HEX.tangerine] },
  gnome: { art: "jury-arlindo-happy", crop: null, colors: [HEX.mint, HEX.sky] },
  earplugs: { art: "jury-inspector-nod", crop: JURY_ART.inspector.crop / JURY_ART.inspector.h, colors: [HEX.plum300, HEX.bubblegum] },
  antenna: { art: "host-happy", crop: null, colors: [HEX.sky, HEX.sun] },
};

const BUMPER_MS = 2400;
const BUMPER_STILL_MS = 1700;
const SLIDE_MS = 360;

function region(L: Layout) {
  const top = L.title.y + L.title.size * 1.4;
  const bottom = L.stage.front - 12;
  return { top, bottom, mid: (top + bottom) / 2, h: bottom - top };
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
  g.fillStyle(HEX.ink, 1).fillRoundedRect(-w / 2 + 4, -h / 2 + 5, w, h, h / 2);
  g.fillStyle(fill, 1).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  g.lineStyle(4, HEX.ink, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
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
  private readonly art: Phaser.GameObjects.Image;
  private readonly product: Phaser.GameObjects.Text;
  private readonly line: Phaser.GameObjects.Text;
  private readonly tagBg: Phaser.GameObjects.Graphics;
  private readonly tag: Phaser.GameObjects.Text;
  private readonly backBg: Phaser.GameObjects.Graphics;
  private readonly back: Phaser.GameObjects.Text;
  private readonly flash: Phaser.GameObjects.Rectangle;
  private turn = Math.floor(Math.random() * AD_ORDER.length);

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly L: Layout,
    fonts: Fonts,
    private readonly still: boolean,
  ) {
    this.frame = scene.add.graphics();
    this.burst = scene.add.graphics();
    this.art = scene.add.image(0, 0, AD_LOOK.pudding.art).setOrigin(0.5, 1);
    this.product = cartoonText(scene, 0, 0, "", { size: L.text.cardTitle, color: CSS.cream, font: fonts.display, stroke: 0.16 }).setOrigin(0.5);
    this.line = scene.add.text(0, 0, "", { fontFamily: fonts.body, fontStyle: "700", fontSize: `${L.text.cardBody + 2}px`, color: CSS.ink, align: "center" }).setOrigin(0.5, 0);
    this.tagBg = scene.add.graphics();
    this.tag = cartoonText(scene, 0, 0, "", { size: L.text.cardSmall, color: CSS.cream, font: fonts.display, stroke: 0.2, shadow: false }).setOrigin(0.5);
    this.backBg = scene.add.graphics();
    this.back = cartoonText(scene, 0, 0, "", { size: L.text.cardSmall, color: CSS.ink, font: fonts.display, stroke: 0, shadow: false }).setOrigin(0.5);
    this.flash = scene.add.rectangle(0, 0, 10, 10, 0xffffff, 1).setOrigin(0, 0).setVisible(false);
    this.root = scene.add.container(0, 0, [this.frame, this.burst, this.art, this.product, this.line, this.tagBg, this.tag, this.backBg, this.back, this.flash]).setDepth(28).setVisible(false);
  }

  show(id: AdId, text: AdText, tag: string, back: string) {
    const L = this.L;
    const look = AD_LOOK[id];
    const r = region(L);
    const pad = 24;
    const x = pad;
    const y = r.top - 10;
    const w = L.W - pad * 2;
    const h = r.bottom - y;
    const g = this.frame;
    g.clear();
    g.fillStyle(HEX.ink, 1).fillRoundedRect(x + 8, y + 10, w, h, 40);
    g.fillStyle(look.colors[0], 1).fillRoundedRect(x, y, w, h, 40);
    const stacked = w / h < 1.35;
    const artBox = stacked ? { cx: L.W / 2, bottom: y + h * 0.56, h: h * 0.42 } : { cx: x + w * 0.3, bottom: y + h - 18, h: h * 0.82 };
    this.burst.clearMask(true);
    rays(this.burst, Math.max(w, h), 20, look.colors[1], 0.45);
    this.burst.setPosition(artBox.cx, artBox.bottom - artBox.h * 0.5);
    const shape = this.scene.make.graphics({}, false).fillRoundedRect(x, y, w, h, 40);
    this.burst.setMask(this.burst.createGeometryMask(shape));
    g.lineStyle(8, HEX.ink, 1).strokeRoundedRect(x, y, w, h, 40);
    this.art.setTexture(look.art).setCrop();
    const full = this.art.height;
    const cropped = look.crop === null ? full : Math.round(full * look.crop);
    if (look.crop !== null) this.art.setCrop(0, 0, this.art.width, cropped);
    const scale = artBox.h / cropped;
    this.art.setScale(scale).setOrigin(0.5, cropped / full).setPosition(artBox.cx, artBox.bottom);
    const textX = stacked ? L.W / 2 : x + w * 0.68;
    const textW = stacked ? w - 80 : w * 0.56;
    this.product.setText(text.product.toUpperCase());
    fitText(this.product, textW, L.text.cardTitle, 30);
    this.line.setText(text.line).setWordWrapWidth(textW);
    const blockH = this.product.height + 14 + this.line.height;
    const top = stacked ? artBox.bottom + 22 : y + h / 2 - blockH / 2;
    this.product.setPosition(textX, top + this.product.height / 2);
    this.line.setPosition(textX, top + this.product.height + 14);
    this.tag.setText(tag.toUpperCase());
    const th = Math.round(L.text.cardSmall * 1.55);
    pill(this.tagBg, this.tag.width + 40, th, HEX.tomato);
    const tx = x + 30 + (this.tag.width + 40) / 2;
    this.tagBg.setPosition(tx, y + 30 + th / 2);
    this.tag.setPosition(tx, y + 30 + th / 2);
    this.back.setText(back.toUpperCase());
    pill(this.backBg, this.back.width + 40, th, HEX.cream);
    const bx = x + w - 30 - (this.back.width + 40) / 2;
    const by = stacked ? y + 30 + th / 2 + th + 12 : y + h - 30 - th / 2;
    this.backBg.setPosition(bx, by);
    this.back.setPosition(bx, by);
    this.flash.setPosition(x, y).setSize(w, h).setVisible(!this.still).setAlpha(1);
    this.root.setVisible(true).setAlpha(1);
    this.scene.tweens.killTweensOf([this.flash, this.art]);
    if (!this.still) {
      this.scene.tweens.add({ targets: this.flash, alpha: 0, duration: 220, ease: "Quad.easeOut", onComplete: () => this.flash.setVisible(false) });
      this.scene.tweens.add({ targets: this.art, angle: { from: -4, to: 4 }, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }
  }

  next(): AdId {
    const id = AD_ORDER[this.turn % AD_ORDER.length];
    this.turn += 1;
    return id;
  }

  update() {
    if (this.root.visible && !this.still) this.burst.rotation += 0.003;
  }

  hide() {
    if (!this.root.visible) return;
    this.scene.tweens.killTweensOf([this.flash, this.art]);
    this.art.setAngle(0);
    this.burst.clearMask(true);
    this.root.setVisible(false);
  }
}
