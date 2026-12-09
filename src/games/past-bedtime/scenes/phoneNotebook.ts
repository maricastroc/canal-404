import * as Phaser from "phaser";
import type { Fonts } from "@/games/kit/ui";
import { pressed } from "@/games/kit/press";
import type { NightCopy, NoteTag } from "../copy";
import { partStars } from "../sim/score";
import type { Action, Dir } from "../sim/types";
import { iconKey, PAD_ICONS, STAR_ORIGIN_Y, STAR_SPAN, type NightIcon } from "./icons";
import { wobble, type Hud, type Layout, type Rect } from "./layout";
import { COLORS, MARKER, PENCIL_SOFT, starIcon, tagTape, wobblyLine, type ButtonId, type FocusButton, type LegendItem, type NoteKind, type NotebookMode, type NotebookOptions, type NotebookView } from "./notebook";
import { CSS, HEX } from "@/games/kit/colors";

const PENCIL = "#2f2944";
const NOTE = 0xfff1b8;
const NOTE_FOLD = 0xe9d98c;
const RULE = 0x9cc7ea;
const MARGIN = 0xef8a8a;
const DECK = 0x17112c;
const DECK_EDGE = 0x2e2552;
const PAD = HEX.paper;
const DEPTH = { paper: 80 };
const DIRS: Dir[] = [0, 1, 2, 3];
export const NIGHT_UI_RESET = "night-reset";

export type PhoneHandlers = {
  button: (id: ButtonId) => void;
  move: (dir: Dir) => void;
  preview: (dir: Dir | null) => void;
};

type ActionId = "wait" | "undo" | "hint" | "undoCaught" | "restart";

const CAUGHT_DECK = new Set<ActionId>(["undoCaught", "restart"]);
const CAUGHT_ARM_MS = 400;

type Button = {
  id: ActionId;
  root: Phaser.GameObjects.Container;
  zone: Phaser.GameObjects.Zone;
  bg: Phaser.GameObjects.Graphics;
  icon: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  w: number;
  h: number;
  fill: number;
  dim: boolean;
  down: number | null;
  iconY: number;
  labelY: number;
  x: number;
};

export class PhoneNotebook implements NotebookView {
  private u: number;
  private hud: Hud;
  private band: boolean;
  private compact: boolean;
  private texts!: { act: Phaser.GameObjects.Text; heading: Phaser.GameObjects.Text; moves: Phaser.GameObjects.Text; par: Phaser.GameObjects.Text };
  private stripInk!: Phaser.GameObjects.Graphics;
  private headerStars: Phaser.GameObjects.Image[] = [];
  private card!: Phaser.GameObjects.Container;
  private cardBg!: Phaser.GameObjects.Graphics;
  private cardText!: Phaser.GameObjects.Text;
  private cardSub!: Phaser.GameObjects.Text;
  private cardBox!: { w: number; h: number };
  private cardFill = NOTE;
  private stamp: Phaser.GameObjects.Container | null = null;
  private winInk: Phaser.GameObjects.GameObject[] = [];
  private padG!: Phaser.GameObjects.Graphics;
  private padArrows: Phaser.GameObjects.Image[] = [];
  private padBox!: { cx: number; cy: number; size: number };
  private padOwner: number | null = null;
  private padDir: Dir | null = null;
  private open: boolean[] = [true, true, true, true];
  private buttons = new Map<ActionId, Button>();
  private caughtAt = 0;
  private focusRing: Phaser.GameObjects.Container | null = null;
  private tip: { text: string; kind: NoteKind; tag?: NoteTag } | null = null;
  private cardTag!: Phaser.GameObjects.Container;
  private planActions: Action[] = [];
  private hints = 0;
  private turns = 0;
  private par = 0;
  private title = "";
  private actLabel = "";
  private mode: NotebookMode = "play";
  private writeTimer?: Phaser.Time.TimerEvent;
  private offs: (() => void)[] = [];

  constructor(
    private scene: Phaser.Scene,
    private layout: Layout,
    private fonts: Fonts,
    private copy: NightCopy,
    private handlers: PhoneHandlers,
    private opts: NotebookOptions = { keys: false, reducedMotion: false },
  ) {
    this.u = layout.unit;
    this.hud = layout.hud!;
    this.band = layout.kind === "band";
    this.compact = this.hud.compact;
    this.buildBackdrop();
    this.buildStrip();
    this.buildCard();
    this.buildPad();
    this.buildActions();
    this.listen();
  }

  private get round() {
    return this.fonts.round ?? this.fonts.body;
  }

  private px(css: number) {
    return css * this.u;
  }

  private keep<T extends Phaser.GameObjects.GameObject & { setDepth: (value: number) => unknown }>(obj: T) {
    obj.setDepth(DEPTH.paper);
    return obj;
  }

  private text(x: number, y: number, value: string, css: number, color: string, family: "round" | "display" = "round", weight = "600") {
    return this.scene.add.text(x, y, value, {
      fontFamily: family === "display" ? this.fonts.display : this.round,
      fontStyle: family === "round" ? weight : "normal",
      fontSize: `${Math.round(this.px(css))}px`,
      color,
      padding: { x: 2, y: Math.round(this.px(1.5)) },
    });
  }

