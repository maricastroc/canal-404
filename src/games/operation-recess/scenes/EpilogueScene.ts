import * as Phaser from "phaser";
import type { GameHostContext } from "@/games/types";
import { FLOOR_Y, H, HERO_RES, HERO_SCALE, KID_SCALE, TILE, ZOOM } from "../config";
import { STICKER_IDS, type StickerId } from "../album";
import { COPY } from "../copy";
import { LEVELS } from "../levels";
import { RecessMusic } from "../music";
import { RECESS_SFX } from "../sounds";
import { INK_HEX, cartoonText } from "../../kit/ui";
import { coarsePointer } from "../../kit/touch";
import type { StageApi } from "./enemies";
import { currentFrame, watchFrame } from "./frame";
import { Rope } from "./gadgets";
import type { Frame } from "../layout";
import { Scenery } from "./scenery";

export type EpilogueData = { owned: StickerId[]; onDone: () => void };

type Actor = { img: Phaser.GameObjects.Image; key: string; frames: [string, string] | null; flip: boolean; mirrored: boolean; home: number };
type Loop = (t: number) => void;

const CENTER = 4560;
const YARD = LEVELS[1];
const BACK_Y = FLOOR_Y - 6;
const FRONT_Y = FLOOR_Y + 34;
const MON_SCALE = 0.9;
const HERO_K = HERO_SCALE / HERO_RES;
const TOY = 96;
const TIMING = { enter: 400, first: 1300, gap: 230, card: 320, music: 3200, done: 9000, skip: 1200 };
const VIEW = { tall: 1000, band: 900, floor: 110, kite: 380 };
const STRIP = { full: 60, band: 22, tall: 40, gap: 0.18, cols: 5, missing: 0x3b3550 };
const ORDER: StickerId[] = ["domino", "kite", "bafo", "rope", "top", "yoyo", "hopscotch", "marbles", "ball", "jacks", "can-phone", "hoop", "sticks", "peteca", "pinwheel"];

export class EpilogueScene extends Phaser.Scene {
  private ctx!: GameHostContext;
  private payload!: EpilogueData;
  private reduced = false;
  private scenery!: Scenery;
  private uiCam: Phaser.Cameras.Scene2D.Camera | null = null;
  private building = false;
  private loops: Loop[] = [];
  private actors: Actor[] = [];
  private ropes: Rope[] = [];
  private finished = false;
  private music!: RecessMusic;
  private span = 700;
  private viewW = 1574;
  private top = 0;
  private viewH = H;
  private title!: Phaser.GameObjects.Text;
  private sub!: Phaser.GameObjects.Text;
  private hint!: Phaser.GameObjects.Text;
  private frame!: Frame;
  private slots = new Map<StickerId, Phaser.GameObjects.Image>();

  constructor() {
    super("epilogue");
  }

  init(data: EpilogueData) {
    this.payload = data;
    this.loops = [];
    this.actors = [];
    this.ropes = [];
    this.slots = new Map();
    this.finished = false;
    this.uiCam = null;
  }

