import * as Phaser from "phaser";
import type { Locale } from "@/i18n/locales";
import { formatNumber } from "@/i18n/format";
import type { Frame } from "../layout";
import type { CourseId } from "../sim/course";
import { CSS, HEX } from "@/games/kit/colors";
import { deckBand, deckDots, deckDotsScale, deckLabel, roundPad } from "@/games/kit/deck";
import { iconOrigin } from "@/games/kit/icons";
import { fillRound } from "@/games/kit/shapes";

export type DeckState = { left: boolean; right: boolean; crouch: boolean; jump: boolean };

export type DeckCopy = { stick: string; jump: string; kmh: string; tiers: readonly string[] };

type Grip = { role: "stick"; dx: number; dy: number; crouch: boolean; dir: -1 | 0 | 1 } | { role: "jump" };

type Pad = { x: number; y: number; r: number; gfx: Phaser.GameObjects.Graphics; icon: Phaser.GameObjects.Image; label: Phaser.GameObjects.Text };

type Stick = { x: number; y: number; r: number; base: Phaser.GameObjects.Graphics; knob: Phaser.GameObjects.Graphics; icons: [Phaser.GameObjects.Image, Phaser.GameObjects.Image, Phaser.GameObjects.Image]; label: Phaser.GameObjects.Text };

export const DECK_THEME: Record<CourseId, number> = { arlindo: 0xff9a3d, feira: HEX.lime, antena: 0xa98bef };

const SIDE = { pad: 10, height: 300, width: 92 };
const SIZE = { stick: 50, jump: 38, padGap: 12, margin: 12, lip: 8, label: 12, labelGap: 6, reach: 32, gauge: 29, tierGap: 11, tierPad: 6, tierMin: 7.2 };
const STICK = { travel: 0.62, knob: 0.44, icon: 0.4, inset: 0.68, crouchOn: 0.1, crouchOff: -0.1, spinOn: 0.4, spinOff: 0.25 };
const F = 64;
const TIER_COLORS = [HEX.mint, HEX.mint, HEX.sun, 0xff7a4a];