  private listen() {
    const input = this.scene.input;
    const move = (p: Phaser.Input.Pointer) => this.onMove(p);
    const up = (p: Phaser.Input.Pointer) => this.onUp(p, true);
    const outside = (p: Phaser.Input.Pointer) => this.onUp(p, false);
    input.on("pointermove", move);
    input.on("pointerup", up);
    input.on("pointerupoutside", outside);
    const loose = () => this.letGo();
    this.scene.events.on(Phaser.Scenes.Events.RESUME, loose);
    this.scene.events.on(Phaser.Scenes.Events.PAUSE, loose);
    this.offs.push(
      () => input.off("pointermove", move),
      () => input.off("pointerup", up),
      () => input.off("pointerupoutside", outside),
      () => this.scene.events.off(Phaser.Scenes.Events.RESUME, loose),
      () => this.scene.events.off(Phaser.Scenes.Events.PAUSE, loose),
    );
    this.scene.events.once(NIGHT_UI_RESET, () => {
      this.offs.forEach((off) => off());
    });
  }

  private buildBackdrop() {
    const s = this.scene;
    const h = this.hud;
    const g = this.keep(s.add.graphics());
    const deckRects = this.band ? h.rails : [h.deck];
    for (const r of deckRects) {
      g.fillStyle(DECK, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      const stars = Math.max(16, Math.round((r.w * r.h) / (4600 * this.u * this.u)));
      for (let i = 0; i < stars; i += 1) {
        g.fillStyle(0xd9ccff, 0.08 + wobble(i * 7 + r.x) * 0.12);
        g.fillCircle(r.x + wobble(i * 3 + r.y) * r.w, r.y + wobble(i * 11 + r.x) * r.h, this.px(0.8 + wobble(i) * 1.1));
      }
    }
    if (this.band) {
      const [left, right] = h.rails;
      g.fillStyle(HEX.ink, 1);
      g.fillRect(left.x + left.w - this.px(3), 0, this.px(3), left.h);
      g.fillRect(right.x, 0, this.px(3), right.h);
      g.fillStyle(DECK_EDGE, 1);
      g.fillRect(left.x + left.w - this.px(5), 0, this.px(2), left.h);
      g.fillRect(right.x + this.px(3), 0, this.px(2), right.h);
      this.drawPaper(g, h.strip, true);
      return;
    }
    g.fillStyle(HEX.ink, 1);
    g.fillRect(0, h.deck.y, h.deck.w, this.px(3));
    g.fillStyle(DECK_EDGE, 1);
    g.fillRect(0, h.deck.y + this.px(3), h.deck.w, this.px(2));
    const p = h.paper;
    g.fillStyle(0x05030f, 0.55);
    g.fillRect(p.x, p.y + p.h, p.w, this.px(6));
    this.drawPaper(g, p, false);
    g.fillStyle(HEX.ink, 1);
    g.fillRect(p.x, p.y + p.h - this.px(2.5), p.w, this.px(2.5));
  }

  private drawPaper(g: Phaser.GameObjects.Graphics, r: Rect, card: boolean) {
    const radius = card ? this.px(10) : 0;
    if (card) {
      g.fillStyle(HEX.ink, 0.9);
      g.fillRoundedRect(r.x + this.px(3), r.y + this.px(4), r.w, r.h, radius);
    }
    g.fillStyle(HEX.paper, 1);
    if (card) g.fillRoundedRect(r.x, r.y, r.w, r.h, radius);
    else g.fillRect(r.x, r.y, r.w, r.h);
    const top = r.y + this.px(card ? 20 : 24);
    g.lineStyle(this.px(1.1), RULE, 0.7);
    for (let y = top; y < r.y + r.h - this.px(4); y += this.px(19)) g.lineBetween(r.x + this.px(card ? 6 : 0), y, r.x + r.w - this.px(card ? 6 : 0), y);
    const marginX = card ? r.x + this.px(14) : this.hud.strip.x;
    g.lineStyle(this.px(1.3), MARGIN, 0.9);
    g.lineBetween(marginX, r.y + this.px(card ? 10 : 6), marginX, r.y + r.h - this.px(card ? 8 : 4));
    if (card) {
      g.lineStyle(this.px(2.5), HEX.ink, 1);
      g.strokeRoundedRect(r.x, r.y, r.w, r.h, radius);
    }
    const step = this.px(26);
    const count = Math.floor((r.w - this.px(16)) / step);
    const x0 = r.x + (r.w - (count - 1) * step) / 2;
    for (let i = 0; i < count; i += 1) {
      const rx = x0 + i * step;
      const ry = r.y + this.px(card ? 2 : 5);
      g.fillStyle(HEX.plum800, 1);
      g.fillCircle(rx, ry + this.px(2), this.px(3.4));
      g.lineStyle(this.px(1.8), HEX.steel, 1);
      g.beginPath();
      g.arc(rx, ry - this.px(2), this.px(5.6), Math.PI * 0.15, Math.PI * 0.85, true);
      g.strokePath();
    }
  }

  private buildStrip() {
    const st = this.hud.strip;
    const x0 = st.x + this.px(this.band ? 20 : 10);
    const act = this.keep(this.text(x0, st.y, "", this.compact ? 11.5 : 12, PENCIL_SOFT));
    const heading = this.keep(this.text(x0, st.y, "", this.band ? 16 : this.compact ? 17 : 18.5, PENCIL));
    const moves = this.keep(this.text(0, st.y, "", this.band ? 15 : this.compact ? 15 : 16.5, PENCIL, "round", "700"));
    const par = this.keep(this.text(0, st.y, "", this.compact ? 12 : 12.5, PENCIL_SOFT));
    this.texts = { act, heading, moves, par };
    this.headerStars = [0, 1, 2].map(() => this.keep(this.scene.add.image(0, 0, iconKey("starEmpty")).setOrigin(0.5, STAR_ORIGIN_Y)));
    this.stripInk = this.keep(this.scene.add.graphics());
  }

  private layoutStrip() {
    const st = this.hud.strip;
    const t = this.texts;
    const g = this.stripInk;
    g.clear();
    const right = st.x + st.w - this.px(this.band ? 10 : 2);
    const starR = this.px(this.compact ? 5.2 : 5.8);
    const starsW = starR * 2 * 3 + this.px(4);
    if (this.band) {
      const x0 = st.x + this.px(20);
      const w = st.w - this.px(30);
      const bottom = st.y + st.h - this.px(6);
      let lineY = 0;
      for (let level = 0; level < 3; level += 1) {
        const withAct = level === 0;
        t.act.setVisible(withAct);
        if (withAct) {
          t.act.setText(this.actLabel).setPosition(x0, st.y + this.px(14));
          this.shrink(t.act, w, 12, 10.5, 1);
        }
        const lines = level < 2 ? 2 : 1;
        t.heading.setText(this.title).setWordWrapWidth(lines > 1 ? w : 0).setPosition(x0, withAct ? t.act.y + t.act.height - this.px(1) : st.y + this.px(12));
        this.shrink(t.heading, w, 16, 13, lines);
        lineY = t.heading.y + t.heading.height - this.px(3);
        t.moves.setOrigin(0, 0).setPosition(x0, lineY + this.px(6));
        t.par.setOrigin(0, 0).setPosition(x0, t.moves.y + t.moves.height - this.px(1));
        if (t.par.y + t.par.height <= bottom) break;
      }
      wobblyLine(g, x0, lineY, x0 + Math.min(w, this.lastLineWidth(t.heading) + this.px(6)), HEX.tomato, this.px(1.6), this.par * 7);
      this.drawStars(g, x0 + t.par.width + this.px(6) + starR, t.par.y + t.par.height / 2, starR);
      return;
    }
    t.moves.setOrigin(1, 0).setPosition(right, st.y + this.px(this.compact ? 1 : 2));
    t.par.setOrigin(1, 0).setPosition(right - starsW, t.moves.y + t.moves.height - this.px(2));
    this.drawStars(g, right - starsW + this.px(4) + starR, t.par.y + t.par.height / 2, starR);
    const statsW = Math.max(t.moves.width, t.par.width + starsW);
    const x0 = st.x + this.px(10);
    const maxW = right - statsW - this.px(14) - x0;
    t.act.setText(this.actLabel).setPosition(x0, st.y - this.px(1));
    this.shrink(t.act, right - x0 - Math.max(t.moves.width, t.par.width + starsW) - this.px(12), this.compact ? 11.5 : 12, 10.5, 1);
    t.heading.setText(this.title).setWordWrapWidth(0).setPosition(x0, t.act.y + t.act.height - this.px(this.compact ? 3 : 2));
    this.shrink(t.heading, maxW, this.compact ? 17 : 18.5, 13, 1);
    const lineY = t.heading.y + t.heading.height - this.px(3);
    wobblyLine(g, x0, lineY, x0 + Math.min(maxW, t.heading.width + this.px(6)), HEX.tomato, this.px(1.6), this.par * 7);
  }

  private lastLineWidth(t: Phaser.GameObjects.Text) {
    const lines = t.getWrappedText();
    const probe = this.scene.add.text(0, 0, lines[lines.length - 1] ?? "", t.style.toJSON() as Phaser.Types.GameObjects.Text.TextStyle);
    const w = probe.width;
    probe.destroy();
    return w;
  }

  private shrink(t: Phaser.GameObjects.Text, maxW: number, css: number, minCss: number, lines: number) {
    const full = t.text;
    for (let size = css; size >= minCss; size -= 0.5) {
      t.setFontSize(Math.round(this.px(size)));
      if (lines > 1 ? t.getWrappedText().length <= lines && t.width <= maxW + 2 : t.width <= maxW) return;
    }
    if (lines > 1) return;
    let cut = full;
    while (cut.length > 3 && t.width > maxW) {
      cut = cut.slice(0, -1);
      t.setText(`${cut.trimEnd()}…`);
    }
  }

  private drawStars(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number) {
    const capped = this.hints > 0;
    const avail = partStars(this.par, this.turns, this.hints);
    for (let i = 0; i < 3; i += 1) {
      const cx = x + i * r * 2;
      this.headerStars[i]
        .setTexture(iconKey(i < avail ? "star" : "starEmpty"))
        .setPosition(cx, y)
        .setDisplaySize(r * STAR_SPAN, r * STAR_SPAN)
        .setAlpha(i < avail ? 1 : capped && i === 2 ? 0.2 : 0.4);
      if (capped && i === 2) {
        g.lineStyle(this.px(1.4), HEX.tomatoDeep, 0.8);
        g.lineBetween(cx - r, y + r * 0.8, cx + r, y - r * 0.8);
      }
    }
  }

  private buildCard() {
    const n = this.hud.note;
    const w = n.w;
    const h = n.h;
    this.cardBox = { w, h };
    this.cardBg = this.scene.add.graphics();
    const pad = this.px(12);
    this.cardText = this.text(pad - w / 2, 0, "", 14.5, PENCIL).setWordWrapWidth(w - pad * 2).setLineSpacing(-this.px(1));
    this.cardSub = this.text(pad - w / 2, 0, "", 12.5, PENCIL_SOFT).setWordWrapWidth(w - pad * 2);
    this.cardTag = this.scene.add.container(0, 0);
    this.card = this.keep(this.scene.add.container(n.x + w / 2, n.y + h / 2, [this.cardBg, this.cardTag, this.cardText, this.cardSub]).setAngle(this.band ? -1.2 : -0.7));
    this.paintCard(NOTE);
  }

  private fitCard(h: number) {
    if (this.band || Math.abs(h - this.cardBox.h) < 0.5) return;
    this.cardBox.h = h;
    this.card.y = this.hud.note.y + h / 2;
    this.paintCard(this.cardFill);
  }

  private paintCard(fill: number) {
    this.cardFill = fill;
    const { w, h } = this.cardBox;
    const g = this.cardBg;
    const r = this.px(5);
    const fold = this.px(this.band ? 16 : 14);
    g.clear();
    g.fillStyle(HEX.ink, 0.85);
    g.fillRoundedRect(-w / 2 + this.px(3), -h / 2 + this.px(4), w, h, r);
    g.fillStyle(fill, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, r);
    g.lineStyle(this.px(2), HEX.ink, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, r);
    g.fillStyle(NOTE_FOLD, 1);
    g.fillTriangle(w / 2 - fold, h / 2, w / 2, h / 2 - fold, w / 2, h / 2);
    g.lineStyle(this.px(1.2), HEX.ink, 0.7);
    g.lineBetween(w / 2 - fold, h / 2, w / 2, h / 2 - fold);
    g.fillStyle(0xffffff, 0.55);
    g.fillRect(-this.px(26), -h / 2 - this.px(6), this.px(52), this.px(12));
  }

  private renderCard(animate: boolean, sub = "") {
    this.writeTimer?.remove();
    const tip = this.tip;
    const { w, h } = this.cardBox;
    const pad = this.px(12);
    const stampW = this.stamp ? (this.stamp.getData("w") as number) + this.px(8) : 0;
    const wrap = w - pad * 2 - stampW;
    const full = tip ? tip.text : "";
    this.cardText.setColor(tip ? COLORS[tip.kind] : PENCIL).setWordWrapWidth(wrap).setText(full);
    this.cardSub.setWordWrapWidth(wrap).setText(sub);
    const padY = this.px(this.compact ? 5 : 6);
    const room = this.band ? h - this.px(14) : this.hud.note.h - padY * 2;
    for (let size = this.band ? 14 : 14.5; size >= 11.5; size -= 0.5) {
      this.cardText.setFontSize(Math.round(this.px(size)));
      this.cardSub.setFontSize(Math.round(this.px(Math.max(11, size - 2))));
      if (this.cardText.height + (sub ? this.cardSub.height : 0) <= room) break;
    }
    const total = this.cardText.height + (sub ? this.cardSub.height : 0);
    if (!this.band) this.fitCard(Math.min(this.hud.note.h, Math.max(total, this.px(22)) + padY * 2));
    const top = this.band ? -this.cardBox.h / 2 + this.px(10) : -total / 2;
    this.cardText.setPosition(-w / 2 + pad, top);
    this.cardSub.setPosition(-w / 2 + pad, top + this.cardText.height);
    this.cardTag.removeAll(true);
    if (tip?.tag && this.mode === "play") this.cardTag.add(tagTape(this.scene, this.copy.tags[tip.tag], tip.tag, this.round, this.px(11.5), this.px(16), this.px(56)).setPosition(0, -this.cardBox.h / 2 - this.px(1.5)));
    if (!animate || !tip) return;
    let shown = 1;
    this.cardText.setText(full.slice(0, shown));
    this.writeTimer = this.scene.time.addEvent({
      delay: 16,
      repeat: full.length,
      callback: () => {
        shown += 2;
        if (this.cardText.active) this.cardText.setText(full.slice(0, shown));
      },
    });
  }

  private buildPad() {
    const r = this.hud.pad;
    this.padBox = { cx: r.x + r.w / 2, cy: r.y + r.h / 2, size: r.w };
    this.padG = this.keep(this.scene.add.graphics());
    this.padArrows = PAD_ICONS.map((icon) => this.keep(this.scene.add.image(0, 0, iconKey(icon))));
    const margin = this.px(12);
    const zone = this.keep(this.scene.add.zone(r.x - margin, r.y - margin, r.w + margin * 2, r.h + margin * 2).setOrigin(0).setInteractive());
    zone.on("pointerdown", (p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      if (this.padOwner !== null) return;
      const dir = this.dirAt(p.x, p.y);
      if (dir === null) return;
      this.padOwner = p.id;
      this.setPadDir(dir);
    });
    this.drawPad();
  }

  private dirAt(x: number, y: number): Dir | null {
    const { cx, cy, size } = this.padBox;
    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < size * 0.13 || dist > size * 0.5 + this.px(26)) return null;
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
  }

