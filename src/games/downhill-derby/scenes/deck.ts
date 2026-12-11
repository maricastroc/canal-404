import * as Phaser from "phaser";
import type { Locale } from "@/i18n/locales";
import { formatNumber } from "@/i18n/format";
import type { Frame } from "../layout";
import type { CourseId } from "../sim/course";
import { CSS, HEX } from "@/games/kit/colors";
import { deckBand, deckDots, deckDotsScale, deckLabel, rockerKey, roundPad } from "@/games/kit/deck";
import { iconOrigin } from "@/games/kit/icons";
import { fillRound } from "@/games/kit/shapes";
import { attentionAlpha, attentionRing } from "@/games/kit/coach";
import type { GameHostContext } from "@/games/types";

export type DeckState = { left: boolean; right: boolean; crouch: boolean; jump: boolean };

export type DeckCopy = { spin: string; crouch: string; jump: string; kmh: string; tiers: readonly string[] };

type Pad = "crouch" | "jump";

type Thumb = "crouch" | -1 | 1;

type Grip = { role: "left"; over: Thumb; hold: boolean } | { role: "jump" };

type Round = { id: Pad; x: number; y: number; r: number; color: number; gfx: Phaser.GameObjects.Graphics; icon: Phaser.GameObjects.Image; label: Phaser.GameObjects.Text };

export const DECK_THEME: Record<CourseId, number> = { arlindo: 0xff9a3d, feira: HEX.lime, antena: 0xa98bef, arraia: HEX.tangerine, christmas: HEX.tomato };

const SIDE = { pad: 10, height: 300, width: 92 };
const SIZE = { square: 58, gap: 9, crouch: 34, jump: 36, padGap: 12, margin: 12, lip: 8, label: 12, labelGap: 6, reach: 32, slack: 10, gauge: 29, tierGap: 11, tierPad: 6, tierMin: 7.2 };
const F = 64;
const TIER_COLORS = [HEX.mint, HEX.mint, HEX.sun, 0xff7a4a];

