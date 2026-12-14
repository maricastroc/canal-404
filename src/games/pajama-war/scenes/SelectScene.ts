import * as Phaser from "phaser";
import type { GameHostContext } from "@/games/types";
import type { Locale } from "@/i18n/locales";
import { ARENAS } from "../arenas";
import { COPY, type PajamaCopy } from "../copy";
import { H, KID_INFO, KIDS, STATS, W, type KidId, type Pose } from "../config";
import { PILLOW_ANCHORS } from "../kidArt";
import { kidTexture } from "../sprites";
import type { Frame } from "../layout";
import { PAJAMA_SFX, type PajamaSfx } from "../sounds";
import { loadStats } from "../storage";
import { cartoonText } from "../../kit/ui";
import { eachKeyOnce } from "../../kit/keys";
import { KID_RES, loadGarland } from "./BootScene";
import { makeDiningTextures } from "./dining";
import { currentFrame, watchFrame } from "./frame";
import { makeTextures } from "./room";
import { CSS, HEX } from "@/games/kit/colors";
import { coarsePointer } from "@/games/kit/touch";
import { bindPress, rectButton } from "@/games/kit/button";

const CARD = { w: 450, h: 640 };
const CARD_KID = 1.18;
const CARD_BG: Record<KidId, number> = { deco: 0xffb27a, bruno: 0x9fe6d8, mila: 0xcdbcff };
const BAR_ICONS = ["icon-speed", "icon-attack", "icon-regen"];
const TOUCH_UI = coarsePointer();

const BAUBLES: [u: number, drop: number, tint: number, scale: number][] = [
  [0.025, 270, HEX.sun, 1.5],
  [0.062, 360, 0x5fa8d8, 1.9],
  [0.93, 300, 0x8a6fd6, 1.5],
  [0.968, 390, HEX.tomato, 1.9],
  [0.995, 240, HEX.sun, 1.3],
];

const GARLAND: { w: number; most: number; scale: number; bulbs: [x: number, y: number, color: number][] } = {
  w: 320,
  most: 8,
  scale: 1.18,
  bulbs: [[40, 43, 0xff7d6b], [120, 66, 0x8fd0ff], [160, 69, 0xffd36b], [200, 66, 0xff7d6b], [280, 43, 0x8fd0ff]],
};

type Card = {
  kid: KidId;
  root: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  held: Phaser.GameObjects.Image;
  heldBack: Phaser.GameObjects.Image;
  frame: Phaser.GameObjects.Graphics;
  fx: Phaser.GameObjects.Graphics;
  flyer: Phaser.GameObjects.Image;
  pop: Phaser.GameObjects.Image;
  x: number;
  hover: boolean;
  hoverAt: number;
};

type Spot = { cx: number; cardY: number; scale: number; spacing: number; carousel: boolean };

type Act = { pose: Pose; x: number; facing: number; angle: number; sy: number; flyer: { x: number; y: number; angle: number } | null; lines: number; target: number; pop: number; showHeld: boolean };

const FLOOR_Y = 104;
const LOOP: Record<KidId, number> = { deco: 1900, bruno: 2100, mila: 2300 };
const TARGET = { x: 148, y: -52 };

export class SelectScene extends Phaser.Scene {
  private ctx!: GameHostContext;
  private locale!: Locale;
  private text!: PajamaCopy["select"];
  private cards: Card[] = [];
  private index = 0;
  private loopStart = 0;
  private starting = false;
  private act: Act = { pose: "idle-f", x: 0, facing: 1, angle: 0, sy: 1, flyer: null, lines: 0, target: 0, pop: 0, showHeld: true };
  private frame!: Frame;
  private spot: Spot = { cx: W / 2, cardY: 590, scale: 1, spacing: 500, carousel: false };
  private backdrop: Phaser.GameObjects.GameObject[] = [];
  private wall!: Phaser.GameObjects.TileSprite;
  private floor!: Phaser.GameObjects.TileSprite;
  private shade!: Phaser.GameObjects.Rectangle;
  private vignette!: Phaser.GameObjects.Image;
  private feathers: Phaser.GameObjects.Image[] = [];
  private titleBox!: Phaser.GameObjects.Container;
  private arenaLabel!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private startBtn!: Phaser.GameObjects.Container;
  private dots!: Phaser.GameObjects.Graphics;
  private swipe: { id: number; x: number; y: number; at: number } | null = null;
  private wonHere: KidId[] = [];
  private baubles: Phaser.GameObjects.Container[] = [];
  private garland: Phaser.GameObjects.Container[] = [];

  constructor() {
    super("select");
  }