  private setPadDir(dir: Dir | null) {
    if (dir === this.padDir) return;
    this.padDir = dir;
    this.drawPad();
    this.handlers.preview(dir);
  }

  private drawPad() {
    const g = this.padG;
    const { cx, cy, size } = this.padBox;
    const a = size / 3;
    const half = size / 2;
    const r = this.px(9);
    const line = this.px(2.6);
    const live = this.mode === "play";
    g.clear();
    const bars = (dx: number, dy: number, grow: number, color: number, alpha: number) => {
      g.fillStyle(color, alpha);
      g.fillRoundedRect(cx - half - grow + dx, cy - a / 2 - grow + dy, size + grow * 2, a + grow * 2, r + grow);
      g.fillRoundedRect(cx - a / 2 - grow + dx, cy - half - grow + dy, a + grow * 2, size + grow * 2, r + grow);
    };
    bars(this.px(2.5), this.px(4), line, HEX.ink, 0.7);
    bars(0, 0, line, HEX.ink, 1);
    bars(0, 0, 0, PAD, 1);
    g.fillStyle(0xffffff, 0.75);
    g.fillRoundedRect(cx - half + this.px(8), cy - a / 2 + this.px(5), a * 0.6, this.px(3), this.px(1.5));
    g.fillRoundedRect(cx - a / 2 + this.px(5), cy - half + this.px(8), this.px(3), a * 0.5, this.px(1.5));
    for (const d of DIRS) {
      const dx = d === 1 ? 1 : d === 3 ? -1 : 0;
      const dy = d === 2 ? 1 : d === 0 ? -1 : 0;
      const ax = cx + dx * a;
      const ay = cy + dy * a;
      const pressed = this.padDir === d;
      if (pressed) {
        g.fillStyle(HEX.sunPale, 1);
        const inset = this.px(3);
        if (dx !== 0) g.fillRoundedRect(dx > 0 ? cx + a / 2 : cx - half + inset, cy - a / 2 + inset, a - inset, a - inset * 2, { tl: dx > 0 ? 0 : r, bl: dx > 0 ? 0 : r, tr: dx > 0 ? r : 0, br: dx > 0 ? r : 0 });
        else g.fillRoundedRect(cx - a / 2 + inset, dy > 0 ? cy + a / 2 : cy - half + inset, a - inset * 2, a - inset, { tl: dy > 0 ? 0 : r, tr: dy > 0 ? 0 : r, bl: dy > 0 ? r : 0, br: dy > 0 ? r : 0 });
      }
      const span = a * 0.8 * (pressed ? 1.12 : 1);
      this.padArrows[d]
        .setPosition(ax, ay)
        .setDisplaySize(span, span)
        .setAlpha(live && this.open[d] ? 1 : 0.3);
    }
    const dimple = a * 0.17;
    g.fillStyle(0xeee4ca, 1);
    g.fillCircle(cx, cy, dimple);
    g.lineStyle(this.px(1.2), HEX.ink, 0.14);
    g.beginPath();
    g.arc(cx, cy, dimple, Math.PI * 1.1, Math.PI * 1.9);
    g.strokePath();
  }

