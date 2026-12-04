import * as Phaser from "phaser";
import type { Fonts } from "../../kit/ui";
import { glyphOffset } from "../../kit/ui";
import { FULL_FRAME, type Frame } from "../layout";
import { pinUi } from "./journal";
import { CSS, HEX } from "@/games/kit/colors";

export type DialogLine = { name: string; face: string | null; text: string; color: number; blip: () => void; label?: string };

const BOTTOM = 1044;
const MAX_W = 1400;
const MIN_W = { face: 760, plain: 620 };
const TEXT = { size: 41, line: 10 };
const PAD = { top: 40, bottom: 46, right: 96, plain: 60, face: 234 };
const PORTRAIT_R = 92;
const TEXT_PAD_Y = 4;
const DEPTH = 9000;
const NIGHT = HEX.plum800;
const MORE = { face: HEX.bubblegumDeep, plain: HEX.sun };

type Box = { x: number; y: number; w: number; h: number };

export class DialogBox {
  readonly root: Phaser.GameObjects.Container;
  private panel: Phaser.GameObjects.Graphics;
  private portraitBg: Phaser.GameObjects.Graphics;
  private portrait: Phaser.GameObjects.Image;
  private maskShape: Phaser.GameObjects.Graphics;
  private nameTag: Phaser.GameObjects.Container;
  private nameText: Phaser.GameObjects.Text;
  private nameBg: Phaser.GameObjects.Graphics;
  private text: Phaser.GameObjects.Text;
  private measure: Phaser.GameObjects.Text;
  private more: Phaser.GameObjects.Image;
  private choices: { root: Phaser.GameObjects.Container; bg: Phaser.GameObjects.Graphics; label: Phaser.GameObjects.Text; mark: Phaser.GameObjects.Image; w: number; raw: string }[] = [];
  private full = "";
  private shown = 0;
  private typing = false;
  private acc = 0;
  private resolveLine: (() => void) | null = null;
  private resolveChoice: ((i: number) => void) | null = null;
  private selected = 0;
  private blip: (() => void) | null = null;
  private narrator = false;
  private box: Box = { x: 260, y: 860, w: 1400, h: 184 };
  private line: DialogLine | null = null;
  private choiceH = 66;
  open = false;