  create() {
    this.ctx = this.registry.get("ctx") as GameHostContext;
    this.reduced = this.ctx.reducedMotion;
    this.frame = currentFrame(this);
    this.uiCam = this.cameras.add(0, 0, this.frame.width, this.frame.height).setName("ui");
    this.events.on(Phaser.Scenes.Events.ADDED_TO_SCENE, this.route, this);
    this.scenery = new Scenery(this, YARD, YARD.length * TILE, this.reduced, this.ctx.fonts);
    this.fitCamera(this.frame);
    this.span = Math.min(700, this.viewW / 2 - 80);
    this.cameras.main.setBackgroundColor("#7fc8f0");
    if (!this.reduced) this.cameras.main.fadeIn(500, 29, 24, 48);

    const copy = COPY[this.ctx.locale].epilogue;
    const owned = new Set(this.payload.owned);
    const count = STICKER_IDS.filter((id) => owned.has(id)).length;
    this.building = true;
    this.title = cartoonText(this, 0, 0, copy.title, { size: 72, color: "#ffc83d", font: this.ctx.fonts.display, align: "center" }).setOrigin(0.5);
    const missing = STICKER_IDS.length - count;
    this.sub = cartoonText(this, 0, 0, `${copy.count(count, STICKER_IDS.length)}\n${missing ? copy.missing(missing) : copy.complete}`, { size: 30, color: "#fbf5e6", font: this.ctx.fonts.display, align: "center" }).setOrigin(0.5, 0);
    this.hint = cartoonText(this, 0, 0, coarsePointer() ? copy.skipTouch : copy.skipKeys, { size: 24, color: "#cfe4ff", font: this.ctx.fonts.display, align: "center" }).setOrigin(0.5, 0).setAlpha(0);
    for (const id of STICKER_IDS) {
      const slot = this.add.image(0, 0, `sticker-${id}`);
      if (!owned.has(id)) slot.setTintFill(STRIP.missing).setAlpha(0.35);
      this.slots.set(id, slot);
    }
    this.building = false;
    this.placeUi(this.frame);
    this.ctx.onEvent({ type: "announce", message: `${copy.title} ${copy.count(count, STICKER_IDS.length)}.` });

    this.cast(owned);
    this.revealAll(owned);

    this.music = new RecessMusic();
    this.time.delayedCall(TIMING.music, () => this.music.stage("yard"));
    this.sfx("bell", 1);
    this.time.delayedCall(250, () => this.sfx("cheer", 0.9));
    this.time.delayedCall(TIMING.skip, () => {
      if (this.finished) return;
      this.input.keyboard?.once("keydown", () => this.finish());
      this.input.once(Phaser.Input.Events.POINTER_DOWN, () => this.finish());
      if (this.reduced) this.hint.setAlpha(1);
      else this.tweens.add({ targets: this.hint, alpha: 1, duration: 300 });
    });
    this.time.delayedCall(TIMING.done, () => this.finish());
    this.time.delayedCall(6500, () => this.inspectorLands());

    watchFrame(this, (frame) => {
      this.frame = frame;
      this.fitCamera(frame);
      this.placeUi(frame);
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.music.destroy();
      this.events.off(Phaser.Scenes.Events.ADDED_TO_SCENE, this.route, this);
      this.uiCam = null;
    });
  }

  update(time: number) {
    for (const loop of this.loops) loop(time);
    for (const r of this.ropes) r.update(time, { x: -99999, feet: FLOOR_Y, top: FLOOR_Y - 160, vx: 0, vy: 0, grounded: true });
  }

  private route(obj: Phaser.GameObjects.GameObject) {
    if (this.building) this.cameras.main.ignore(obj);
    else this.uiCam?.ignore(obj);
  }

  private fitCamera(frame: Frame) {
    const cam = this.cameras.main;
    cam.setViewport(0, 0, frame.width, frame.height);
    this.uiCam?.setSize(frame.width, frame.height);
    const compact = frame.kind !== "full";
    this.scenery.fit(compact);
    const zoom = frame.kind === "tall" ? frame.width / VIEW.tall : frame.kind === "band" ? frame.height / VIEW.band : ZOOM;
    cam.setZoom(zoom);
    this.viewW = frame.width / zoom;
    this.viewH = frame.height / zoom;
    const bottom = compact ? FLOOR_Y + VIEW.floor : H;
    this.top = bottom - this.viewH;
    cam.centerOn(CENTER, this.top + this.viewH / 2);
    this.scenery.frameSky(cam);
  }