  private letGo() {
    if (this.padOwner !== null) {
      this.padOwner = null;
      this.setPadDir(null);
    }
    for (const b of this.buttons.values()) if (b.down !== null) this.release(b);
  }

  private onMove(p: Phaser.Input.Pointer) {
    if (this.padOwner === p.id) {
      this.setPadDir(this.dirAt(p.x, p.y));
      return;
    }
    for (const b of this.buttons.values()) {
      if (b.down !== p.id) continue;
      if (!this.inside(b, p.x, p.y, this.px(14))) this.release(b);
    }
  }

  private onUp(p: Phaser.Input.Pointer, onCanvas: boolean) {
    if (this.padOwner === p.id) {
      const dir = onCanvas ? this.dirAt(p.x, p.y) : null;
      this.padOwner = null;
      this.setPadDir(null);
      if (dir !== null) this.handlers.move(dir);
      return;
    }
    for (const b of this.buttons.values()) {
      if (b.down !== p.id) continue;
      const hit = onCanvas && this.inside(b, p.x, p.y, this.px(14));
      this.release(b);
      if (hit) pressed(() => this.fire(b.id));
    }
  }

  private inside(b: Button, x: number, y: number, pad: number) {
    const m = b.root.getWorldTransformMatrix();
    return x >= m.tx - pad && x <= m.tx + b.w + pad && y >= m.ty - pad && y <= m.ty + b.h + pad;
  }