  constructor(
    private scene: Phaser.Scene,
    private fonts: Fonts,
    private reduced: boolean,
    private onSelectSound: () => void,
    private frame: Frame = FULL_FRAME,
  ) {
    const round = fonts.round ?? fonts.body;
    this.panel = scene.add.graphics();
    this.portraitBg = scene.add.graphics();
    this.portrait = scene.add.image(0, 0, "face-deco-normal");
    this.maskShape = scene.make.graphics({}, false);
    this.maskShape.setScrollFactor(0);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.maskShape.destroy());
    this.portrait.setMask(this.maskShape.createGeometryMask());
    this.nameBg = scene.add.graphics();
    this.nameText = scene.add.text(0, 0, "", { fontFamily: fonts.display, fontSize: "30px", color: CSS.ink, padding: { x: 4, y: 4 } }).setOrigin(0, 0.5);
    this.nameTag = scene.add.container(0, 0, [this.nameBg, this.nameText]);
    const style = { fontFamily: round, fontSize: `${TEXT.size}px`, fontStyle: "600", color: CSS.ink, lineSpacing: TEXT.line, padding: { x: 2, y: TEXT_PAD_Y } };
    this.text = scene.add.text(0, 0, "", style);
    this.measure = scene.add.text(0, 0, "", { ...style, wordWrap: { width: 1000 } }).setVisible(false);
    this.more = scene.add.image(0, 0, "ui-chev-down").setDisplaySize(42, 42).setTint(MORE.face);
    this.root = scene.add
      .container(0, 0, [this.panel, this.portraitBg, this.portrait, this.nameTag, this.text, this.more])
      .setDepth(DEPTH)
      .setScrollFactor(0, 0, true)
      .setVisible(false);
    if (frame.kind === "tall") this.applySizes();
  }

  private get tall() {
    return this.frame.kind === "tall";
  }

  private applySizes() {
    const u = this.frame.unit;
    const size = (this.frame.compact ? 15.5 : 16.5) * u;
    const gap = 5 * u;
    for (const t of [this.text, this.measure]) t.setFontSize(size).setLineSpacing(gap);
    this.nameText.setFontSize(13.5 * u);
    this.more.setDisplaySize(19 * u, 19 * u);
    this.choiceH = 46 * u;
    pinUi(this.root);
  }

  layoutFrame(frame: Frame) {
    this.frame = frame;
    if (!this.tall) return;
    this.applySizes();
    if (!this.open || !this.line) return;
    const wrapped = this.layout(this.line);
    this.full = wrapped;
    this.typing = false;
    this.shown = wrapped.length;
    this.text.setText(wrapped);
    this.more.setVisible(!this.resolveChoice);
    if (this.resolveChoice) {
      const raw = this.choices.map((c) => c.raw);
      const sel = this.selected;
      for (const c of this.choices) c.root.destroy();
      this.choices = [];
      this.buildChoices(raw);
      this.selected = sel;
      this.paintChoices();
    }
  }

  private wrap(text: string, width: number) {
    this.measure.setWordWrapWidth(width);
    const lines = this.measure.getWrappedText(text).map((l) => l.trimEnd());
    let widest = 0;
    for (const l of lines) {
      this.measure.setText(l);
      widest = Math.max(widest, this.measure.width);
    }
    return { lines, widest };
  }

  private layoutTall(line: DialogLine) {
    const f = this.frame;
    const u = f.unit;
    const narrator = !line.face;
    this.narrator = narrator;
    const tag = narrator ? line.label ?? "" : line.name;
    const margin = 10 * u;
    const w = f.width - margin * 2;
    const r = (f.compact ? 28 : 31) * u;
    const left = narrator ? 18 * u : 16 * u + r * 2 + 12 * u;
    const right = 22 * u;
    const { lines } = this.wrap(line.text, w - left - right);
    this.nameText.setText(tag.toUpperCase());
    const tagW = tag ? this.nameText.width + 22 * u : 0;
    const m = this.text.getTextMetrics();
    const lineH = m.fontSize + 5 * u;
    const textH = lines.length * lineH - 5 * u + TEXT_PAD_Y * 2;
    const padTop = (tag ? 22 : 16) * u;
    const padBottom = 20 * u;
    const bottom = f.height - f.safe.bottom - 8 * u;
    const minH = Math.max(bottom - (f.deck.y + 6 * u), narrator ? 0 : r * 2 + 30 * u);
    const h = Math.max(minH, padTop + textH + padBottom);
    const textY = padTop + Math.max(0, (h - padTop - padBottom - textH) / 2);
    const box = { x: margin, y: bottom - h, w, h };
    this.box = box;
    const g = this.panel;
    g.clear();
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(box.x + 3 * u, box.y + 4 * u, w, h, 18 * u);
    g.fillStyle(narrator ? NIGHT : HEX.paper, 1);
    g.fillRoundedRect(box.x, box.y, w, h, 18 * u);
    g.lineStyle(3 * u, HEX.ink, 1);
    g.strokeRoundedRect(box.x, box.y, w, h, 18 * u);
    if (narrator) {
      g.lineStyle(1.5 * u, HEX.plum600, 1);
      g.strokeRoundedRect(box.x + 6 * u, box.y + 6 * u, w - 12 * u, h - 12 * u, 13 * u);
    }
    this.portraitBg.clear();
    this.portrait.setVisible(!narrator);
    if (!narrator) {
      const cx = box.x + 16 * u + r;
      const cy = box.y + h / 2 + (padTop - padBottom) / 2;
      const p = this.portraitBg;
      p.fillStyle(HEX.ink, 1);
      p.fillCircle(cx + 2 * u, cy + 3 * u, r + 1.5 * u);
      p.fillStyle(line.color, 1);
      p.fillCircle(cx, cy, r);
      p.lineStyle(3 * u, HEX.ink, 1);
      p.strokeCircle(cx, cy, r);
      this.maskShape.clear();
      this.maskShape.fillStyle(0xffffff, 1);
      this.maskShape.fillCircle(cx, cy, r - 1.5 * u);
      this.portrait.setTexture(line.face!);
      const tex = this.scene.textures.get(line.face!).getSourceImage() as HTMLImageElement;
      this.portrait.setScale((r * 2 - 3 * u) / Math.max(tex.width, 1)).setPosition(cx, cy + (tex.height > tex.width ? 5 * u : 0));
    }
    this.nameTag.setVisible(Boolean(tag));
    if (tag) {
      const nb = this.nameBg;
      const fill = narrator ? HEX.sun : line.color;
      const th = 24 * u;
      nb.clear();
      nb.fillStyle(HEX.ink, 1);
      nb.fillRoundedRect(2 * u, -th / 2 + 3 * u, tagW, th, 7 * u);
      nb.fillStyle(fill, 1);
      nb.fillRoundedRect(0, -th / 2, tagW, th, 7 * u);
      nb.lineStyle(2.5 * u, HEX.ink, 1);
      nb.strokeRoundedRect(0, -th / 2, tagW, th, 7 * u);
      this.nameText.setPosition(11 * u, -1 * u);
      this.nameTag.setPosition(box.x + left - 6 * u, box.y);
    }
    this.text.setPosition(box.x + left, box.y + textY).setColor(narrator ? CSS.paper : CSS.ink);
    this.more.setTint(narrator ? MORE.plain : MORE.face).setPosition(box.x + w - 18 * u, box.y + h - 16 * u);
    return lines.join("\n");
  }

  private layout(line: DialogLine) {
    if (this.tall) return this.layoutTall(line);
    const narrator = !line.face;
    this.narrator = narrator;
    const tag = narrator ? line.label ?? "" : line.name;
    const left = narrator ? PAD.plain : PAD.face;
    const maxText = MAX_W - left - PAD.right;
    const { lines, widest } = this.wrap(line.text, maxText);
    this.nameText.setText(tag.toUpperCase());
    const tagW = tag ? this.nameText.width + 40 : 0;
    const m = this.text.getTextMetrics();
    const lineH = m.fontSize + TEXT.line;
    const textH = lines.length * lineH - TEXT.line + TEXT_PAD_Y * 2;
    const w = Phaser.Math.Clamp(Math.max(left + widest + PAD.right, left + tagW + 40), narrator ? MIN_W.plain : MIN_W.face, MAX_W);
    const h = Math.max(narrator ? 150 : 176, PAD.top + textH + PAD.bottom);
    const box = { x: Math.round(960 - w / 2), y: BOTTOM - h, w, h };
    this.box = box;

    const g = this.panel;
    g.clear();
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(box.x + 8, box.y + 10, w, h, 30);
    g.fillStyle(narrator ? NIGHT : HEX.paper, 1);
    g.fillRoundedRect(box.x, box.y, w, h, 30);
    g.lineStyle(6, HEX.ink, 1);
    g.strokeRoundedRect(box.x, box.y, w, h, 30);
    if (narrator) {
      g.lineStyle(3, HEX.plum600, 1);
      g.strokeRoundedRect(box.x + 12, box.y + 12, w - 24, h - 24, 22);
    } else {
      g.fillStyle(0xe2cc9f, 0.75);
      const firstBase = box.y + PAD.top - 4 + TEXT_PAD_Y + m.ascent;
      for (let i = 0; i < lines.length; i += 1) g.fillRect(box.x + left - 6, Math.round(firstBase + i * lineH + 6), w - left - 50, 3);
    }

    this.portraitBg.clear();
    this.portrait.setVisible(!narrator);
    if (!narrator) {
      const cx = box.x + 116;
      const cy = box.y + Math.min(h / 2, 92);
      const p = this.portraitBg;
      p.fillStyle(HEX.ink, 1);
      p.fillCircle(cx + 6, cy + 8, PORTRAIT_R + 4);
      p.fillStyle(line.color, 1);
      p.fillCircle(cx, cy, PORTRAIT_R);
      p.lineStyle(7, HEX.ink, 1);
      p.strokeCircle(cx, cy, PORTRAIT_R);
      this.maskShape.clear();
      this.maskShape.fillStyle(0xffffff, 1);
      this.maskShape.fillCircle(cx, cy, PORTRAIT_R - 3);
      this.portrait.setTexture(line.face!);
      const tex = this.scene.textures.get(line.face!).getSourceImage() as HTMLImageElement;
      this.portrait.setScale((PORTRAIT_R * 2 - 6) / Math.max(tex.width, 1)).setPosition(cx, cy + (tex.height > tex.width ? 14 : 0));
    }

    this.nameTag.setVisible(Boolean(tag));
    if (tag) {
      const nb = this.nameBg;
      const fill = narrator ? HEX.sun : line.color;
      nb.clear();
      nb.fillStyle(HEX.ink, 1);
      nb.fillRoundedRect(4, -24, tagW, 50, 14);
      nb.fillStyle(fill, 1);
      nb.fillRoundedRect(0, -28, tagW, 50, 14);
      nb.lineStyle(5, HEX.ink, 1);
      nb.strokeRoundedRect(0, -28, tagW, 50, 14);
      this.nameText.setPosition(20, -3);
      this.nameTag.setPosition(box.x + left - 10, box.y - 2);
    }

    this.text
      .setPosition(box.x + left, box.y + PAD.top - 4)
      .setColor(narrator ? CSS.paper : CSS.ink);
    this.more.setTint(narrator ? MORE.plain : MORE.face).setPosition(box.x + w - 46, box.y + h - 38);
    return lines.join("\n");
  }

  show(line: DialogLine): Promise<void> {
    this.open = true;
    this.line = line;
    this.clearChoices();
    const wrapped = this.layout(line);
    this.full = wrapped;
    this.shown = 0;
    this.acc = 0;
    this.typing = !this.reduced;
    this.blip = line.blip;
    this.text.setText(this.reduced ? wrapped : "");
    if (this.reduced) this.shown = wrapped.length;
    this.more.setVisible(!this.typing);
    if (!this.root.visible) {
      this.root.setVisible(true).setAlpha(0);
      if (this.reduced) this.root.setAlpha(1);
      else {
        this.root.y = 30;
        this.scene.tweens.add({ targets: this.root, alpha: 1, y: 0, duration: 160, ease: "Quad.easeOut" });
      }
    }
    return new Promise((resolve) => {
      this.resolveLine = resolve;
    });
  }

  choose(options: string[]): Promise<number> {
    this.clearChoices();
    this.more.setVisible(false);
    this.selected = 0;
    if (this.tall) {
      this.buildChoices(options);
      this.paintChoices();
      return new Promise((resolve) => {
        this.resolveChoice = resolve;
      });
    }
    const round = this.fonts.round ?? this.fonts.body;
    const right = this.box.x + this.box.w;
    const baseY = this.box.y - 56;
    options.forEach((opt, i) => {
      const label = this.scene.add.text(0, 0, opt, { fontFamily: round, fontSize: "34px", fontStyle: "600", color: CSS.paper, padding: { x: 2, y: 4 } }).setOrigin(0, 0.5);
      const w = Math.max(400, label.width + 100);
      const bg = this.scene.add.graphics();
      const y = baseY - (options.length - 1 - i) * 82;
      label.setPosition(52, -2);
      const mark = this.scene.add.image(28, -2 - glyphOffset(label), "ui-chev-right").setDisplaySize(32, 32).setTint(HEX.ink);
      const root = this.scene.add.container(Math.min(right, 1880) - w, y, [bg, mark, label]);
      root.setScrollFactor(0, 0, true);
      this.root.add(root);
      this.choices.push({ root, bg, label, mark, w, raw: opt });
    });
    this.paintChoices();
    return new Promise((resolve) => {
      this.resolveChoice = resolve;
    });
  }

  private buildChoices(options: string[]) {
    const u = this.frame.unit;
    const h = this.choiceH;
    const gap = 7 * u;
    const round = this.fonts.round ?? this.fonts.body;
    options.forEach((opt, i) => {
      const label = this.scene.add.text(0, 0, opt, { fontFamily: round, fontSize: `${15.5 * u}px`, fontStyle: "700", color: CSS.paper, padding: { x: 1, y: 3 }, wordWrap: { width: this.box.w - 48 * u } }).setOrigin(0, 0.5);
      const bg = this.scene.add.graphics();
      const y = this.box.y - 12 * u - h / 2 - (options.length - 1 - i) * (h + gap);
      label.setPosition(20 * u, 0);
      const mark = this.scene.add.image(10 * u, -glyphOffset(label), "ui-chev-right").setDisplaySize(15 * u, 15 * u).setTint(HEX.ink);
      const root = this.scene.add.container(this.box.x, y, [bg, mark, label]);
      this.root.add(root);
      this.choices.push({ root, bg, label, mark, w: this.box.w, raw: opt });
    });
    pinUi(this.root);
  }

  choiceAt(px: number, py: number) {
    if (!this.resolveChoice) return -1;
    const half = this.choiceH / 2;
    return this.tall
      ? this.choices.findIndex((c) => px >= c.root.x && px <= c.root.x + c.w && py >= c.root.y - half - 4 && py <= c.root.y + half + 4)
      : this.choices.findIndex((c) => px >= c.root.x && px <= c.root.x + c.w && py >= c.root.y - 38 && py <= c.root.y + 32);
  }

  pointer(px: number, py: number, down: boolean) {
    if (!this.resolveChoice) {
      if (down && this.open && py > (this.tall ? this.frame.top.h : this.box.y - 40)) this.advance();
      return down && this.open;
    }
    const hit = this.choiceAt(px, py);
    if (hit >= 0 && hit !== this.selected) {
      this.selected = hit;
      this.paintChoices();
    }
    if (down && hit >= 0) this.confirmChoice();
    return true;
  }

  private paintChoices() {
    if (this.tall) {
      const u = this.frame.unit;
      const h = this.choiceH;
      this.choices.forEach((c, i) => {
        const on = i === this.selected;
        c.bg.clear();
        c.bg.fillStyle(HEX.ink, 1);
        c.bg.fillRoundedRect(3 * u, -h / 2 + 4 * u, c.w, h, 14 * u);
        c.bg.fillStyle(on ? HEX.sun : NIGHT, 1);
        c.bg.fillRoundedRect(0, -h / 2, c.w, h, 14 * u);
        c.bg.lineStyle(2.5 * u, on ? HEX.ink : HEX.plum500, 1);
        c.bg.strokeRoundedRect(0, -h / 2, c.w, h, 14 * u);
        c.label.setColor(on ? CSS.ink : CSS.paper);
        c.mark.setVisible(on);
      });
      return;
    }
    this.choices.forEach((c, i) => {
      const on = i === this.selected;
      c.bg.clear();
      c.bg.fillStyle(HEX.ink, 1);
      c.bg.fillRoundedRect(6, -30, c.w, 66, 18);
      c.bg.fillStyle(on ? HEX.sun : NIGHT, 1);
      c.bg.fillRoundedRect(0, -36, c.w, 66, 18);
      c.bg.lineStyle(5, on ? HEX.ink : HEX.plum500, 1);
      c.bg.strokeRoundedRect(0, -36, c.w, 66, 18);
      c.label.setColor(on ? CSS.ink : CSS.paper);
      c.mark.setVisible(on);
    });
  }

  private clearChoices() {
    for (const c of this.choices) c.root.destroy();
    this.choices = [];
    this.resolveChoice = null;
  }

  private confirmChoice() {
    const r = this.resolveChoice;
    if (!r) return;
    this.onSelectSound();
    const i = this.selected;
    this.clearChoices();
    r(i);
  }

  key(key: string) {
    if (this.resolveChoice) {
      if (key === "up" || key === "left") {
        this.selected = (this.selected + this.choices.length - 1) % this.choices.length;
        this.paintChoices();
        this.onSelectSound();
      } else if (key === "down" || key === "right") {
        this.selected = (this.selected + 1) % this.choices.length;
        this.paintChoices();
        this.onSelectSound();
      } else if (key === "ok") this.confirmChoice();
      return;
    }
    if (key === "ok") this.advance();
  }

  advance() {
    if (this.resolveChoice) return;
    if (this.typing) {
      this.typing = false;
      this.shown = this.full.length;
      this.text.setText(this.full);
      this.more.setVisible(true);
      return;
    }
    const r = this.resolveLine;
    this.resolveLine = null;
    r?.();
  }

  close() {
    this.open = false;
    this.clearChoices();
    this.resolveLine = null;
    if (this.reduced) {
      this.root.setVisible(false);
      return;
    }
    this.scene.tweens.add({ targets: this.root, alpha: 0, duration: 140, onComplete: () => this.root.setVisible(false) });
  }

  update(time: number, dt: number) {
    if (this.more.visible && !this.reduced) {
      const u = this.frame.unit;
      this.more.setY(this.tall ? this.box.y + this.box.h - 16 * u + Math.sin(time / 180) * 2 * u : this.box.y + this.box.h - 38 + Math.sin(time / 180) * 5);
    }
    if (!this.typing) return;
    this.acc += dt * 48;
    const next = Math.min(this.full.length, Math.floor(this.acc));
    if (next > this.shown) {
      const before = this.shown;
      this.shown = next;
      this.text.setText(this.full.slice(0, this.shown));
      if (Math.floor(before / 3) !== Math.floor(this.shown / 3) && !this.narrator) this.blip?.();
    }
    if (this.shown >= this.full.length) {
      this.typing = false;
      this.more.setVisible(true);
    }
  }

  get waitingChoice() {
    return Boolean(this.resolveChoice);
  }

  get top() {
    if (!this.open) return this.frame.height;
    if (this.tall && this.choices.length) return this.box.y - 12 * this.frame.unit - this.choices.length * (this.choiceH + 7 * this.frame.unit);
    return this.box.y;
  }
}
