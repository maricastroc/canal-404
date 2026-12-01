import * as Phaser from "phaser";
import type { GameHostContext } from "@/games/types";
import { FLOOR_Y, HERO_RES, HERO_SCALE, KID_SCALE, ZOOM } from "../config";
import { STICKER_IDS, type StickerId } from "../album";
import { COPY } from "../copy";
import { RecessMusic } from "../music";
import { RECESS_SFX } from "../sounds";
import { INK_HEX, cartoonText } from "../../kit/ui";
import { coarsePointer } from "../../kit/touch";
import { currentFrame, watchFrame } from "./frame";
import type { Frame } from "../layout";
import { makeLightTextures } from "./scenery";
import { makeYardTextures } from "./yardArt";

export type EpilogueData = { owned: StickerId[]; onDone: () => void };

type Loop = (t: number) => void;

const C = 4560;
const GROUND = FLOOR_Y;
const MAIN = FLOOR_Y + 120;
const BACK = FLOOR_Y + 24;
const HERO_K = HERO_SCALE / HERO_RES;
const BOSS_K = 0.5;
const HANDS = 127 * KID_SCALE;
const HAND_X = 44 * KID_SCALE;
const TRAMP = { w: 300, h: 120, cx: 150, cy: 40, rx: 136, ry: 30, inRx: 112, inRy: 20, feet: 44, sink: 16 };
const BOUNCE = { rise: 420, fall: 380, contact: 200, height: 150, start: 1300 };
const BALL = { first: 2600, every: 4600, ms: 1500, size: 44 };
const TIMING = { music: 3200, done: 9000, skip: 1200 };
const VIEW = { tall: 760, band: 920 };
const BELOW = { full: 100, tall: 170, band: 150 };
const BUILDINGS = { bottom: GROUND - 40, school: 1, side: 0.92 };
const HEDGE_SHOW = 92;
const D = { sky: 0, far: 1, building: 2, bunting: 2.5, hedge: 3, tree: 3.2, kite: 3.5, floor: 4, back: 5, main: 7, front: 9, fx: 10 };
const PETALS = { every: 650, max: 6 };
const CONFETTI = [0xef4f43, 0xffc83d, 0x63d6c1, 0x5cb9f0, 0xf06ba8, 0x93cf4c];