  private fire(id: ActionId) {
    if (CAUGHT_DECK.has(id) && this.scene.time.now - this.caughtAt < CAUGHT_ARM_MS) return;
    this.handlers.button(id);
  }

  private buildActions() {
    const r = this.hud.actions;
    const gap = this.px(this.band ? 7 : 6);
    const smallH = this.px(this.band ? 40 : this.compact ? 30 : 34);
    const bigH = (r.h - smallH - gap * 2) / 2;
    this.makeButton("wait", r.x, r.y, r.w, bigH, 0xffffff, "wait", this.copy.buttons.wait, false);
    this.makeButton("undo", r.x, r.y + bigH + gap, r.w, bigH, 0xf9e0b0, "undo", this.copy.buttons.undo, false);
    const sy = r.y + r.h - smallH;
    this.makeButton("hint", r.x, sy, r.w, smallH, 0xe4dbff, "hint", this.copy.buttons.hint, false);
    this.makeButton("undoCaught", r.x, r.y, r.w, bigH * 2 + gap, HEX.sunPale, "undo", this.copy.buttons.undoCaught, false);
    this.makeButton("restart", r.x, sy, r.w, smallH, 0xffffff, "restart", this.copy.buttons.restart, false);
    this.showDeck(false);
  }

  private showDeck(caught: boolean) {
    for (const b of this.buttons.values()) {
      const on = CAUGHT_DECK.has(b.id) === caught;
      if (!on && b.down !== null) this.release(b);
      b.root.setVisible(on);
      if (b.zone.input) b.zone.input.enabled = on;
    }
  }

