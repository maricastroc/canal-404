import * as Phaser from "phaser";
import { Typewriter, bobMore, portraitDisc, ruledLines } from "@/games/kit/dialog";
import { plate, type Fonts } from "@/games/kit/ui";
import { BrunoView } from "./actors";
import type { Box } from "./fx";
import { iconKey } from "./icons";
import type { Layout } from "./layout";
import { CSS, HEX } from "@/games/kit/colors";
const SCENE_WEIGHT = 0.12;

function overlap(a: Box, b: Box) {
  const ow = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const oh = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return ow > 0 && oh > 0 ? ow * oh : 0;
}

export function placeStory(bounds: Box, w: number, h: number, margin: number, avoid: Box[], scene: Box | null, tag = 0) {
  const xs = [bounds.x + (bounds.w - w) / 2, bounds.x + margin, bounds.x + bounds.w - w - margin];
  const ys = [bounds.y + bounds.h - h - margin * 0.66, bounds.y + margin * 1.25];
  let best = { x: xs[0], y: ys[0], covered: 0 };
  let bestScore = Infinity;
  ys.forEach((y, j) => {
    xs.forEach((x, i) => {
      const box = { x, y: y - tag, w, h: h + tag };
      let covered = 0;
      for (const a of avoid) covered += overlap(box, a);
      const score = (i + j * 2) * 10 + covered + (scene ? overlap(box, scene) * SCENE_WEIGHT : 0);
      if (score < bestScore) {
        bestScore = score;
        best = { x, y, covered };
      }
    });
  });
  return best;
}

export class StoryBox {
  private root: Phaser.GameObjects.Container;
  private panel: Phaser.GameObjects.Graphics;
  private text: Phaser.GameObjects.Text;
  private more: Phaser.GameObjects.Image;
  private nameTag: Phaser.GameObjects.Container;
  private portrait: Phaser.GameObjects.Container;
  private maskShape: Phaser.GameObjects.Graphics;
  private bruno: BrunoView;
  private writer: Typewriter;
  private moreAt = { x: 0, y: 0 };
  private k: number;
  open = false;

  constructor(
    private scene: Phaser.Scene,
    private layout: Layout,
    private fonts: Fonts,
    private art: boolean,
    private name: string,
    private calm: boolean,
    private announce: (text: string) => void,
    private onClose: () => void = () => undefined,
  ) {
    const round = fonts.round ?? fonts.body;
    const k = layout.ui;
    this.k = k;
    const size = layout.kind === "full" ? Math.round(Math.min(36, Math.max(26, layout.tile * 0.3))) : Math.round(15.5 * layout.unit);
    this.panel = scene.add.graphics();
    this.text = scene.add.text(0, 0, "", { fontFamily: round, fontSize: `${size}px`, fontStyle: "600", color: CSS.ink, lineSpacing: 10 * k, padding: { x: 2, y: 4 } });
    this.more = scene.add.image(0, 0, iconKey("more")).setDisplaySize(32 * k, 32 * k);
    const tagText = scene.add.text(20 * k, -3 * k, name.toUpperCase(), { fontFamily: fonts.display, fontSize: `${Math.round(26 * k)}px`, color: CSS.ink, padding: { x: 4, y: 4 } }).setOrigin(0, 0.5);
    const tagW = tagText.width + 40 * k;
    const tagBg = scene.add.graphics();
    plate(tagBg, 0, -26 * k, tagW, 44 * k, { tier: "chip", k, radius: 12 * k, fill: HEX.sky });
    this.nameTag = scene.add.container(0, 0, [tagBg, tagText]);
    this.bruno = new BrunoView(scene, 150, art);
    this.bruno.setFacing(2);
    this.bruno.setMood("sneak");
    this.portrait = scene.add.container(0, 0, [this.bruno.container]);
    this.maskShape = scene.make.graphics({}, false);
    this.portrait.setMask(this.maskShape.createGeometryMask());
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.maskShape.destroy());
    this.root = scene.add.container(0, 0, [this.panel, this.portrait, this.nameTag, this.text, this.more]).setDepth(70).setVisible(false);
    this.writer = new Typewriter(scene, this.text, calm, () => bobMore(scene, this.more, this.moreAt.x, this.moreAt.y, this.k, calm));
  }

  show(line: string, avoid: Box[] = [], scene: Box | null = null) {
    const k = this.k;
    const b = this.layout.kind === "full" ? this.layout.frame : this.layout.map;
    const phone = this.layout.kind !== "full";
    const w = Math.min(b.w - 48 * k, 880 * k);
    const portraitR = phone ? Math.min(60 * k, w * 0.12) : 60 * k;
    const pk = portraitR / 60;
    const left = portraitR * 2 + 56 * k;
    const right = phone ? 44 * k : 70 * k;
    this.text.setWordWrapWidth(w - left - right).setText(line);
    const h = Math.max(portraitR * 2 + 44 * k, this.text.height + 66 * k);
    const best = placeStory(b, w, h, 24 * k, avoid, scene, 28 * k);
    const x = Math.round(best.x);
    const y = Math.round(best.y);
    const g = this.panel;
    g.clear();
    plate(g, x, y, w, h, { tier: "card", k });
    const lines = Math.max(1, this.text.getWrappedText().length);
    const m = this.text.style.getTextMetrics();
    const lineH = m.fontSize + 10 * k;
    const top = y + Math.round((h - (lines * lineH - 10 * k)) / 2) - 4 * k;
    ruledLines(g, x + left - 6 * k, top + 10 * k + m.ascent, w - left - (right - 20 * k), lineH, lines, k);
    const cx = x + 30 * k + portraitR;
    const cy = y + h / 2;
    portraitDisc(g, this.maskShape, cx, cy, portraitR, HEX.sky, k);
    if (this.art) this.bruno.container.setPosition(cx, cy + 128 * pk).setScale(1.25 * pk);
    else this.bruno.container.setPosition(cx, cy + 34 * pk).setScale(1.55 * pk);
    this.nameTag.setPosition(x + left - 10 * k, y - 2 * k);
    this.text.setPosition(x + left, top).setText("");
    this.scene.tweens.killTweensOf(this.more);
    this.more.setVisible(false);
    this.moreAt = { x: x + w - (right - 30 * k), y: y + h - 34 * k };
    this.open = true;
    this.announce(`${this.name}: ${line}`);
    this.root.setVisible(true).setAlpha(0).setY(this.calm ? 0 : 24 * k);
    this.scene.tweens.add({ targets: this.root, alpha: 1, y: 0, duration: 180, ease: "Quad.easeOut" });
    this.writer.start(line);
  }

  advance() {
    if (!this.open) return false;
    if (this.writer.typing) {
      this.writer.finish();
      return true;
    }
    this.close();
    return true;
  }

  close() {
    if (!this.open) return;
    this.open = false;
    this.onClose();
    this.writer.stop();
    this.scene.tweens.add({ targets: this.root, alpha: 0, y: this.calm ? 0 : 16 * this.k, duration: 160, onComplete: () => this.root.setVisible(false) });
  }
}