  private placeUi(frame: Frame) {
    const k = frame.kind === "full" ? 1 : frame.unit * (frame.kind === "tall" ? 0.46 : 0.42);
    const pad = frame.kind === "full" ? 70 : Math.max(frame.safe.top, 0) + 34 * frame.unit;
    this.title.setScale(k).setPosition(frame.width / 2, pad + 36 * k);
    this.sub.setScale(k).setPosition(frame.width / 2, pad + 84 * k);
    const size = frame.kind === "full" ? STRIP.full : STRIP[frame.kind] * frame.unit;
    const step = size * (1 + STRIP.gap);
    const cols = frame.kind === "tall" ? STRIP.cols : STICKER_IDS.length;
    const rows = Math.ceil(STICKER_IDS.length / cols);
    const top = this.sub.y + this.sub.height * k + size * 0.3;
    STICKER_IDS.forEach((id, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      this.slots.get(id)?.setDisplaySize(size, size).setPosition(frame.width / 2 + (col - (cols - 1) / 2) * step, top + size / 2 + row * step);
    });
    this.hint.setScale(k).setPosition(frame.width / 2, top + rows * step + size * 0.1);
  }

  private toCanvas(wx: number, wy: number) {
    const zoom = this.cameras.main.zoom;
    return { x: (wx - (CENTER - this.viewW / 2)) * zoom, y: (wy - this.top) * zoom };
  }

  private x(u: number) {
    return CENTER + u * this.span;
  }

  private sfx(name: keyof typeof RECESS_SFX, volume = 1, pitch = 1) {
    this.ctx.audio.play(RECESS_SFX[name], { volume, pitch });
  }

  private actor(key: string, x: number, feet: number, scale: number, depth: number, frames: [string, string] | null, flip = false, mirrored = false) {
    const img = this.add.image(x, feet, mirrored && flip ? `${key}-l` : key).setOrigin(0.5, 1).setScale(scale).setDepth(depth).setFlipX(!mirrored && flip);
    const a: Actor = { img, key, frames, flip, mirrored, home: x };
    this.actors.push(a);
    this.add.image(x, feet + 3, "blob").setDepth(depth - 0.5).setDisplaySize(130 * scale, 24 * scale).setAlpha(0.5);
    return a;
  }

  private enter(a: Actor, delay: number) {
    if (this.reduced) return;
    const to = a.img.x;
    const from = to < CENTER ? CENTER - this.viewW / 2 - 160 : CENTER + this.viewW / 2 + 160;
    a.img.setX(from);
    this.tweens.add({ targets: a.img, x: to, duration: 900, delay: TIMING.enter + delay, ease: "Quad.easeOut" });
  }

  private toggle(a: Actor, ms: number) {
    if (!a.frames || this.reduced) return;
    const [f0, f1] = a.frames;
    const key = (f: string) => (a.mirrored && a.flip ? `${f}-l` : f);
    this.time.addEvent({ delay: ms, loop: true, callback: () => a.img.setTexture(a.img.texture.key === key(f0) ? key(f1) : key(f0)) });
  }

  private hop(a: Actor, px: number, ms: number, delay = 0) {
    if (this.reduced) return;
    this.tweens.add({ targets: a.img, y: a.img.y - px, duration: ms, delay, yoyo: true, repeat: -1, ease: "Quad.easeOut" });
  }

