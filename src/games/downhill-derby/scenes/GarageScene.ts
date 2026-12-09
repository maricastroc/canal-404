import * as Phaser from "phaser";
import { getAudio } from "@/lib/audio/engine";
import type { Locale } from "@/i18n/locales";
import { RACE_COPY, type GhostState, type RaceCopy } from "../copy";
import { CART_BARS, CART_IDS, UNLOCKS, type CartId } from "../sim/carts";
import type { CourseId } from "../sim/course";
import type { TrackWins } from "../save";
import { DOWNHILL_SFX } from "../sounds";
import type { Frame } from "../layout";
import { CartView } from "./cart";
import { currentFrame, watchFrame } from "./frame";
import { star } from "./fx";
import { H, W } from "./hud";
import { keyArrows } from "../../kit/keyArrows";
import { CSS, HEX } from "@/games/kit/colors";
import { coarsePointer } from "@/games/kit/touch";
import { CAMPAIGN_COURSES } from "../sim/score";
import { currentDevice, subscribeDevice } from "@/lib/input-device";

export type GarageHost = {
  locale: Locale;
  fonts: { display: string; body: string };
  reducedMotion: boolean;
  pick: (cart: CartId) => void;
  toggleGhost: () => boolean;
  announce: (message: string) => void;
};

export type GarageData = { attract: boolean; course: CourseId; index: number; cart: CartId; ghost: boolean; ghosts: readonly CartId[]; unlocked: readonly CartId[]; wins: TrackWins; pennant: boolean; fresh: { cart: CartId; played: boolean } | null };

const CW = 400;
const CH = 560;
const GAP = 40;
const X0 = (W - (CW * 4 + GAP * 3)) / 2;
const Y0 = 220;
const TITLE_Y = 76;
const TRACK_Y = 160;
const ART_Y = 248;
const NAME_Y = 268;
const RIDER_Y = 306;
const BARS_Y = 342;
const BAR_ROW = 27;
const TRAIT_Y = 458;
const STREET = 804;
const ROW_Y = 834;
const GO_Y = 922;
const GO_H = 92;
const GO_MIN_W = 440;
const HINT = { y: 1055, size: 22 };
const LOCKED = 0xd8d2ea;
const TRACK_OFF = 0xc4bbd8;
const TRACK_RATIO = 1.8;
const SPARKS = [HEX.sun, HEX.mint, HEX.bubblegum, HEX.paper];
const BAR_FILL: Record<CartId, number> = { deco: 0xff8a1f, bruno: 0x3fb58c, lina: 0xee5d97, mila: 0x8f6fe6 };
const POP = 1;
const HOP = 0.42;
const REVEAL_END = POP + 0.9;
const REVEAL_SKIP = new Set(["ArrowLeft", "KeyA", "ArrowRight", "KeyD", "ArrowDown", "KeyS", "ArrowUp", "KeyW", "Space", "Enter", "NumpadEnter", "KeyG"]);

type Badge = { g: Phaser.GameObjects.Graphics; icon: Phaser.GameObjects.Image; count: Phaser.GameObjects.Text };

type Bars = { g: Phaser.GameObjects.Graphics; labels: Phaser.GameObjects.Text[] };

type Card = { cart: CartId; x: number; g: Phaser.GameObjects.Graphics; view: CartView; name: Phaser.GameObjects.Text; rider: Phaser.GameObjects.Text; bars: Bars; trait: Phaser.GameObjects.Text; lock: Phaser.GameObjects.Graphics | null; badge: Badge | null; shake: number };

type Box = { x: number; y: number; w: number; h: number };

type Reveal = { cart: CartId; t: number; popped: boolean; landed: boolean; sticker: Phaser.GameObjects.Container | null; spot: { x: number; y: number; s: number }; fx: Phaser.GameObjects.Graphics | null; flyer: Phaser.GameObjects.Graphics | null; from: { x: number; y: number; s: number } };

type Focus = "cart" | "ghost" | "go";

type RowSpec = { h: number; title: number; lead: number; icon: number; pad: number; gap: number; track: number; line: number; drop: number; max: number };

type GhostRow = { box: Box; hit: Box; spec: RowSpec; g: Phaser.GameObjects.Graphics; icon: Phaser.GameObjects.Image; glyph: Phaser.GameObjects.Image; title: Phaser.GameObjects.Text; lead: Phaser.GameObjects.Text; shake: number };

type Tile = Box & { cart: CartId; g: Phaser.GameObjects.Graphics; head: Phaser.GameObjects.Image; lock: Phaser.GameObjects.Graphics | null; badge: Badge | null };

type Tall = {
  u: number;
  row: number;
  card: Box;
  art: { x: number; y: number; scale: number };
  bg: Phaser.GameObjects.Graphics;
  views: Map<CartId, CartView>;
  name: Phaser.GameObjects.Text;
  rider: Phaser.GameObjects.Text;
  bars: Bars;
  trait: Phaser.GameObjects.Text;
  lock: Phaser.GameObjects.Graphics;
  tiles: Tile[];
  go: Box;
  swipe: { id: number; x: number } | null;
  shake: number;
};

export class GarageScene extends Phaser.Scene {
  private host!: GarageHost;
  private copy!: RaceCopy;
  private data0!: GarageData;
  private cards: Card[] = [];
  private selected = 0;
  private goG!: Phaser.GameObjects.Graphics;
  private goText!: Phaser.GameObjects.Text;
  private goBox: Box = { x: 0, y: 0, w: 0, h: 0 };
  private row: GhostRow | null = null;
  private ghost = false;
  private knob = 0;
  private focus: Focus = "cart";
  private goDown = false;
  private ghostDown = false;
  private hover = false;
  private t = 0;
  private frame!: Frame;
  private ox = 0;
  private oy = 0;
  private tall: Tall | null = null;
  private reveal: Reveal | null = null;

  constructor() {
    super("garage");
  }

  init(data: GarageData) {
    this.data0 = { attract: data.attract ?? true, course: data.course ?? "arlindo", index: data.index ?? 0, cart: data.cart ?? "deco", ghost: data.ghost ?? false, ghosts: data.ghosts ?? [], unlocked: data.unlocked ?? [], wins: data.wins ?? {}, pennant: data.pennant ?? false, fresh: data.fresh ?? null };
    this.cards = [];
    this.row = null;
    this.focus = "cart";
    this.goDown = false;
    this.ghostDown = false;
    this.hover = false;
    this.t = 0;
    this.tall = null;
    this.reveal = null;
  }

