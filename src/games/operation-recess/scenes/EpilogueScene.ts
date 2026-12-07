import * as Phaser from "phaser";
import type { GameHostContext } from "@/games/types";
import { FLOOR_Y, KID_SCALE, ZOOM } from "../config";
import { KID_FRAME, KID_HANDS } from "../kidArt";
import { STICKER_IDS, type StickerId } from "../album";
import { COPY } from "../copy";
import { RecessMusic } from "../music";
import { RECESS_SFX } from "../sounds";
import { cartoonText } from "../../kit/ui";
import { currentFrame, watchFrame } from "./frame";
import type { Frame } from "../layout";
import { makeLightTextures } from "./scenery";
import { makeYardTextures } from "./yardArt";
import { CSS, HEX } from "@/games/kit/colors";
import { tileStrip } from "@/games/kit/strip";

export type EpilogueData = { owned: StickerId[]; onDone: () => void };

type Loop = (t: number) => void;
type Pose = "up" | "star" | "tuck";
type Segment = { kind: "contact"; ms: number; sag: number; jump: number } | { kind: "air"; ms: number; rise: number; height: number; pose: Pose; jump: number };
type Hop = { at: number; ms: number; height: number };

const C = 4560;
const GROUND = FLOOR_Y;
const MAIN = FLOOR_Y + 120;
const KIDS_Y = MAIN + 26;
const FRONT_Y = MAIN + 95;
const BACK = FLOOR_Y + 24;
const BOSS_K = 0.5;
const KID_H = KID_FRAME.h * KID_SCALE;
const RAISED = { x: KID_HANDS.raised.x * KID_SCALE, y: KID_HANDS.raised.y * KID_SCALE };
const KITE_HAND = { x: KID_HANDS.kite.x * KID_SCALE, y: KID_HANDS.kite.y * KID_SCALE };
const TRAMP = { w: 340, h: 196, cx: 170, cy: 50, rx: 150, ry: 34, inRx: 128, inRy: 25, side: 12, top: 100, frontFoot: 6, backFoot: -30, bulge: 1.6 };
const JUMPS: { height: number; pose: Pose }[] = [
  { height: 78, pose: "up" },
  { height: 118, pose: "star" },
  { height: 160, pose: "tuck" },
];
const BOUNCE = { gravity: 1.75, start: 900, contact: 170, contactPerPx: 0.5, sag: 12, sagPerPx: 0.1, shoutCycles: 2 };
const INSPECTOR = { period: 6400, first: 2600, shake: 2500, whistle: 2850, launch: 2700, ball: 1500, hitShare: 0.66 };
const HOOP = { scale: 0.82, rimY: GROUND - 232, every: 4300, first: 600 };
const CARD = { ms: 1400 };
const TUG = { every: 3700, first: 2300 };
const TIMING = { music: 3200, done: 5000, skip: 1200 };
const VIEW = { tall: 760, band: 920 };
const BELOW = { full: 100, tall: 170, band: 150 };
const BUILDINGS = { bottom: GROUND - 40, school: 1, side: 0.92, shift: 205 };
const HEDGE_SHOW = 92;
const D = { sky: 0, far: 1, building: 2, bunting: 2.5, hoop: 2.8, hedge: 3, tree: 3.2, kite: 3.5, floor: 4, back: 5, main: 7, front: 9, fx: 10 };
const PETALS = { every: 650, max: 6 };
const CONFETTI = [HEX.tomato, HEX.sun, HEX.mint, HEX.sky, HEX.bubblegum, HEX.lime];

const ease = {
  out: (k: number) => 1 - (1 - k) * (1 - k),
  in: (k: number) => k * k,
  inOut: (k: number) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)),
};

const hopOffset = (hop: Hop | null, now: number) => {
  if (!hop) return 0;
  const k = (now - hop.at) / hop.ms;
  return k <= 0 || k >= 1 ? 0 : hop.height * 4 * k * (1 - k);
};

function bounceCycle(): Segment[] {
  const segments: Segment[] = [];
  JUMPS.forEach((jump, i) => {
    const landed = JUMPS[(i + JUMPS.length - 1) % JUMPS.length].height;
    segments.push({ kind: "contact", ms: BOUNCE.contact + landed * BOUNCE.contactPerPx, sag: BOUNCE.sag + landed * BOUNCE.sagPerPx, jump: i });
    const rise = Math.sqrt((2 * jump.height) / BOUNCE.gravity) * Math.sqrt(1000);
    segments.push({ kind: "air", ms: rise * 2, rise, height: jump.height, pose: jump.pose, jump: i });
  });
  return segments;
}

export class EpilogueScene extends Phaser.Scene {
  private ctx!: GameHostContext;
  private payload!: EpilogueData;
  private reduced = false;
  private uiCam: Phaser.Cameras.Scene2D.Camera | null = null;
  private building = false;
  private loops: Loop[] = [];
  private finished = false;
  private music!: RecessMusic;
  private viewW = 1574;
  private viewH = 885;
  private top = 0;
  private zoom = ZOOM;
  private textBottom = 0;
  private title!: Phaser.GameObjects.Text;
  private sub!: Phaser.GameObjects.Text;
  private frame!: Frame;
  private sun!: Phaser.GameObjects.Arc;
  private clouds: Phaser.GameObjects.Image[] = [];
  private tree!: Phaser.GameObjects.Image;
  private tufts: Phaser.GameObjects.Image[] = [];
  private bag!: Phaser.GameObjects.Image;
  private spot = { kidsY: KIDS_Y, milaY: MAIN, tramp: C + 80, deco: C - 140, lina: C + 300, mila: C + 510, boss: C - 370, kiteX: C + 640, kiteY: 480, skyTop: 360, tree: C - 690, hoop: C + 790 };
  private tramp!: { back: Phaser.GameObjects.Image; front: Phaser.GameObjects.Image; mat: Phaser.GameObjects.Graphics; shadow: Phaser.GameObjects.Image; sword: Phaser.GameObjects.Image };
  private bruno!: Phaser.GameObjects.Image;
  private deco!: Phaser.GameObjects.Image;
  private lina!: Phaser.GameObjects.Image;
  private mila!: Phaser.GameObjects.Image;
  private boss!: Phaser.GameObjects.Image;
  private shadows: Record<"deco" | "lina" | "mila" | "boss", Phaser.GameObjects.Image> | null = null;
  private hoop!: { pole: Phaser.GameObjects.Image; rim: Phaser.GameObjects.Image; net: Phaser.GameObjects.Image; ball: Phaser.GameObjects.Image };
  private card!: Phaser.GameObjects.Container;
  private matState = { sag: 0, lift: 0 };
  private born = 0;