export class PhoneDeck {
  private readonly owned: Phaser.GameObjects.GameObject[] = [];
  private readonly bg: Phaser.GameObjects.Graphics;
  private readonly dots: Phaser.GameObjects.TileSprite;
  private readonly dotsRight: Phaser.GameObjects.TileSprite;
  private readonly stick: Stick;
  private readonly jump: Pad;
  private readonly coachG: Phaser.GameObjects.Graphics;
  private coachClock = 0;
  private readonly gauge: Phaser.GameObjects.Graphics;
  private readonly trend: [Phaser.GameObjects.Image, Phaser.GameObjects.Image];
  private readonly speedText: Phaser.GameObjects.Text;
  private readonly unitText: Phaser.GameObjects.Text;
  private readonly tierText: Phaser.GameObjects.Text;
  private readonly deltaText: Phaser.GameObjects.Text;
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
  ) {
    const dots = deckDots(scene);
    this.bg = this.add(scene.add.graphics());
    this.dots = this.add(scene.add.tileSprite(0, 0, 8, 8, dots).setOrigin(0, 0));
    this.dotsRight = this.add(scene.add.tileSprite(0, 0, 8, 8, dots).setOrigin(0, 0).setVisible(false));
    const label = (text: string) => this.add(deckLabel(scene, text, fonts.display));
    const icon = (key: string) => this.add(scene.add.image(0, 0, key).setTintFill(HEX.paper));
    this.stick = { x: 0, y: 0, r: 0, base: this.add(scene.add.graphics()), icons: [icon("dd-ico-ccw"), icon("dd-ico-crouch"), icon("dd-ico-cw")], knob: this.add(scene.add.graphics()), label: label(copy.stick) };
    this.jump = { x: 0, y: 0, r: 0, gfx: this.add(scene.add.graphics()), icon: this.add(scene.add.image(0, 0, "dd-ico-jump")), label: label(copy.jump) };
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
    const labelH = this.stick.label.height * labelScale;
    const contentTop = deck.y + lip;
    const contentBottom = frame.height - frame.safe.bottom;
    const tall = Math.max(SIZE.stick, SIZE.jump) * 2 * k;
    const group = tall + SIZE.labelGap * u + labelH;
    const cy = contentTop + Math.max(4 * u, (contentBottom - contentTop - group) / 2) + tall * 0.5;
    const left = frame.safe.left + SIZE.margin * u;
    const right = frame.width - frame.safe.right - SIZE.margin * u;
    const st = this.stick;
    st.r = SIZE.stick * k;
    st.x = left + st.r;
    st.y = cy;
    const jump = this.jump;
    jump.r = SIZE.jump * k;
    jump.x = right - jump.r;
    jump.y = cy;
    const labelY = cy + tall / 2 + SIZE.labelGap * u;
    st.label.setScale(labelScale).setPosition(st.x, labelY);
    jump.label.setScale(labelScale).setPosition(jump.x, labelY);
    this.placeIcons();
    const free = jump.x - jump.r - (st.x + st.r);
    this.gaugeR = Math.min(SIZE.gauge * k, free / 2 - 6 * u);
    this.gaugeX = st.x + st.r + free / 2;
    this.gaugeY = cy - 2 * u;
    this.split = this.gaugeX;
    const showGauge = this.gaugeR >= 20 * u;
    const gs = this.gaugeR / (SIZE.gauge * u);
    this.speedText.setVisible(showGauge).setScale((18 * gs * u) / F).setPosition(this.gaugeX, this.gaugeY - 3 * gs * u);
    this.unitText.setVisible(showGauge).setScale((8.5 * gs * u) / F).setPosition(this.gaugeX, this.gaugeY + 12 * gs * u);
    const stickRight = st.x + (st.label.width * labelScale) / 2;
    const jumpLeft = jump.x - (jump.label.width * labelScale) / 2;
    this.tierRoom = 2 * Math.min(this.gaugeX - stickRight, jumpLeft - this.gaugeX) - 2 * (SIZE.tierGap + SIZE.tierPad) * u;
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
    const labelH = this.stick.label.height * labelScale;
    const labelGap = SIZE.labelGap * u;
    const leftX = (leftL + leftR) / 2;
    const rightX = (rightL + rightR) / 2;
    const st = this.stick;
    st.r = Math.min(SIZE.stick * k, (leftR - leftL) / 2);
    st.x = leftX;
    st.y = bottom - labelH - labelGap - st.r;
    st.label.setScale(labelScale).setPosition(st.x, st.y + st.r + labelGap);
    const jump = this.jump;
    jump.r = Math.min(SIZE.jump * k * 1.12, (rightR - rightL) / 2);
    jump.x = rightX;
    jump.y = bottom - labelH - labelGap - jump.r;
    jump.label.setScale(labelScale).setPosition(jump.x, jump.y + jump.r + labelGap);
    this.placeIcons();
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

  private placeIcons() {
    const st = this.stick;
    const size = st.r * STICK.icon;
    const d = st.r * STICK.inset;
    const spots: [number, number][] = [
      [st.x - d, st.y],
      [st.x, st.y + d],
      [st.x + d, st.y],
    ];
    st.icons.forEach((img, i) => img.setOrigin(...iconOrigin(this.scene, img.texture.key)).setDisplaySize(size, size).setPosition(...spots[i]));
    const jump = this.jump;
    jump.icon.setOrigin(...iconOrigin(this.scene, jump.icon.texture.key)).setScale((jump.r * 1.08) / 128);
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
    for (const o of [this.stick.base, this.stick.knob, ...this.stick.icons, this.jump.gfx, this.jump.icon]) o.setAlpha(a);
  }

  release() {
    this.grips.clear();
    this.sync();
  }

  private down(p: Phaser.Input.Pointer) {
    if (!this.enabled) return;
    const x = p.x - this.ox;
    const y = p.y - this.oy;
    if (this.vertical ? x >= 0 && x <= this.frame.view.w : y < this.top - SIZE.reach * this.u) return;
    if (x >= this.split) this.grips.set(p.id, { role: "jump" });
    else {
      const grip: Grip = { role: "stick", dx: 0, dy: 0, crouch: false, dir: 0 };
      this.aim(grip, x, y);
      this.grips.set(p.id, grip);
    }
    this.sync(true);
  }

  private move(p: Phaser.Input.Pointer) {
    const grip = this.grips.get(p.id);
    if (!grip || grip.role !== "stick" || !p.isDown) return;
    this.aim(grip, p.x - this.ox, p.y - this.oy);
    this.sync(true);
  }

  private up(p: Phaser.Input.Pointer) {
    if (!this.grips.delete(p.id)) return;
    this.sync(true);
  }

  private aim(grip: Extract<Grip, { role: "stick" }>, x: number, y: number) {
    const st = this.stick;
    const travel = st.r * STICK.travel;
    let dx = x - st.x;
    let dy = y - st.y;
    const len = Math.hypot(dx, dy);
    if (len > travel) {
      dx *= travel / len;
      dy *= travel / len;
    }
    grip.dx = dx;
    grip.dy = dy;
    const nx = dx / travel;
    const ny = dy / travel;
    if (grip.crouch ? ny < STICK.crouchOff : ny > STICK.crouchOn) grip.crouch = !grip.crouch;
    const side = nx < 0 ? -1 : 1;
    if (Math.abs(nx) >= STICK.spinOn) grip.dir = side;
    else if (Math.abs(nx) < STICK.spinOff) grip.dir = 0;
  }

  private sync(moved = false) {
    const grips = [...this.grips.values()];
    const sticks = grips.flatMap((g) => (g.role === "stick" ? [g] : []));
    const last = sticks[sticks.length - 1];
    const next: DeckState = {
      left: last?.dir === -1,
      right: last?.dir === 1,
      crouch: sticks.some((g) => g.crouch),
      jump: grips.some((g) => g.role === "jump"),
    };
    const s = this.state;
    const same = next.left === s.left && next.right === s.right && next.crouch === s.crouch && next.jump === s.jump;
    if (same && !moved) return;
    this.state = next;
    if (!same) this.apply(next);
    this.redraw();
  }

  coach(button: "left" | "right" | "crouch" | "jump" | null, dt: number) {
    this.coachClock += dt;
    const g = this.coachG;
    g.clear();
    if (!button || !this.enabled || this.state[button]) return;
    const u = this.u;
    const m = (5 + Math.sin(this.coachClock * 9) * 3) * u;
    const ring = (x: number, y: number, r: number) => {
      g.lineStyle(5 * u, HEX.ink, 0.6);
      g.strokeCircle(x, y, r + m);
      g.lineStyle(3 * u, HEX.sun, 1);
      g.strokeCircle(x, y, r + m);
    };
    if (button === "jump") {
      ring(this.jump.x, this.jump.y, this.jump.r);
      return;
    }
    const img = this.stick.icons[button === "left" ? 0 : button === "crouch" ? 1 : 2];
    ring(img.x, img.y, this.stick.r * STICK.icon * 0.7);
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
    const st = this.stick;
    const grip = [...this.grips.values()].reverse().find((g) => g.role === "stick");
    const held = grip?.role === "stick";
    const b = st.base;
    b.clear();
    b.fillStyle(HEX.paper, held ? 0.2 : 0.12);
    b.fillCircle(st.x, st.y, st.r);
    if (this.state.crouch) {
      b.fillStyle(HEX.mint, 0.22);
      b.slice(st.x, st.y, st.r, 0, Math.PI, false);
      b.fillPath();
    }
    b.lineStyle(2.5 * u, HEX.paper, held ? 0.75 : 0.45);
    b.strokeCircle(st.x, st.y, st.r);
    const on = [this.state.left, this.state.crouch, this.state.right];
    st.icons.forEach((img, i) => img.setTintFill(on[i] ? HEX.sun : HEX.paper).setAlpha((on[i] ? 1 : 0.6) * (this.enabled ? 1 : 0.5)));
    const kx = st.x + (held ? grip.dx : 0);
    const ky = st.y + (held ? grip.dy : 0);
    const kr = st.r * STICK.knob;
    const k = st.knob;
    k.clear();
    k.fillStyle(HEX.ink, 1);
    k.fillCircle(kx + 2 * u, ky + 3 * u, kr);
    k.fillStyle(this.state.crouch ? HEX.mint : HEX.paper, 1);
    k.fillCircle(kx, ky, kr);
    k.lineStyle(2.5 * u, HEX.ink, 1);
    k.strokeCircle(kx, ky, kr);
    k.lineStyle(2 * u, HEX.ink, 0.25);
    k.strokeCircle(kx, ky, kr * 0.55);
    const jump = this.jump;
    jump.gfx.clear();
    const dy = roundPad(jump.gfx, jump.x, jump.y, jump.r, HEX.sun, u, this.state.jump);
    jump.icon.setPosition(jump.x, jump.y + dy);
  }
}