  create() {
    this.host = this.registry.get("garage") as GarageHost;
    this.copy = RACE_COPY[this.host.locale];
    const d = this.data0;
    this.ghost = d.ghost;
    this.selected = Math.max(0, CART_IDS.indexOf(d.cart));
    const fresh = d.attract ? null : d.fresh;
    if (fresh) {
      this.selected = CART_IDS.indexOf(fresh.cart);
      this.reveal = { cart: fresh.cart, t: 0, popped: false, landed: false, sticker: null, spot: { x: 0, y: 0, s: 1 }, fx: null, flyer: null, from: { x: 0, y: 0, s: 0 } };
    }
    this.knob = this.ghostState() === "on" ? 1 : 0;
    let first = true;
    watchFrame(this, () => {
      if (first) {
        first = false;
        return;
      }
      const played = this.reveal ? { cart: this.reveal.cart, played: true } : this.data0.fresh;
      this.scene.restart({ ...this.data0, cart: CART_IDS[this.selected], fresh: played });
    });
    this.frame = currentFrame(this);
    this.ox = this.frame.view.x;
    this.oy = this.frame.view.y;
    this.cameras.main.setScroll(-this.ox, -this.oy);
    if (this.frame.kind === "side") this.drawSideBands();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.removeAllListeners();
      this.input.setDefaultCursor("");
      for (const c of this.cards) c.view.destroy();
      for (const v of this.tall?.views.values() ?? []) v.destroy();
    });
    if (this.frame.kind === "tall") {
      this.createTall();
      this.startReveal();
      return;
    }
    const display = (size: number, color = CSS.paper, stroke = 0) => ({ fontFamily: this.host.fonts.display, fontSize: `${size}px`, color, ...(stroke ? { stroke: CSS.ink, strokeThickness: stroke } : {}) });
    const body = (size: number, color = CSS.ink) => ({ fontFamily: this.host.fonts.body, fontSize: `${size}px`, color, fontStyle: "700" });
    this.drawBackdrop();
    this.add.text(W / 2, TITLE_Y, this.copy.garage.title.toUpperCase(), display(96, CSS.paper, 16)).setOrigin(0.5);
    const track = this.add.text(W / 2, TRACK_Y, this.trackLabel(d), body(32)).setOrigin(0.5);
    const pill = this.add.graphics();
    pill.fillStyle(HEX.ink, 1);
    pill.fillRoundedRect(W / 2 - track.width / 2 - 30, TRACK_Y - 32, track.width + 60, 64, 32);
    pill.fillStyle(HEX.sun, 1);
    pill.fillRoundedRect(W / 2 - track.width / 2 - 24, TRACK_Y - 26, track.width + 48, 52, 26);
    track.setDepth(1);
    const layer = this.add.layer();
    layer.setDepth(2);
    CART_IDS.forEach((cart, i) => {
      const x = X0 + i * (CW + GAP);
      const g = this.add.graphics();
      const view = new CartView(this, layer, cart, { scale: 0.94 });
      const locked = this.looksLocked(cart);
      view.setPennant(d.pennant);
      const name = this.add.text(x + CW / 2, Y0 + NAME_Y, this.copy.carts[cart].toUpperCase(), display(32, CSS.ink)).setOrigin(0.5, 0).setDepth(3);
      const rider = this.add.text(x + CW / 2, Y0 + RIDER_Y, this.copy.rivalNames[cart], body(24, "#6a6385")).setOrigin(0.5, 0).setDepth(3);
      const bars = this.makeBars(20, 1);
      const unlock = UNLOCKS[cart];
      const text = locked && unlock ? this.copy.garage.locked[cart === "mila" ? "mila" : "lina"] : this.copy.garage.traits[cart];
      const trait = this.add.text(x + CW / 2, Y0 + TRAIT_Y, text, { ...body(20, locked ? "#a3402c" : "#3d3554"), align: "center", wordWrap: { width: CW - 44 } }).setOrigin(0.5, 0).setDepth(3);
      const lock = locked ? this.drawLock() : null;
      if (locked) view.setAlpha(0.45);
      this.cards.push({ cart, x, g, view, name, rider, bars, trait, lock, badge: this.makeBadge(cart, 4), shake: 0 });
    });
    if (!d.attract) {
      this.row = this.makeGhostRow({ h: 60, title: 24, lead: 20, icon: 34, pad: 18, gap: 14, track: 34, line: 5, drop: 3, max: 760 }, W / 2, ROW_Y, 14, 22, 12);
      const touch = coarsePointer();
      const keys = this.add.text(W / 2, HINT.y, touch ? this.copy.garage.touch : this.copy.garage.keys, body(HINT.size, CSS.paper)).setOrigin(0.5).setDepth(6);
      keyArrows(keys);
      const pad = this.add.text(W / 2, HINT.y, this.copy.garage.pad, body(HINT.size, CSS.paper)).setOrigin(0.5).setDepth(6);
      const show = () => {
        const onPad = currentDevice() === "pad";
        keys.setVisible(!onPad);
        pad.setVisible(onPad);
      };
      show();
      const stop = subscribeDevice(show);
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, stop);
      this.events.once(Phaser.Scenes.Events.DESTROY, stop);
    }
    const goW = Math.max(GO_MIN_W, this.row?.box.w ?? 0);
    this.goBox = { x: W / 2 - goW / 2, y: GO_Y, w: goW, h: GO_H };
    this.goG = this.add.graphics().setDepth(5);
    this.goText = this.add.text(W / 2, GO_Y + GO_H / 2, this.copy.garage.go.toUpperCase(), display(60, CSS.ink)).setOrigin(0.5).setDepth(6);
    this.goG.setVisible(!d.attract);
    this.goText.setVisible(!d.attract);
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => this.pointer(p, true));
    this.input.on("pointerup", (p: Phaser.Input.Pointer) => this.pointer(p, false));
    this.input.on("pointerupoutside", (p: Phaser.Input.Pointer) => this.pointer(p, false));
    this.input.on("pointermove", (p: Phaser.Input.Pointer) => this.hoverAt(p));
    this.redraw();
    this.startReveal();
  }

  private trackLabel(d: GarageData) {
    const name = this.copy.courses[d.course];
    return CAMPAIGN_COURSES.includes(d.course) ? this.copy.garage.track(d.index + 1, name) : this.copy.garage.special(name);
  }

  private createTall() {
    const f = this.frame;
    const u = f.unit;
    const d = this.data0;
    const k = Phaser.Math.Clamp(f.css.w / 390, 0.86, 1.14);
    const left = f.safe.left + 12 * u;
    const right = f.width - f.safe.right - 12 * u;
    const w = right - left;
    const display = (size: number, color = CSS.paper, stroke = 0) => ({ fontFamily: this.host.fonts.display, fontSize: `${size}px`, color, ...(stroke ? { stroke: CSS.ink, strokeThickness: stroke } : {}) });
    const body = (size: number, color = CSS.ink) => ({ fontFamily: this.host.fonts.body, fontSize: `${size}px`, color, fontStyle: "700" });
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x8fd4f7, 0x8fd4f7, 0xd6f0fb, 0xd6f0fb, 1);
    sky.fillRect(0, 0, f.width, f.height);
    const street = f.height * 0.8;
    sky.fillStyle(0xbfe6f7, 1);
    for (let i = 0; i < 7; i += 1) {
      const x = i * 90 * u - 20 * u;
      const h = (60 + ((i * 53) % 50)) * u;
      sky.fillRect(x, street - h, 74 * u, h);
      sky.fillTriangle(x - 6 * u, street - h, x + 37 * u, street - h - 30 * u, x + 80 * u, street - h);
    }
    sky.fillStyle(0x6b6585, 1);
    sky.fillRect(0, street, f.width, f.height - street);
    sky.fillStyle(0xcfc6e0, 1);
    sky.fillRect(0, street - 8 * u, f.width, 9 * u);
    sky.fillStyle(HEX.ink, 1);
    sky.fillRect(0, street + 1 * u, f.width, 3 * u);
    const top = f.safe.top + 10 * u;
    const title = this.add.text(f.width / 2, top + 22 * u * k, this.copy.garage.title.toUpperCase(), display(60, CSS.paper, 12)).setOrigin(0.5);
    title.setScale(Math.min((34 * u * k) / 60, w / Math.max(1, title.width)));
    const track = this.add.text(f.width / 2, top + 60 * u * k, this.trackLabel(d), body(30)).setOrigin(0.5).setDepth(1);
    track.setScale(Math.min((14 * u * k) / 30, (w - 40 * u) / Math.max(1, track.width)));
    const pw = track.width * track.scaleX + 32 * u;
    const ph = 30 * u * k;
    const pill = this.add.graphics();
    pill.fillStyle(HEX.ink, 1);
    pill.fillRoundedRect(f.width / 2 - pw / 2 - 3 * u, track.y - ph / 2 - 3 * u, pw + 6 * u, ph + 6 * u, ph / 2 + 3 * u);
    pill.fillStyle(HEX.sun, 1);
    pill.fillRoundedRect(f.width / 2 - pw / 2, track.y - ph / 2, pw, ph, ph / 2);
    const bottom = f.height - f.safe.bottom - 14 * u;
    const goH = 58 * u * k;
    const go = { x: left, y: bottom - goH, w, h: goH };
    this.goBox = go;
    if (!d.attract) {
      const rowH = 46 * u * k;
      this.row = this.makeGhostRow({ h: rowH, title: 14.5 * u * k, lead: 12.5 * u * k, icon: 24 * u * k, pad: 12 * u * k, gap: 10 * u * k, track: 26 * u * k, line: 3 * u, drop: 3 * u, max: w }, f.width / 2, go.y - 16 * u - rowH, 4 * u, 9 * u, 6 * u);
    }
    const tileH = 76 * u * k;
    const tilesY = (this.row ? this.row.box.y - 22 * u : bottom) - tileH;
    const cardY = track.y + ph / 2 + 14 * u;
    const card = { x: left, y: cardY, w, h: Math.max(150 * u, tilesY - 20 * u - cardY) };
    const bg = this.add.graphics().setDepth(1);
    const layer = this.add.layer();
    layer.setDepth(2);
    const textW = card.w - 36 * u;
    const name = this.add.text(card.x + card.w / 2, 0, "", display(60, CSS.ink)).setOrigin(0.5, 0).setDepth(3);
    name.setData("base", (22 * u * k) / 60).setData("room", textW);
    const rider = this.add.text(card.x + card.w / 2, 0, "", body(30, "#6a6385")).setOrigin(0.5, 0).setDepth(3).setScale((15 * u * k) / 30);
    const row = 18 * u * k;
    const bars = this.makeBars(30, (12 * u * k) / 30);
    const traitScale = (13 * u * k) / 30;
    const trait = this.add.text(card.x + card.w / 2, 0, "", { ...body(30, "#3d3554"), align: "center", wordWrap: { width: textW / traitScale } }).setOrigin(0.5, 0).setDepth(3).setScale(traitScale);
    const texts = [...Object.values(this.copy.garage.traits), ...Object.values(this.copy.garage.locked)];
    const traitH = Math.max(...texts.map((text) => trait.setText(text).height * traitScale));
    const textH = name.setText("A").height * (name.getData("base") as number) + 2 * u + rider.setText("A").height * rider.scaleY + 8 * u + row * 4 + 8 * u + traitH;
    const artH = Math.max(card.h * 0.2, Math.min(card.h * 0.37, card.h - textH - 44 * u));
    const scale = Math.min((w * 0.62) / 300, artH / 250);
    const art = { x: card.x + card.w / 2 + 20 * scale, y: card.y + 18 * u + artH, scale };
    const views = new Map<CartId, CartView>();
    for (const cart of CART_IDS) {
      const view = new CartView(this, layer, cart, { scale });
      view.setPennant(d.pennant);
      view.setVisible(false);
      views.set(cart, view);
    }
    const lock = this.drawLock().setScale(0.8 * u * k).setPosition(card.x + card.w - 34 * u, card.y + 34 * u);
    const gap = 8 * u;
    const tw = (w - gap * 3) / 4;
    const tiles: Tile[] = CART_IDS.map((cart, i) => {
      const x = left + i * (tw + gap);
      const g = this.add.graphics().setDepth(1);
      const head = this.add.image(x + tw / 2, tilesY + tileH * 0.5 + 4 * u, `${cart}-head-normal`).setOrigin(0.5, 0.62).setScale((50 * u * k) / 190).setDepth(2);
      const locked = this.looksLocked(cart);
      if (locked) head.setAlpha(0.45);
      const tl = locked ? this.drawLock().setScale(0.42 * u * k).setPosition(x + tw - 15 * u, tilesY + 17 * u) : null;
      return { cart, x, y: tilesY, w: tw, h: tileH, g, head, lock: tl, badge: this.makeBadge(cart, 3) };
    });
    this.goG = this.add.graphics().setDepth(5);
    this.goText = this.add.text(go.x + go.w / 2, go.y + go.h / 2, this.copy.garage.go.toUpperCase(), display(60, CSS.ink)).setOrigin(0.5).setDepth(6);
    this.goText.setScale(Math.min((28 * u * k) / 60, (go.w - 30 * u) / Math.max(1, this.goText.width)));
    this.goG.setVisible(!d.attract);
    this.goText.setVisible(!d.attract);
    this.tall = { u, row, card, art, bg, views, name, rider, bars, trait, lock, tiles, go, swipe: null, shake: 0 };
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => this.pointerTall(p, true));
    this.input.on("pointerup", (p: Phaser.Input.Pointer) => this.pointerTall(p, false));
    this.input.on("pointerupoutside", (p: Phaser.Input.Pointer) => this.pointerTall(p, false));
    this.input.on("pointermove", (p: Phaser.Input.Pointer) => this.hoverAt(p));
    this.redraw();
  }

  private redrawTall(t: Tall) {
    const attract = this.data0.attract;
    const cart = CART_IDS[this.selected];
    const locked = this.looksLocked(cart);
    const u = t.u;
    const c = t.card;
    const dx = t.shake > 0 ? Math.sin(t.shake * 60) * 8 * u * t.shake : 0;
    const g = t.bg;
    g.clear();
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(c.x - 4 * u + dx, c.y - 4 * u + 8 * u, c.w + 8 * u, c.h + 8 * u, 22 * u);
    g.fillRoundedRect(c.x - 4 * u + dx, c.y - 4 * u, c.w + 8 * u, c.h + 8 * u, 22 * u);
    g.fillStyle(locked ? LOCKED : HEX.paper, 1);
    g.fillRoundedRect(c.x + dx, c.y, c.w, c.h, 18 * u);
    g.fillStyle(0xffffff, 0.26);
    g.fillRoundedRect(c.x + 12 * u + dx, c.y + 9 * u, c.w - 24 * u, 10 * u, 5 * u);
    for (const [id, view] of t.views) {
      view.setVisible(id === cart);
      view.setAlpha(locked ? 0.45 : 1);
    }
    const room = t.name.getData("room") as number;
    t.name.setText(this.copy.carts[cart].toUpperCase()).setScale(1);
    t.name.setScale(Math.min(t.name.getData("base") as number, room / Math.max(1, t.name.width)));
    t.rider.setText(this.copy.rivalNames[cart]);
    const unlock = UNLOCKS[cart];
    t.trait.setText(locked && unlock ? this.copy.garage.locked[cart === "mila" ? "mila" : "lina"] : this.copy.garage.traits[cart]).setColor(locked ? "#a3402c" : "#3d3554");
    const artH = 250 * t.art.scale;
    const nameH = t.name.height * t.name.scaleY;
    const riderH = t.rider.height * t.rider.scaleY;
    const row = t.row;
    const barsW = Math.min(c.w - 48 * u, row * 14);
    const textH = nameH + 2 * u + riderH + 8 * u + row * 4 + 8 * u + t.trait.height * t.trait.scaleY;
    const total = artH + 16 * u + textH;
    t.art.y = c.y + Math.max(14 * u, (c.h - total) / 2) + artH;
    t.name.setPosition(c.x + c.w / 2 + dx, t.art.y + 16 * u);
    t.rider.setPosition(c.x + c.w / 2 + dx, t.name.y + nameH + 2 * u);
    const barsY = t.rider.y + riderH + 8 * u;
    this.drawBars(t.bars, cart, c.x + (c.w - barsW) / 2 + dx, barsY, barsW, row, locked ? 0.55 : 1);
    t.trait.setPosition(c.x + c.w / 2 + dx, barsY + row * 4 + 8 * u);
    g.fillStyle(0x000000, 0.08);
    g.fillEllipse(t.art.x - 20 * t.art.scale + dx, t.art.y + 4 * u, 300 * t.art.scale, 26 * t.art.scale);
    t.lock.setVisible(locked).setX(c.x + c.w - 34 * u + dx);
    if (this.reveal?.sticker) {
      this.reveal.sticker.setVisible(cart === this.reveal.cart);
      this.reveal.spot = { x: c.x + 46 * u + dx, y: c.y + 14 * u, s: this.reveal.spot.s };
      this.placeSticker();
    }
    for (const tile of t.tiles) {
      const on = tile.cart === cart && !attract;
      const off = this.looksLocked(tile.cart);
      const lift = on ? -5 * u : 0;
      const tg = tile.g;
      tg.clear();
      tg.fillStyle(HEX.ink, 1);
      tg.fillRoundedRect(tile.x - 3 * u, tile.y - 3 * u + 6 * u, tile.w + 6 * u, tile.h + 6 * u, 16 * u);
      tg.fillRoundedRect(tile.x - 3 * u, tile.y - 3 * u + lift, tile.w + 6 * u, tile.h + 6 * u, 16 * u);
      tg.fillStyle(on ? HEX.sun : off ? LOCKED : HEX.paper, 1);
      tg.fillRoundedRect(tile.x, tile.y + lift, tile.w, tile.h, 13 * u);
      tg.fillStyle(0xffffff, on ? 0.35 : 0.22);
      tg.fillRoundedRect(tile.x + 8 * u, tile.y + 6 * u + lift, tile.w - 16 * u, 7 * u, 3.5 * u);
      if (on) {
        tg.lineStyle(4 * u, HEX.ink, 1);
        tg.strokeRoundedRect(tile.x - 8 * u, tile.y - 8 * u + lift, tile.w + 16 * u, tile.h + 16 * u, 20 * u);
      }
      tile.head.setY(tile.y + tile.h * 0.5 + 4 * u + lift).setTexture(`${tile.cart}-head-${on ? "happy" : "normal"}`);
      tile.lock?.setY(tile.y + 17 * u + lift);
      if (tile.badge) this.placeBadge(tile.badge, tile.x + tile.w + 6 * u, tile.y - 10 * u + lift, 22 * u, on ? HEX.paper : HEX.sun);
    }
    if (!attract) {
      const ready = !locked;
      const go = t.go;
      const gg = this.goG;
      const y = go.y + (this.goDown ? 4 * u : 0);
      gg.clear();
      if (this.focus === "go") this.focusRing(gg, go.x - 9 * u, go.y - 9 * u, go.w + 18 * u, go.h + 24 * u, 26 * u, 3 * u);
      gg.fillStyle(HEX.ink, 1);
      gg.fillRoundedRect(go.x - 4 * u, go.y - 4 * u + (this.goDown ? 2 * u : 6 * u), go.w + 8 * u, go.h + 8 * u, 20 * u);
      gg.fillRoundedRect(go.x - 4 * u, y - 4 * u, go.w + 8 * u, go.h + 8 * u, 20 * u);
      gg.fillStyle(ready ? (this.goDown ? 0xf2b92f : HEX.sun) : LOCKED, 1);
      gg.fillRoundedRect(go.x, y, go.w, go.h, 16 * u);
      gg.fillStyle(0xffffff, 0.3);
      gg.fillRoundedRect(go.x + 12 * u, y + 7 * u, go.w - 24 * u, 9 * u, 4.5 * u);
      this.goText.setY(go.y + go.h / 2 + (this.goDown ? 4 * u : 0)).setAlpha(ready ? 1 : 0.55);
    }
    this.drawGhostRow();
  }

  private pointerTall(p: Phaser.Input.Pointer, down: boolean) {
    const t = this.tall;
    if (!t || this.data0.attract) return;
    const inBox = (b: Box, pad = 0) => this.inside(p.x, p.y, b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2);
    if (down && this.revealing()) {
      this.finishReveal();
      return;
    }
    if (down) {
      this.pointerFocus();
      if (inBox(t.go, 4 * t.u)) {
        this.goDown = true;
        this.redraw();
        return;
      }
      if (this.row && inBox(this.row.hit)) {
        this.ghostDown = true;
        this.drawGhostRow();
        return;
      }
      const index = t.tiles.findIndex((tile) => inBox(tile, 4 * t.u));
      if (index >= 0) {
        getAudio().play(DOWNHILL_SFX.beep);
        if (index !== this.selected) {
          this.selected = index;
          this.redraw();
          this.sayCart();
        }
        return;
      }
      if (inBox(t.card)) t.swipe = { id: p.id, x: p.x };
      return;
    }
    if (t.swipe && t.swipe.id === p.id) {
      const dx = p.x - t.swipe.x;
      t.swipe = null;
      if (Math.abs(dx) > 36 * t.u) this.move(dx < 0 ? 1 : -1);
      return;
    }
    if (this.releaseGhost(p)) return;
    if (!this.goDown) return;
    this.goDown = false;
    this.redraw();
    if (inBox(t.go, 10 * t.u)) this.confirm();
  }

  private drawLock() {
    const g = this.add.graphics().setDepth(4);
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(-30, -8, 60, 48, 10);
    g.lineStyle(10, HEX.ink, 1);
    g.beginPath();
    g.arc(0, -8, 18, Math.PI, 0, false);
    g.strokePath();
    g.fillStyle(HEX.sun, 1);
    g.fillCircle(0, 12, 7);
    g.fillRect(-3, 12, 6, 14);
    return g;
  }

  private makeBadge(cart: CartId, depth: number): Badge | null {
    const wins = this.data0.wins[cart] ?? 0;
    if (wins <= 0 || !this.unlocked(cart)) return null;
    const g = this.add.graphics().setDepth(depth);
    const icon = this.add.image(0, 0, "dd-ico-trophy").setDepth(depth);
    const count = this.add.text(0, 0, `${wins}`, { fontFamily: this.host.fonts.display, fontSize: "64px", color: CSS.ink }).setOrigin(0, 0.5).setDepth(depth);
    return { g, icon, count };
  }

  private placeBadge(b: Badge, right: number, top: number, h: number, fill: number) {
    const size = h * 0.6;
    const pad = h * 0.3;
    const gap = h * 0.14;
    b.icon.setDisplaySize(size, size);
    b.count.setScale((h * 0.62) / 64);
    const w = pad + size + gap + b.count.width * b.count.scaleX + pad;
    const x = right - w;
    const r = h * 0.3;
    const g = b.g;
    g.clear();
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(x + h * 0.08, top + h * 0.1, w, h, r);
    g.fillStyle(fill, 1);
    g.fillRoundedRect(x, top, w, h, r);
    g.lineStyle(Math.max(2, h * 0.08), HEX.ink, 1);
    g.strokeRoundedRect(x, top, w, h, r);
    b.icon.setPosition(x + pad + size / 2, top + h / 2);
    b.count.setPosition(x + pad + size + gap, top + h / 2);
  }

  private unlocked(cart: CartId) {
    return !UNLOCKS[cart] || this.data0.unlocked.includes(cart);
  }

  private looksLocked(cart: CartId) {
    return !this.unlocked(cart) || (this.reveal?.cart === cart && !this.reveal.popped);
  }

  private revealing() {
    return !!this.reveal && this.reveal.t < REVEAL_END;
  }

  private startReveal() {
    const r = this.reveal;
    if (!r) return;
    r.sticker = this.makeSticker();
    r.spot.s = this.tall ? (20 * this.tall.u * Phaser.Math.Clamp(this.frame.css.w / 390, 0.86, 1.14)) / 44 : 1;
    r.fx = this.add.graphics().setDepth(7);
    this.redraw();
    if (this.data0.fresh?.played || this.host.reducedMotion) {
      this.popReveal(this.data0.fresh?.played === true);
      this.finishReveal();
    }
  }

  private makeSticker() {
    const text = this.add.text(0, 0, this.copy.garage.fresh.tag, { fontFamily: this.host.fonts.display, fontSize: "44px", color: CSS.ink }).setOrigin(0.5);
    const w = text.width + 36;
    const h = text.height + 8;
    const g = this.add.graphics();
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(-w / 2 - 5, -h / 2 + 3, w + 10, h + 10, 16);
    g.fillRoundedRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, 16);
    g.fillStyle(HEX.bubblegum, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    g.fillStyle(0xffffff, 0.3);
    g.fillRoundedRect(-w / 2 + 12, -h / 2 + 6, w - 24, 8, 4);
    return this.add.container(0, 0, [g, text]).setDepth(7).setRotation(-0.14).setScale(0);
  }

  private placeSticker() {
    const r = this.reveal;
    if (!r?.sticker) return;
    const grow = r.popped ? Phaser.Math.Easing.Back.Out(Phaser.Math.Clamp((r.t - POP - 0.1) / 0.3, 0, 1)) : 0;
    r.sticker.setPosition(r.spot.x, r.spot.y).setScale(r.spot.s * grow);
  }

  private revealView(cart: CartId) {
    return this.cards.find((c) => c.cart === cart)?.view ?? this.tall?.views.get(cart) ?? null;
  }

  private revealLocks(r: Reveal) {
    const big = this.tall && CART_IDS[this.selected] === r.cart ? this.tall.lock : null;
    return [this.cards.find((c) => c.cart === r.cart)?.lock, this.tall?.tiles.find((x) => x.cart === r.cart)?.lock, big].filter((g): g is Phaser.GameObjects.Graphics => !!g);
  }

  private popReveal(silent: boolean) {
    const r = this.reveal;
    if (!r || r.popped) return;
    const cart = r.cart;
    const card = this.cards.find((c) => c.cart === cart);
    const t = this.tall;
    const tile = t?.tiles.find((x) => x.cart === cart);
    const lock = card?.lock ?? (t && CART_IDS[this.selected] === cart ? t.lock : null);
    if (lock && !silent && !this.host.reducedMotion) {
      r.from = { x: lock.x, y: lock.y, s: lock.scaleX };
      r.flyer = this.drawLock().setDepth(8).setPosition(lock.x, lock.y).setScale(lock.scaleX);
    }
    r.popped = true;
    if (card) {
      card.lock?.destroy();
      card.lock = null;
      card.view.setAlpha(1);
      card.trait.setText(this.copy.garage.traits[cart]).setColor("#3d3554");
    }
    t?.lock.setRotation(0);
    if (tile) {
      tile.lock?.destroy();
      tile.lock = null;
      tile.head.setAlpha(1);
    }
    if (!silent) {
      getAudio().play(DOWNHILL_SFX.unlock);
      this.host.announce(this.copy.garage.fresh.announce(this.copy.carts[cart], this.copy.rivalNames[cart], this.copy.garage.traits[cart]));
      if (!this.host.reducedMotion) this.revealView(cart)?.takeoff(0.5);
    }
    this.redraw();
  }

  private landReveal(r: Reveal) {
    r.landed = true;
    const view = this.revealView(r.cart);
    view?.land(0.8);
    view?.react("go");
  }

  private finishReveal() {
    const r = this.reveal;
    if (!r) return;
    if (!r.popped) this.popReveal(false);
    r.t = REVEAL_END;
    if (!r.landed) this.landReveal(r);
    r.flyer?.destroy();
    r.flyer = null;
    r.fx?.clear();
    this.placeSticker();
  }

  private tickReveal(dt: number) {
    const r = this.reveal;
    if (!r || r.t >= REVEAL_END) return;
    r.t = Math.min(REVEAL_END, r.t + dt);
    if (!r.popped && r.t >= POP) this.popReveal(false);
    if (!r.popped) {
      const wiggle = Math.sin(r.t * 40) * 0.22 * Phaser.Math.Clamp((r.t - 0.55) / 0.2, 0, 1);
      for (const lock of this.revealLocks(r)) lock.setRotation(wiggle);
    }
    if (r.popped && !r.landed && r.t - POP >= HOP) this.landReveal(r);
    this.drawSparks(r);
    this.placeSticker();
    if (r.t >= REVEAL_END) this.finishReveal();
  }

  private drawSparks(r: Reveal) {
    const g = r.fx;
    if (!g) return;
    g.clear();
    if (!r.popped) return;
    const e = r.t - POP;
    const f = r.from;
    if (r.flyer) {
      const k = Phaser.Math.Clamp(e / 0.45, 0, 1);
      r.flyer.setPosition(f.x + 60 * f.s * k, f.y - 90 * f.s * k + 150 * f.s * k * k).setRotation(1.6 * k).setScale(f.s * (1 + 0.3 * k)).setAlpha(1 - k);
      if (k >= 1) {
        r.flyer.destroy();
        r.flyer = null;
      }
    }
    const k = e / 0.7;
    if (f.s <= 0 || k >= 1) return;
    const out = Phaser.Math.Easing.Cubic.Out(k);
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2 + 0.3;
      const d = (34 + 150 * out) * f.s;
      star(g, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 15 * f.s * (1 - k * 0.6), k * 4 + i, SPARKS[i % SPARKS.length], 1 - k * k);
    }
  }

  private hop(cart: CartId) {
    const r = this.reveal;
    if (!r || r.cart !== cart || !r.popped || r.landed) return 0;
    return Math.sin(Math.PI * Phaser.Math.Clamp((r.t - POP) / HOP, 0, 1));
  }

  private drawBackdrop() {
    const g = this.add.graphics();
    g.fillGradientStyle(0x8fd4f7, 0x8fd4f7, 0xd6f0fb, 0xd6f0fb, 1);
    g.fillRect(0, 0, W, H);
    g.fillStyle(0xbfe6f7, 1);
    for (let i = 0; i < 9; i += 1) {
      const x = i * 230 - 40;
      const h = 120 + ((i * 53) % 90);
      g.fillRect(x, STREET - h, 190, h);
      g.fillTriangle(x - 12, STREET - h, x + 95, STREET - h - 70, x + 202, STREET - h);
    }
    g.fillStyle(0x6b6585, 1);
    g.fillRect(0, STREET, W, H - STREET);
    g.fillStyle(0xcfc6e0, 1);
    g.fillRect(0, STREET - 8, W, 22);
    g.fillStyle(HEX.ink, 1);
    g.fillRect(0, STREET + 14, W, 6);
    g.fillStyle(HEX.paper, 0.5);
    for (let x = 40; x < W; x += 260) g.fillRect(x, 980, 140, 12);
  }

  private redraw() {
    if (this.tall) {
      this.redrawTall(this.tall);
      return;
    }
    const attract = this.data0.attract;
    this.cards.forEach((c, i) => {
      const on = i === this.selected && !attract;
      const locked = this.looksLocked(c.cart);
      const sealed = locked && this.unlocked(c.cart);
      const lift = on ? -14 : 0;
      const dx = c.shake > 0 ? Math.sin(c.shake * 60) * 10 * c.shake : 0;
      const x = c.x + dx;
      const y = Y0 + lift;
      const g = c.g;
      g.clear();
      g.fillStyle(HEX.ink, 1);
      g.fillRoundedRect(x - 6, y - 6 + 12, CW + 12, CH + 12, 30);
      g.fillRoundedRect(x - 6, y - 6, CW + 12, CH + 12, 30);
      g.fillStyle(sealed ? LOCKED : on ? HEX.sun : locked ? LOCKED : HEX.paper, 1);
      g.fillRoundedRect(x, y, CW, CH, 24);
      g.fillStyle(0xffffff, on ? 0.35 : 0.22);
      g.fillRoundedRect(x + 16, y + 12, CW - 32, 16, 8);
      if (on) {
        g.lineStyle(8, HEX.ink, 1);
        g.strokeRoundedRect(x - 18, y - 18, CW + 36, CH + 36, 36);
      }
      c.name.setPosition(x + CW / 2, y + NAME_Y);
      c.rider.setPosition(x + CW / 2, y + RIDER_Y);
      this.drawBars(c.bars, c.cart, x + 34, y + BARS_Y, CW - 68, BAR_ROW, locked && !sealed ? 0.55 : 1);
      c.trait.setPosition(x + CW / 2, y + TRAIT_Y);
      c.lock?.setPosition(x + CW - 44, y + 46);
      if (c.badge) this.placeBadge(c.badge, x + CW - 22, y + 24, 48, on ? HEX.paper : HEX.sun);
      if (this.reveal?.sticker && this.reveal.cart === c.cart) {
        this.reveal.spot = { x: x + 92, y: y + 16, s: 1 };
        this.placeSticker();
      }
    });
    if (!attract) {
      const ready = !this.looksLocked(CART_IDS[this.selected]);
      const go = this.goBox;
      const g = this.goG;
      const x = go.x;
      const y = go.y + (this.goDown ? 4 : 0);
      g.clear();
      if (this.focus === "go") this.focusRing(g, x - 17, go.y - 17, go.w + 34, go.h + 42, 40, 5);
      g.fillStyle(HEX.ink, 1);
      g.fillRoundedRect(x - 6, y - 6 + (this.goDown ? 2 : 8), go.w + 12, go.h + 12, 28);
      g.fillRoundedRect(x - 6, y - 6, go.w + 12, go.h + 12, 28);
      g.fillStyle(ready ? (this.goDown ? 0xf2b92f : HEX.sun) : LOCKED, 1);
      g.fillRoundedRect(x, y, go.w, go.h, 22);
      g.fillStyle(0xffffff, 0.3);
      g.fillRoundedRect(x + 14, y + 10, go.w - 28, 14, 7);
      this.goText.setY(go.y + go.h / 2 + (this.goDown ? 4 : 0));
      this.goText.setAlpha(ready ? 1 : 0.55);
    }
    this.drawGhostRow();
  }

  private makeGhostRow(spec: RowSpec, cx: number, y: number, padX: number, padTop: number, padBottom: number): GhostRow {
    const style = (size: number, color: string) => ({ fontFamily: this.host.fonts.body, fontSize: `${Math.round(size)}px`, color, fontStyle: "700" });
    const g = this.add.graphics().setDepth(5);
    const icon = this.add.image(0, 0, "dd-ico-ghost").setDepth(6);
    const glyph = this.add.image(0, 0, "dd-ico-check").setDepth(6);
    const title = this.add.text(0, 0, this.copy.garage.ghostTitle, style(spec.title, CSS.ink)).setDepth(6);
    const lead = this.add.text(0, 0, this.copy.garage.ghostLater, style(spec.lead, "#6a6385")).setDepth(6);
    const later = lead.width;
    lead.setText(this.copy.garage.ghostLead);
    const text = Math.max(title.width, lead.width, later);
    const fixed = spec.pad + spec.icon + spec.gap + spec.gap * 1.5 + spec.track * TRACK_RATIO + spec.pad;
    const w = Math.min(spec.max, fixed + text);
    const fit = Math.min(1, (w - fixed) / Math.max(1, text));
    title.setScale(fit);
    lead.setScale(fit);
    const box = { x: cx - w / 2, y, w, h: spec.h };
    const hit = { x: box.x - padX, y: box.y - padTop, w: box.w + padX * 2, h: box.h + padTop + padBottom };
    return { box, hit, spec, g, icon, glyph, title, lead, shake: 0 };
  }

  private drawGhostRow() {
    const row = this.row;
    if (!row) return;
    const state = this.ghostState();
    const s = row.spec;
    const b = row.box;
    const g = row.g;
    const l = s.line;
    const dx = row.shake > 0 ? Math.sin(row.shake * 60) * s.h * 0.14 * row.shake : 0;
    const x = b.x + dx;
    const y = b.y + (this.ghostDown ? s.drop * 0.75 : 0);
    const r = b.h / 2;
    g.clear();
    if (this.focus === "ghost") {
      const o = l * 2.6;
      this.focusRing(g, b.x - o, b.y - o, b.w + o * 2, b.h + o * 2 + s.drop, r + o, l);
    }
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(x - l, b.y - l + s.drop, b.w + l * 2, b.h + l * 2, r + l);
    g.fillRoundedRect(x - l, y - l, b.w + l * 2, b.h + l * 2, r + l);
    g.fillStyle(state === "later" ? LOCKED : HEX.paper, 1);
    g.fillRoundedRect(x, y, b.w, b.h, r);
    g.fillStyle(0xffffff, 0.3);
    g.fillRoundedRect(x + r * 0.8, y + b.h * 0.1, b.w - r * 1.6, b.h * 0.12, b.h * 0.06);
    const th = s.track;
    const tw = th * TRACK_RATIO;
    const tx = x + b.w - s.pad - tw;
    const ty = y + (b.h - th) / 2;
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(tx - l, ty - l, tw + l * 2, th + l * 2, th / 2 + l);
    g.fillStyle(state === "on" ? HEX.mint : TRACK_OFF, 1);
    g.fillRoundedRect(tx, ty, tw, th, th / 2);
    g.fillStyle(HEX.ink, 0.14);
    g.fillRoundedRect(tx + th * 0.25, ty + th * 0.12, tw - th * 0.5, th * 0.2, th * 0.1);
    const kr = th / 2 - l * 0.2;
    const kx = tx + th / 2 + (tw - th) * this.knob;
    const ky = ty + th / 2;
    g.fillStyle(HEX.ink, 1);
    g.fillCircle(kx, ky + l * 0.8, kr + l);
    g.fillCircle(kx, ky, kr + l);
    g.fillStyle(HEX.paper, 1);
    g.fillCircle(kx, ky, kr);
    const glyph = state === "later" ? "dd-ico-lock" : "dd-ico-check";
    row.glyph.setTexture(glyph).setVisible(state === "later" || (state === "on" && this.knob > 0.5)).setPosition(kx, ky).setDisplaySize(kr * 1.3, kr * 1.3);
    row.icon.setPosition(x + s.pad + s.icon / 2, y + b.h / 2).setDisplaySize(s.icon, s.icon).setAlpha(state === "on" ? 1 : state === "off" ? 0.7 : 0.4);
    row.lead.setText(state === "later" ? this.copy.garage.ghostLater : this.copy.garage.ghostLead).setColor(state === "later" ? "#8c3422" : "#6a6385");
    const left = x + s.pad + s.icon + s.gap;
    const h1 = row.title.displayHeight;
    const h2 = row.lead.displayHeight;
    const top = y + (b.h - h1 * 0.94 - h2) / 2;
    row.title.setPosition(left, top);
    row.lead.setPosition(left, top + h1 * 0.94);
  }

  private focusRing(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, r: number, line: number) {
    const radius = Math.min(r, h / 2, w / 2);
    g.lineStyle(line * 2.2, HEX.ink, 1);
    g.strokeRoundedRect(x, y, w, h, radius);
    g.lineStyle(line * 1.1, HEX.sun, 1);
    g.strokeRoundedRect(x, y, w, h, radius);
  }

  private ghostAvailable() {
    return this.data0.ghosts.includes(CART_IDS[this.selected]);
  }

  private ghostState(): GhostState {
    if (!this.ghostAvailable()) return "later";
    return this.ghost ? "on" : "off";
  }

  private tickGhost(dt: number) {
    const row = this.row;
    if (!row) return;
    const target = this.ghostState() === "on" ? 1 : 0;
    let dirty = false;
    if (this.knob !== target) {
      const step = this.host.reducedMotion ? 1 : dt * 9;
      this.knob = target > this.knob ? Math.min(target, this.knob + step) : Math.max(target, this.knob - step);
      dirty = true;
    }
    if (row.shake > 0) {
      row.shake = Math.max(0, row.shake - dt);
      dirty = true;
    }
    if (dirty) this.drawGhostRow();
  }

  private releaseGhost(p: Phaser.Input.Pointer) {
    if (!this.ghostDown) return false;
    this.ghostDown = false;
    this.drawGhostRow();
    const hit = this.row?.hit;
    if (hit && this.inside(p.x, p.y, hit.x, hit.y, hit.w, hit.h)) this.flipGhost();
    return true;
  }

  private pointerFocus() {
    if (this.focus === "cart") return;
    this.focus = "cart";
    this.redraw();
  }

  private hoverAt(p: Phaser.Input.Pointer) {
    if (this.data0.attract) return;
    const over = (b: Box) => this.inside(p.x, p.y, b.x, b.y, b.w, b.h);
    const t = this.tall;
    const cards = t ? t.tiles.some(over) : this.cards.some((c) => this.inside(p.x, p.y, c.x, Y0 - 20, CW, CH + 20));
    const hover = (over(this.goBox) && !this.looksLocked(CART_IDS[this.selected])) || (!!this.row && over(this.row.hit)) || cards;
    if (hover === this.hover) return;
    this.hover = hover;
    this.input.setDefaultCursor(hover ? "pointer" : "");
  }

  private move(step: number) {
    this.selected = (this.selected + step + CART_IDS.length) % CART_IDS.length;
    getAudio().play(DOWNHILL_SFX.beep);
    this.redraw();
    this.sayCart();
  }

  private sayCart() {
    const cart = CART_IDS[this.selected];
    const v = CART_BARS[cart];
    const g = this.copy.garage;
    const text = this.looksLocked(cart) && UNLOCKS[cart] ? g.locked[cart === "mila" ? "mila" : "lina"] : g.traits[cart];
    this.host.announce(`${this.copy.carts[cart]}, ${this.copy.rivalNames[cart]}. ${g.barsSpoken([v.speed, v.accel, v.tricks, v.control])} ${text}`);
  }

  private makeBars(size: number, scale: number): Bars {
    const labels = this.copy.garage.bars.map((label) => this.add.text(0, 0, label, { fontFamily: this.host.fonts.display, fontSize: `${size}px`, color: CSS.ink }).setOrigin(0, 0.5).setScale(scale).setDepth(3));
    return { g: this.add.graphics().setDepth(3), labels };
  }

  private drawBars(b: Bars, cart: CartId, left: number, top: number, width: number, row: number, alpha: number) {
    const v = CART_BARS[cart];
    const values = [v.speed, v.accel, v.tricks, v.control];
    const seg = row * 1.04;
    const h = row * 0.62;
    const gap = row * 0.24;
    const line = Math.max(2, row * 0.11);
    const x0 = left + width - (seg * 5 + gap * 4);
    const g = b.g;
    g.clear();
    values.forEach((value, i) => {
      const cy = top + row * i + row / 2;
      b.labels[i].setPosition(left, cy).setAlpha(alpha);
      for (let s = 0; s < 5; s += 1) {
        const x = x0 + s * (seg + gap);
        g.fillStyle(HEX.ink, alpha);
        g.fillRoundedRect(x - line, cy - h / 2 - line, seg + line * 2, h + line * 2, (h + line * 2) / 3);
        g.fillStyle(s < value ? BAR_FILL[cart] : 0xffffff, s < value ? alpha : alpha * 0.75);
        g.fillRoundedRect(x, cy - h / 2, seg, h, h / 3);
      }
    });
  }

  private confirm() {
    const cart = CART_IDS[this.selected];
    if (!this.unlocked(cart)) {
      getAudio().play(DOWNHILL_SFX.beep, { pitch: 0.7 });
      if (this.tall) this.tall.shake = 0.5;
      else this.cards[this.selected].shake = 0.5;
      return;
    }
    getAudio().play(DOWNHILL_SFX.go);
    this.host.pick(cart);
  }

  private flipGhost() {
    if (!this.ghostAvailable()) {
      getAudio().play(DOWNHILL_SFX.beep, { pitch: 0.7 });
      if (this.row) this.row.shake = 0.4;
      this.host.announce(this.copy.garage.ghost("later"));
      return;
    }
    this.ghost = this.host.toggleGhost();
    getAudio().play(DOWNHILL_SFX.beep);
    this.host.announce(this.copy.garage.ghost(this.ghostState()));
    this.drawGhostRow();
  }

  private stepFocus(dir: number) {
    const order: Focus[] = ["cart", "ghost", "go"];
    const next = order[Phaser.Math.Clamp(order.indexOf(this.focus) + dir, 0, order.length - 1)];
    if (next === this.focus) return;
    this.focus = next;
    getAudio().play(DOWNHILL_SFX.beep);
    if (next === "ghost") this.host.announce(this.copy.garage.ghost(this.ghostState()));
    else if (next === "go") this.host.announce(this.copy.garage.go);
    this.redraw();
  }

  key(code: string) {
    if (this.data0.attract) return false;
    if (this.revealing() && REVEAL_SKIP.has(code)) {
      this.finishReveal();
      return true;
    }
    if (code === "ArrowLeft" || code === "KeyA") this.move(-1);
    else if (code === "ArrowRight" || code === "KeyD") this.move(1);
    else if (code === "ArrowDown" || code === "KeyS") this.stepFocus(1);
    else if (code === "ArrowUp" || code === "KeyW") this.stepFocus(-1);
    else if (code === "Space" || code === "Enter" || code === "NumpadEnter") {
      if (this.focus === "ghost") this.flipGhost();
      else this.confirm();
    } else if (code === "KeyG") this.flipGhost();
    else return false;
    return true;
  }

  private inside(px: number, py: number, x: number, y: number, w: number, h: number) {
    const lx = px - this.ox;
    const ly = py - this.oy;
    return lx >= x && lx <= x + w && ly >= y && ly <= y + h;
  }

  private drawSideBands() {
    const f = this.frame;
    const g = this.add.graphics().setDepth(50);
    g.fillStyle(HEX.ink, 1);
    g.fillRect(-this.ox, -this.oy, this.ox, f.height);
    g.fillRect(W, -this.oy, f.width - this.ox - W, f.height);
    if (this.oy > 0) {
      g.fillRect(0, -this.oy, W, this.oy);
      g.fillRect(0, H, W, f.height - this.oy - H);
    }
  }

  private pointer(p: Phaser.Input.Pointer, down: boolean) {
    if (this.data0.attract) return;
    const go = this.goBox;
    const overGo = this.inside(p.x, p.y, go.x, go.y, go.w, go.h);
    if (down && this.revealing()) {
      this.finishReveal();
      return;
    }
    if (down) {
      this.pointerFocus();
      if (overGo) {
        this.goDown = true;
        this.redraw();
        return;
      }
      const hit = this.row?.hit;
      if (hit && this.inside(p.x, p.y, hit.x, hit.y, hit.w, hit.h)) {
        this.ghostDown = true;
        this.drawGhostRow();
        return;
      }
      const index = this.cards.findIndex((c) => this.inside(p.x, p.y, c.x, Y0 - 20, CW, CH + 20));
      if (index >= 0) getAudio().play(DOWNHILL_SFX.beep);
      if (index >= 0 && index !== this.selected) {
        this.selected = index;
        this.redraw();
        this.sayCart();
      }
      return;
    }
    if (this.releaseGhost(p)) return;
    if (!this.goDown) return;
    this.goDown = false;
    this.redraw();
    if (overGo) this.confirm();
  }

  update(_time: number, deltaMs: number) {
    const dt = Math.min(deltaMs, 100) / 1000;
    this.t += dt;
    this.tickGhost(dt);
    this.tickReveal(dt);
    const t = this.tall;
    if (t) {
      const view = t.views.get(CART_IDS[this.selected]);
      const bob = this.data0.attract ? 0 : Math.sin(this.t * 5) * 3 * t.u;
      const dx = t.shake > 0 ? Math.sin(t.shake * 60) * 8 * t.u * t.shake : 0;
      const h = this.hop(CART_IDS[this.selected]);
      view?.update({ x: t.art.x + dx, y: t.art.y + bob - h * 84 * t.art.scale, angle: Math.sin(this.t * 3) * 0.02 - h * 0.08, speed: 0, crouch: false, charge: 0, air: h > 0, spin: 0, accel: 0, bigAir: false, brace: false, paddling: false, distance: this.t * 120, crash: 0, time: this.t, countdown: true }, dt);
      if (t.shake > 0) {
        t.shake = Math.max(0, t.shake - dt);
        this.redraw();
      }
      return;
    }
    let shaking = false;
    this.cards.forEach((c, i) => {
      const on = i === this.selected && !this.data0.attract;
      const x = c.x + CW / 2;
      const h = this.hop(c.cart);
      const y = Y0 + ART_Y + (on ? -14 : 0) + (on ? Math.sin(this.t * 5) * 4 : 0) - h * 96;
      c.view.update({ x, y, angle: (on ? Math.sin(this.t * 3) * 0.02 : 0) - h * 0.08, speed: 0, crouch: false, charge: 0, air: h > 0, spin: 0, accel: 0, bigAir: false, brace: false, paddling: false, distance: on ? this.t * 120 : 0, crash: 0, time: this.t, countdown: true }, dt);
      if (c.shake > 0) {
        c.shake = Math.max(0, c.shake - dt);
        shaking = true;
      }
    });
    if (shaking) this.redraw();
  }
}