  constructor() {
    super("epilogue");
  }

  init(data: EpilogueData) {
    this.payload = data;
    this.loops = [];
    this.clouds = [];
    this.tufts = [];
    this.shadows = null;
    this.finished = false;
    this.uiCam = null;
    this.matState = { sag: 0, lift: 0 };
  }

  create() {
    this.ctx = this.registry.get("ctx") as GameHostContext;
    this.reduced = this.ctx.reducedMotion;
    this.born = this.game.loop.time;
    this.frame = currentFrame(this);
    makeLightTextures(this);
    makeYardTextures(this);
    this.makeTextures();
    this.uiCam = this.cameras.add(0, 0, this.frame.width, this.frame.height).setName("ui");
    this.events.on(Phaser.Scenes.Events.ADDED_TO_SCENE, this.route, this);
    this.cameras.main.setBackgroundColor("#bfe6fb");
    if (!this.reduced) this.cameras.main.fadeIn(500, 29, 24, 48);

    const copy = COPY[this.ctx.locale].epilogue;
    const owned = new Set(this.payload.owned);
    const count = STICKER_IDS.filter((id) => owned.has(id)).length;
    this.building = true;
    this.title = cartoonText(this, 0, 0, copy.title, { size: 76, color: CSS.sun, font: this.ctx.fonts.display, align: "center" }).setOrigin(0.5, 0);
    this.sub = cartoonText(this, 0, 0, copy.count(count, STICKER_IDS.length), { size: 30, color: CSS.paper, font: this.ctx.fonts.display, align: "center", stroke: 0.16, shadow: false }).setOrigin(0.5, 0);
    this.building = false;
    this.ctx.onEvent({ type: "announce", message: `${copy.title} ${copy.count(count, STICKER_IDS.length)}.` });

    this.backdrop();
    this.cast();
    this.fit(this.frame);

    this.music = new RecessMusic();
    this.time.delayedCall(TIMING.music, () => this.music.stage("yard"));
    this.sfx("bell", 1);
    this.time.delayedCall(250, () => this.sfx("cheer", 0.9));
    this.confetti();
    this.time.delayedCall(TIMING.skip, () => {
      if (this.finished) return;
      this.input.keyboard?.once("keydown", () => this.finish());
      this.input.once(Phaser.Input.Events.POINTER_DOWN, () => this.finish());
    });
    this.time.delayedCall(TIMING.done, () => this.finish());

    watchFrame(this, (frame) => {
      this.frame = frame;
      this.fit(frame);
    });
    const silence = () => this.music.destroy();
    this.events.once(Phaser.Scenes.Events.DESTROY, silence);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      silence();
      this.events.off(Phaser.Scenes.Events.DESTROY, silence);
      this.events.off(Phaser.Scenes.Events.ADDED_TO_SCENE, this.route, this);
      this.uiCam = null;
    });
  }

  update(time: number) {
    for (const loop of this.loops) loop(time);
  }

  private route(obj: Phaser.GameObjects.GameObject) {
    if (this.building) this.cameras.main.ignore(obj);
    else this.uiCam?.ignore(obj);
  }

  private makeTextures() {
    const bake = (key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) => {
      if (this.textures.exists(key)) return;
      const g = this.make.graphics({}, false);
      draw(g);
      g.generateTexture(key, w, h);
      g.destroy();
    };
    bake("epi-pave", 200, 100, (g) => {
      g.fillStyle(0xd9cdb0, 1);
      g.fillRect(0, 0, 200, 100);
      g.lineStyle(3, 0xc6b791, 1);
      g.lineBetween(0, 50, 200, 50);
      g.lineBetween(0, 99, 200, 99);
      g.lineBetween(60, 0, 60, 50);
      g.lineBetween(160, 50, 160, 100);
    });
    bake("epi-edge", 200, 22, (g) => {
      g.fillStyle(HEX.lime, 1);
      g.fillRect(0, 0, 200, 16);
      g.fillStyle(HEX.limeDeep, 1);
      for (let x = 4; x < 200; x += 16) g.fillTriangle(x, 16, x + 6, 16, x + 3, 5);
      g.fillStyle(HEX.ink, 0.18);
      g.fillRect(0, 16, 200, 6);
    });
    bake("epi-petal", 18, 12, (g) => {
      g.fillStyle(HEX.sun, 1);
      g.fillEllipse(9, 6, 16, 9);
      g.lineStyle(2, 0xe5a61f, 1);
      g.strokeEllipse(9, 6, 16, 9);
    });
    const T = TRAMP;
    const arc = (from: number, to: number, rx: number, ry: number, dy = 0) => {
      const pts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i <= 40; i += 1) {
        const a = from + ((to - from) * i) / 40;
        pts.push(new Phaser.Math.Vector2(T.cx + Math.cos(a) * rx, T.cy + dy + Math.sin(a) * ry));
      }
      return pts;
    };
    const leg = (g: Phaser.GameObjects.Graphics, x: number, y0: number, y1: number) => {
      g.fillStyle(0x7c7896, 1);
      g.fillRoundedRect(x - 6, y0, 12, y1 - y0, 4);
      g.lineStyle(4, HEX.ink, 1);
      g.strokeRoundedRect(x - 6, y0, 12, y1 - y0, 4);
      g.fillStyle(HEX.ink, 1);
      g.fillRoundedRect(x - 10, y1 - 5, 20, 7, 3);
    };
    bake("epi-tramp-back", T.w, T.h, (g) => {
      for (const s of [-1, 1]) leg(g, T.cx + s * T.rx * 0.6, T.cy - T.ry * 0.5, T.cy + T.top + T.backFoot);
      for (const s of [-1, 1]) leg(g, T.cx + s * T.rx * 0.84, T.cy + T.ry * 0.4, T.cy + T.top + T.frontFoot);
      g.fillStyle(0x2f6fae, 1);
      g.fillPoints([...arc(Math.PI, 0, T.rx, T.ry), ...arc(0, Math.PI, T.rx, T.ry, T.side)], true);
      g.fillStyle(HEX.sky, 1);
      g.fillEllipse(T.cx, T.cy, T.rx * 2, T.ry * 2);
      g.lineStyle(5, HEX.ink, 1);
      g.strokePoints(arc(Math.PI, Math.PI * 2, T.rx, T.ry));
      g.lineStyle(3, HEX.sun, 1);
      for (let i = 1; i < 10; i += 1) {
        const a = Math.PI + (Math.PI * i) / 10;
        g.lineBetween(T.cx + Math.cos(a) * (T.inRx + 3), T.cy + Math.sin(a) * (T.inRy + 1), T.cx + Math.cos(a) * (T.rx - 4), T.cy + Math.sin(a) * (T.ry - 2));
      }
    });
    bake("epi-tramp-front", T.w, T.h, (g) => {
      g.fillStyle(0x2f6fae, 1);
      g.fillPoints([...arc(0, Math.PI, T.rx, T.ry), ...arc(Math.PI, 0, T.rx, T.ry, T.side)], true);
      g.fillStyle(HEX.sky, 1);
      g.fillPoints([...arc(0, Math.PI, T.rx, T.ry), ...arc(Math.PI, 0, T.inRx, T.inRy)], true);
      g.lineStyle(3, HEX.sun, 1);
      for (let i = 1; i < 10; i += 1) {
        const a = (Math.PI * i) / 10;
        g.lineBetween(T.cx + Math.cos(a) * (T.inRx + 3), T.cy + Math.sin(a) * (T.inRy + 1), T.cx + Math.cos(a) * (T.rx - 4), T.cy + Math.sin(a) * (T.ry - 2));
      }
      g.lineStyle(4, HEX.ink, 1);
      g.strokePoints(arc(0, Math.PI, T.inRx, T.inRy));
      g.lineStyle(5, HEX.ink, 1);
      g.strokePoints(arc(0, Math.PI, T.rx, T.ry));
      g.strokePoints(arc(0, Math.PI, T.rx, T.ry, T.side));
      g.lineBetween(T.cx - T.rx, T.cy, T.cx - T.rx, T.cy + T.side);
      g.lineBetween(T.cx + T.rx, T.cy, T.cx + T.rx, T.cy + T.side);
    });
    bake("epi-sword", 40, 150, (g) => {
      g.fillStyle(0xd9a066, 1);
      g.fillRoundedRect(12, 4, 16, 104, 8);
      g.lineStyle(4, HEX.ink, 1);
      g.strokeRoundedRect(12, 4, 16, 104, 8);
      g.lineStyle(2.5, 0xb07a44, 1);
      g.lineBetween(17, 16, 17, 96);
      g.fillStyle(0xc9d4e4, 1);
      g.fillRoundedRect(4, 104, 32, 10, 3);
      g.lineStyle(4, HEX.ink, 1);
      g.strokeRoundedRect(4, 104, 32, 10, 3);
      g.fillStyle(0xa96d36, 1);
      g.fillRoundedRect(15, 114, 10, 26, 3);
      g.strokeRoundedRect(15, 114, 10, 26, 3);
      g.fillStyle(HEX.sun, 1);
      g.fillCircle(20, 142, 5);
      g.strokeCircle(20, 142, 5);
    });
    bake("epi-hoop", 48, 300, (g) => {
      g.fillStyle(0x7c7896, 1);
      g.fillRect(4, 26, 10, 274);
      g.lineStyle(4, HEX.ink, 1);
      g.strokeRect(4, 26, 10, 274);
      g.fillStyle(0x7c7896, 1);
      g.fillRect(14, 30, 18, 7);
      g.strokeRect(14, 30, 18, 7);
      g.fillStyle(HEX.paper, 1);
      g.fillRoundedRect(30, 4, 12, 64, 3);
      g.strokeRoundedRect(30, 4, 12, 64, 3);
      g.lineStyle(3, HEX.tomato, 1);
      g.lineBetween(36, 30, 36, 56);
    });
    bake("epi-rim", 64, 16, (g) => {
      g.lineStyle(5, HEX.ink, 1);
      g.strokeEllipse(32, 8, 54, 11);
      g.lineStyle(3, 0xf07a2a, 1);
      g.strokeEllipse(32, 8, 54, 11);
    });
    bake("epi-net", 64, 40, (g) => {
      g.lineStyle(2.5, HEX.paper, 1);
      for (let i = 0; i <= 4; i += 1) {
        const x0 = 7 + i * 12.5;
        const x1 = 17 + i * 7.5;
        g.lineBetween(x0, 2, x1, 36);
      }
      g.lineBetween(12, 14, 52, 14);
      g.lineBetween(15, 26, 49, 26);
      g.lineStyle(1.5, HEX.ink, 0.5);
      g.lineBetween(17, 36, 47, 36);
    });
    bake("epi-bball", 36, 36, (g) => {
      g.fillStyle(0xf07a2a, 1);
      g.fillCircle(18, 18, 15);
      g.lineStyle(2.5, HEX.ink, 1);
      g.lineBetween(3, 18, 33, 18);
      g.lineBetween(18, 3, 18, 33);
      g.beginPath();
      g.arc(4, 18, 11, -1.1, 1.1);
      g.strokePath();
      g.beginPath();
      g.arc(32, 18, 11, Math.PI - 1.1, Math.PI + 1.1);
      g.strokePath();
      g.lineStyle(3.5, HEX.ink, 1);
      g.strokeCircle(18, 18, 15);
    });
    bake("epi-card", 92, 64, (g) => {
      g.fillStyle(HEX.ink, 1);
      g.fillRoundedRect(0, 0, 92, 64, 10);
      g.fillStyle(HEX.paper, 1);
      g.fillRoundedRect(4, 4, 84, 56, 7);
    });
    bake("epi-chip", 14, 9, (g) => {
      g.fillStyle(0xffffff, 1);
      g.fillRect(0, 0, 14, 9);
    });
  }

  private fit(frame: Frame) {
    const cam = this.cameras.main;
    cam.setViewport(0, 0, frame.width, frame.height);
    this.uiCam?.setSize(frame.width, frame.height);
    this.zoom = frame.kind === "tall" ? frame.width / VIEW.tall : frame.kind === "band" ? frame.height / VIEW.band : ZOOM;
    cam.setZoom(this.zoom);
    this.viewW = frame.width / this.zoom;
    this.viewH = frame.height / this.zoom;
    const bottom = MAIN + BELOW[frame.kind];
    this.top = bottom - this.viewH;
    cam.centerOn(C, this.top + this.viewH / 2);
    this.placeUi(frame);
    this.place();
  }

  private placeUi(frame: Frame) {
    const k = frame.kind === "full" ? 1 : frame.unit * (frame.kind === "tall" ? 0.46 : 0.32);
    const ks = frame.kind === "full" ? 1 : frame.unit * (frame.kind === "tall" ? 0.46 : 0.42);
    const pad = frame.kind === "full" ? 44 : Math.max(frame.safe.top, 0) + 26 * frame.unit;
    this.title.setScale(k).setPosition(frame.width / 2, pad);
    this.sub.setScale(ks).setPosition(frame.width / 2, pad + this.title.height * k - 8 * k);
    this.textBottom = this.sub.y + this.sub.height * ks;
  }

  private place() {
    const hw = this.viewW / 2;
    const clamp = Phaser.Math.Clamp;
    const skyTop = this.top + (this.textBottom + 30) / this.zoom;
    const roof = BUILDINGS.bottom - 400;
    const sky = Math.max(120, roof - skyTop);
    const s = this.spot;
    s.skyTop = skyTop;
    const tall = this.frame.kind === "tall";
    s.tramp = C;
    const gap = tall ? 150 : clamp(hw * 0.36, 165, 220);
    s.kidsY = tall ? FRONT_Y : KIDS_Y;
    s.milaY = tall ? BACK + 8 : MAIN;
    s.deco = s.tramp - gap;
    s.lina = s.tramp + gap;
    s.mila = tall ? C + hw - 80 : Math.min(s.lina + clamp(hw * 0.28, 150, 210), C + hw - 70);
    s.boss = tall ? C - hw + 95 : s.deco - clamp(hw * 0.33, 150, 230);
    s.tree = C - clamp(hw * 0.88, 440, 740);
    s.kiteX = Math.min(C + hw - 90, s.mila + clamp(hw * 0.16, 40, 130));
    s.kiteY = skyTop + Math.max(60, sky * 0.3);
    const right = C + hw - (s.mila + 75);
    s.hoop = right >= 180 ? s.mila + 75 + Math.min(right / 2, 120) : (s.lina + s.mila) / 2;
    const hoop = !tall;
    for (const part of [this.hoop.pole, this.hoop.rim, this.hoop.net]) part.setVisible(hoop);
    if (!hoop) this.hoop.ball.setVisible(false);
    this.sun.setPosition(C - Math.min(hw - 150, 600), skyTop + Math.max(40, sky * 0.16));
    const cloudAt: [number, number][] = [
      [C - hw * 0.3, 0.55],
      [C + hw * 0.3, 0.3],
      [C + hw * 0.97, -0.04],
    ];
    this.clouds.forEach((cloud, i) => {
      const [x, f] = cloudAt[i];
      cloud.setData("x", x).setPosition(x, skyTop + Math.max(30, sky * f));
    });
    this.tree.setX(s.tree);
    const t = this.tramp;
    t.back.setX(s.tramp);
    t.front.setX(s.tramp);
    t.shadow.setX(s.tramp);
    t.sword.setX(s.tramp + TRAMP.rx * 0.84 + 20);
    this.bruno.setX(s.tramp);
    this.deco.setPosition(s.deco, s.kidsY);
    this.lina.setPosition(s.lina, s.kidsY);
    this.mila.setPosition(s.mila, s.milaY).setDepth(tall ? D.back + 0.3 : D.main);
    this.boss.setX(s.boss);
    if (this.shadows) {
      this.shadows.deco.setPosition(s.deco, s.kidsY + 2);
      this.shadows.lina.setPosition(s.lina, s.kidsY + 2);
      this.shadows.mila.setPosition(s.mila, s.milaY + 2).setDepth(this.mila.depth - 0.05);
      this.shadows.boss.setX(s.boss);
    }
    this.hoop.pole.setX(s.hoop - 24 * HOOP.scale);
    this.hoop.rim.setX(s.hoop);
    this.hoop.net.setX(s.hoop);
    this.drawMat();
    const bottom = this.top + this.viewH;
    this.tufts[0]?.setPosition(C - hw + 40, bottom + 12);
    this.tufts[1]?.setPosition(C + hw - 40, bottom + 12);
    this.bag.setPosition(C - hw + clamp(hw * 0.2, 90, 170), bottom + 18);
  }

  private sfx(name: keyof typeof RECESS_SFX, volume = 1, pitch = 1) {
    this.ctx.audio.play(RECESS_SFX[name], { volume, pitch });
  }

  private backdrop() {
    this.add.image(C, GROUND, "sky").setOrigin(0.5, 1).setDisplaySize(4400, 3000).setDepth(D.sky);
    this.sun = this.add.circle(0, 0, 70, HEX.sunPale).setStrokeStyle(6, HEX.ink).setDepth(D.far);
    for (let i = 0; i < 3; i += 1) {
      const cloud = this.add.image(0, 0, "cloud").setDepth(D.far + 0.1).setScale(i === 1 ? 0.95 : 0.75);
      this.clouds.push(cloud);
    }
    if (!this.reduced) {
      this.loops.push((t) => this.clouds.forEach((cloud, i) => cloud.setX((cloud.getData("x") as number) + Math.sin(t / (9000 + i * 2600) + i * 2) * 40)));
    }
    const far = this.textures.get("trees-far").getSourceImage().width * 1.3;
    for (let x = C - 2600; x < C + 2600; x += far - 4) this.add.image(x, BUILDINGS.bottom + 20, "trees-far").setOrigin(0, 1).setScale(1.3).setDepth(D.far + 0.2);
    const schoolX = C - BUILDINGS.shift;
    this.add.image(C - 1080, BUILDINGS.bottom, "yard-hall").setOrigin(0.5, 1).setScale(BUILDINGS.side).setDepth(D.building);
    this.add.image(C + 990, BUILDINGS.bottom, "yard-annex").setOrigin(0.5, 1).setScale(BUILDINGS.side).setDepth(D.building);
    const school = this.add.image(schoolX, BUILDINGS.bottom, "building").setOrigin(0.5, 1).setScale(BUILDINGS.school).setDepth(D.building + 0.1);
    this.bunting(schoolX - school.displayWidth * 0.46, schoolX + school.displayWidth * 0.46, BUILDINGS.bottom - school.displayHeight * 0.62, 46);
    this.hoopGame();
    const hedge = this.textures.get("yard-hedge").getSourceImage().height;
    tileStrip(this, C - 2400, GROUND - HEDGE_SHOW, 4800, hedge, "yard-hedge").setOrigin(0, 0).setDepth(D.hedge);
    this.tree = this.add.image(0, GROUND + 10, "tree-ipe-yellow").setOrigin(0.5, 1).setScale(0.82).setDepth(D.tree);
    if (!this.reduced) this.tweens.add({ targets: this.tree, angle: { from: -0.6, to: 0.6 }, duration: 2600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    tileStrip(this, C - 2400, GROUND, 4800, 1200, "epi-pave").setOrigin(0, 0).setDepth(D.floor);
    tileStrip(this, C - 2400, GROUND - 4, 4800, 22, "epi-edge").setOrigin(0, 0).setDepth(D.floor + 0.01);
    this.bag = this.add.image(0, 0, "backpack").setOrigin(0.5, 1).setScale(0.95).setAngle(-12).setDepth(D.front - 0.1);
    for (const flip of [false, true]) this.tufts.push(this.add.image(0, 0, "grass-tuft").setOrigin(0.5, 1).setScale(1.25).setFlipX(flip).setDepth(D.front));
    if (!this.reduced) this.petals();
  }

  private bunting(x0: number, x1: number, y: number, sag: number) {
    const g = this.add.graphics().setDepth(D.bunting);
    g.lineStyle(3, HEX.ink, 1);
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i <= 18; i += 1) {
      const k = i / 18;
      pts.push(new Phaser.Math.Vector2(x0 + (x1 - x0) * k, y + Math.sin(k * Math.PI) * sag));
    }
    g.strokePoints(pts);
    for (let i = 1; i < 18; i += 1) {
      const p = pts[i];
      const flag = this.add.image(p.x, p.y, "flag").setOrigin(0.5, 0).setDepth(D.bunting + 0.01).setTint(CONFETTI[i % CONFETTI.length]).setScale(0.7);
      if (!this.reduced) this.tweens.add({ targets: flag, angle: { from: -7, to: 7 }, duration: 760 + (i % 4) * 130, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }
  }

  private petals() {
    let alive = 0;
    this.time.addEvent({
      delay: PETALS.every,
      loop: true,
      callback: () => {
        if (alive >= PETALS.max) return;
        alive += 1;
        const x = this.tree.x + Phaser.Math.Between(-170, 170);
        const y = this.tree.y - this.tree.displayHeight * Phaser.Math.FloatBetween(0.45, 0.75);
        const leaf = this.add.image(x, y, "epi-petal").setDepth(D.tree + 0.05).setAngle(Phaser.Math.Between(0, 360));
        const drift = Phaser.Math.Between(60, 160);
        this.tweens.add({ targets: leaf, y: GROUND + Phaser.Math.Between(10, 60), duration: 3600, ease: "Sine.easeIn" });
        this.tweens.add({ targets: leaf, x: x + drift, angle: leaf.angle + 220, duration: 3600 });
        this.tweens.add({ targets: leaf, alpha: 0, delay: 3000, duration: 600, onComplete: () => {
          leaf.destroy();
          alive -= 1;
        } });
      },
    });
  }

  private confetti() {
    if (this.reduced) return;
    for (let i = 0; i < 46; i += 1) {
      const x = C + Phaser.Math.FloatBetween(-0.5, 0.5) * this.viewW;
      const chip = this.add.image(x, this.top - 30 - Phaser.Math.Between(0, 260), "epi-chip").setTint(CONFETTI[i % CONFETTI.length]).setDepth(D.fx).setAngle(Phaser.Math.Between(0, 360));
      const fall = Phaser.Math.Between(2200, 3400);
      this.tweens.add({ targets: chip, y: MAIN - Phaser.Math.Between(0, 260), duration: fall, ease: "Sine.easeIn", delay: Phaser.Math.Between(0, 500) });
      this.tweens.add({ targets: chip, x: x + Phaser.Math.Between(-90, 90), angle: chip.angle + Phaser.Math.Between(300, 720), scaleX: { from: 1, to: 0.3 }, duration: fall / 3, yoyo: true, repeat: 2 });
      this.tweens.add({ targets: chip, alpha: 0, delay: fall - 200, duration: 500, onComplete: () => chip.destroy() });
    }
  }

  private shadow(x: number, feet: number, width: number) {
    return this.add.image(x, feet + 2, "blob").setDisplaySize(width, width * 0.18).setAlpha(0.5);
  }

  private cast() {
    this.trampoline();
    this.friends();
    this.kiteFlyer();
    this.dizzyInspector();
    this.bounce();
  }

  private trampoline() {
    const y = MAIN - TRAMP.top;
    const ox = TRAMP.cx / TRAMP.w;
    const oy = TRAMP.cy / TRAMP.h;
    this.tramp = {
      shadow: this.shadow(0, MAIN, TRAMP.rx * 2.2).setDepth(D.main - 0.5).setAlpha(0.3),
      back: this.add.image(0, y, "epi-tramp-back").setOrigin(ox, oy).setDepth(D.main - 0.3),
      mat: this.add.graphics().setDepth(D.main - 0.2),
      front: this.add.image(0, y, "epi-tramp-front").setOrigin(ox, oy).setDepth(D.main + 0.6),
      sword: this.add.image(0, MAIN + TRAMP.frontFoot + 2, "epi-sword").setOrigin(0.5, 1).setScale(0.9).setAngle(-16).setDepth(D.main + 0.62),
    };
    this.bruno = this.add.image(0, y - KID_H / 2, "kid-bruno-up").setOrigin(0.5, 0.5).setScale(KID_SCALE).setDepth(D.main + 0.5);
  }

  private drawMat() {
    const T = TRAMP;
    const g = this.tramp.mat;
    const cx = this.spot.tramp;
    const cy = MAIN - T.top;
    const { sag, lift } = this.matState;
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i <= 36; i += 1) {
      const a = Math.PI + (Math.PI * i) / 36;
      pts.push(new Phaser.Math.Vector2(cx + Math.cos(a) * T.inRx, cy + Math.sin(a) * T.inRy));
    }
    for (let i = 0; i <= 36; i += 1) {
      const a = (Math.PI * i) / 36;
      const u = Math.cos(a);
      const dip = sag * T.bulge * Math.pow(0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, Math.abs(u) * 1.15)), 1.3);
      pts.push(new Phaser.Math.Vector2(cx + u * T.inRx, cy + Math.sin(a) * T.inRy + dip));
    }
    g.clear();
    g.fillStyle(HEX.plum800, 1);
    g.fillPoints(pts, true);
    g.lineStyle(4, HEX.ink, 1);
    g.strokePoints(pts, true);
    g.lineStyle(3, 0x4a3d7a, 1);
    g.strokeEllipse(cx, cy + sag * 0.55, T.inRx * (1.15 - sag / 90), T.inRy * 1.1);
    if (sag > 0.5) {
      g.fillStyle(HEX.plum950, Math.min(0.7, sag / 30));
      g.fillEllipse(cx, cy + sag * 0.8, 70 + sag * 2, 14 + sag * 0.5);
    }
    const shade = Math.max(0, 1 - lift / 220);
    if (shade > 0) {
      g.fillStyle(HEX.plum950, 0.45 * shade);
      g.fillEllipse(cx, cy + sag, 86 * (0.45 + 0.55 * shade), 14 * (0.45 + 0.55 * shade));
    }
  }

  private friends() {
    this.deco = this.add.image(0, KIDS_Y, "kid-deco-a").setOrigin(0.5, 1).setScale(KID_SCALE).setDepth(D.main + 0.8);
    this.lina = this.add.image(0, KIDS_Y, "kid-lina-a").setOrigin(0.5, 1).setScale(KID_SCALE).setDepth(D.main + 0.8);
    const score = this.add.text(0, -2, "10", { fontFamily: this.ctx.fonts.display, fontSize: "40px", color: CSS.tomato, stroke: CSS.ink, strokeThickness: 6 }).setOrigin(0.5);
    const stick = this.add.rectangle(0, 30, 8, 46, 0xa96d36).setStrokeStyle(3, HEX.ink).setOrigin(0.5, 0);
    this.card = this.add.container(0, 0, [stick, this.add.image(0, 0, "epi-card"), score]).setDepth(D.main + 0.85).setVisible(false);
  }

  private bounce() {
    const T = TRAMP;
    const matY = MAIN - T.top;
    const place = (feet: number, key: string, angle: number) => {
      this.bruno.setTexture(key).setAngle(angle).setPosition(this.spot.tramp, feet - KID_H / 2);
    };
    if (this.reduced) {
      place(matY, "kid-bruno-up", 0);
      return;
    }
    const words = COPY[this.ctx.locale].epilogue;
    const cycle = bounceCycle();
    const cycleMs = cycle.reduce((sum, seg) => sum + seg.ms, 0);
    const start = this.born + BOUNCE.start;
    let decoHop: Hop | null = null;
    let linaHop: Hop | null = null;
    let pumpUntil = 0;
    let cardUntil = 0;
    let cardAt = 0;
    let apexDone = "";
    const onSegment = (seg: Segment, round: number, at: number) => {
      if (seg.kind === "contact") {
        const landed = JUMPS[(seg.jump + JUMPS.length - 1) % JUMPS.length];
        this.sfx("boing", 0.16 + landed.height / 900, 1.25 - landed.height / 800);
        pumpUntil = at + 320;
        decoHop = { at: at + 40, ms: 300, height: 12 };
        if (seg.jump === 0 && round > 0) {
          cardAt = at + 120;
          cardUntil = cardAt + CARD.ms;
          this.time.delayedCall(120, () => this.sfx("pop", 0.5, 1.2));
        }
        return;
      }
      if (seg.pose === "star" && round < BOUNCE.shoutCycles) this.shout(words.hip, this.spot.lina + 30, this.spot.kidsY - KID_H - 50, 36);
    };
    let lastIndex = -1;
    this.loops.push(() => {
      const now = this.time.now;
      const elapsed = now - start;
      let feet = matY;
      let key = "kid-bruno-up";
      let angle = 0;
      let sag = 0;
      let lift = 0;
      if (elapsed >= 0) {
        const round = Math.floor(elapsed / cycleMs);
        let p = elapsed - round * cycleMs;
        let index = 0;
        while (p >= cycle[index].ms) {
          p -= cycle[index].ms;
          index += 1;
        }
        const seg = cycle[index];
        const absolute = round * cycle.length + index;
        if (absolute !== lastIndex) {
          lastIndex = absolute;
          onSegment(seg, round, now - p);
        }
        if (seg.kind === "contact") {
          sag = seg.sag * Math.sin((p / seg.ms) * Math.PI);
          feet = matY + sag;
          key = "kid-bruno-squat";
        } else {
          const k = (p - seg.rise) / seg.rise;
          lift = seg.height * (1 - k * k);
          feet = matY - lift;
          const fromApex = Math.abs(k);
          if (seg.pose === "star" && fromApex < 0.55) key = "kid-bruno-star";
          if (seg.pose === "up") angle = -4 * k;
          if (seg.pose === "tuck") {
            const spin = Phaser.Math.Clamp((p - seg.rise * 0.35) / (seg.ms - seg.rise * 0.7), 0, 1);
            if (spin > 0 && spin < 1) {
              key = "kid-bruno-squat";
              angle = ease.inOut(spin) * 360;
            }
            const tag = `${round}`;
            if (k >= 0 && apexDone !== tag) {
              apexDone = tag;
              linaHop = { at: now, ms: 420, height: 22 };
              decoHop = { at: now, ms: 440, height: 30 };
              pumpUntil = 0;
              this.sparkle(this.spot.tramp, feet - KID_H * 0.6);
              if (round < BOUNCE.shoutCycles) this.shout(words.hooray, this.spot.tramp + 150, feet - KID_H - 20, 54);
            }
          }
        }
      }
      place(feet, key, angle);
      this.matState = { sag, lift };
      this.drawMat();
      const decoPump = now < pumpUntil;
      this.deco.setTexture(decoPump ? "kid-deco-b" : "kid-deco-a").setY(this.spot.kidsY - hopOffset(decoHop, now) - (decoPump ? 0 : Math.max(0, Math.sin(now / 260)) * 3));
      this.shadows?.deco.setDisplaySize(120 - hopOffset(decoHop, now) * 1.2, 21);
      const holding = now >= cardAt && now < cardUntil;
      this.lina.setTexture(holding ? "kid-lina-b" : "kid-lina-a").setY(this.spot.kidsY - hopOffset(linaHop, now)).setAngle(holding ? 0 : Math.sin(now / 620) * 3);
      this.shadows?.lina.setDisplaySize(120 - hopOffset(linaHop, now) * 1.2, 21);
      this.card.setVisible(holding);
      if (holding) {
        const k = Phaser.Math.Clamp((now - cardAt) / 160, 0, 1);
        const out = Phaser.Math.Clamp((cardUntil - now) / 160, 0, 1);
        const raise = Math.min(ease.out(k), out);
        this.card.setPosition(this.lina.x + RAISED.x, this.lina.y - RAISED.y - 30 - raise * 16 + Math.sin(now / 140) * 2).setScale(0.6 + 0.4 * raise).setAngle(Math.sin(now / 210) * 4);
      }
    });
  }

  private sparkle(x: number, y: number) {
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + (i - 2) * 0.62;
      const star = this.add.image(x + Math.cos(a) * 80, y + Math.sin(a) * 50, "spark").setTint(0xffe27a).setScale(0.3).setDepth(D.main + 0.4);
      this.tweens.add({ targets: star, x: star.x + Math.cos(a) * 60, y: star.y + Math.sin(a) * 50, scale: 0.8, alpha: 0, angle: 140, duration: 520, ease: "Quad.easeOut", onComplete: () => star.destroy() });
    }
  }

  private shout(text: string, x: number, y: number, size: number, hold = 900) {
    const word = cartoonText(this, x, y, text, { size, color: CSS.paper, font: this.ctx.fonts.display, stroke: 0.18 }).setOrigin(0.5).setDepth(D.fx).setAngle(Phaser.Math.Between(-5, 5));
    word.setScale(0.4);
    this.tweens.add({ targets: word, scale: 1, duration: 180, ease: "Back.easeOut" });
    this.tweens.add({ targets: word, y: y - 40, alpha: 0, delay: hold, duration: 420, onComplete: () => word.destroy() });
    return word;
  }

  private kiteFlyer() {
    this.mila = this.add.image(0, MAIN, "kid-mila-b").setOrigin(0.5, 1).setScale(KID_SCALE).setDepth(D.main);
    this.shadows = {
      deco: this.shadow(0, KIDS_Y, 120).setDepth(D.main + 0.7),
      lina: this.shadow(0, KIDS_Y, 120).setDepth(D.main + 0.7),
      mila: this.shadow(0, MAIN, 120).setDepth(D.main - 0.5),
      boss: this.shadow(0, BACK, 190).setDepth(D.back - 0.1).setAlpha(0.4),
    };
    const kite = this.add.image(0, 0, "toy-kite").setScale(1.05).setDepth(D.kite);
    const line = this.add.graphics().setDepth(D.kite - 0.02);
    const tail = this.add.graphics().setDepth(D.kite - 0.01);
    const start = this.born;
    this.loops.push((t) => {
      const s = this.spot;
      const still = this.reduced;
      const since = this.time.now - start - TUG.first;
      const k = since < 0 ? 1 : (since % TUG.every) / 900;
      const tug = still || k >= 1 ? 0 : k < 0.15 ? ease.out(k / 0.15) : 1 - ease.inOut((k - 0.15) / 0.85);
      this.mila.setAngle(still ? 0 : -1.5 + Math.sin(t / 1300) * 1.5 - tug * 6);
      const x = s.kiteX + (still ? 0 : Math.sin(t / 1300) * 40);
      const y = s.kiteY + (still ? 0 : Math.sin(t / 820) * 18) - tug * 34;
      const tip = { x: x - 4, y: y + kite.displayHeight * 0.42 };
      kite.setPosition(x, y).setAngle(still ? 8 : 8 + Math.sin(t / 900) * 9 - tug * 10);
      const lean = Phaser.Math.DegToRad(this.mila.angle);
      const hx = this.mila.x + KITE_HAND.x * Math.cos(lean) + KITE_HAND.y * Math.sin(lean);
      const hy = this.mila.y + KITE_HAND.x * Math.sin(lean) - KITE_HAND.y * Math.cos(lean);
      line.clear().lineStyle(3, HEX.ink, 0.7);
      const slack = 70 * (1 - tug * 0.8);
      new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(hx, hy), new Phaser.Math.Vector2((hx + tip.x) / 2 - 40, (hy + tip.y) / 2 + slack), new Phaser.Math.Vector2(tip.x, tip.y)).draw(line, 24);
      tail.clear().lineStyle(3, HEX.ink, 0.8);
      const pts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i <= 6; i += 1) pts.push(new Phaser.Math.Vector2(tip.x - i * 12 + (still ? 0 : Math.sin(t / 170 + i * 0.9) * 9), tip.y + i * 20));
      tail.strokePoints(pts);
      for (let i = 2; i <= 6; i += 2) {
        const p = pts[i];
        tail.fillStyle(CONFETTI[i % CONFETTI.length], 1).fillTriangle(p.x - 10, p.y - 6, p.x - 10, p.y + 6, p.x, p.y).fillTriangle(p.x + 10, p.y - 6, p.x + 10, p.y + 6, p.x, p.y);
        tail.lineStyle(2, HEX.ink, 1).strokeTriangle(p.x - 10, p.y - 6, p.x - 10, p.y + 6, p.x, p.y).strokeTriangle(p.x + 10, p.y - 6, p.x + 10, p.y + 6, p.x, p.y);
        tail.lineStyle(3, HEX.ink, 0.8);
      }
    });
  }

  private hoopGame() {
    const k = HOOP.scale;
    const rimY = HOOP.rimY;
    const pole = this.add.image(0, rimY, "epi-hoop").setOrigin(1, 60 / 300).setScale(k).setDepth(D.hoop);
    const net = this.add.image(0, rimY, "epi-net").setOrigin(0.5, 0).setScale(k).setDepth(D.hoop + 0.03);
    const rim = this.add.image(0, rimY, "epi-rim").setOrigin(0.5, 0.5).setScale(k).setDepth(D.hoop + 0.04);
    const ball = this.add.image(0, 0, "epi-bball").setScale(k).setDepth(D.hoop + 0.02).setVisible(false);
    this.hoop = { pole, rim, net, ball };
    if (this.reduced) return;
    let shots = 0;
    const shoot = () => {
      if (!rim.visible) return;
      const hx = rim.x;
      const miss = shots % 3 === 2;
      shots += 1;
      const from = { x: hx + 170, y: GROUND - 40 };
      const peak = { x: hx + 70, y: rimY - 120 };
      const to = miss ? { x: hx + 22, y: rimY - 4 } : { x: hx, y: rimY - 2 };
      const flight = { k: 0 };
      ball.setVisible(true).setPosition(from.x, from.y).setDepth(D.hoop + 0.02);
      this.tweens.add({
        targets: flight,
        k: 1,
        duration: 900,
        onUpdate: () => {
          const u = flight.k;
          const a = (1 - u) * (1 - u);
          const b = 2 * (1 - u) * u;
          const c = u * u;
          ball.setPosition(a * from.x + b * peak.x + c * to.x, a * from.y + b * peak.y + c * to.y).setAngle(ball.angle - 6);
        },
        onComplete: () => {
          if (miss) {
            this.sfx("block", 0.08, 1.4);
            this.tweens.add({ targets: rim, angle: { from: -6, to: 0 }, duration: 260, ease: "Back.easeOut" });
            const bounce = { k: 0 };
            this.tweens.add({ targets: bounce, k: 1, duration: 700, onUpdate: () => {
              const u = bounce.k;
              ball.setPosition(to.x + 110 * u, to.y - 70 * Math.sin(u * Math.PI * 0.8) + 260 * u * u).setAngle(ball.angle + 8);
            }, onComplete: () => ball.setVisible(false) });
            return;
          }
          this.sfx("pop", 0.07, 0.7);
          ball.setDepth(D.hoop + 0.035);
          this.tweens.add({ targets: net, scaleY: { from: k * 1.35, to: k }, scaleX: { from: k * 0.86, to: k }, duration: 420, ease: "Back.easeOut" });
          this.tweens.add({ targets: ball, y: GROUND - 40, duration: 520, ease: "Quad.easeIn", onComplete: () => ball.setVisible(false) });
        },
      });
    };
    this.time.addEvent({ delay: HOOP.every, loop: true, startAt: HOOP.every - HOOP.first, callback: shoot });
  }

  private dizzyInspector() {
    this.boss = this.add.image(0, BACK, "boss-dizzy").setOrigin(0.5, 1).setScale(BOSS_K).setDepth(D.back);
    if (this.reduced) return;
    const head = () => ({ x: this.boss.x, y: BACK - this.boss.displayHeight * 0.8 });
    const stars = [0, 1].map(() => this.add.image(0, 0, "spark").setTint(0xffd84d).setScale(0.75));
    const ball = this.add.image(0, 0, "ball").setDisplaySize(44, 44).setDepth(D.back + 0.2).setVisible(false);
    const words = COPY[this.ctx.locale].words;
    const start = this.born + INSPECTOR.first - INSPECTOR.launch - INSPECTOR.ball * INSPECTOR.hitShare;
    let lastRound = -1;
    let starAlpha = 1;
    let bonkAt = -1e9;
    this.loops.push((t) => {
      const now = this.time.now;
      const elapsed = now - start;
      const round = Math.floor(elapsed / INSPECTOR.period);
      const p = elapsed - round * INSPECTOR.period;
      if (elapsed >= 0 && round !== lastRound) {
        lastRound = round;
        this.time.delayedCall(INSPECTOR.whistle - p, () => {
          this.sfx("whistle", 0.1, 0.72);
          const word = this.shout(words.shush, this.boss.x + 95, head().y + 25, 26, 380);
          this.tweens.add({ targets: word, angle: 14, duration: 700, ease: "Quad.easeIn" });
        });
        this.time.delayedCall(INSPECTOR.launch - p, () => this.bonk(ball, () => {
          bonkAt = this.time.now;
        }));
      }
      const since = now - bonkAt;
      const awake = elapsed >= 0 && p >= INSPECTOR.shake && p < INSPECTOR.launch + INSPECTOR.ball * INSPECTOR.hitShare;
      let key = "boss-dizzy";
      let angle = Math.sin(t / 320) * (4 + 4 * Math.max(0, 1 - since / 2200));
      if (awake) {
        const into = p - INSPECTOR.shake;
        key = p >= INSPECTOR.whistle - 80 ? "boss-puff" : "boss-idle";
        angle = into < 300 ? Math.sin(into / 30) * 6 * (1 - into / 300) : 0;
      }
      this.boss.setTexture(key).setAngle(angle);
      starAlpha = Phaser.Math.Clamp(starAlpha + (awake ? -0.08 : 0.05), 0, 1);
      const h = head();
      const spin = since < 1600 ? 260 : 420;
      stars.forEach((star, i) => {
        const a = t / spin + i * Math.PI;
        star.setPosition(h.x + Math.cos(a) * 62, h.y - 30 + Math.sin(a) * 14).setDepth(Math.sin(a) > 0 ? D.back + 0.1 : D.back - 0.05).setAngle(t / 6).setAlpha(starAlpha);
      });
    });
  }

  private bonk(ball: Phaser.GameObjects.Image, onHit: () => void) {
    const h = { x: this.boss.x, y: BACK - this.boss.displayHeight * 0.8 };
    const size = 44;
    const left = C - this.viewW / 2 - 80;
    const floor = BACK - size / 2;
    const land = { x: h.x - 150, y: floor };
    const hit = { x: h.x - 34, y: h.y - 10 };
    const out = { x: left - 60, y: floor - 40 };
    const from = { x: left, y: floor - 230 };
    ball.setVisible(true).setPosition(from.x, from.y);
    const legs: [typeof from, typeof from, number, (k: number) => number][] = [
      [from, land, 0.42, ease.in],
      [land, hit, 0.24, ease.out],
      [hit, out, 0.34, ease.in],
    ];
    let at = 0;
    for (const [a, b, share, curve] of legs) {
      const ms = INSPECTOR.ball * share;
      const counter = { k: 0 };
      this.tweens.add({ targets: counter, k: 1, delay: at, duration: ms, onUpdate: () => {
        const k = counter.k;
        ball.setPosition(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * curve(k)).setAngle(ball.angle + 9);
      } });
      at += ms;
    }
    this.time.delayedCall(INSPECTOR.ball * 0.42, () => this.sfx("boing", 0.18, 1.3));
    this.time.delayedCall(INSPECTOR.ball * INSPECTOR.hitShare, () => {
      onHit();
      this.sfx("boing", 0.4, 0.8);
      this.shout(COPY[this.ctx.locale].words.bonk, h.x + 80, h.y + 5, 34);
      this.tweens.add({ targets: this.boss, scaleY: BOSS_K * 0.93, scaleX: BOSS_K * 1.04, duration: 90, yoyo: true });
    });
    this.time.delayedCall(INSPECTOR.ball + 40, () => ball.setVisible(false));
  }

  private finish() {
    if (this.finished) return;
    this.finished = true;
    this.payload.onDone();
  }
}