  private cast(owned: Set<StickerId>) {
    const kid = (name: string, u: number, flip = false) => this.actor(`kid-${name}-a`, this.x(u), BACK_Y, KID_SCALE, 9, [`kid-${name}-a`, `kid-${name}-b`], flip);
    const mon = (art: string, u: number, flip = false) => this.actor(`mon-${art}-walk-a`, this.x(u), BACK_Y, MON_SCALE, 8.5, [`mon-${art}-walk-a`, `mon-${art}-walk-b`], flip, art === "shield");

    const bruno = this.actor("hero-cheer", this.x(0), FRONT_Y, HERO_K, 14, null);
    this.enter(bruno, 0);
    if (!owned.has("hopscotch")) this.hop(bruno, 34, 230, 1400);

    const ropeOn = owned.has("rope");
    if (ropeOn) {
      const x0 = this.x(-0.62);
      const x1 = this.x(-0.28);
      this.time.delayedCall(this.revealAt(owned, "rope") + TIMING.card, () => {
        this.ropes.push(new Rope(this.stubApi(), { col: x0 / TILE, w: (x1 - x0) / TILE, period: 1300 }));
        this.jumper(x0, x1);
      });
    } else {
      for (const [name, u, flip] of [["lina", -0.6, false], ["mila", -0.3, true]] as const) {
        const a = kid(name, u, flip);
        this.enter(a, 120);
        this.toggle(a, 260);
        this.hop(a, 26, 240, 300);
      }
    }

    const deco = kid("deco", 0.2);
    this.enter(deco, 60);
    if (owned.has("ball")) {
      const runner = mon("runner", 0.5, true);
      this.enter(runner, 200);
      this.ballGame(deco, runner, this.revealAt(owned, "ball"));
    } else {
      this.toggle(deco, 260);
      this.hop(deco, 26, 240, 200);
    }
    if (owned.has("kite")) {
      const holder = mon("common", -0.92);
      this.enter(holder, 160);
      this.kite(holder, this.revealAt(owned, "kite"));
    }
    if (owned.has("hoop")) {
      const guard = mon("guard", 0.72, true);
      this.enter(guard, 240);
      this.hoop(guard, this.revealAt(owned, "hoop"));
    }
    if (owned.has("peteca")) {
      const shield = mon("shield", 0.94, true);
      this.enter(shield, 280);
      this.peteca(shield, this.revealAt(owned, "peteca"));
    }
    if (owned.has("hopscotch")) this.hopscotch(bruno, this.revealAt(owned, "hopscotch"));
  }

  private revealAt(owned: Set<StickerId>, id: StickerId) {
    const order = ORDER.filter((s) => owned.has(s));
    return TIMING.first + Math.max(0, order.indexOf(id)) * TIMING.gap;
  }

  private spot(id: StickerId): { x: number; y: number } {
    const front = (u: number) => ({ x: this.x(u), y: FRONT_Y - 40 });
    const spots: Record<StickerId, { x: number; y: number }> = {
      domino: front(-0.9),
      kite: { x: this.x(-0.7), y: Math.max(this.top + this.viewH * 0.3, VIEW.kite) },
      bafo: front(-0.52),
      rope: { x: this.x(-0.45), y: FLOOR_Y - 120 },
      top: front(-0.26),
      yoyo: { x: this.x(-0.12), y: FLOOR_Y - 330 },
      hopscotch: front(0),
      marbles: front(0.16),
      ball: { x: this.x(0.35), y: FLOOR_Y - 200 },
      jacks: front(0.34),
      "can-phone": front(0.54),
      hoop: { x: this.x(0.72), y: FLOOR_Y - 120 },
      sticks: front(0.74),
      peteca: { x: this.x(0.94), y: FLOOR_Y - 320 },
      pinwheel: front(0.92),
    };
    return spots[id];
  }

  private revealAll(owned: Set<StickerId>) {
    ORDER.filter((id) => owned.has(id)).forEach((id, i) => {
      const at = TIMING.first + i * TIMING.gap;
      if (this.reduced) {
        this.time.delayedCall(at, () => this.pop(id, i));
        return;
      }
      this.time.delayedCall(at - TIMING.card, () => {
        const slot = this.slots.get(id);
        if (!slot) return;
        const p = this.toCanvas(this.spot(id).x, this.spot(id).y);
        this.building = true;
        const card = this.add.image(slot.x, slot.y, `sticker-${id}`).setDisplaySize(slot.displayWidth, slot.displayHeight);
        this.building = false;
        const k = card.scaleX;
        const big = (TOY * this.cameras.main.zoom) / card.width;
        this.tweens.add({ targets: slot, scale: k * 1.3, duration: 120, yoyo: true });
        this.tweens.add({ targets: card, x: p.x, y: p.y, scale: Math.max(k, big), angle: { from: 0, to: 360 }, duration: TIMING.card, ease: "Quad.easeIn", onComplete: () => {
          card.destroy();
          this.pop(id, i);
        } });
      });
    });
  }