  private makeButton(id: ActionId, x: number, y: number, w: number, h: number, fill: number, icon: NightIcon, label: string, small: boolean) {
    const bg = this.scene.add.graphics();
    const iconCss = small ? 19 : Math.min(24, (h / this.u) * 0.5);
    const img = this.scene.add.image(0, 0, iconKey(icon)).setDisplaySize(this.px(iconCss), this.px(iconCss));
    const t = this.text(0, 0, label, small ? 11.5 : this.band ? 15 : 16.5, PENCIL, "round", "700").setOrigin(0.5);
    if (small) {
      const maxW = w - this.px(12);
      img.setVisible(false);
      for (let size = 13.5; size > 9; size -= 0.5) {
        t.setFontSize(Math.round(this.px(size)));
        if (t.width <= maxW) break;
      }
      t.setPosition(w / 2, h / 2 + this.px(0.5));
    } else {
      const gap = this.px(8);
      const maxW = w - img.displayWidth - gap - this.px(20);
      const base = this.band ? 15 : 16.5;
      let size = base;
      for (; t.width > maxW && size > 11; size -= 0.5) t.setFontSize(Math.round(this.px(size)));
      if (h >= this.px(60) && size < base * 0.85) {
        this.wrapLabel(t, w, h, base);
        img.setVisible(false);
        t.setPosition(w / 2, h / 2 + this.px(0.5));
      } else {
        const total = img.displayWidth + gap + t.width;
        img.setPosition((w - total) / 2 + img.displayWidth / 2, h / 2);
        t.setPosition(img.x + img.displayWidth / 2 + gap + t.width / 2, h / 2 + this.px(0.5));
      }
    }
    const root = this.keep(this.scene.add.container(x, y, [bg, img, t]).setAngle((wobble(x * 0.01 + y * 0.003) - 0.5) * 1.6));
    const zone = this.scene.add.zone(0, 0, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
    root.add(zone);
    const button: Button = { id, root, zone, bg, icon: img, label: t, w, h, fill, dim: false, down: null, iconY: img.y, labelY: t.y, x };
    zone.on("pointerdown", (p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      if (button.down !== null) return;
      button.down = p.id;
      this.paintButton(button);
    });
    this.buttons.set(id, button);
    this.paintButton(button);
    return button;
  }

  private wrapLabel(t: Phaser.GameObjects.Text, w: number, h: number, base: number) {
    const room = w - this.px(24);
    t.setAlign("center").setLineSpacing(-this.px(2)).setWordWrapWidth(room).setFontSize(Math.round(this.px(base)));
    for (let size = base; t.height > h - this.px(14) && size > 11; size -= 0.5) t.setFontSize(Math.round(this.px(size)));
    const lines = t.getWrappedText().length;
    let wrap = room;
    while (lines > 1 && wrap > room / 2 && t.setWordWrapWidth(wrap - this.px(4)).getWrappedText().length === lines) wrap -= this.px(4);
    t.setWordWrapWidth(wrap);
  }

  private release(b: Button) {
    b.down = null;
    this.paintButton(b);
  }

  private paintButton(b: Button) {
    const g = b.bg;
    const r = this.px(10);
    const pressed = b.down !== null;
    const sx = pressed ? 0 : this.px(2.5);
    const sy = pressed ? this.px(1) : this.px(4);
    const lift = pressed ? this.px(2.5) : 0;
    g.clear();
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(sx, sy, b.w, b.h, r);
    g.fillStyle(pressed ? Phaser.Display.Color.IntegerToColor(b.fill).darken(8).color : b.fill, 1);
    g.fillRoundedRect(0, lift, b.w, b.h, r);
    g.lineStyle(this.px(2.5), HEX.ink, 1);
    g.strokeRoundedRect(0, lift, b.w, b.h, r);
    g.lineStyle(this.px(2), 0xffffff, 0.7);
    g.lineBetween(this.px(10), lift + this.px(5), Math.min(b.w * 0.4, this.px(44)), lift + this.px(5));
    b.icon.y = b.iconY + lift;
    b.label.y = b.labelY + lift;
    const alpha = b.dim ? 0.45 : 1;
    b.icon.setAlpha(alpha);
    b.label.setAlpha(alpha);
  }

  private setButton(id: ActionId, opts: { fill?: number; dim?: boolean; label?: string }) {
    const b = this.buttons.get(id);
    if (!b) return;
    if (opts.fill !== undefined) b.fill = opts.fill;
    if (opts.dim !== undefined) b.dim = opts.dim;
    if (opts.label !== undefined) b.label.setText(opts.label);
    this.paintButton(b);
  }

  setDirs(open: readonly boolean[]) {
    this.open = [...open];
    this.drawPad();
  }

  setLevel(index: number, _total: number, title: string, _goal: string, par: number, _progress: number[], _legend: LegendItem[], _acts?: number[], actLabel = "") {
    this.title = `${index + 1}. ${title}`;
    this.par = par;
    this.turns = 0;
    this.hints = 0;
    this.actLabel = actLabel;
    this.texts.moves.setText(`${this.copy.moves}: 0`);
    this.texts.par.setText(`${this.copy.par}: ${par}`);
    this.clearStamp();
    this.mode = "play";
    this.tip = null;
    this.planActions = [];
    this.layoutStrip();
    this.renderCard(false);
    this.restoreDeck();
  }

  setStats(turns: number, hints: number) {
    this.hints = hints;
    this.turns = turns;
    this.texts.moves.setText(`${this.copy.moves}: ${turns}`);
    this.layoutStrip();
  }

  intro(lines: string[], tag?: NoteTag) {
    this.tip = lines.length ? { text: lines[0], kind: "info", tag } : null;
    this.renderCard(true);
  }

  note(text: string, kind: NoteKind = "info", tag?: NoteTag) {
    if (this.mode !== "play") return;
    if (this.tip?.text === text) return;
    this.tip = { text, kind, tag };
    this.renderCard(true);
  }

  showing(text: string) {
    return this.mode === "play" && this.tip?.text === text;
  }

  clearNotes() {
    this.tip = null;
    this.renderCard(false);
  }

  setPlan(actions: readonly Action[]) {
    this.planActions = [...actions];
  }

  strikeLast(done: () => void) {
    if (this.planActions.length === 0) {
      done();
      return;
    }
    this.scene.tweens.add({ targets: this.texts.moves, angle: { from: -5, to: 5 }, duration: 60, yoyo: true, repeat: 1, onComplete: () => this.texts.moves.setAngle(0) });
    this.scene.time.delayedCall(120, done);
  }

  private clearStamp() {
    this.stamp?.destroy();
    this.stamp = null;
    for (const o of this.winInk) o.destroy();
    this.winInk = [];
    this.cardText.setVisible(true);
    this.cardSub.setVisible(true);
    this.paintCard(NOTE);
  }

  showCaught(reason: string, sub = this.copy.notes.undoTip) {
    this.clearStamp();
    this.mode = "caught";
    this.tip = { text: reason, kind: "bad" };
    const { w, h } = this.cardBox;
    const label = this.text(0, 0, this.copy.notes.failed, this.band ? 13 : 14, CSS.tomatoDeep, "display").setOrigin(0.5);
    const sw = label.width + this.px(12);
    const sh = label.height + this.px(2);
    const frame = this.scene.add.graphics();
    frame.fillStyle(HEX.ink, 0.5);
    frame.fillRoundedRect(-sw / 2 + this.px(2), -sh / 2 + this.px(3), sw, sh, this.px(6));
    frame.fillStyle(0xffe4dc, 1);
    frame.fillRoundedRect(-sw / 2, -sh / 2, sw, sh, this.px(6));
    frame.lineStyle(this.px(2.4), HEX.tomatoDeep, 1);
    frame.strokeRoundedRect(-sw / 2, -sh / 2, sw, sh, this.px(6));
    frame.lineStyle(this.px(1.2), HEX.tomatoDeep, 0.6);
    frame.strokeRoundedRect(-sw / 2 + this.px(3), -sh / 2 + this.px(3), sw - this.px(6), sh - this.px(6), this.px(4));
    const pos = this.band ? { x: 0, y: h / 2 - sh / 2 - this.px(10) } : { x: w / 2 - sw / 2 - this.px(10), y: 0 };
    this.stamp = this.scene.add.container(pos.x, pos.y, [frame, label]).setAngle(-6).setAlpha(0).setScale(1.7);
    this.stamp.setData("w", this.band ? 0 : sw);
    this.card.add(this.stamp);
    this.scene.tweens.add({ targets: this.stamp, alpha: 1, scale: 1, duration: 220, ease: "Back.easeOut" });
    this.renderCard(false, sub);
    this.caughtAt = this.scene.time.now;
    this.showDeck(true);
    this.drawPad();
  }

  clearCaught() {
    if (this.mode !== "caught") return;
    this.mode = "play";
    this.clearStamp();
    this.tip = null;
    this.renderCard(false);
    this.restoreDeck();
  }

  showWin(turns: number, par: number, stars: number, isLast: boolean) {
    this.clearStamp();
    this.mode = "won";
    this.tip = null;
    this.renderCard(false);
    this.cardText.setVisible(false);
    this.cardSub.setVisible(false);
    this.fitCard(this.hud.note.h);
    this.paintCard(0xd8f5c9);
    const { w, h } = this.cardBox;
    const title = this.text(0, 0, isLast ? this.copy.wonTitle : this.copy.stageTitle, this.band ? 17 : 19, "#23794b", "display").setOrigin(this.band ? 0.5 : 0, 0.5);
    const moves = this.text(0, 0, this.copy.wonMoves(turns, par), this.band ? 13.5 : 14.5, PENCIL).setOrigin(this.band ? 0.5 : 0, 0.5);
    const r = this.px(this.band ? 11 : 12);
    if (this.band) {
      title.setPosition(0, -h / 2 + this.px(22));
      moves.setPosition(0, title.y + this.px(52));
    } else {
      title.setPosition(-w / 2 + this.px(12), -h * 0.2);
      moves.setPosition(-w / 2 + this.px(12), h * 0.27);
    }
    const sx = this.band ? -r * 2.4 : w / 2 - this.px(18) - r * 5;
    const sy = this.band ? title.y + this.px(26) : 0;
    const earned = [0, 1, 2].map((i) => starIcon(this.scene, sx + i * r * 2.4, sy, r, i < stars).setVisible(false));
    this.card.add([...earned, title, moves]);
    this.winInk.push(...earned, title, moves);
    earned.forEach((img, i) => {
      this.scene.time.delayedCall(200 + i * 240, () => {
        if (img.active) img.setVisible(true);
      });
    });
    this.setButton("wait", { dim: true });
    this.setButton("undo", { dim: true });
    this.drawPad();
  }

  clearWin() {
    if (this.mode !== "won") return;
    this.mode = "play";
    this.clearStamp();
    this.renderCard(false);
    this.restoreDeck();
  }

  private restoreDeck() {
    this.showDeck(false);
    this.setButton("wait", { dim: false });
    this.setButton("undo", { dim: false });
    this.drawPad();
  }

  getMode() {
    return this.mode;
  }

  private undoButton() {
    return this.buttons.get(this.mode === "caught" ? "undoCaught" : "undo");
  }

  nudgeUndo() {
    const b = this.undoButton();
    if (!b) return;
    this.scene.tweens.killTweensOf(b.root);
    b.root.setX(b.x);
    this.scene.tweens.add({ targets: b.root, x: b.x + this.px(4), duration: 50, yoyo: true, repeat: 3, onComplete: () => b.root.setX(b.x) });
    this.focusButton("undo");
  }

  focusButton(id: FocusButton) {
    const b = id === "undo" ? this.undoButton() : this.buttons.get(id);
    if (!b) return;
    this.clearFocus();
    const pad = this.px(4);
    const r = this.px(13);
    const g = this.scene.add.graphics();
    g.lineStyle(this.px(5), HEX.ink, 0.45);
    g.strokeRoundedRect(-b.w / 2 - pad, -b.h / 2 - pad, b.w + pad * 2, b.h + pad * 2, r);
    g.lineStyle(this.px(3), MARKER, 1);
    g.strokeRoundedRect(-b.w / 2 - pad, -b.h / 2 - pad, b.w + pad * 2, b.h + pad * 2, r);
    const ring = this.scene.add.container(b.x + b.w / 2, b.root.y + b.h / 2, [g]).setAngle(b.root.angle).setDepth(DEPTH.paper + 1);
    this.focusRing = ring;
    const fade = () =>
      this.scene.tweens.add({
        targets: ring,
        alpha: 0,
        duration: 420,
        onComplete: () => {
          ring.destroy();
          if (this.focusRing === ring) this.focusRing = null;
        },
      });
    if (this.opts.reducedMotion) this.scene.time.delayedCall(2400, fade);
    else this.scene.tweens.add({ targets: ring, scale: { from: 1.08, to: 1 }, duration: 480, yoyo: true, repeat: 2, ease: "Sine.easeInOut", onComplete: fade });
  }

  clearFocus() {
    if (!this.focusRing) return;
    this.scene.tweens.killTweensOf(this.focusRing);
    this.focusRing.destroy();
    this.focusRing = null;
  }
}