  init() {
    this.cards = [];
    this.feathers = [];
    this.backdrop = [];
    this.baubles = [];
    this.garland = [];
    this.swipe = null;
    this.starting = false;
    this.loopStart = 0;
  }

  preload() {
    const level = Phaser.Math.Clamp((this.registry.get("level") as number | undefined) ?? 0, 0, ARENAS.length - 1);
    if (ARENAS[level].special) loadGarland(this);
  }

  create() {
    this.ctx = this.registry.get("ctx") as GameHostContext;
    this.locale = this.ctx.locale;
    this.text = COPY[this.locale].select;
    makeTextures(this);
    const fonts = this.ctx.fonts;
    const reduced = this.ctx.reducedMotion;
    this.frame = currentFrame(this);
    this.input.setDefaultCursor("default");
    this.cameras.main.setBackgroundColor(CSS.ink);
    const level = Phaser.Math.Clamp((this.registry.get("level") as number | undefined) ?? 0, 0, ARENAS.length - 1);
    const arena = ARENAS[level];
    const backdrop = arena.special ? arena.theme : "bedroom";
    this.wall = this.add.tileSprite(0, 0, W, 420, `wall-${backdrop}`).setOrigin(0, 0);
    this.floor = this.add.tileSprite(0, 420, W, H - 420, `floor-${backdrop}`).setOrigin(0, 0);
    this.shade = this.add.rectangle(0, 0, W, H, HEX.plum950, arena.special ? 0.42 : 0.62).setOrigin(0, 0);
    this.vignette = this.add.image(0, 0, "vignette").setOrigin(0, 0).setDisplaySize(W, H).setAlpha(0.6);
    for (let i = 0; i < 14; i += 1) {
      const f = this.add.image(Phaser.Math.Between(40, W - 40), Phaser.Math.Between(40, H - 40), "feather").setAlpha(0.35).setScale(Phaser.Math.FloatBetween(0.6, 1.1)).setAngle(Phaser.Math.Between(0, 360));
      f.setData("u", Phaser.Math.FloatBetween(0.02, 0.98)).setData("v", Phaser.Math.FloatBetween(0.04, 0.96));
      this.feathers.push(f);
      if (!reduced) this.tweens.add({ targets: f, y: f.y + Phaser.Math.Between(30, 70), angle: f.angle + Phaser.Math.Between(-60, 60), duration: Phaser.Math.Between(2600, 4200), yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }

    if (arena.special) {
      this.hangBaubles();
      this.hangGarland();
    }
    const title = cartoonText(this, 0, 0, this.text.title, { size: 60, color: CSS.ink, font: fonts.display, stroke: 0, shadow: false }).setOrigin(0.5);
    const tw = title.width + 70;
    const tg = this.add.graphics();
    tg.fillStyle(HEX.ink, 1);
    tg.fillRoundedRect(-tw / 2 + 7, -50 + 8, tw, 100, 12);
    tg.fillStyle(HEX.paper, 1);
    tg.fillRoundedRect(-tw / 2, -50, tw, 100, 12);
    tg.lineStyle(6, HEX.ink, 1);
    tg.strokeRoundedRect(-tw / 2, -50, tw, 100, 12);
    this.titleBox = this.add.container(W / 2, 92, [tg, title]).setAngle(-1.5).setSize(tw, 100);


    this.arenaLabel = cartoonText(this, 34, 166, arena.special ? this.text.special(arena.title[this.locale]) : this.text.arena(level + 1, arena.title[this.locale]), { size: 30, color: CSS.sun, font: fonts.display, stroke: 0.18 });

    const stats = loadStats();
    this.wonHere = stats.wonWith[ARENAS[level].id] ?? [];
    const last = (this.registry.get("kid") as KidId | null) ?? stats.lastKid ?? "deco";
    this.index = Math.max(0, KIDS.indexOf(last));
    KIDS.forEach((kid, i) => this.cards.push(this.makeCard(kid, W / 2 + (i - 1) * 500, 590, stats.wins[kid], this.wonHere.includes(kid))));

    this.hintText = cartoonText(this, W / 2, H - 46, "", { size: 30, color: CSS.paper, font: fonts.display, stroke: 0.16 }).setOrigin(0.5);
    this.dots = this.add.graphics();

    const btnBg = this.add.graphics();
    const play = this.add.image(-92, 0, "icon-play").setScale(0.9);
    const label = cartoonText(this, 26, 0, this.text.start, { size: 44, color: CSS.ink, font: fonts.display, stroke: 0, shadow: false }).setOrigin(0.5);
    const drawBtn = (down: boolean) => {
      const press = rectButton(btnBg, 320, 92, HEX.sun, down);
      play.setY(press);
      label.setY(press);
    };
    drawBtn(false);
    const btn = this.add.container(W - 230, H - 70, [btnBg, play, label]).setSize(320, 92).setInteractive({ useHandCursor: true });
    bindPress(btn, drawBtn, () => this.go());
    this.startBtn = btn;
    this.input.on(Phaser.Input.Events.POINTER_DOWN, this.swipeStart, this);
    this.input.on(Phaser.Input.Events.POINTER_UP, this.swipeEnd, this);

    const kb = this.input.keyboard!;
    kb.on("keydown", eachKeyOnce((event) => {
      const key = event.key.toLowerCase();
      if (key === "escape" || key === "p") {
        this.ctx.onEvent({ type: "pause-request" });
        return;
      }
      if (event.repeat) return;
      if (key === "arrowleft" || key === "a") this.choose((this.index + 2) % 3);
      else if (key === "arrowright" || key === "d") this.choose((this.index + 1) % 3);
      else if (key === "1" || key === "2" || key === "3") this.choose(Number(key) - 1);
      else if (key === "enter" || key === " ") {
        event.preventDefault();
        this.go();
      }
    }));
    watchFrame(this, (frame) => this.applyFrame(frame));
    this.choose(this.index, true);
    this.ctx.onEvent({ type: "announce", message: this.text.intro });
  }

  private hangGarland() {
    if (!this.textures.exists("garland")) return;
    const reduced = this.ctx.reducedMotion;
    for (let i = 0; i < GARLAND.most; i += 1) {
      const parts: Phaser.GameObjects.GameObject[] = [this.add.image(0, 0, "garland").setOrigin(0, 0).setScale(0.8)];
      GARLAND.bulbs.forEach(([x, y, color], j) => {
        const glow = this.add.image(x, y, "glow").setDisplaySize(52, 52).setTint(color).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.6);
        parts.push(glow);
        if (!reduced) this.tweens.add({ targets: glow, alpha: 0.22, duration: 820 + j * 130, delay: i * 190 + j * 240, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      });
      parts.push(this.add.image(0, 10, "garland-bow").setOrigin(0.5, 0.36).setScale(0.8));
      this.garland.push(this.add.container(0, 0, parts));
    }
  }

  private hangBaubles() {
    makeDiningTextures(this);
    const reduced = this.ctx.reducedMotion;
    BAUBLES.forEach(([u, drop, tint, scale], i) => {
      const thread = this.add.graphics();
      thread.lineStyle(4, HEX.ink, 1);
      thread.lineBetween(0, -400, 0, drop);
      thread.lineStyle(1.6, HEX.sun, 1);
      thread.lineBetween(0, -400, 0, drop);
      const ball = this.add.image(0, drop, "bauble").setOrigin(0.5, 0.06).setTint(tint).setScale(scale);
      const shine = this.add.image(0, drop + 22 * scale, "glow").setDisplaySize(110 * scale, 110 * scale).setTint(tint).setAlpha(0.35).setBlendMode(Phaser.BlendModes.ADD);
      const root = this.add.container(u * W, 0, [thread, shine, ball]).setAngle(reduced ? 0 : -2.4);
      this.baubles.push(root);
      if (!reduced) this.tweens.add({ targets: root, angle: 2.4, duration: 1900 + i * 170, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    });
  }

  private pulseButton() {
    const base = this.startBtn.scale;
    this.tweens.killTweensOf(this.startBtn);
    this.startBtn.setScale(base);
    this.tweens.add({ targets: this.startBtn, scale: base * 1.05, duration: 620, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }

  private applyFrame(frame: Frame) {
    this.frame = frame;
    const gw = frame.width;
    const gh = frame.height;
    this.cameras.main.setSize(gw, gh);
    const wallH = frame.kind === "tall" ? Math.round(gh * 0.3) : Math.round(420 * gh / H);
    this.wall.setSize(gw, wallH);
    this.floor.setPosition(0, wallH).setSize(gw, gh - wallH);
    this.shade.setSize(gw, gh);
    this.vignette.setDisplaySize(gw, gh);
    const hang = frame.kind === "full" ? 1 : Math.min(1, gh / H) * (frame.kind === "tall" ? 0.7 : 1);
    const swag = hang * GARLAND.scale;
    const count = Math.min(GARLAND.most - 1, Math.max(2, Math.round(gw / (GARLAND.w * swag))));
    const fit = gw / (count * GARLAND.w);
    this.garland.forEach((g, i) => g.setVisible(i <= count).setPosition(i * GARLAND.w * fit, -14 * fit).setScale(fit));
    this.baubles.forEach((b, i) => b.setPosition(BAUBLES[i][0] * gw, 0).setScale(hang));
    for (const f of this.feathers) f.setPosition(40 + (gw - 80) * (f.getData("u") as number), 40 + (gh - 80) * (f.getData("v") as number));
    const u = frame.unit;
    const safe = frame.safe;
    this.hintText.setText((TOUCH_UI ? (frame.kind === "tall" ? this.text.swipeHint : this.text.touchHint) : this.text.keysHint).toUpperCase());
    const v = frame.height / H;
    if (frame.kind === "full") {
      this.spot = { cx: W / 2, cardY: 590, scale: 1, spacing: 500, carousel: false };
      this.titleBox.setPosition(W / 2, 92).setScale(1);
      this.arenaLabel.setOrigin(0, 0).setPosition(34, 166).setScale(1);
      this.hintText.setPosition(W / 2, H - 46).setScale(1);
      this.startBtn.setPosition(W - 230, H - 70).setScale(1);
      this.dots.clear();
    } else if (frame.kind === "band") {
      const btnScale = (48 * u) / 92;
      const btnW = 320 * btnScale;
      const right = gw - safe.right - 24 * u;
      const room = right - btnW - 28 * u - (safe.left + 24 * u);
      const k = Math.min(1.1 * v, room / 1460);
      const cx = safe.left + 24 * u + room / 2;
      this.spot = { cx, cardY: 572 * v, scale: k, spacing: 500 * k, carousel: false };
      this.titleBox.setPosition(cx, 86 * v).setScale(v);
      this.arenaLabel.setOrigin(0.5, 0.5).setPosition(right - btnW / 2, 86 * v).setScale(1.15 * v);
      this.hintText.setPosition(cx, gh - 40 * v).setScale(1.2 * v);
      this.startBtn.setPosition(right - btnW / 2, 572 * v).setScale(btnScale);
      this.dots.clear();
    } else {
      const top = 14 * u;
      const titleScale = Math.min(1, (gw - 24 * u) / (this.titleBox.width + 20));
      this.titleBox.setPosition(gw / 2, top + 52 * titleScale).setScale(titleScale);
      const arenaY = top + 104 * titleScale + 26 * u;
      this.arenaLabel.setOrigin(0.5, 0.5).setPosition(gw / 2, arenaY).setScale((15 * u) / 30);
      const btnScale = (54 * u) / 92;
      const btnY = gh - safe.bottom - 22 * u - 46 * btnScale;
      this.startBtn.setPosition(gw / 2, btnY).setScale(btnScale);
      const hintY = btnY - 46 * btnScale - 20 * u;
      this.hintText.setPosition(gw / 2, hintY).setScale((14 * u) / 30);
      const dotsY = hintY - 24 * u;
      const cardTop = arenaY + 22 * u;
      const cardBottom = dotsY - 18 * u;
      const scale = Math.min((gw * 0.68) / CARD.w, (cardBottom - cardTop) / (CARD.h + 20));
      this.spot = { cx: gw / 2, cardY: (cardTop + cardBottom) / 2, scale, spacing: (CARD.w * scale * 0.5 + 18 * u + CARD.w * scale * 0.82 * 0.5), carousel: true };
      this.dots.setData("y", dotsY);
    }
    if (!this.ctx.reducedMotion) this.pulseButton();
    for (const c of this.cards) c.root.setInteractive({ useHandCursor: !this.spot.carousel });
    this.paint(true);
  }

  private relative(j: number) {
    return ((j - this.index + 4) % 3) - 1;
  }

  private swipeStart(p: Phaser.Input.Pointer) {
    if (!this.spot.carousel || this.starting) return;
    this.swipe = { id: p.id, x: p.x, y: p.y, at: this.time.now };
  }

  private swipeEnd(p: Phaser.Input.Pointer) {
    const sw = this.swipe;
    if (!sw || sw.id !== p.id || !this.spot.carousel || this.starting) return;
    this.swipe = null;
    const dx = p.x - sw.x;
    const dy = p.y - sw.y;
    const u = this.frame.unit;
    if (Math.abs(dx) > 34 * u && Math.abs(dx) > Math.abs(dy) * 1.2) {
      this.choose((this.index + (dx < 0 ? 1 : 2)) % 3);
      return;
    }
    if (Math.hypot(dx, dy) > 14 * u) return;
    const hit = this.cards.find((c) => {
      const w = (CARD.w * c.root.scaleX) / 2;
      const h = (CARD.h * c.root.scaleY) / 2;
      return Math.abs(p.x - c.root.x) < w && Math.abs(p.y - c.root.y) < h;
    });
    if (!hit) return;
    const i = KIDS.indexOf(hit.kid);
    if (i === this.index) this.go();
    else this.choose(i);
  }

  private paintDots() {
    const g = this.dots;
    g.clear();
    if (!this.spot.carousel) return;
    const u = this.frame.unit;
    const y = this.dots.getData("y") as number;
    const gap = 22 * u;
    KIDS.forEach((kid, i) => {
      const x = this.spot.cx + (i - 1) * gap;
      const on = i === this.index;
      const r = (on ? 6 : 4.5) * u;
      g.fillStyle(HEX.ink, 1);
      g.fillCircle(x + 1.2 * u, y + 1.6 * u, r + 1.5 * u);
      g.fillStyle(on ? KID_INFO[kid].color : HEX.paper, on ? 1 : 0.55);
      g.fillCircle(x, y, r);
    });
  }

  private sfx(name: PajamaSfx, volume = 1) {
    this.ctx.audio.play(PAJAMA_SFX[name], { volume });
  }

  private makeCard(kid: KidId, x: number, y: number, wins: number, wonHere: boolean): Card {
    const fonts = this.ctx.fonts;
    const info = KID_INFO[kid];
    const parts: Phaser.GameObjects.GameObject[] = [];
    const g = this.add.graphics();
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(-CARD.w / 2 + 9, -CARD.h / 2 + 11, CARD.w, CARD.h, 26);
    g.fillStyle(CARD_BG[kid], 1);
    g.fillRoundedRect(-CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h, 26);
    g.fillStyle(0xffffff, 0.22);
    g.fillRoundedRect(-CARD.w / 2 + 16, -CARD.h / 2 + 16, CARD.w - 32, 120, 18);
    parts.push(g);
    const frame = this.add.graphics();
    parts.push(frame);
    parts.push(cartoonText(this, 0, -CARD.h / 2 + 62, info.name.toUpperCase(), { size: 74, color: CSS.ink, font: fonts.display, stroke: 0, shadow: false }).setOrigin(0.5));
    parts.push(cartoonText(this, 0, -CARD.h / 2 + 118, info.title[this.locale].toUpperCase(), { size: 30, color: CSS.ink, font: fonts.display, stroke: 0, shadow: false }).setOrigin(0.5).setAlpha(0.85));
    const floorY = FLOOR_Y;
    parts.push(this.add.image(0, floorY + 4, "blob").setDisplaySize(190, 46).setAlpha(0.5));
    const fx = this.add.graphics();
    parts.push(fx);
    const scale = CARD_KID / KID_RES;
    const idle = kidTexture(kid, "idle-f", 1);
    const sprite = this.add.image(0, floorY, idle.key).setOrigin(idle.ox, idle.oy).setScale(scale);
    const held = this.add.image(0, 0, "pillow").setScale((0.62 * 1.32) / 1.25).setTint(info.tint);
    const heldBack = this.add.image(0, 0, "pillow").setScale((0.62 * 1.32) / 1.25).setTint(info.tint);
    const flyer = this.add.image(0, 0, "pillow").setScale(0.5).setTint(kid === "mila" ? KID_INFO.bruno.tint : info.tint).setVisible(false);
    const pop = this.add.image(0, 0, kid === "mila" ? "icon-heart-on" : "star").setVisible(false);
    parts.push(heldBack, sprite, held, flyer, pop);
    const bars = STATS[kid].bars;
    BAR_ICONS.forEach((icon, i) => {
      const label = this.text.bars[i];
      const by = 160 + i * 52;
      parts.push(this.add.image(-CARD.w / 2 + 42, by, icon).setScale(0.82));
      parts.push(cartoonText(this, -CARD.w / 2 + 66, by, label, { size: 24, color: CSS.ink, font: fonts.display, stroke: 0, shadow: false }).setOrigin(0, 0.5));
      const bg = this.add.graphics();
      const bx = 34;
      for (let s = 0; s < 5; s += 1) {
        bg.fillStyle(HEX.ink, 1);
        bg.fillRoundedRect(bx + s * 36 - 2, by - 13, 33, 28, 7);
        bg.fillStyle(s < bars[i] ? info.color : HEX.paper, s < bars[i] ? 1 : 0.65);
        bg.fillRoundedRect(bx + s * 36, by - 15, 29, 24, 6);
      }
      parts.push(bg);
    });
    if (wins > 0) {
      const wg = this.add.graphics();
      wg.fillStyle(HEX.ink, 1);
      wg.fillRoundedRect(CARD.w / 2 - 152 + 4, -CARD.h / 2 + 150 + 4, 132, 40, 10);
      wg.fillStyle(HEX.sun, 1);
      wg.fillRoundedRect(CARD.w / 2 - 152, -CARD.h / 2 + 150, 132, 40, 10);
      wg.lineStyle(3.5, HEX.ink, 1);
      wg.strokeRoundedRect(CARD.w / 2 - 152, -CARD.h / 2 + 150, 132, 40, 10);
      parts.push(wg, this.add.image(CARD.w / 2 - 128, -CARD.h / 2 + 170, "icon-trophy").setScale(0.8));
      parts.push(cartoonText(this, CARD.w / 2 - 104, -CARD.h / 2 + 170, `${wins}`, { size: 26, color: CSS.ink, font: fonts.display, stroke: 0, shadow: false }).setOrigin(0, 0.5));
    }
    if (wonHere) parts.push(this.wonStamp());
    const root = this.add.container(x, y, parts).setSize(CARD.w, CARD.h).setInteractive({ useHandCursor: true });
    root.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => {
      if (this.spot.carousel) return;
      const i = KIDS.indexOf(kid);
      if (i === this.index) this.go();
      else this.choose(i);
    });
    const card: Card = { kid, root, sprite, held, heldBack, frame, fx, flyer, pop, x, hover: false, hoverAt: 0 };
    root.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => {
      if (TOUCH_UI || this.spot.carousel) return;
      card.hover = true;
      card.hoverAt = this.time.now;
      this.paint();
    });
    root.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => {
      card.hover = false;
      this.paint();
    });
    return card;
  }

  private wonStamp() {
    const fonts = this.ctx.fonts;
    const label = cartoonText(this, 0, 0, this.text.wonHere, { size: 21, color: CSS.ink, font: fonts.display, stroke: 0, shadow: false }).setOrigin(0, 0.5);
    const w = label.width + 58;
    const x0 = -CARD.w / 2 + 20;
    const cy = -CARD.h / 2 + 170;
    const g = this.add.graphics();
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(x0 + 4, cy - 20 + 4, w, 40, 10);
    g.fillStyle(HEX.screen, 1);
    g.fillRoundedRect(x0, cy - 20, w, 40, 10);
    g.lineStyle(3.5, HEX.ink, 1);
    g.strokeRoundedRect(x0, cy - 20, w, 40, 10);
    g.fillStyle(HEX.paper, 1);
    g.fillCircle(x0 + 22, cy, 12);
    g.strokeCircle(x0 + 22, cy, 12);
    g.lineStyle(4, HEX.ink, 1);
    g.beginPath();
    g.moveTo(x0 + 16, cy);
    g.lineTo(x0 + 21, cy + 5);
    g.lineTo(x0 + 29, cy - 5);
    g.strokePath();
    label.setPosition(x0 + 42, cy + 1);
    return this.add.container(0, 0, [g, label]);
  }

  private paint(snap = false) {
    const reduced = this.ctx.reducedMotion || snap;
    const spot = this.spot;
    this.paintDots();
    this.cards.forEach((c, j) => {
      const on = j === this.index;
      const hover = c.hover && !on && !spot.carousel;
      c.frame.clear();
      if (on) {
        c.frame.lineStyle(10, HEX.sun, 1);
        c.frame.strokeRoundedRect(-CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h, 26);
        c.frame.lineStyle(4, HEX.ink, 1);
        c.frame.strokeRoundedRect(-CARD.w / 2 - 7, -CARD.h / 2 - 7, CARD.w + 14, CARD.h + 14, 30);
      } else if (hover) {
        c.frame.lineStyle(9, KID_INFO[c.kid].color, 1);
        c.frame.strokeRoundedRect(-CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h, 26);
        c.frame.lineStyle(3, HEX.ink, 1);
        c.frame.strokeRoundedRect(-CARD.w / 2 + 6, -CARD.h / 2 + 6, CARD.w - 12, CARD.h - 12, 22);
      } else {
        c.frame.lineStyle(6, HEX.ink, 1);
        c.frame.strokeRoundedRect(-CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h, 26);
      }
      this.tweens.killTweensOf(c.root);
      const rel = this.relative(j);
      const k = spot.scale;
      const target = spot.carousel
        ? { x: spot.cx + rel * spot.spacing, y: spot.cardY + (on ? 0 : 14 * this.frame.unit), scale: k * (on ? 1 : 0.82), alpha: on ? 1 : 0.62 }
        : { x: spot.cx + (j - 1) * spot.spacing, y: spot.cardY + (on ? -20 : hover ? -2 : 10) * k, scale: k * (on ? 1.02 : hover ? 0.97 : 0.94), alpha: on || hover ? 1 : 0.82 };
      c.x = target.x;
      const jump = spot.carousel && Math.abs(c.root.x - target.x) > spot.spacing * 1.5;
      if (reduced || jump) c.root.setPosition(target.x, target.y).setScale(target.scale).setAlpha(target.alpha);
      else this.tweens.add({ targets: c.root, x: target.x, y: target.y, scale: target.scale, alpha: target.alpha, duration: spot.carousel ? 260 : 220, ease: spot.carousel ? "Cubic.easeOut" : "Back.easeOut" });
      c.root.setDepth(on ? 2 : 1);
    });
  }

  private choose(i: number, silent = false) {
    this.index = i;
    this.loopStart = this.time.now;
    this.paint();
    if (!silent) {
      this.sfx("pick", 0.8);
      this.time.delayedCall(120, () => this.sfx(KIDS[i] === "deco" ? "step" : KIDS[i] === "bruno" ? "throw" : "boing", 0.6));
      const kid = KIDS[i];
      const picked = this.text.picked(KID_INFO[kid].name, KID_INFO[kid].title[this.locale]);
      this.ctx.onEvent({ type: "announce", message: this.wonHere.includes(kid) ? `${picked} ${this.text.wonHereSay}` : picked });
    }
  }

  private go() {
    if (this.starting) return;
    this.starting = true;
    const kid = KIDS[this.index];
    this.registry.set("kid", kid);
    this.registry.set("forcedKid", false);
    this.sfx("go", 0.9);
    const card = this.cards[this.index];
    const cheer = kidTexture(kid, "cheer", 1);
    card.sprite.setTexture(cheer.key).setOrigin(cheer.ox, cheer.oy);
    const fade = () => this.scene.start("arena", { mode: "play" });
    if (this.ctx.reducedMotion) {
      this.time.delayedCall(150, fade);
      return;
    }
    this.tweens.add({ targets: card.root, scale: 1.08, duration: 160, yoyo: true });
    this.cameras.main.fadeOut(320, 20, 15, 38);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, fade);
  }

  private perform(kid: KidId, ms: number): Act {
    const a = this.act;
    a.pose = "idle-f";
    a.x = 0;
    a.facing = 1;
    a.angle = 0;
    a.sy = 1;
    a.flyer = null;
    a.lines = 0;
    a.target = 0;
    a.pop = 0;
    a.showHeld = true;
    const run = (["run-a", "run-b", "run-c", "run-d"] as const)[Math.floor(ms / 55) % 4];
    if (kid === "deco") {
      if (ms < 220) a.sy = 1 - Math.sin((ms / 220) * Math.PI) * 0.07;
      else if (ms < 560) {
        const k = (ms - 220) / 340;
        a.pose = `${run}-s`;
        a.x = k * 112;
        a.lines = 1;
      } else if (ms < 680) {
        a.pose = "idle-s";
        a.x = 112;
        a.angle = -8;
      } else if (ms < 1120) {
        const k = (ms - 680) / 440;
        a.pose = `${run}-s`;
        a.x = 112 - k * 224;
        a.facing = -1;
        a.lines = -1;
      } else if (ms < 1240) {
        a.pose = "idle-s";
        a.x = -112;
        a.facing = -1;
        a.angle = 8;
      } else if (ms < 1520) {
        const k = (ms - 1240) / 280;
        a.pose = `${run}-s`;
        a.x = -112 + k * 112;
        a.lines = 1;
      } else a.pose = "react";
      return a;
    }
    if (kid === "bruno") {
      a.facing = 1;
      if (ms < 420) a.pose = "idle-s";
      else if (ms < 720) a.pose = "windup-s";
      else if (ms < 1500) {
        a.pose = ms < 1100 ? "throw-s" : "react";
        a.showHeld = false;
      } else a.pose = "idle-s";
      if (ms >= 760 && ms < 1060) {
        const k = (ms - 760) / 300;
        a.flyer = { x: 40 + (TARGET.x - 40) * k, y: -100 + (TARGET.y + 100) * k - Math.sin(k * Math.PI) * 50, angle: k * 540 };
      }
      if (ms >= 1060) a.target = Math.max(0, 1 - (ms - 1060) / 500);
      if (ms >= 1060 && ms < 1500) a.pop = (ms - 1060) / 440;
      return a;
    }
    a.pose = "idle-f";
    if (ms >= 420 && ms < 760) {
      const k = (ms - 420) / 340;
      a.flyer = { x: -230 + 210 * k, y: -170 + Math.sin(k * Math.PI) * -30, angle: k * 600 };
    } else if (ms >= 760 && ms < 1300) {
      a.pose = "hurt";
      a.sy = ms < 860 ? 0.86 : 1;
      a.angle = Math.sin((ms - 760) / 50) * (1 - (ms - 760) / 540) * 9;
    } else if (ms >= 1300 && ms < 1520) {
      a.angle = Math.sin((ms - 1300) / 30) * 5;
    } else if (ms >= 1520 && ms < 2150) {
      a.pose = "react";
      a.pop = (ms - 1520) / 630;
    }
    return a;
  }

  update(time: number) {
    const reduced = this.ctx.reducedMotion;
    const scale = CARD_KID / KID_RES;
    this.cards.forEach((c, j) => {
      const on = j === this.index;
      const live = on || (c.hover && !this.spot.carousel && !this.starting);
      let act: Act | null = null;
      if (on && this.starting) {
        act = this.perform(c.kid, 99999);
        act.pose = "cheer";
      } else if (live && !reduced) act = this.perform(c.kid, (time - (on ? this.loopStart : c.hoverAt)) % LOOP[c.kid]);
      const pose = act?.pose ?? (live && reduced ? "cheer" : "idle-f");
      const facing = act?.facing ?? 1;
      const t = kidTexture(c.kid, pose, facing);
      c.sprite.setTexture(t.key).setOrigin(t.ox, t.oy).setX(act?.x ?? 0).setAngle(act?.angle ?? 0);
      const bob = reduced ? 1 : 1 + Math.sin(time / 260 + j) * 0.02;
      c.sprite.setScale(scale, scale * bob * (act?.sy ?? 1));
      const anchor = PILLOW_ANCHORS[pose];
      const show = act?.showHeld ?? true;
      c.held.setVisible(show && anchor?.layer === "front");
      c.heldBack.setVisible(show && anchor?.layer === "back");
      if (anchor) {
        const k = CARD_KID;
        const img = anchor.layer === "front" ? c.held : c.heldBack;
        img.setPosition((act?.x ?? 0) + anchor.x * k * facing, FLOOR_Y + anchor.y * k * bob).setAngle(anchor.angle * facing).setFlipX(facing < 0);
      }
      c.flyer.setVisible(Boolean(act?.flyer));
      if (act?.flyer) c.flyer.setPosition(act.flyer.x, act.flyer.y).setAngle(act.flyer.angle);
      c.fx.clear();
      if (live && act && c.kid === "deco" && act.lines) {
        const x = act.x - act.lines * 70;
        for (const [dy, len] of [
          [-110, 60],
          [-60, 84],
          [-10, 52],
        ]) {
          c.fx.lineStyle(9, HEX.ink, 0.85);
          c.fx.lineBetween(x, dy, x - act.lines * len, dy);
          c.fx.lineStyle(5, HEX.paper, 1);
          c.fx.lineBetween(x, dy, x - act.lines * len, dy);
        }
      }
      if (live && c.kid === "bruno" && !reduced) {
        const wob = act ? act.target * Math.sin(time / 30) * 6 : 0;
        const tx = TARGET.x + wob;
        c.fx.fillStyle(HEX.ink, 1);
        c.fx.fillCircle(tx + 3, TARGET.y + 4, 36);
        for (const [r, color] of [
          [34, HEX.paper],
          [25, HEX.tomato],
          [16, HEX.paper],
          [8, HEX.tomato],
        ] as const) {
          c.fx.fillStyle(color, 1);
          c.fx.fillCircle(tx, TARGET.y, r);
        }
        c.fx.lineStyle(4, HEX.ink, 1);
        c.fx.strokeCircle(tx, TARGET.y, 34);
        c.fx.lineStyle(6, HEX.ink, 1);
        c.fx.lineBetween(tx, TARGET.y + 34, tx, FLOOR_Y);
      }
      const pop = act?.pop ?? 0;
      c.pop.setVisible(live && pop > 0 && pop < 1);
      if (pop > 0 && pop < 1) {
        const at = c.kid === "bruno" ? { x: TARGET.x, y: TARGET.y - 40 } : { x: 104, y: -118 };
        c.pop.setPosition(at.x, at.y - pop * 40).setScale((c.kid === "mila" ? 1.1 : 0.9) * (0.6 + Math.min(1, pop * 3) * 0.6)).setAlpha(1 - Math.max(0, pop - 0.7) / 0.3).setAngle(pop * 90);
      }
    });
  }
}