  private pop(id: StickerId, i: number) {
    this.sfx("pop", 0.7, 1 + i * 0.05);
    const p = this.spot(id);
    if (!this.reduced) {
      for (let n = 0; n < 6; n += 1) {
        const s = this.add.image(p.x, p.y, "spark").setDepth(31).setScale(0.6);
        const a = (n / 6) * Math.PI * 2;
        this.tweens.add({ targets: s, x: p.x + Math.cos(a) * 70, y: p.y + Math.sin(a) * 70, alpha: 0, duration: 380, onComplete: () => s.destroy() });
      }
    }
    this.toy(id);
  }

  private grow(img: Phaser.GameObjects.Image, sx: number, sy = sx) {
    if (this.reduced) {
      img.setScale(sx, sy);
      return;
    }
    img.setScale(0);
    this.tweens.add({ targets: img, scaleX: sx, scaleY: sy, duration: 280, ease: "Back.easeOut" });
  }

  private toy(id: StickerId) {
    const key = `toy-${id}`;
    const p = this.spot(id);
    const k = 0.62;
    switch (id) {
      case "domino": {
        const pieces = [-1, 0, 1].map((d) => this.add.image(p.x + d * 34, FRONT_Y, key).setOrigin(0.5, 1).setDepth(12));
        pieces.forEach((img) => this.grow(img, 0.45));
        if (this.reduced) return;
        const fall = () => {
          pieces.forEach((img, n) => this.tweens.add({ targets: img, angle: 72, duration: 220, delay: n * 160, ease: "Quad.easeIn", onStart: () => this.sfx("step", 0.4, 1.3) }));
          this.time.delayedCall(1500, () => pieces.forEach((img) => this.tweens.add({ targets: img, angle: 0, duration: 240 })));
        };
        this.time.addEvent({ delay: 2600, loop: true, callback: fall, startAt: 1400 });
        return;
      }
      case "kite":
        return;
      case "rope":
        return;
      case "ball":
        return;
      case "hoop":
        return;
      case "peteca":
        return;
      case "hopscotch": {
        const img = this.add.image(p.x, FRONT_Y + 6, key).setDepth(11).setAlpha(0.92);
        this.grow(img, 1.9, 0.62);
        return;
      }
      case "yoyo": {
        const anchor = FLOOR_Y - 420;
        const img = this.add.image(p.x, p.y, key).setDepth(10);
        this.grow(img, k);
        const string = this.add.graphics().setDepth(9.9);
        this.loops.push((t) => {
          const y = this.reduced ? p.y : anchor + 150 + Math.abs(Math.sin(t / 420)) * 130;
          img.setY(y).setAngle(this.reduced ? 0 : t / 3);
          string.clear().lineStyle(3, INK_HEX, 0.8).lineBetween(p.x, anchor, img.x, y - 30);
        });
        return;
      }
      default: {
        const img = this.add.image(p.x, FRONT_Y, key).setOrigin(0.5, 1).setDepth(12);
        this.grow(img, k);
        if (this.reduced) return;
        const seed = STICKER_IDS.indexOf(id) * 0.7;
        if (id === "top") this.loops.push((t) => img.setAngle(Math.sin(t / 70 + seed) * 14).setX(p.x + Math.sin(t / 900) * 24));
        else if (id === "pinwheel") this.loops.push((t) => img.setAngle(Math.sin(t / 300) * 8).setScale(k * (0.75 + 0.25 * Math.abs(Math.cos(t / 90))), k));
        else if (id === "marbles") this.loops.push((t) => img.setX(p.x + Math.sin(t / 700 + seed) * 40).setAngle(Math.sin(t / 700 + seed) * 90));
        else if (id === "bafo") this.loops.push((t) => img.setScale(k, k * Math.max(0.15, Math.abs(Math.cos(t / 260)))));
        else if (id === "jacks") this.loops.push((t) => img.setY(FRONT_Y - Math.max(0, Math.sin(t / 220)) * 46));
        else if (id === "sticks") this.loops.push((t) => img.setAngle(Math.sin(t / 1200 + seed) * 6));
        else this.loops.push((t) => img.setAngle(Math.sin(t / 800 + seed) * 5));
      }
    }
  }