export class PhoneDeck {
  private readonly owned: Phaser.GameObjects.GameObject[] = [];
  private readonly bg: Phaser.GameObjects.Graphics;
  private readonly dots: Phaser.GameObjects.TileSprite;
  private readonly dotsRight: Phaser.GameObjects.TileSprite;
  private readonly rocker: Phaser.GameObjects.Graphics;
  private readonly arrows: [Phaser.GameObjects.Image, Phaser.GameObjects.Image];
  private readonly spinLabel: Phaser.GameObjects.Text;
  private readonly rounds: [Round, Round];
  private readonly coachG: Phaser.GameObjects.Graphics;
  private coachClock = 0;
  private readonly gauge: Phaser.GameObjects.Graphics;
  private readonly trend: [Phaser.GameObjects.Image, Phaser.GameObjects.Image];
  private readonly speedText: Phaser.GameObjects.Text;
  private readonly unitText: Phaser.GameObjects.Text;
  private readonly tierText: Phaser.GameObjects.Text;
  private readonly deltaText: Phaser.GameObjects.Text;
  private readonly box = new Phaser.Geom.Rectangle();
  private readonly grips = new Map<number, Grip>();
  private frame!: Frame;
  private u = 1;
  private split = 0;
  private gaugeX = 0;
  private gaugeY = 0;
  private gaugeR = 0;
  private top = 0;
  private ox = 0;
  private oy = 0;
  private vertical = false;
  private enabled = true;
  private readonly reduced: boolean;
  private state: DeckState = { left: false, right: false, crouch: false, jump: false };
  private shownTier = -1;
  private tierPop = 0;
  private deltaLife = 0;
  private deltaColor = HEX.mint;
  private speedShown = -1;
  private labelScale = 1;
  private tierRoom = 0;
  private tierBase = 1;
  private tierY = 0;
  private tierOn = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly layer: Phaser.GameObjects.Layer,
    frame: Frame,
    private readonly copy: DeckCopy,
    private readonly fonts: { display: string; body: string },
    private readonly locale: Locale,
    private readonly theme: number,
    private readonly apply: (state: DeckState) => void,
    private readonly tap: () => void,
  ) {
    this.reduced = Boolean((scene.registry.get("ctx") as GameHostContext | undefined)?.reducedMotion);
    const dots = deckDots(scene);
    this.bg = this.add(scene.add.graphics());
    this.dots = this.add(scene.add.tileSprite(0, 0, 8, 8, dots).setOrigin(0, 0));
    this.dotsRight = this.add(scene.add.tileSprite(0, 0, 8, 8, dots).setOrigin(0, 0).setVisible(false));
    this.rocker = this.add(scene.add.graphics());
    this.arrows = [this.add(scene.add.image(0, 0, "dd-ico-ccw")), this.add(scene.add.image(0, 0, "dd-ico-cw"))];
    const label = (text: string) => this.add(deckLabel(scene, text, fonts.display));
    this.spinLabel = label(copy.spin);
    const round = (id: Pad, color: number, icon: string, text: string): Round => ({ id, x: 0, y: 0, r: 0, color, gfx: this.add(scene.add.graphics()), icon: this.add(scene.add.image(0, 0, icon)), label: label(text) });
    this.rounds = [round("crouch", HEX.mint, "dd-ico-crouch", copy.crouch), round("jump", HEX.sun, "dd-ico-jump", copy.jump)];
    this.coachG = this.add(scene.add.graphics());
    this.gauge = this.add(scene.add.graphics());
    this.trend = [this.add(scene.add.image(0, 0, "dd-ico-trend-up").setVisible(false)), this.add(scene.add.image(0, 0, "dd-ico-trend-down").setVisible(false))];
    this.speedText = this.add(scene.add.text(0, 0, "0", { fontFamily: fonts.display, fontSize: `${F}px`, color: CSS.paper }).setOrigin(0.5, 0.5));
    this.unitText = this.add(scene.add.text(0, 0, copy.kmh, { fontFamily: fonts.body, fontSize: `${F}px`, color: "#cfc8e8", fontStyle: "700" }).setOrigin(0.5, 0.5));
    this.tierText = this.add(scene.add.text(0, 0, "", { fontFamily: fonts.display, fontSize: `${F}px`, color: CSS.sun }).setOrigin(0.5, 0.5));
    this.deltaText = this.add(scene.add.text(0, 0, "", { fontFamily: fonts.display, fontSize: `${F}px`, color: CSS.mint, stroke: CSS.ink, strokeThickness: 15 }).setOrigin(0.5, 1).setAlpha(0));
    scene.input.on(Phaser.Input.Events.POINTER_DOWN, this.down, this);
    scene.input.on(Phaser.Input.Events.POINTER_MOVE, this.move, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP, this.up, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.up, this);
    this.layout(frame);
  }

  private add<T extends Phaser.GameObjects.GameObject>(obj: T) {
    this.layer.add(obj);
    this.owned.push(obj);
    return obj;
  }

  destroy() {
    this.scene.input.off(Phaser.Input.Events.POINTER_DOWN, this.down, this);
    this.scene.input.off(Phaser.Input.Events.POINTER_MOVE, this.move, this);
    this.scene.input.off(Phaser.Input.Events.POINTER_UP, this.up, this);
    this.scene.input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.up, this);
    this.grips.clear();
    for (const obj of this.owned) obj.destroy();
    this.owned.length = 0;
  }

  get height() {
    return this.frame.deck.h;
  }

  layout(frame: Frame) {
    this.frame = frame;
    const u = frame.unit;
    this.u = u;
    this.vertical = frame.kind === "side";
    this.ox = frame.view.x;
    this.oy = frame.view.y;
    if (this.vertical) {
      this.layoutSide(frame);
      return;
    }
    const room = (frame.width - frame.safe.left - frame.safe.right) / u;
    const k = Phaser.Math.Clamp(room / 390, 0.84, 1.14) * u;
    const deck = frame.deck;
    this.top = deck.y;
    const lip = SIZE.lip * u;
    const labelScale = (SIZE.label * Math.min(k / u, 1.06) * u) / F;
    this.labelScale = labelScale;
    const labelH = this.spinLabel.height * labelScale;
    const contentTop = deck.y + lip;
    const contentBottom = frame.height - frame.safe.bottom;
    const tall = Math.max(SIZE.square, SIZE.jump * 2, SIZE.crouch * 2) * k;
    const group = tall + SIZE.labelGap * u + labelH;
    const cy = contentTop + Math.max(4 * u, (contentBottom - contentTop - group) / 2) + tall * 0.5;
    const left = frame.safe.left + SIZE.margin * u;
    const right = frame.width - frame.safe.right - SIZE.margin * u;
    const square = SIZE.square * k;
    const gap = SIZE.gap * k;
    const [crouch, jump] = this.rounds;
    crouch.r = SIZE.crouch * k;
    crouch.x = left + crouch.r;
    crouch.y = cy;
    this.box.setTo(crouch.x + crouch.r + SIZE.padGap * k, cy - square / 2, square * 2 + gap, square);
    jump.r = SIZE.jump * k;
    jump.x = right - jump.r;
    jump.y = cy;
    const labelY = cy + tall / 2 + SIZE.labelGap * u;
    this.spinLabel.setScale(labelScale).setPosition(this.box.centerX, labelY);
    for (const r of this.rounds) {
      r.label.setScale(labelScale).setPosition(r.x, labelY);
      r.icon.setOrigin(...iconOrigin(this.scene, r.icon.texture.key)).setScale((r.r * 1.08) / 128);
    }
    this.arrows.forEach((a) => a.setOrigin(...iconOrigin(this.scene, a.texture.key)).setScale((square * 0.56) / 128));
    const free = jump.x - jump.r - this.box.right;
    this.gaugeR = Math.min(SIZE.gauge * k, free / 2 - 6 * u);
    this.gaugeX = this.box.right + free / 2;
    this.gaugeY = cy - 2 * u;
    this.split = this.gaugeX;
    const showGauge = this.gaugeR >= 20 * u;
    const gs = this.gaugeR / (SIZE.gauge * u);
    this.speedText.setVisible(showGauge).setScale((18 * gs * u) / F).setPosition(this.gaugeX, this.gaugeY - 3 * gs * u);
    this.unitText.setVisible(showGauge).setScale((8.5 * gs * u) / F).setPosition(this.gaugeX, this.gaugeY + 12 * gs * u);
    const spinRight = this.box.centerX + (this.spinLabel.width * labelScale) / 2;
    const jumpLeft = jump.x - (jump.label.width * labelScale) / 2;
    this.tierRoom = 2 * Math.min(this.gaugeX - spinRight, jumpLeft - this.gaugeX) - 2 * (SIZE.tierGap + SIZE.tierPad) * u;
    this.tierY = labelY + labelH / 2;
    this.tierOn = showGauge && this.gaugeR >= 24 * u;
    this.fitTier();
    this.tierText.setPosition(this.gaugeX, this.tierY).setScale(this.tierBase);
    this.deltaText.setScale((12 * u) / F).setPosition(this.gaugeX, this.gaugeY - this.gaugeR - 1 * u);
    this.drawBg();
    this.redraw();
  }

  private layoutSide(frame: Frame) {
    const u = this.u;
    const vw = frame.view.w;
    const vh = frame.view.h;
    const pad = SIDE.pad * u;
    const leftL = -this.ox + frame.safe.left + pad;
    const leftR = -pad;
    const rightL = vw + pad;
    const rightR = frame.width - this.ox - frame.safe.right - pad;
    const top = -this.oy + frame.safe.top + pad;
    const bottom = frame.height - this.oy - frame.safe.bottom - pad;
    const colW = Math.min(leftR - leftL, rightR - rightL);
    const k = Phaser.Math.Clamp(Math.min(colW / (SIDE.width * u), (bottom - top) / (SIDE.height * u)), 0.62, 1.1) * u;
    this.top = top;
    const labelScale = (SIZE.label * Math.min(k / u, 1.06) * u) / F;
    this.labelScale = labelScale;
    const labelH = this.spinLabel.height * labelScale;
    const labelGap = SIZE.labelGap * u;
    const leftX = (leftL + leftR) / 2;
    const rightX = (rightL + rightR) / 2;
    const square = Math.min(SIZE.square * k, leftR - leftL);
    const gap = SIZE.gap * k;
    const [crouch, jump] = this.rounds;
    crouch.r = Math.min(SIZE.crouch * k, (leftR - leftL) / 2);
    crouch.x = leftX;
    crouch.y = bottom - labelH - labelGap - crouch.r;
    const spinBottom = crouch.y - crouch.r - SIZE.padGap * k - labelH - labelGap;
    this.box.setTo(leftX - square / 2, spinBottom - square * 2 - gap, square, square * 2 + gap);
    this.spinLabel.setScale(labelScale).setPosition(leftX, spinBottom + labelGap);
    jump.r = Math.min(SIZE.jump * k * 1.12, (rightR - rightL) / 2);
    jump.x = rightX;
    jump.y = bottom - labelH - labelGap - jump.r;
    for (const r of this.rounds) {
      r.label.setScale(labelScale).setPosition(r.x, r.y + r.r + labelGap);
      r.icon.setOrigin(...iconOrigin(this.scene, r.icon.texture.key)).setScale((r.r * 1.08) / 128);
    }
    this.arrows.forEach((a) => a.setOrigin(...iconOrigin(this.scene, a.texture.key)).setScale((square * 0.56) / 128));
    this.split = 0;
    const room = jump.y - jump.r - SIZE.padGap * k - top;
    this.gaugeR = Math.min(SIZE.gauge * k, (rightR - rightL) / 2, (room - 30 * u) / 2);
    this.gaugeX = rightX;
    this.gaugeY = top + 14 * u + this.gaugeR;
    const showGauge = this.gaugeR >= 20 * u;
    const gs = this.gaugeR / (SIZE.gauge * u);
    this.speedText.setVisible(showGauge).setScale((18 * gs * u) / F).setPosition(this.gaugeX, this.gaugeY - 3 * gs * u);
    this.unitText.setVisible(showGauge).setScale((8.5 * gs * u) / F).setPosition(this.gaugeX, this.gaugeY + 12 * gs * u);
    this.tierRoom = rightR - rightL - 2 * SIZE.tierPad * u;
    this.tierY = this.gaugeY + this.gaugeR + 4 * u + labelH / 2;
    this.tierOn = showGauge && this.gaugeR >= 24 * u && this.tierY + labelH < jump.y - jump.r;
    this.fitTier();
    this.tierText.setPosition(this.gaugeX, this.tierY).setScale(this.tierBase);
    this.deltaText.setScale((12 * u) / F).setPosition(this.gaugeX, this.gaugeY - this.gaugeR - 1 * u);
    this.drawSideBg(vw, vh);
    this.redraw();
  }

  private drawSideBg(vw: number, vh: number) {
    const f = this.frame;
    const u = this.u;
    const g = this.bg;
    const x0 = -this.ox;
    const y0 = -this.oy;
    const right = f.width - this.ox;
    const bottom = f.height - this.oy;
    const lip = SIZE.lip * u;
    g.clear();
    deckBand(g, x0, y0, this.ox, f.height, "right", u, lip, this.theme);
    deckBand(g, vw, y0, right - vw, f.height, "left", u, lip, this.theme);
    if (this.oy > 0) {
      g.fillStyle(HEX.ink, 1);
      g.fillRect(0, y0, vw, this.oy);
      g.fillRect(0, vh, vw, bottom - vh);
    }
    this.dots.setPosition(x0, y0).setSize(this.ox - lip, f.height).setTileScale(deckDotsScale(u));
    this.dotsRight.setVisible(true).setPosition(vw + lip, y0).setSize(right - vw - lip, f.height).setTileScale(deckDotsScale(u));
  }

  private drawBg() {
    const f = this.frame;
    const u = this.u;
    const g = this.bg;
    const top = f.deck.y;
    this.dotsRight.setVisible(false);
    const lip = SIZE.lip * u;
    g.clear();
    deckBand(g, 0, top, f.width, f.deck.h + 4, "top", u, lip, this.theme);
    this.dots.setPosition(0, top + lip).setSize(f.width, f.deck.h - lip + 4).setTileScale(deckDotsScale(u));
  }

  enable(on: boolean) {
    this.enabled = on;
    if (!on) this.release();
    const a = on ? 1 : 0.5;
    for (const o of [this.rocker, ...this.arrows, ...this.rounds.flatMap((r) => [r.gfx, r.icon])]) o.setAlpha(a);
  }

  release() {
    this.grips.clear();
    this.sync();
  }

  private thumbAt(x: number, y: number, prev: Thumb | null): Thumb {
    const crouch = this.rounds[0];
    const toward = this.vertical ? y - (this.box.bottom + crouch.y - crouch.r) / 2 : (crouch.x + crouch.r + this.box.x) / 2 - x;
    const bias = prev === "crouch" ? SIZE.slack * this.u : prev === null ? 0 : -SIZE.slack * this.u;
    if (toward + bias > 0) return "crouch";
    return this.dirAt(x, y, prev === "crouch" || prev === null ? 0 : prev);
  }

  private dirAt(x: number, y: number, prev: -1 | 1 | 0): -1 | 1 {
    const pos = this.vertical ? y : x;
    const mid = this.vertical ? this.box.centerY : this.box.centerX;
    const slack = SIZE.slack * this.u;
    if (prev === -1 && pos < mid + slack) return -1;
    if (prev === 1 && pos > mid - slack) return 1;
    return pos < mid ? -1 : 1;
  }

  private down(p: Phaser.Input.Pointer) {
    if (!this.enabled) return;
    const x = p.x - this.ox;
    const y = p.y - this.oy;
    if (this.vertical ? x >= 0 && x <= this.frame.view.w : y < this.top - SIZE.reach * this.u) return;
    const again = x >= this.split && [...this.grips.values()].some((g) => g.role === "jump");
    if (x < this.split) {
      const over = this.thumbAt(x, y, null);
      this.grips.set(p.id, { role: "left", over, hold: over === "crouch" });
    } else this.grips.set(p.id, { role: "jump" });
    this.sync();
    if (again) this.tap();
  }

  private move(p: Phaser.Input.Pointer) {
    const grip = this.grips.get(p.id);
    if (!grip || !p.isDown) return;
    const x = p.x - this.ox;
    const y = p.y - this.oy;
    if (grip.role !== "left") return;
    const over = this.thumbAt(x, y, grip.over);
    if (over === grip.over) return;
    grip.over = over;
    if (over === "crouch") grip.hold = true;
    this.sync();
  }

  private up(p: Phaser.Input.Pointer) {
    if (!this.grips.delete(p.id)) return;
    this.sync();
  }

  private sync() {
    const grips = [...this.grips.values()];
    const lefts = grips.flatMap((g) => (g.role === "left" ? [g] : []));
    const spins = lefts.flatMap((g) => (g.over === "crouch" ? [] : [g.over]));
    const last = spins[spins.length - 1];
    const next: DeckState = {
      left: last === -1,
      right: last === 1,
      crouch: lefts.some((g) => g.over === "crouch" || g.hold),
      jump: grips.some((g) => g.role === "jump"),
    };
    const s = this.state;
    if (next.left === s.left && next.right === s.right && next.crouch === s.crouch && next.jump === s.jump) return;
    this.state = next;
    this.apply(next);
    this.redraw();
  }

  coach(button: "left" | "right" | "crouch" | "jump" | null, dt: number) {
    this.coachClock += dt;
    const g = this.coachG;
    g.clear();
    if (!button || !this.enabled) return;
    if (this.state[button]) return;
    const u = this.u;
    const pad = 6 * u;
    const k = 0.75 * u;
    const alpha = attentionAlpha(this.coachClock * 1000, this.reduced);
    if (button === "crouch" || button === "jump") {
      const b = this.rounds[button === "crouch" ? 0 : 1];
      attentionRing(g, { x: b.x, y: b.y, r: b.r + pad }, k, alpha);
      return;
    }
    const r = this.spinRect(button === "left" ? -1 : 1);
    attentionRing(g, { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2, radius: r.radius + pad }, k, alpha);
  }

  private spinRect(dir: -1 | 1) {
    const box = this.box;
    const long = this.vertical ? box.height : box.width;
    const gap = SIZE.gap * (long / (SIZE.square * 2 + SIZE.gap));
    const half = (long - gap) / 2;
    const w = this.vertical ? box.width : half;
    const h = this.vertical ? half : box.height;
    const shift = dir === -1 ? 0 : half + gap;
    return { x: box.x + (this.vertical ? 0 : shift), y: box.y + (this.vertical ? shift : 0), w, h, radius: Math.min(w, h) * 0.3 };
  }

  flash(text: string, gain: boolean) {
    this.deltaText.setText(text).setColor(gain ? CSS.mint : "#ff9a72");
    this.deltaColor = gain ? HEX.mint : 0xff7a4a;
    this.deltaLife = 1.3;
  }

  private fitTier() {
    this.tierBase = Math.min(this.labelScale * 0.86, this.tierRoom / Math.max(1, this.tierText.width));
    this.tierText.setVisible(this.tierOn && this.tierBase * F >= SIZE.tierMin * this.u);
  }

  setSpeed(dt: number, speed: number, tier: number, trend: number) {
    const kmh = Math.round(speed * 0.036);
    if (kmh !== this.speedShown) {
      this.speedShown = kmh;
      this.speedText.setText(formatNumber(kmh, this.locale));
    }
    if (tier !== this.shownTier) {
      if (tier > this.shownTier && this.shownTier >= 0) this.tierPop = 1;
      this.shownTier = tier;
      this.tierText.setText(this.copy.tiers[tier].toUpperCase()).setColor(["#cfc8e8", CSS.mint, CSS.sun, "#ff7a4a"][tier]);
      this.fitTier();
    }
    this.tierPop = Math.max(0, this.tierPop - dt * 2.5);
    this.deltaLife = Math.max(0, this.deltaLife - dt);
    this.deltaText.setAlpha(Math.min(1, this.deltaLife * 2)).setY(this.gaugeY - this.gaugeR - 1 * this.u - (1.3 - this.deltaLife) * 4 * this.u);
    const u = this.u;
    const r = this.gaugeR;
    const g = this.gauge;
    g.clear();
    for (const icon of this.trend) icon.setVisible(false);
    if (r < 20 * u) return;
    const x = this.gaugeX;
    const y = this.gaugeY;
    g.fillStyle(0x000000, 0.35);
    g.fillCircle(x + 3 * u, y + 4 * u, r);
    g.fillStyle(HEX.plum800, 1);
    g.fillCircle(x, y, r);
    if (this.deltaLife > 0) {
      g.fillStyle(this.deltaColor, 0.3 * Math.min(1, this.deltaLife));
      g.fillCircle(x, y, r);
    }
    g.lineStyle(Math.max(3, 1.6 * u), HEX.ink, 1);
    g.strokeCircle(x, y, r);
    const ar = r - 7 * u * (r / (SIZE.gauge * u));
    const w = Math.max(4, 5.5 * u * (r / (SIZE.gauge * u)));
    g.lineStyle(w, 0x3a3358, 1);
    g.beginPath();
    g.arc(x, y, ar, Math.PI * 0.8, Math.PI * 2.2, false);
    g.strokePath();
    const frac = Math.min(1, speed / 2600);
    g.lineStyle(w, TIER_COLORS[tier], 1);
    g.beginPath();
    g.arc(x, y, ar, Math.PI * 0.8, Math.PI * 0.8 + Math.PI * 1.4 * Math.max(0.01, frac), false);
    g.strokePath();
    if (Math.abs(trend) > 0.04) {
      const up = trend > 0;
      const s = 5 * u * (r / (SIZE.gauge * u));
      const ty = y + r * 0.62;
      this.trend[up ? 0 : 1]
        .setVisible(true)
        .setAlpha(Math.min(1, Math.abs(trend) * 2))
        .setDisplaySize(s * 3.2, s * 3.2)
        .setPosition(x, ty + (up ? s * 0.12 : s * 0.15));
    }
    this.tierText.setScale(this.tierBase * (1 + this.tierPop * 0.2));
    if (!this.tierText.visible) return;
    const pw = this.tierText.width * this.tierBase + SIZE.tierPad * 2 * u;
    const ph = this.tierText.height * this.tierBase + 3 * u;
    g.fillStyle(HEX.plum800, 1);
    fillRound(g, x - pw / 2, this.tierY - ph / 2, pw, ph, ph / 2);
    g.lineStyle(Math.max(2, 1.2 * u), TIER_COLORS[tier], 0.55);
    g.strokeRoundedRect(x - pw / 2, this.tierY - ph / 2, pw, ph, ph / 2);
  }

  private redraw() {
    const u = this.u;
    const g = this.rocker;
    g.clear();
    for (const dir of [-1, 1] as const) {
      const { x, y, w: bw, h: bh, radius } = this.spinRect(dir);
      const dy = rockerKey(g, x, y, bw, bh, radius, u, dir === -1 ? this.state.left : this.state.right);
      this.arrows[dir === -1 ? 0 : 1].setPosition(x + bw / 2, y + bh / 2 + dy);
    }
    for (const b of this.rounds) {
      b.gfx.clear();
      const dy = roundPad(b.gfx, b.x, b.y, b.r, b.color, u, this.state[b.id]);
      b.icon.setPosition(b.x, b.y + dy);
    }
  }
}