const ease = {
  out: (k: number) => 1 - (1 - k) * (1 - k),
  in: (k: number) => k * k,
};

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
  private hint!: Phaser.GameObjects.Container;
  private frame!: Frame;
  private sun!: Phaser.GameObjects.Arc;
  private clouds: Phaser.GameObjects.Image[] = [];
  private tree!: Phaser.GameObjects.Image;
  private mila!: Phaser.GameObjects.Image;
  private milaShadow!: Phaser.GameObjects.Image;
  private boss!: Phaser.GameObjects.Image;
  private bossShadow!: Phaser.GameObjects.Image;
  private tufts: Phaser.GameObjects.Image[] = [];
  private bag!: Phaser.GameObjects.Image;
  private spot = { milaX: C - 360, bossX: C + 420, kiteX: C - 420, kiteY: 480, skyTop: 360, treeX: C - 640, kidX: 200 };
  private deco!: Phaser.GameObjects.Image;
  private lina!: Phaser.GameObjects.Image;
  private kidShadows: Phaser.GameObjects.Image[] = [];

  constructor() {
    super("epilogue");
  }

  init(data: EpilogueData) {
    this.payload = data;
    this.loops = [];
    this.clouds = [];
    this.tufts = [];
    this.finished = false;
    this.uiCam = null;
  }

  create() {
    this.ctx = this.registry.get("ctx") as GameHostContext;
    this.reduced = this.ctx.reducedMotion;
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
    this.title = cartoonText(this, 0, 0, copy.title, { size: 76, color: "#ffc83d", font: this.ctx.fonts.display, align: "center" }).setOrigin(0.5, 0);
    this.sub = cartoonText(this, 0, 0, copy.count(count, STICKER_IDS.length), { size: 30, color: "#fbf5e6", font: this.ctx.fonts.display, align: "center", stroke: 0.16, shadow: false }).setOrigin(0.5, 0);
    this.hint = this.makeHint(coarsePointer() ? copy.skipTouch : copy.skipKeys);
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
      if (this.reduced) this.hint.setAlpha(1);
      else {
        this.tweens.add({ targets: this.hint, alpha: 1, duration: 300 });
        this.tweens.add({ targets: this.hint, alpha: 0.72, delay: 900, duration: 1100, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      }
    });
    this.time.delayedCall(TIMING.done, () => this.finish());

    watchFrame(this, (frame) => {
      this.frame = frame;
      this.fit(frame);
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.music.destroy();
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
      g.fillStyle(0x93cf4c, 1);
      g.fillRect(0, 0, 200, 16);
      g.fillStyle(0x5e9e34, 1);
      for (let x = 4; x < 200; x += 16) g.fillTriangle(x, 16, x + 6, 16, x + 3, 5);
      g.fillStyle(INK_HEX, 0.18);
      g.fillRect(0, 16, 200, 6);
    });
    bake("epi-petal", 18, 12, (g) => {
      g.fillStyle(0xffc83d, 1);
      g.fillEllipse(9, 6, 16, 9);
      g.lineStyle(2, 0xe5a61f, 1);
      g.strokeEllipse(9, 6, 16, 9);
    });
    const ring = (from: number, to: number, rx: number, ry: number) => {
      const pts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i <= 40; i += 1) {
        const a = from + ((to - from) * i) / 40;
        pts.push(new Phaser.Math.Vector2(TRAMP.cx + Math.cos(a) * rx, TRAMP.cy + Math.sin(a) * ry));
      }
      return pts;
    };
    const leg = (g: Phaser.GameObjects.Graphics, x: number, y0: number, y1: number, w: number) => {
      g.fillStyle(0x7c7896, 1);
      g.fillRoundedRect(x - w / 2, y0, w, y1 - y0, 4);
      g.lineStyle(4, INK_HEX, 1);
      g.strokeRoundedRect(x - w / 2, y0, w, y1 - y0, 4);
    };
    bake("epi-tramp-back", TRAMP.w, TRAMP.h, (g) => {
      for (const x of [62, 238]) leg(g, x, TRAMP.cy, TRAMP.h - 14, 12);
      for (const x of [26, 274]) leg(g, x, TRAMP.cy + 8, TRAMP.h - 3, 14);
      g.fillStyle(0x3f8fd0, 1);
      g.fillPoints(ring(0, Math.PI * 2, TRAMP.rx, TRAMP.ry + 10).map((p) => new Phaser.Math.Vector2(p.x, p.y + 6)), true);
      g.lineStyle(5, INK_HEX, 1);
      g.strokePoints(ring(0, Math.PI, TRAMP.rx, TRAMP.ry + 10).map((p) => new Phaser.Math.Vector2(p.x, p.y + 6)));
      g.fillStyle(0x5cb9f0, 1);
      g.fillEllipse(TRAMP.cx, TRAMP.cy, TRAMP.rx * 2, TRAMP.ry * 2);
      g.lineStyle(5, INK_HEX, 1);
      g.strokeEllipse(TRAMP.cx, TRAMP.cy, TRAMP.rx * 2, TRAMP.ry * 2);
      g.fillStyle(0x2b2150, 1);
      g.fillEllipse(TRAMP.cx, TRAMP.cy, TRAMP.inRx * 2, TRAMP.inRy * 2);
      g.lineStyle(4, INK_HEX, 1);
      g.strokeEllipse(TRAMP.cx, TRAMP.cy, TRAMP.inRx * 2, TRAMP.inRy * 2);
      g.lineStyle(3, 0x4a3d7a, 1);
      g.strokeEllipse(TRAMP.cx, TRAMP.cy, TRAMP.inRx * 1.2, TRAMP.inRy * 1.2);
      g.fillStyle(0xbfe6fb, 0.7);
      g.fillPoints([...ring(Math.PI * 1.15, Math.PI * 1.55, TRAMP.rx - 6, TRAMP.ry - 4), ...ring(Math.PI * 1.55, Math.PI * 1.15, TRAMP.rx - 16, TRAMP.ry - 9)], true);
    });
    bake("epi-tramp-front", TRAMP.w, TRAMP.h, (g) => {
      const band = [...ring(0, Math.PI, TRAMP.rx, TRAMP.ry), ...ring(Math.PI, 0, TRAMP.inRx, TRAMP.inRy)];
      g.fillStyle(0x5cb9f0, 1);
      g.fillPoints(band, true);
      g.lineStyle(4, INK_HEX, 1);
      g.strokePoints(ring(0, Math.PI, TRAMP.inRx, TRAMP.inRy));
      g.lineStyle(5, INK_HEX, 1);
      g.strokePoints(ring(0, Math.PI, TRAMP.rx, TRAMP.ry));
      g.lineStyle(3, 0xffc83d, 1);
      for (let i = 1; i < 8; i += 1) {
        const a = (Math.PI * i) / 8;
        g.lineBetween(TRAMP.cx + Math.cos(a) * (TRAMP.inRx + 4), TRAMP.cy + Math.sin(a) * (TRAMP.inRy + 2), TRAMP.cx + Math.cos(a) * (TRAMP.rx - 4), TRAMP.cy + Math.sin(a) * (TRAMP.ry - 2));
      }
    });
    bake("epi-chip", 14, 9, (g) => {
      g.fillStyle(0xffffff, 1);
      g.fillRect(0, 0, 14, 9);
    });
  }

  private makeHint(text: string) {
    const label = this.add.text(0, 0, text, { fontFamily: this.ctx.fonts.display, fontSize: "24px", color: "#fbf5e6" }).setOrigin(0.5);
    const w = label.width + 44;
    const h = label.height + 14;
    const pill = this.add.graphics();
    pill.fillStyle(INK_HEX, 0.55);
    pill.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    return this.add.container(0, 0, [pill, label]).setAlpha(0);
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
    const pad = frame.kind === "full" ? 44 : Math.max(frame.safe.top, 0) + 26 * frame.unit;
    this.title.setScale(k).setPosition(frame.width / 2, pad);
    this.sub.setScale(k).setPosition(frame.width / 2, pad + this.title.height * k - 8 * k);
    this.textBottom = this.sub.y + this.sub.height * k;
    const low = frame.kind === "full" ? 30 : Math.max(frame.safe.bottom, 0) + 22 * frame.unit;
    this.hint.setScale(k * 0.95).setPosition(frame.width / 2, frame.height - low - 22 * k);
  }

  private place() {
    const hw = this.viewW / 2;
    const clamp = Phaser.Math.Clamp;
    const skyTop = this.top + (this.textBottom + 30) / this.zoom;
    const roof = BUILDINGS.bottom - 400;
    const sky = Math.max(120, roof - skyTop);
    const s = this.spot;
    s.skyTop = skyTop;
    s.kidX = clamp(hw * 0.25, 150, 210);
    s.milaX = C + clamp(hw * 0.5, 300, 420);
    s.bossX = C - clamp(hw * 0.62, 300, 480);
    s.kiteX = Math.min(C + hw - 90, s.milaX + clamp(hw * 0.16, 40, 130));
    s.kiteY = skyTop + Math.max(60, sky * 0.3);
    s.treeX = C - clamp(hw * 0.88, 440, 740);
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
    this.tree.setX(s.treeX);
    this.deco.setX(C - s.kidX);
    this.lina.setX(C + s.kidX);
    this.kidShadows[0]?.setX(C - s.kidX);
    this.kidShadows[1]?.setX(C + s.kidX);
    this.mila.setX(s.milaX);
    this.milaShadow.setX(s.milaX);
    this.boss.setX(s.bossX);
    this.bossShadow.setX(s.bossX);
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
    this.sun = this.add.circle(0, 0, 70, 0xffe39a).setStrokeStyle(6, INK_HEX).setDepth(D.far);
    for (let i = 0; i < 3; i += 1) {
      const cloud = this.add.image(0, 0, "cloud").setDepth(D.far + 0.1).setScale(i === 1 ? 0.95 : 0.75);
      this.clouds.push(cloud);
    }
    if (!this.reduced) {
      this.loops.push((t) => this.clouds.forEach((cloud, i) => cloud.setX((cloud.getData("x") as number) + Math.sin(t / (9000 + i * 2600) + i * 2) * 40)));
    }
    const far = this.textures.get("trees-far").getSourceImage().width * 1.3;
    for (let x = C - 2600; x < C + 2600; x += far - 4) this.add.image(x, BUILDINGS.bottom + 20, "trees-far").setOrigin(0, 1).setScale(1.3).setDepth(D.far + 0.2);
    this.add.image(C - 1010, BUILDINGS.bottom, "yard-hall").setOrigin(0.5, 1).setScale(BUILDINGS.side).setDepth(D.building);
    this.add.image(C + 990, BUILDINGS.bottom, "yard-annex").setOrigin(0.5, 1).setScale(BUILDINGS.side).setDepth(D.building);
    const school = this.add.image(C, BUILDINGS.bottom, "building").setOrigin(0.5, 1).setScale(BUILDINGS.school).setDepth(D.building + 0.1);
    this.bunting(C - school.displayWidth * 0.46, C + school.displayWidth * 0.46, BUILDINGS.bottom - school.displayHeight * 0.62, 46);
    const hedge = this.textures.get("yard-hedge").getSourceImage().height;
    this.add.tileSprite(C - 2400, GROUND - HEDGE_SHOW, 4800, hedge, "yard-hedge").setOrigin(0, 0).setDepth(D.hedge);
    this.tree = this.add.image(C - 640, GROUND + 10, "tree-ipe-yellow").setOrigin(0.5, 1).setScale(0.82).setDepth(D.tree);
    this.add.tileSprite(C - 2400, GROUND, 4800, 1200, "epi-pave").setOrigin(0, 0).setDepth(D.floor);
    this.add.tileSprite(C - 2400, GROUND - 4, 4800, 22, "epi-edge").setOrigin(0, 0).setDepth(D.floor + 0.01);
    this.bag = this.add.image(0, 0, "backpack").setOrigin(0.5, 1).setScale(0.95).setAngle(-12).setDepth(D.front - 0.1);
    for (const flip of [false, true]) this.tufts.push(this.add.image(0, 0, "grass-tuft").setOrigin(0.5, 1).setScale(1.25).setFlipX(flip).setDepth(D.front));
    if (!this.reduced) this.petals();
  }

  private bunting(x0: number, x1: number, y: number, sag: number) {
    const g = this.add.graphics().setDepth(D.bunting);
    g.lineStyle(3, INK_HEX, 1);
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
    this.kiteFlyer();
    this.dizzyInspector();
  }

  private trampoline() {
    const top = MAIN - TRAMP.h;
    const back = this.add.image(C, MAIN, "epi-tramp-back").setOrigin(0.5, 1).setDepth(D.main - 0.3);
    const front = this.add.image(C, MAIN, "epi-tramp-front").setOrigin(0.5, 1).setDepth(D.main + 0.6);
    this.shadow(C, MAIN, TRAMP.w * 1.05).setDepth(D.main - 0.4).setAlpha(0.35);
    const dent = this.add.image(C, top + TRAMP.cy + 4, "blob").setDepth(D.main - 0.25).setAlpha(0);
    const land = top + TRAMP.feet;
    const bruno = this.add.image(C - 6, land, "hero-cheer").setOrigin(0.5, 1).setScale(HERO_K).setDepth(D.main + 0.5);
    this.deco = this.add.image(0, MAIN + 26, "kid-deco-a").setOrigin(0.5, 1).setScale(KID_SCALE).setDepth(D.main + 0.8);
    this.lina = this.add.image(0, MAIN + 26, "kid-lina-a").setOrigin(0.5, 1).setScale(KID_SCALE).setDepth(D.main + 0.8);
    this.kidShadows = [this.shadow(0, MAIN + 26, 120).setDepth(D.main + 0.7), this.shadow(0, MAIN + 26, 120).setDepth(D.main + 0.7)];
    if (this.reduced) return;
    const words = COPY[this.ctx.locale].epilogue;
    this.time.delayedCall(BOUNCE.start - 700, () => this.shout(words.hip, C - this.spot.kidX - 40, MAIN - 300, 38));
    this.tweens.add({ targets: this.deco, y: MAIN + 14, duration: 260, yoyo: true, repeat: -1, repeatDelay: 520, ease: "Quad.easeOut", delay: 400 });
    this.tweens.add({ targets: this.lina, y: MAIN + 14, duration: 260, yoyo: true, repeat: -1, repeatDelay: 520, ease: "Quad.easeOut", delay: 790 });
    const period = BOUNCE.contact + BOUNCE.rise + BOUNCE.fall;
    let bounces = -1;
    const start = this.time.now + BOUNCE.start;
    this.loops.push(() => {
      const now = this.time.now - start;
      if (now < 0) return;
      const n = Math.floor(now / period);
      const p = now - n * period;
      if (n !== bounces) {
        bounces = n;
        this.sfx("boing", n < 3 ? 0.28 : 0.12, 1.15 + (n % 3) * 0.06);
        if (n === 0) this.time.delayedCall(BOUNCE.contact + BOUNCE.rise - 90, () => this.shout(words.hooray, C + 200, land - BOUNCE.height - 150, 56));
        this.time.delayedCall(BOUNCE.contact + BOUNCE.rise - 40, () => this.sparkle(C, land - BOUNCE.height - 130));
      }
      let lift = 0;
      let press = 0;
      let key = "hero-jump";
      let tilt = 0;
      if (p < BOUNCE.contact) {
        press = Math.sin((p / BOUNCE.contact) * Math.PI);
      } else if (p < BOUNCE.contact + BOUNCE.rise) {
        const k = (p - BOUNCE.contact) / BOUNCE.rise;
        lift = ease.out(k);
        key = k < 0.4 ? "hero-jump" : "hero-cheer";
        tilt = -5 * (1 - k);
      } else {
        const k = (p - BOUNCE.contact - BOUNCE.rise) / BOUNCE.fall;
        lift = 1 - ease.in(k);
        key = k < 0.55 ? "hero-cheer" : "hero-idle";
        tilt = 4 * k;
      }
      bruno.setY(land - lift * BOUNCE.height + press * TRAMP.sink).setTexture(key).setAngle(tilt);
      const squash = 1 - press * 0.06;
      back.setScale(1 + press * 0.02, squash);
      front.setScale(1 + press * 0.02, squash);
      dent.setDisplaySize(150 - lift * 70, 26 - lift * 10).setAlpha(0.25 + press * 0.3 - lift * 0.15);
    });
  }

  private sparkle(x: number, y: number) {
    for (let i = 0; i < 4; i += 1) {
      const a = -Math.PI / 2 + (i - 1.5) * 0.75;
      const star = this.add.image(x + Math.cos(a) * 70, y + Math.sin(a) * 40, "spark").setTint(0xffe27a).setScale(0.3).setDepth(D.main + 0.4);
      this.tweens.add({ targets: star, x: star.x + Math.cos(a) * 60, y: star.y + Math.sin(a) * 50, scale: 0.8, alpha: 0, angle: 140, duration: 520, ease: "Quad.easeOut", onComplete: () => star.destroy() });
    }
  }

  private shout(text: string, x: number, y: number, size: number) {
    const word = cartoonText(this, x, y, text, { size, color: "#fbf5e6", font: this.ctx.fonts.display, stroke: 0.18 }).setOrigin(0.5).setDepth(D.fx).setAngle(Phaser.Math.Between(-5, 5));
    word.setScale(0.4);
    this.tweens.add({ targets: word, scale: 1, duration: 180, ease: "Back.easeOut" });
    this.tweens.add({ targets: word, y: y - 40, alpha: 0, delay: 900, duration: 420, onComplete: () => word.destroy() });
  }

  private kiteFlyer() {
    this.mila = this.add.image(0, MAIN, "kid-mila-b").setOrigin(0.5, 1).setScale(KID_SCALE).setDepth(D.main);
    this.milaShadow = this.shadow(0, MAIN, 120).setDepth(D.main - 0.5);
    const kite = this.add.image(0, 0, "toy-kite").setScale(1.05).setDepth(D.kite);
    const line = this.add.graphics().setDepth(D.kite - 0.02);
    const tail = this.add.graphics().setDepth(D.kite - 0.01);
    if (!this.reduced) this.tweens.add({ targets: this.mila, angle: { from: 0, to: -4 }, duration: 1300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.loops.push((t) => {
      const s = this.spot;
      const still = this.reduced;
      const x = s.kiteX + (still ? 0 : Math.sin(t / 1300) * 46);
      const y = s.kiteY + (still ? 0 : Math.sin(t / 820) * 22);
      const tip = { x: x - 4, y: y + kite.displayHeight * 0.42 };
      kite.setPosition(x, y).setAngle(still ? 8 : 8 + Math.sin(t / 900) * 9);
      const lean = Phaser.Math.DegToRad(this.mila.angle);
      const hx = this.mila.x + HAND_X * Math.cos(lean) + HANDS * Math.sin(lean);
      const hy = MAIN + HAND_X * Math.sin(lean) - HANDS * Math.cos(lean);
      line.clear().lineStyle(3, INK_HEX, 0.7);
      new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(hx, hy), new Phaser.Math.Vector2((hx + tip.x) / 2 - 40, (hy + tip.y) / 2 + 70), new Phaser.Math.Vector2(tip.x, tip.y)).draw(line, 24);
      tail.clear().lineStyle(3, INK_HEX, 0.8);
      const pts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i <= 6; i += 1) pts.push(new Phaser.Math.Vector2(tip.x - i * 12 + (still ? 0 : Math.sin(t / 170 + i * 0.9) * 9), tip.y + i * 20));
      tail.strokePoints(pts);
      for (let i = 2; i <= 6; i += 2) {
        const p = pts[i];
        tail.fillStyle(CONFETTI[i % CONFETTI.length], 1).fillTriangle(p.x - 10, p.y - 6, p.x - 10, p.y + 6, p.x, p.y).fillTriangle(p.x + 10, p.y - 6, p.x + 10, p.y + 6, p.x, p.y);
        tail.lineStyle(2, INK_HEX, 1).strokeTriangle(p.x - 10, p.y - 6, p.x - 10, p.y + 6, p.x, p.y).strokeTriangle(p.x + 10, p.y - 6, p.x + 10, p.y + 6, p.x, p.y);
        tail.lineStyle(3, INK_HEX, 0.8);
      }
    });
  }

  private dizzyInspector() {
    this.boss = this.add.image(0, BACK, "boss-dizzy").setOrigin(0.5, 1).setScale(BOSS_K).setDepth(D.back);
    this.bossShadow = this.shadow(0, BACK, 190).setDepth(D.back - 0.1).setAlpha(0.4);
    if (this.reduced) return;
    this.tweens.add({ targets: this.boss, angle: { from: -4, to: 4 }, duration: 1300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    const head = () => ({ x: this.boss.x, y: BACK - this.boss.displayHeight * 0.8 });
    const stars = [0, 1].map(() => this.add.image(0, 0, "spark").setTint(0xffd84d).setScale(0.75));
    this.loops.push((t) => {
      const h = head();
      stars.forEach((star, i) => {
        const a = t / 420 + i * Math.PI;
        star.setPosition(h.x + Math.cos(a) * 62, h.y - 30 + Math.sin(a) * 14).setDepth(Math.sin(a) > 0 ? D.back + 0.1 : D.back - 0.05).setAngle(t / 6);
      });
    });
    const ball = this.add.image(0, 0, "ball").setDisplaySize(BALL.size, BALL.size).setDepth(D.back + 0.2).setVisible(false);
    const bonk = () => {
      const h = head();
      const left = C - this.viewW / 2 - 80;
      const floor = BACK - BALL.size / 2;
      const land = { x: h.x - 150, y: floor };
      const hit = { x: h.x - 34, y: h.y - 10 };
      const out = { x: left - 60, y: floor - 40 };
      const start = { x: left, y: floor - 230 };
      ball.setVisible(true).setPosition(start.x, start.y);
      const legs: [typeof start, typeof start, number, (k: number) => number][] = [
        [start, land, 0.42, ease.in],
        [land, hit, 0.24, ease.out],
        [hit, out, 0.34, ease.in],
      ];
      let at = 0;
      for (const [a, b, share, curve] of legs) {
        const ms = BALL.ms * share;
        const counter = { k: 0 };
        this.tweens.add({ targets: counter, k: 1, delay: at, duration: ms, onUpdate: () => {
          const k = counter.k;
          ball.setPosition(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * curve(k)).setAngle(ball.angle + 9);
        } });
        at += ms;
      }
      this.time.delayedCall(BALL.ms * 0.42, () => this.sfx("boing", 0.18, 1.3));
      this.time.delayedCall(BALL.ms * 0.66, () => {
        this.sfx("boing", 0.4, 0.8);
        this.shout(COPY[this.ctx.locale].words.bonk, h.x + 60, h.y - 70, 34);
        this.tweens.add({ targets: this.boss, scaleY: BOSS_K * 0.93, scaleX: BOSS_K * 1.04, duration: 90, yoyo: true });
      });
      this.time.delayedCall(BALL.ms + 40, () => ball.setVisible(false));
    };
    this.time.addEvent({ delay: BALL.every, loop: true, startAt: BALL.every - BALL.first, callback: bonk });
  }

  private finish() {
    if (this.finished) return;
    this.finished = true;
    if (this.reduced) this.hint.setAlpha(0);
    else {
      this.tweens.killTweensOf(this.hint);
      this.tweens.add({ targets: this.hint, alpha: 0, duration: 200 });
    }
    this.payload.onDone();
  }
}