  private jumper(x0: number, x1: number) {
    const a = this.actor("mon-whistle-walk-a", (x0 + x1) / 2, BACK_Y, MON_SCALE, 16, null);
    this.grow(a.img, MON_SCALE);
    const rope = this.ropes[0];
    const period = 1300;
    this.loops.push((t) => {
      if (this.reduced || !rope) return;
      const low = Math.cos(((t % period) / period) * Math.PI * 2);
      a.img.setY(BACK_Y - Math.max(0, low) * 74).setTexture(low > 0.2 ? "mon-whistle-walk-b" : "mon-whistle-walk-a");
    });
  }

  private ballGame(left: Actor, right: Actor, at: number) {
    const ball = this.add.image(left.home, BACK_Y - 60, "toy-ball").setDepth(10).setAlpha(0);
    this.time.delayedCall(at, () => {
      ball.setAlpha(1);
      this.grow(ball, 0.42);
      if (this.reduced) return;
      const leg = 900;
      this.loops.push((t) => {
        const phase = (t % (leg * 2)) / leg;
        const forward = phase < 1;
        const f = forward ? phase : phase - 1;
        const a = forward ? left.img.x + 40 : right.img.x - 40;
        const b = forward ? right.img.x - 40 : left.img.x + 40;
        ball.setPosition(a + (b - a) * f, BACK_Y - 50 - Math.sin(f * Math.PI) * 200).setAngle(t / 2);
        const kicker = forward ? left : right;
        kicker.img.setTexture(f < 0.12 && kicker.frames ? kicker.frames[1] : kicker.frames ? kicker.frames[0] : kicker.img.texture.key);
      });
    });
  }

  private kite(holder: Actor, at: number) {
    const p = this.spot("kite");
    const kite = this.add.image(p.x, p.y, "toy-kite").setDepth(7).setAlpha(0);
    const line = this.add.graphics().setDepth(6.9);
    const hand = { x: holder.home + 46, y: BACK_Y - 150 };
    this.time.delayedCall(at, () => {
      kite.setAlpha(1);
      this.grow(kite, 0.9);
      this.loops.push((t) => {
        const x = this.reduced ? p.x : p.x + Math.sin(t / 900) * 60;
        const y = this.reduced ? p.y : p.y + Math.cos(t / 700) * 30;
        kite.setPosition(x, y).setAngle(this.reduced ? 0 : Math.sin(t / 600) * 12);
        const mx = (hand.x + x) / 2;
        line.clear().lineStyle(3, INK_HEX, 0.7);
        const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(hand.x, hand.y), new Phaser.Math.Vector2(mx, Math.max(hand.y, y) + 40), new Phaser.Math.Vector2(x, y + 40));
        curve.draw(line, 16);
      });
    });
  }

  private hoop(guard: Actor, at: number) {
    const hoop = this.add.image(guard.home, BACK_Y - 110, "toy-hoop").setDepth(8.6).setAlpha(0);
    this.time.delayedCall(at, () => {
      hoop.setAlpha(1);
      this.grow(hoop, 1.3, 0.5);
      if (this.reduced) return;
      this.loops.push((t) => {
        hoop.setScale(1.3 * (0.55 + 0.45 * Math.abs(Math.cos(t / 160))), 0.5).setDepth(Math.cos(t / 160) > 0 ? 8.6 : 8.4).setY(BACK_Y - 110 + Math.sin(t / 160) * 6);
        guard.img.setAngle(Math.sin(t / 160) * 4);
      });
    });
  }

  private peteca(shield: Actor, at: number) {
    const base = BACK_Y - 250;
    const pet = this.add.image(shield.home - 40, base, "toy-peteca").setDepth(9).setAlpha(0);
    this.time.delayedCall(at, () => {
      pet.setAlpha(1);
      this.grow(pet, 0.55);
      if (this.reduced) return;
      let last = 0;
      this.loops.push((t) => {
        const phase = (t % 1100) / 1100;
        pet.setY(base - Math.sin(phase * Math.PI) * 240).setAngle(Math.sin(t / 300) * 20);
        const bounce = Math.floor(t / 1100);
        if (bounce !== last) {
          last = bounce;
          this.sfx("block", 0.25, 1.2);
        }
      });
    });
  }

  private hopscotch(bruno: Actor, at: number) {
    if (this.reduced) return;
    const x0 = bruno.home - 80;
    this.time.delayedCall(at + 400, () => {
      bruno.img.setX(x0);
      this.loops.push((t) => {
        const cycle = 3200;
        const p = (t % cycle) / cycle;
        const hops = 4;
        const leg = p < 0.5 ? p * 2 : (1 - p) * 2;
        const step = leg * hops;
        const air = Math.sin((step % 1) * Math.PI);
        bruno.img.setPosition(x0 + leg * 160, FRONT_Y - air * 60).setFlipX(p >= 0.5).setTexture(air > 0.15 ? "hero-jump" : "hero-idle");
      });
    });
  }

  private inspectorLands() {
    if (this.reduced) return;
    const words = COPY[this.ctx.locale].words;
    const x = this.x(0.64);
    const feet = FRONT_Y + 6;
    const boss = this.add.image(x + 220, this.top - 200, "boss-beaten").setOrigin(0.5, 1).setScale(0.5).setDepth(13);
    this.tweens.add({ targets: boss, x, y: feet, angle: 720, duration: 1100, ease: "Quad.easeIn", onComplete: () => {
      this.sfx("crash", 0.5);
      boss.setAngle(0);
      for (const d of [-1, 1]) {
        const puff = this.add.image(x + d * 50, feet - 10, "dust").setDepth(13.1).setScale(0.6);
        this.tweens.add({ targets: puff, x: puff.x + d * 60, alpha: 0, scale: 1.1, duration: 420, onComplete: () => puff.destroy() });
      }
      const word = cartoonText(this, x, feet - 230, words.shush, { size: 40, color: "#cfe4ff", font: this.ctx.fonts.display }).setOrigin(0.5).setDepth(31);
      this.tweens.add({ targets: word, y: word.y - 40, alpha: 0, delay: 900, duration: 500, onComplete: () => word.destroy() });
      this.tweens.add({ targets: boss, angle: { from: -6, to: 6 }, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    } });
  }

  private stubApi(): StageApi {
    const noop = () => {};
    return {
      scene: this,
      reduced: this.reduced,
      words: COPY[this.ctx.locale].words,
      barks: COPY[this.ctx.locale].barks,
      sfx: noop,
      warn: () => this.add.text(0, 0, ""),
      word: noop,
      burst: noop,
      dust: noop,
      spawnWave: noop,
      groundAt: () => true,
      quake: noop,
      room: noop,
      busy: () => false,
      clang: noop,
      surface: () => FLOOR_Y,
      impact: noop,
      say: () => false,
      orderClear: () => false,
      ordered: noop,
      braced: noop,
      phase: noop,
      summon: noop,
    };
  }

  private finish() {
    if (this.finished) return;
    this.finished = true;
    if (this.reduced) this.hint.setAlpha(0);
    else this.tweens.add({ targets: this.hint, alpha: 0, duration: 200 });
    this.payload.onDone();
  }
}
