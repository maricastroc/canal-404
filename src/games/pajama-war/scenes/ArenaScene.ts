import { loadArenaArt, loadSpecialLater } from "./BootScene";
import * as Phaser from "phaser";
import type { GameHostContext, GameResult } from "@/games/types";
import type { Locale } from "@/i18n/locales";
import { getGameRecord } from "@/lib/progress/store";
import { ARENAS, CAMPAIGN } from "../arenas";
import { freshFeats, NEED, settleChallenges, type MatchFeats } from "../challenges";
import { BODY, ESCALATE, FOOT, FORT, GIFT, GLOAT, H, HP, KID_INFO, KIDS, PILLOW, REST_PAUSE, SCORE, W, type KidId } from "../config";
import { challengeGoals, COPY, resultCopy, winShout, type PajamaCopy } from "../copy";
import { giftCenter, giftReach, launchGift, moveTo, moving, shove, type GiftEvent, type Slide } from "../gifts";
import { PajamaMusic } from "../music";
import { matchScore } from "../score";
import { HEAD_MIN, LIP, WALL_EXT, type Frame } from "../layout";
import { firstTallHit, FLOOR_Y, Navigator, pointOnTrace, resolveBody, separateBodies, traceReaches, traceShot, type Box, type Point, type SteerOut } from "../nav";
import { PAJAMA_SFX, type PajamaSfx } from "../sounds";
import { SPECIAL, SpecialSpawner } from "../special";
import { loadStats, markHint, saveStats } from "../storage";
import { BALLOON_FONT, cartoonText, speechBalloon } from "../../kit/ui";
import { eachKeyOnce } from "../../kit/keys";
import { Brain, type BrainView } from "../core/brain";
import { ArenaWorld } from "../core/world";
import { fortStage } from "./forts";
import { Fighter } from "./fighter";
import { currentFrame, watchFrame } from "./frame";
import { PajamaHud, type Offscreen } from "./hud";
import { Pillow } from "./pillows";
import { Room } from "./room";
import { SpecialDrop } from "./special-drop";
import { CSS, HEX } from "@/games/kit/colors";
import { coarsePointer } from "@/games/kit/touch";
import { PopWords } from "@/games/kit/fx";

type Mode = "attract" | "intro" | "play" | "over";
type Aim = { angle: number; target: Fighter | null; x: number; y: number; free: boolean };
type AimMark = "blockInk" | "block" | "lock" | "reticleInk" | "reticle";

const TOUCH_UI = coarsePointer();
const SKIP_AFTER = 900;
const SKIP_CALM = 450;
const CHEER_ZOOM = 1.18;
const FINALE = { closeUp: 700, closeMs: 1400, toss: 2200, adult: 2900, adultHold: 1500, line: 3900, lineHold: 2100, result: 6200, feathers: 34 };
const SANTA = { listen: 2150, look: 2650, fly: 3050, line: 5000, lineHold: 1700, sleep: 6850, dark: 8000, snack: 8600, bite: 420, light: 10050, voice: 10350, voiceHold: 1700, result: 12400, night: 0.66 };
const SANTA_ZOOM = { sky: { full: 1.7, band: 1.5, tall: 1.5 }, snack: { full: 2.2, band: 1.9, tall: 1.9 } };
const CLOSE_ZOOM = { full: 1.6, band: 1.3, tall: 1.15 };
const LINE_FONT = { full: 34, compact: 15 };

const fmt = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

const HIDE_MS = 8000;
const KO_FLIGHT = 640;
const CAMP = { reach: 90, ms: 3600, gap: 0.3 };
const PIN = { x: FOOT.rx + 12, y: FOOT.ry + 12 };
const STEP_MAX_MS = 50;
const FRAME_MAX_MS = 200;

export class ArenaScene extends Phaser.Scene {
  private ctx!: GameHostContext;
  private words!: PopWords;
  private locale!: Locale;
  private text!: PajamaCopy["arena"];
  private levelIndex = 0;
  private mode: Mode = "attract";
  private t = 0;
  private matchTime = 0;
  private fighters: Fighter[] = [];
  private player: Fighter | null = null;
  private brains = new Map<Fighter, Brain>();
  private rng: () => number = () => Math.random();
  private targets = new Map<Fighter, Fighter | null>();
  private pillows: Pillow[] = [];
  private engagedAt = 0;
  private truce = false;
  private room!: Room;
  private world!: ArenaWorld;
  private hud: PajamaHud | null = null;
  private uiCam: Phaser.Cameras.Scene2D.Camera | null = null;
  private buildingHud = false;
  private keys!: Record<"up" | "down" | "left" | "right" | "w" | "a" | "s" | "d" | "space", Phaser.Input.Keyboard.Key>;
  private aim = { x: W / 2, y: H / 2 };
  private mouseAt = -99999;
  private mouseDown = false;
  private throwQueued = -99999;
  private aimMode: "mouse" | "assist" = "assist";
  private lock: Fighter | null = null;
  private aimNow: Aim | null = null;
  private hurtFlash: Phaser.GameObjects.Image | null = null;
  private playerSafeUntil = 0;
  private aiWindup = 250;
  private aiSpeed = 0.9;
  private aiGap = 560;
  private alerts: { f: Fighter; img: Phaser.GameObjects.Text; until: number }[] = [];
  private lastUfa = -9999;
  private lastQuase = -9999;
  private freezeUntil = 0;
  private heatStage = 0;
  private damageTaken = 0;
  private feats: MatchFeats = freshFeats();
  private guide!: Phaser.GameObjects.Graphics;
  private slideGuide: Phaser.GameObjects.Graphics | null = null;
  private giftEvents: GiftEvent[] = [];
  private koStars: Phaser.GameObjects.Image[] = [];
  private camp = { x: 0, y: 0, since: 0 };
  private aimMarks!: Record<AimMark, Phaser.GameObjects.Image>;
  private youTag: Phaser.GameObjects.Container | null = null;
  private lastSound = new Map<string, number>();
  private lastOuch = 0;
  private spawner: SpecialSpawner | null = null;
  private drop: SpecialDrop | null = null;
  private sweatAt = new Map<Fighter, number>();
  private trail: Point = { x: 0, y: 0 };
  private endAt = 0;
  private lastInputAt = -99999;
  private breathTaught = false;
  private pending: GameResult | null = null;
  private resultTimer: Phaser.Time.TimerEvent | null = null;
  private lastTaunt = -9999;
  private frame!: Frame;
  private vignette: Phaser.GameObjects.Image | null = null;
  private camAt = { x: 0, y: 0 };
  private focus: Fighter | null = null;
  private focusUntil = 0;
  private mechanicDelay = 700;
  private offscreen: Offscreen[] = [];
  private ceilingY = 0;
  private tutorial: { moved: boolean; threw: boolean; step: "basics" | "aim" } | null = null;
  private walk: Navigator | null = null;
  private walkSeq = 0;
  private walkOut: SteerOut = { x: 0, y: 0, arrived: false };
  private walkDir = { x: 0, y: 0 };
  private walkMark: Phaser.GameObjects.Container | null = null;
  private walkRing: Phaser.GameObjects.Graphics | null = null;
  private walkShown = false;
  private walkPicked = false;
  private picked: Fighter | null = null;
  private pickedAt = -99999;
  private floorHint: Phaser.GameObjects.Text | null = null;
  private music: PajamaMusic | null = null;
  private winner: Fighter | null = null;
  private closeOn: Fighter | null = null;
  private closeTween: Phaser.Tweens.Tween | null = null;

  constructor() {
    super("arena");
  }

  init(data: { mode?: Mode }) {
    this.mode = data?.mode === "attract" ? "attract" : "intro";
    this.t = 0;
    this.matchTime = 0;
    this.fighters = [];
    this.player = null;
    this.brains = new Map();
    this.targets = new Map();
    this.pillows = [];
    this.engagedAt = 0;
    this.truce = false;
    this.koStars = [];
    this.camp = { x: 0, y: 0, since: 0 };
    this.hud = null;
    this.freezeUntil = 0;
    this.heatStage = 0;
    this.damageTaken = 0;
    this.feats = freshFeats();
    this.mouseAt = -99999;
    this.mouseDown = false;
    this.throwQueued = -99999;
    this.aimMode = "assist";
    this.lock = null;
    this.aimNow = null;
    this.hurtFlash = null;
    this.playerSafeUntil = 0;
    this.alerts = [];
    this.lastUfa = -9999;
    this.lastQuase = -9999;
    this.youTag = null;
    this.lastSound = new Map();
    this.spawner = null;
    this.drop = null;
    this.sweatAt = new Map();
    this.endAt = 0;
    this.lastInputAt = -99999;
    this.breathTaught = false;
    this.pending = null;
    this.resultTimer = null;
    this.lastTaunt = -9999;
    this.focus = null;
    this.focusUntil = 0;
    this.mechanicDelay = 700;
    this.vignette = null;
    this.tutorial = null;
    this.walk = null;
    this.walkSeq = 0;
    this.walkDir = { x: 0, y: 0 };
    this.walkMark = null;
    this.walkRing = null;
    this.walkShown = false;
    this.walkPicked = false;
    this.picked = null;
    this.pickedAt = -99999;
    this.floorHint = null;
    this.music = null;
    this.winner = null;
    this.closeOn = null;
    this.closeTween = null;
  }

  get attract() {
    return this.mode === "attract";
  }

  preload() {
    loadArenaArt(this, (this.registry.get("level") as number | undefined) ?? 0);
  }

  create() {
    this.ctx = this.registry.get("ctx") as GameHostContext;
    this.locale = this.ctx.locale;
    this.text = COPY[this.locale].arena;
    const reduced = this.ctx.reducedMotion;
    this.words = new PopWords(this, this.ctx.fonts.display, reduced, 1450);
    this.levelIndex = Phaser.Math.Clamp((this.registry.get("level") as number | undefined) ?? 0, 0, ARENAS.length - 1);
    const arena = ARENAS[this.levelIndex];
    this.aiWindup = Math.round(130 + (1 - arena.ai) * 240);
    this.aiSpeed = 0.86 + arena.ai * 0.1;
    this.aiGap = Math.round(760 - arena.ai * 400);
    this.rng = (this.registry.get("rng") as (() => number) | undefined) ?? (() => Math.random());
    this.frame = currentFrame(this);
    this.uiCam = this.cameras.add(0, 0, this.frame.width, this.frame.height).setName("ui");
    this.events.on(Phaser.Scenes.Events.ADDED_TO_SCENE, this.route, this);
    this.cameras.main.setBackgroundColor(CSS.ink);
    this.world = new ArenaWorld(arena);
    this.room = new Room(this, this.world, reduced, this.ctx.fonts);
    if (!this.attract && arena.specialSpots) this.spawner = new SpecialSpawner(arena.specialSpots);

    const chosen = (this.registry.get("kid") as KidId | null) ?? "deco";
    const order: KidId[] = this.attract ? [...KIDS] : [chosen, ...KIDS.filter((k) => k !== chosen)];
    order.forEach((kid, i) => {
      const [x, y] = arena.spawns[i];
      const isPlayer = !this.attract && i === 0;
      const f = new Fighter(this, kid, isPlayer, x, y, {
        sfx: (name, volume) => this.sfx(name, volume),
        dust: (dx, dy, dir) => this.dust(dx, dy, dir),
        release: (who, angle) => this.release(who, angle),
        regen: (who) => this.onRegen(who),
      }, reduced);
      f.facing = x < W / 2 ? 1 : -1;
      const rest = Math.round(arena.rest * (isPlayer ? f.stats.rest : 1));
      f.rest = this.attract ? 0 : isPlayer ? Math.max(rest, f.stats.windup + f.stats.cooldown + REST_PAUSE) : rest;
      if (isPlayer) {
        f.facing = 1;
        this.player = f;
      } else {
        this.brains.set(f, new Brain(f, this.attract ? 0.08 : arena.ai, this.world, this.rng));
      }
      this.fighters.push(f);
    });
    if (this.player) {
      this.walk = new Navigator(this.room.nav);
      this.walkMark = this.drawWalkMark();
    }
    this.guide = this.add.graphics().setDepth(1200);
    this.slideGuide = arena.mechanic === "gift" && !this.attract ? this.add.graphics().setDepth(31.5) : null;
    const mark = (key: string, depth: number) => this.add.image(0, 0, key).setDepth(depth).setVisible(false);
    this.aimMarks = {
      blockInk: mark("aim-block-ink", 1201).setAlpha(0.8),
      block: mark("aim-block", 1202),
      lock: mark("aim-lock", 1201),
      reticleInk: mark("aim-reticle-ink", 1201).setAlpha(0.7),
      reticle: mark("aim-reticle", 1202),
    };

    this.buildingHud = true;
    this.vignette = this.add.image(0, 0, "vignette").setOrigin(0, 0).setDisplaySize(W, H).setAlpha(arena.theme === "yard" ? 0.7 : 0.55).setDepth(1900);
    this.hurtFlash = this.add.image(0, 0, "vignette").setOrigin(0, 0).setDisplaySize(W, H).setTint(HEX.tomato).setAlpha(0).setDepth(1901);
    if (!this.attract) {
      this.hud = new PajamaHud(this, this.ctx.fonts, arena.title[this.locale], order.map((kid, i) => ({ kid, isPlayer: i === 0 })), reduced, COPY[this.locale].hud);
      this.hud.enableTouch(TOUCH_UI);
      this.hud.setDeckColor(this.room.deckColor);
    }
    this.buildingHud = false;

    this.setupInput();
    for (const f of this.fighters) f.sync(0);
    watchFrame(this, (frame) => this.applyFrame(frame));
    this.events.on(Phaser.Scenes.Events.RESUME, this.onResume, this);
    this.events.on(Phaser.Scenes.Events.PAUSE, this.onPause, this);
    if (!this.attract && arena.special) loadSpecialLater(this, this.levelIndex);
    if (!this.attract) this.music = new PajamaMusic(Boolean(arena.special));

    const silence = () => {
      this.music?.destroy();
      this.music = null;
    };
    this.events.once(Phaser.Scenes.Events.DESTROY, silence);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.ADDED_TO_SCENE, this.route, this);
      this.events.off(Phaser.Scenes.Events.RESUME, this.onResume, this);
      this.events.off(Phaser.Scenes.Events.PAUSE, this.onPause, this);
      this.events.off(Phaser.Scenes.Events.DESTROY, silence);
      this.game.events.off(Phaser.Core.Events.BLUR, this.releaseMouse, this);
      silence();
      this.uiCam = null;
    });

    if (!this.registry.get("readySent")) {
      this.registry.set("readySent", true);
      this.ctx.onReady();
    }
    this.breathTaught = this.attract || loadStats().hints.includes("breath");
    if (!this.attract) this.countdown();
  }

  private drawWalkMark() {
    const ring = this.add.graphics();
    ring.lineStyle(8, HEX.ink, 0.85);
    ring.strokeEllipse(0, 0, 104, 38);
    ring.lineStyle(5, HEX.sun, 1);
    ring.strokeEllipse(0, 0, 104, 38);
    const dot = this.add.graphics();
    dot.fillStyle(HEX.ink, 0.9);
    dot.fillEllipse(0, 0, 40, 17);
    dot.fillStyle(HEX.sun, 1);
    dot.fillEllipse(0, -1, 30, 11);
    this.walkRing = ring;
    return this.add.container(0, 0, [ring, dot]).setDepth(31).setVisible(false);
  }

  private pulseWalkRing() {
    const ring = this.walkRing;
    if (!ring) return;
    this.tweens.killTweensOf(ring);
    if (this.ctx.reducedMotion) {
      ring.setScale(1).setAlpha(1);
      return;
    }
    ring.setScale(0.45).setAlpha(1);
    this.tweens.add({ targets: ring, scale: 1.1, alpha: 0.1, duration: 700, ease: "Sine.easeOut", repeat: -1 });
  }

  private walkTo(sx: number, sy: number, t: number, fresh: boolean) {
    const walk = this.walk;
    const mark = this.walkMark;
    if (!walk || !mark || this.frame.kind !== "tall") return;
    const z = this.frame.zoom;
    const b = ARENAS[this.levelIndex].bounds;
    let x = Phaser.Math.Clamp(this.camAt.x + sx / z, b.x0, b.x1);
    let y = Phaser.Math.Clamp(this.camAt.y + sy / z, b.y0, b.y1);
    const nav = this.room.nav;
    if (!nav.clearAt(x, y, 4)) {
      const i = nav.nearest(x, y);
      if (i < 0) return;
      x = nav.centerX(i);
      y = nav.centerY(i);
    }
    walk.setGoal(x, y, t, fresh ? 0 : 20);
    if (!walk.goal) return;
    const at = walk.goal;
    mark.setPosition(at.x, at.y);
    if (!fresh && this.walkShown) return;
    this.tweens.killTweensOf(mark);
    mark.setVisible(true).setAlpha(1).setScale(1);
    this.walkShown = true;
    this.pulseWalkRing();
  }

  private tryPick(sx: number, sy: number) {
    if (this.frame.kind !== "tall" || this.mode !== "play") return false;
    const z = this.frame.zoom;
    const x = this.camAt.x + sx / z;
    const y = this.camAt.y + sy / z;
    let best: Fighter | null = null;
    let bestD = Infinity;
    for (const f of this.fighters) {
      if (f.isPlayer || !f.alive || Math.abs(x - f.x) > 80 || y < f.top - 30 || y > f.y + 36) continue;
      const d = Math.abs(x - f.x) + Math.abs(y - (f.y + f.top) / 2) * 0.5;
      if (d < bestD) {
        bestD = d;
        best = f;
      }
    }
    if (!best) return false;
    this.picked = best;
    this.pickedAt = this.time.now;
    this.throwQueued = this.time.now;
    return true;
  }

  private placeFloorHint() {
    const hint = this.floorHint;
    if (!hint) return;
    const p = this.player;
    const tut = this.tutorial;
    if (!p || !p.alive || !tut || tut.moved || this.frame.kind !== "tall" || (this.mode !== "play" && this.mode !== "intro")) {
      this.floorHint = null;
      if (this.ctx.reducedMotion) hint.destroy();
      else this.tweens.add({ targets: hint, alpha: 0, duration: 200, onComplete: () => hint.destroy() });
      return;
    }
    const view = this.cameras.main.worldView;
    const half = hint.displayWidth / 2 + 12;
    const x = view.width > half * 2 ? Phaser.Math.Clamp(p.x, view.x + half, view.right - half) : view.centerX;
    hint.setPosition(x, Math.min(p.y + 62, H - 26));
  }

  private stopWalk() {
    this.walk?.clear();
    this.walkDir.x = 0;
    this.walkDir.y = 0;
    const mark = this.walkMark;
    if (!mark || !this.walkShown) return;
    this.walkShown = false;
    this.tweens.killTweensOf(mark);
    if (this.walkRing) this.tweens.killTweensOf(this.walkRing);
    if (this.ctx.reducedMotion) mark.setVisible(false);
    else this.tweens.add({ targets: mark, alpha: 0, scale: 0.6, duration: 160, onComplete: () => mark.setVisible(false) });
  }

  private steerWalk(p: Fighter, t: number, manual: boolean) {
    const walk = this.walk;
    if (!walk) return null;
    const goal = this.hud?.touch.walk;
    if (goal && goal.seq !== this.walkSeq) {
      this.walkSeq = goal.seq;
      if (goal.fresh) this.walkPicked = this.tryPick(goal.x, goal.y);
      if (!manual && !this.walkPicked) this.walkTo(goal.x, goal.y, t, goal.fresh);
    }
    if (manual || !walk.goal) {
      if (walk.goal || this.walkShown) this.stopWalk();
      return null;
    }
    const mag = walk.steer(p, t, this.walkOut);
    if (this.walkOut.arrived || !walk.goal) {
      this.stopWalk();
      return null;
    }
    this.walkDir.x = this.walkOut.x;
    this.walkDir.y = this.walkOut.y;
    return { x: this.walkOut.x * mag, y: this.walkOut.y * mag };
  }

  private onResume() {
    this.mouseDown = false;
    this.hud?.release();
    this.music?.release();
  }

  private onPause() {
    this.mouseDown = false;
    this.music?.hold();
  }

  private releaseMouse() {
    this.mouseDown = false;
  }

  private applyFrame(frame: Frame) {
    this.frame = frame;
    const main = this.cameras.main;
    main.setSize(frame.width, frame.height);
    this.uiCam?.setSize(frame.width, frame.height);
    this.vignette?.setDisplaySize(frame.width, frame.height);
    this.hurtFlash?.setDisplaySize(frame.width, frame.height);
    this.ceilingY = frame.kind === "tall" ? (this.fixedHeight(frame) ? frame.top : Math.min(frame.top, HEAD_MIN - frame.hud / frame.zoom)) : 0;
    this.room.setCeiling(this.ceilingY);
    this.hud?.layout(frame, this.scale.displaySize.width);
    if (this.mode === "over") {
      if (this.closeOn) this.snapCloseUp(this.closeOn);
      return;
    }
    if (frame.kind === "full") {
      if (this.mode === "attract") {
        main.setZoom(1);
        main.centerOn(W / 2, H / 2);
      }
      return;
    }
    main.setZoom(frame.zoom);
    this.followCamera(0, true);
  }

  private fixedHeight(f: Frame) {
    return f.kind === "tall" && (f.height - f.deck - f.hud) / f.zoom >= LIP - HEAD_MIN - 0.5;
  }

  private get compact() {
    return this.frame.kind !== "full";
  }

  private worldField() {
    const f = this.frame;
    const z = f.zoom;
    const field = this.hud?.playfield ?? { left: f.safe.left, top: f.hud, right: f.width - f.safe.right, bottom: f.height - f.deck };
    return { left: field.left / z, top: field.top / z, right: field.right / z, bottom: field.bottom / z, vw: f.width / z, vh: f.height / z };
  }

  private pickFocus(p: Fighter, t: number) {
    const alert = this.alerts.find((a) => a.f.alive && t < a.until);
    if (alert) {
      this.focus = alert.f;
      this.focusUntil = t + 900;
      return alert.f;
    }
    if (this.focus && this.focus.alive && t < this.focusUntil) return this.focus;
    let best: Fighter | null = this.lock && this.lock.alive ? this.lock : null;
    if (!best) {
      let bestD = Infinity;
      for (const o of this.fighters) {
        if (o === p || !o.alive) continue;
        const d = Math.hypot(o.x - p.x, (o.y - p.y) * 1.4);
        if (d < bestD) {
          bestD = d;
          best = o;
        }
      }
    }
    if (best && Math.hypot(best.x - p.x, best.y - p.y) > PILLOW.range * 1.35) best = null;
    if (best !== this.focus) {
      this.focus = best;
      this.focusUntil = t + 700;
    }
    return best;
  }

  private followCamera(dt: number, snap = false) {
    const f = this.frame;
    const cam = this.cameras.main;
    const z = f.zoom;
    const fd = this.worldField();
    const alive = this.fighters.filter((o) => o.alive);
    const p = this.player && this.player.alive ? this.player : null;
    const anchor = p ?? (alive.length ? { x: alive.reduce((a, o) => a + o.x, 0) / alive.length, y: alive.reduce((a, o) => a + o.y, 0) / alive.length, vx: 0, top: 0 } : { x: W / 2, y: 760, vx: 0, top: 0 });
    const anchorTop = p ? p.top : anchor.y - 216;
    const focus = p && this.mode === "play" ? this.pickFocus(p, this.t) : null;
    const fw = fd.right - fd.left;
    const margin = Math.min(fw * 0.2, 240);
    const lead = Phaser.Math.Clamp(anchor.vx * 0.22, -fw * 0.1, fw * 0.1);
    const wantX = focus ? (anchor.x + focus.x) / 2 : anchor.x + lead;
    let sx = wantX - (fd.left + fw / 2);
    sx = Phaser.Math.Clamp(sx, anchor.x - (fd.right - margin), anchor.x - (fd.left + margin));
    sx = fd.vw >= W ? (W - fd.vw) / 2 : Phaser.Math.Clamp(sx, 0, W - fd.vw);
    const minTop = f.kind === "tall" ? Math.max(-WALL_EXT, this.ceilingY) : 0;
    let maxBottom = f.kind === "tall" ? LIP + f.deck / z : H;
    let bottom = fd.bottom;
    if (p && f.kind === "band" && this.hud) {
      const at = (anchor.x - sx) * z;
      for (const zone of this.hud.thumbZones()) {
        if (at < zone.x0 || at > zone.x1) continue;
        bottom = Math.min(bottom, zone.top / z);
        maxBottom = Math.max(maxBottom, H + (f.height - zone.top) / z);
      }
    }
    const fh = bottom - fd.top;
    const fixed = this.fixedHeight(f);
    let sy: number;
    if (fixed) sy = f.top;
    else {
      const head = anchorTop - 50;
      const feet = anchor.y + 36;
      const wantY = focus ? (head + feet) / 2 + ((focus.y - anchor.y) * 0.5) : (head + feet) / 2;
      sy = wantY - (fd.top + fh / 2);
      sy = Phaser.Math.Clamp(sy, feet - bottom, Math.max(feet - bottom, head - fd.top));
      sy = Phaser.Math.Clamp(sy, minTop, Math.max(minTop, maxBottom - fd.vh));
    }
    const k = snap || this.ctx.reducedMotion ? 1 : 1 - Math.exp(-dt * 4.5);
    this.camAt.x += (sx - this.camAt.x) * k;
    this.camAt.y += (sy - this.camAt.y) * k;
    if (p) {
      const hard = Math.min(fw * 0.08, 90);
      this.camAt.x = Phaser.Math.Clamp(this.camAt.x, anchor.x - (fd.right - hard), anchor.x - (fd.left + hard));
      if (!fixed) this.camAt.y = Phaser.Math.Clamp(this.camAt.y, anchor.y + 30 - fd.bottom, Math.max(anchor.y + 30 - fd.bottom, anchorTop - 30 - fd.top));
    }
    this.camAt.x = fd.vw >= W ? (W - fd.vw) / 2 : Phaser.Math.Clamp(this.camAt.x, 0, W - fd.vw);
    this.camAt.y = Phaser.Math.Clamp(this.camAt.y, minTop, Math.max(minTop, maxBottom - fd.vh));
    if (cam.zoom !== z) cam.setZoom(z);
    cam.centerOn(this.camAt.x + fd.vw / 2, this.camAt.y + fd.vh / 2);
  }

  private learn(moved: boolean, threw: boolean, aimed = false) {
    const tut = this.tutorial;
    if (!tut) return;
    if (tut.step === "aim") {
      if (!aimed) return;
      this.tutorial = null;
      this.time.delayedCall(900, () => this.hud?.setTutorial("off"));
      return;
    }
    tut.moved ||= moved;
    tut.threw ||= threw;
    if (!tut.moved || !tut.threw) return;
    tut.step = "aim";
    this.time.delayedCall(900, () => {
      if (this.mode !== "play" || this.tutorial !== tut) return;
      this.hud?.setTutorial("aim");
      this.time.delayedCall(9000, () => {
        if (this.tutorial !== tut) return;
        this.tutorial = null;
        this.hud?.setTutorial("off");
      });
    });
  }

  private toScreen(x: number, y: number) {
    const cam = this.cameras.main;
    const view = cam.worldView;
    return { x: cam.x + (x - view.x) * cam.zoom, y: cam.y + (y - view.y) * cam.zoom };
  }

  private trackOffscreen(t: number) {
    const hud = this.hud;
    if (!hud) return;
    if (!this.compact || this.mode !== "play") {
      hud.offscreen([], t);
      return;
    }
    const field = hud.playfield;
    const list = this.offscreen;
    list.length = 0;
    const tol = 18 * this.frame.unit;
    for (const f of this.fighters) {
      if (f.isPlayer || !f.alive) continue;
      const head = this.toScreen(f.x, f.top + 40);
      const feet = this.toScreen(f.x, f.y);
      const out = feet.x < field.left - tol || feet.x > field.right + tol || feet.y < field.top + tol || head.y > field.bottom - tol;
      if (!out) continue;
      list.push({ kid: f.kid, x: feet.x, y: (head.y + feet.y) / 2, alert: this.alerts.some((a) => a.f === f && t < a.until) });
    }
    hud.offscreen(list, t);
  }

  private frameCamera(dt: number) {
    if (this.compact) {
      this.followCamera(dt);
      return;
    }
    const cam = this.cameras.main;
    const small = this.scale.displaySize.width < 1100;
    const k = 1 - Math.exp(-dt * 3);
    let z = 1;
    let cx = W / 2;
    let cy = H / 2;
    if (small) {
      const alive = this.fighters.filter((f) => f.alive);
      const x0 = Math.min(...alive.map((f) => f.x));
      const x1 = Math.max(...alive.map((f) => f.x));
      const y0 = Math.min(...alive.map((f) => f.top));
      const y1 = Math.max(...alive.map((f) => f.y));
      z = Phaser.Math.Clamp(Math.min(W / (x1 - x0 + 560), H / (y1 - y0 + 420)), 1, 1.45);
      cx = (x0 + x1) / 2;
      cy = (y0 + y1) / 2;
    }
    const zoom = this.ctx.reducedMotion ? z : cam.zoom + (z - cam.zoom) * k;
    cam.setZoom(zoom);
    const vw = W / zoom;
    const vh = H / zoom;
    const tx = Phaser.Math.Clamp(cx, vw / 2, W - vw / 2);
    const ty = Phaser.Math.Clamp(cy, vh / 2, H - vh / 2);
    const mx = cam.scrollX + W / 2;
    const my = cam.scrollY + H / 2;
    cam.centerOn(this.ctx.reducedMotion ? tx : mx + (tx - mx) * k, this.ctx.reducedMotion ? ty : my + (ty - my) * k);
  }

  private route(obj: Phaser.GameObjects.GameObject) {
    if (this.buildingHud) this.cameras.main.ignore(obj);
    else this.uiCam?.ignore(obj);
  }

  private countdown() {
    const hud = this.hud!;
    const p = this.player!;
    const arena = ARENAS[this.levelIndex];
    hud.flash(this.text.ready, CSS.paper, 700, { sub: this.text.readySub, at: "start" });
    if (loadStats().matches < 2) {
      if (hud.hasTouch && this.compact) {
        hud.setTutorial("basics");
        this.tutorial = { moved: false, threw: false, step: "basics" };
        if (this.frame.kind === "tall") this.floorHint = cartoonText(this, p.x, Math.min(p.y + 62, H - 26), COPY[this.locale].hud.walkHelp, { size: 48, color: CSS.sun, font: this.ctx.fonts.display, stroke: 0.22 }).setOrigin(0.5).setDepth(1450);
      } else {
        this.time.delayedCall(700, () => hud.hint({ body: hud.hasTouch ? this.text.controlsTouch : this.text.controlsKeys }, 4200));
        this.mechanicDelay = 4000;
      }
    }
    this.sfx("beep", 0.8);
    this.ctx.onEvent({ type: "announce", message: this.text.intro(arena.title[this.locale], p.kid) });
    this.time.delayedCall(950, () => {
      if (this.mode !== "intro") return;
      this.mode = "play";
      this.engagedAt = this.t;
      hud.flash(this.text.go, CSS.sun, 380, { at: "start" });
      this.sfx("go", 0.9);
      this.music?.play("calm");
      this.showYou();
      this.introduceMechanic();
    });
  }

  private introduceMechanic() {
    const arena = ARENAS[this.levelIndex];
    if (!arena.mechanic) return;
    if (arena.mechanic === "ricochet") {
      this.room.springProps().forEach((p, i) => {
        p.springHop(i * 90);
        if (!this.ctx.reducedMotion) this.time.delayedCall(i * 90, () => this.word("BOING!", p.springs[0].x, p.springs[0].y - 60, CSS.sun, 30));
      });
      if (!this.ctx.reducedMotion) this.time.delayedCall(60, () => this.sfx("spring", 0.6));
    }
    if (arena.mechanic === "fort") {
      this.room.forts.forEach(({ view }, i) => view.wiggle(i * 140, (n, v) => this.sfx(n, v, 90)));
    }
    if (arena.mechanic === "gift") {
      this.room.giftViews.forEach((view, i) => view.wiggle(i * 110, (n, v) => this.sfx(n, v, 90)));
    }
    if (!markHint(arena.mechanic)) return;
    const hint = this.text.hints[arena.mechanic];
    this.time.delayedCall(this.mechanicDelay, () => {
      if (this.mode !== "play") return;
      this.hud?.hint(hint);
      this.ctx.onEvent({ type: "announce", message: `${hint.title} ${hint.body}` });
    });
  }

  private teachBreath(t: number) {
    const p = this.player;
    if (this.breathTaught || !p || !p.alive || this.heatStage >= 2 || this.matchTime < 9000 || p.hp >= HP - 1 || this.hud?.busy) return;
    if (Math.abs(this.matchTime - ESCALATE.heat - 300) < 4000) return;
    if (t - p.lastHurtAt <= p.stats.regenDelay * p.regenScale || t - p.lastThrowAt >= p.rest) return;
    this.breathTaught = true;
    if (!markHint("breath")) return;
    const hint = this.text.hints.breath;
    this.hud?.hint(hint);
    this.ctx.onEvent({ type: "announce", message: `${hint.title} ${hint.body}` });
  }

  private showYou() {
    const p = this.player;
    if (!p) return;
    const label = cartoonText(this, 0, 0, this.text.you, { size: 30, color: CSS.ink, font: this.ctx.fonts.display, stroke: 0, shadow: false }).setOrigin(0.5);
    const g = this.add.graphics();
    const w = label.width + 26;
    speechBalloon(g, -w / 2, -22, w, 42, { x: 0, y: 34 }, { k: 30 / BALLOON_FONT, fill: HEX.sun });
    this.youTag = this.add.container(p.x, p.top - 40, [g, label]).setDepth(1500);
    this.time.delayedCall(2600, () => {
      const tag = this.youTag;
      if (!tag) return;
      this.tweens.add({ targets: tag, alpha: 0, duration: 300, onComplete: () => tag.destroy() });
      this.youTag = null;
    });
  }

  private setupInput() {
    const kb = this.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = kb.addKeys({ up: K.UP, down: K.DOWN, left: K.LEFT, right: K.RIGHT, w: K.W, a: K.A, s: K.S, d: K.D, space: K.SPACE }) as typeof this.keys;
    kb.addCapture([K.SPACE, K.UP, K.DOWN, K.LEFT, K.RIGHT]);
    kb.on("keydown", eachKeyOnce((event) => {
      const key = event.key.toLowerCase();
      if (this.mode === "over") {
        if (!event.repeat && (key === " " || key === "enter")) this.press(true);
        return;
      }
      if (key === "escape" || key === "p") this.ctx.onEvent({ type: "pause-request" });
      if (key === " " && this.time.now - this.mouseAt > 1500) this.aimMode = "assist";
      if (key === " " && !event.repeat) {
        this.throwQueued = this.time.now;
        this.press(false);
      }
    }));
    kb.on("keyup", (event: KeyboardEvent) => {
      if (event.key === " " || event.key === "Enter") this.press(false);
    });
    if (this.attract) return;
    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => this.press(true));
    this.input.on(Phaser.Input.Events.POINTER_UP, () => this.press(false));
    this.input.setDefaultCursor("crosshair");
    this.input.on(Phaser.Input.Events.POINTER_MOVE, (p: Phaser.Input.Pointer) => {
      if (p.wasTouch || (p.event as PointerEvent | undefined)?.pointerType === "touch") return;
      const wp = p.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      this.aim = { x: wp.x, y: wp.y };
      this.mouseAt = this.time.now;
      this.aimMode = "mouse";
    });
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer) => {
      if (p.wasTouch || (p.event as PointerEvent | undefined)?.pointerType === "touch" || !p.leftButtonDown()) return;
      const wp = p.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      this.aim = { x: wp.x, y: wp.y };
      this.mouseAt = this.time.now;
      this.aimMode = "mouse";
      this.mouseDown = true;
      this.throwQueued = this.time.now;
    });
    this.input.on(Phaser.Input.Events.POINTER_UP, (p: Phaser.Input.Pointer) => {
      if (p.wasTouch || (p.event as PointerEvent | undefined)?.pointerType === "touch") return;
      this.mouseDown = false;
    });
    this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, (p: Phaser.Input.Pointer) => {
      if (p.wasTouch || (p.event as PointerEvent | undefined)?.pointerType === "touch") return;
      this.mouseDown = false;
    });
    this.game.events.on(Phaser.Core.Events.BLUR, this.releaseMouse, this);
  }

  private sfx(name: PajamaSfx, volume = 1, throttle = 0, pitch = 1) {
    if (this.attract) return;
    if (throttle) {
      const last = this.lastSound.get(name) ?? -9999;
      if (this.time.now - last < throttle) return;
      this.lastSound.set(name, this.time.now);
    }
    this.ctx.audio.play(PAJAMA_SFX[name], { volume: Phaser.Math.Clamp(volume, 0.05, 1.2), pitch });
  }

  private dust(x: number, y: number, dir: number) {
    if (this.ctx.reducedMotion) return;
    const img = this.add.image(x - dir * 16, y - 10, "dust").setDepth(y - 1).setScale(0.45).setAlpha(0.8);
    this.tweens.add({ targets: img, x: img.x - dir * 40, y: img.y - 16, scale: 0.8, alpha: 0, duration: 360, onComplete: () => img.destroy() });
  }

  feathers(x: number, y: number, count: number, spread = 90) {
    const n = this.ctx.reducedMotion ? Math.min(3, count) : count;
    for (let i = 0; i < n; i += 1) {
      const img = this.add.image(x, y, "feather").setDepth(1400).setScale(Phaser.Math.FloatBetween(0.55, 0.9)).setAngle(Phaser.Math.Between(0, 360));
      const a = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const d = Phaser.Math.FloatBetween(spread * 0.4, spread);
      const tx = x + Math.cos(a) * d;
      const ty = y + Math.sin(a) * d * 0.6;
      if (this.ctx.reducedMotion) {
        img.setPosition(tx, ty);
        this.tweens.add({ targets: img, alpha: 0, duration: 500, onComplete: () => img.destroy() });
        continue;
      }
      this.tweens.add({ targets: img, x: tx, y: ty - 30, duration: 260, ease: "Quad.easeOut" });
      this.tweens.add({
        targets: img,
        y: ty + Phaser.Math.Between(40, 110),
        x: tx + Phaser.Math.Between(-40, 40),
        angle: img.angle + Phaser.Math.Between(-200, 200),
        alpha: 0,
        delay: 200,
        duration: Phaser.Math.Between(420, 720),
        ease: "Sine.easeInOut",
        onComplete: () => img.destroy(),
      });
    }
  }

  private word(text: string, x: number, y: number, color: string, size = 46) {
    this.words.word(text, x, y, color, size);
  }

  private release(f: Fighter, angle: number) {
    const ox = f.x + Math.cos(angle) * 34;
    const oy = f.y + 6;
    const special = f.special;
    this.pillows.push(new Pillow(this, f, ox, oy, angle, this.ctx.reducedMotion, f.isPlayer ? 1 : this.aiSpeed, special));
    if (special) {
      f.special = false;
      this.spawner?.used(this.matchTime);
      this.hud?.setSpecial(f.kid, false);
      this.sfx("whoosh", f.isPlayer ? 0.9 : 0.6);
    }
    if (this.attract) return;
    const g = this.add.graphics().setDepth(oy + 4);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle) * 0.86;
    const hx = ox + dx * 40;
    const hy = oy - PILLOW.lift + dy * 40;
    const px = -dy;
    const py = dx;
    g.lineStyle(5, HEX.paper, 0.9);
    for (const off of [-22, 0, 22]) {
      const sx = hx + px * off;
      const sy = hy + py * off;
      g.lineBetween(sx - dx * (off === 0 ? 56 : 36), sy - dy * (off === 0 ? 56 : 36), sx - dx * 8, sy - dy * 8);
    }
    this.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() });
  }

  private impact(x: number, y: number, depth: number, strong: boolean) {
    const g = this.add.graphics().setDepth(depth).setPosition(x, y);
    const r = strong ? 46 : 34;
    g.lineStyle(9, HEX.ink, 0.85);
    g.strokeCircle(0, 0, r);
    g.lineStyle(5, 0xffffff, 1);
    g.strokeCircle(0, 0, r);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      g.lineStyle(5, i % 2 ? HEX.sun : 0xffffff, 1);
      g.lineBetween(Math.cos(a) * (r + 8), Math.sin(a) * (r + 8), Math.cos(a) * (r + 26), Math.sin(a) * (r + 26));
    }
    if (this.ctx.reducedMotion) {
      this.time.delayedCall(140, () => g.destroy());
      return;
    }
    g.setScale(0.4);
    this.tweens.add({ targets: g, scale: 1.15, alpha: 0, duration: 260, ease: "Quad.easeOut", onComplete: () => g.destroy() });
  }

  private heartPop(f: Fighter) {
    const x = f.x + Phaser.Math.Between(-10, 10);
    const y = f.top - 70;
    const off = this.add.image(x, y, "icon-heart-off").setDepth(1460).setScale(1.1);
    const on = this.add.image(x, y, "icon-heart-on").setDepth(1461).setScale(1.1);
    on.setCrop(0, 0, on.width / 2, on.height);
    const parts = [off, on];
    if (this.ctx.reducedMotion) {
      this.time.delayedCall(600, () => parts.forEach((p) => p.destroy()));
      return;
    }
    this.tweens.add({ targets: parts, y: y - 46, duration: 650, ease: "Quad.easeOut" });
    this.tweens.add({ targets: parts, alpha: 0, delay: 380, duration: 270, onComplete: () => parts.forEach((p) => p.destroy()) });
  }

  private onRegen(f: Fighter) {
    if (this.attract) return;
    this.hud?.setHp(f.kid, f.hp, "regen");
    if (this.ctx.reducedMotion) return;
    const img = this.add.image(f.x + 30, f.top + 10, "icon-heart-on").setDepth(1400).setScale(0.6).setAlpha(0.9);
    this.tweens.add({ targets: img, y: img.y - 50, alpha: 0, duration: 700, ease: "Quad.easeOut", onComplete: () => img.destroy() });
  }

  private angleTo(p: Fighter, x: number, y: number) {
    return Math.atan2((y - p.y) / 0.86, x - p.x);
  }

  private led(p: Fighter, o: Fighter) {
    const k = (Math.hypot(o.x - p.x, o.y - p.y) / (PILLOW.speed * p.stats.pillow)) * 0.55;
    return { x: o.x + o.vx * k, y: o.y + o.vy * k };
  }

  private bankAim(p: Fighter, angle: number): Aim | null {
    if (p.special) return null;
    const ox = p.x + Math.cos(angle) * 34;
    const oy = p.y + 6;
    const trace = traceShot(ox, oy, angle, this.room.boxes, ARENAS[this.levelIndex].bounds, { range: PILLOW.range });
    const bounce = trace.bounce;
    if (!bounce) return null;
    let best: Fighter | null = null;
    let bestD = Infinity;
    for (const o of this.fighters) {
      if (o === p || !o.alive || !traceReaches(trace, o.x, o.y, BODY.rx, BODY.ry, bounce.at)) continue;
      const d = Math.hypot(o.x - bounce.x, o.y - bounce.y);
      if (d < bestD) {
        bestD = d;
        best = o;
      }
    }
    if (!best) return null;
    const reach = PILLOW.range * 0.92;
    return { angle, target: best, x: ox + Math.cos(angle) * reach, y: oy + Math.sin(angle) * reach * FLOOR_Y, free: false };
  }

  private giftAim(p: Fighter, angle: number): Aim | null {
    const floor = this.room.gifts;
    if (!floor) return null;
    const ox = p.x + Math.cos(angle) * 34;
    const oy = p.y + 6;
    const trace = traceShot(ox, oy, angle, this.room.boxes, ARENAS[this.levelIndex].bounds, { range: PILLOW.range });
    if (!trace.box?.gift || moving(trace.box)) return null;
    const foe = floor.predict(trace.box, Math.cos(angle), Math.sin(angle) * FLOOR_Y, this.fighters, p, giftReach(trace.box.gift!.power * shove(p.stats.pillow))).body as Fighter | null;
    if (!foe) return null;
    const direct = traceShot(p.x, oy, this.angleTo(p, foe.x, foe.y), this.room.boxes, ARENAS[this.levelIndex].bounds, { range: Math.hypot(foe.x - p.x, foe.y - p.y) });
    if (direct.end !== "block") return null;
    const reach = PILLOW.range * 0.92;
    return { angle, target: foe, x: ox + Math.cos(angle) * reach, y: oy + Math.sin(angle) * reach * FLOOR_Y, free: false };
  }

  private manualAim(p: Fighter, angle: number): Aim {
    const bank = this.bankAim(p, angle) ?? this.giftAim(p, angle);
    if (bank) return bank;
    let best: Fighter | null = null;
    let bestDiff = 0.2;
    for (const o of this.fighters) {
      if (o === p || !o.alive || Math.hypot(o.x - p.x, o.y - p.y) > PILLOW.range * 1.02) continue;
      const diff = Math.abs(Phaser.Math.Angle.Wrap(this.angleTo(p, o.x, o.y) - angle));
      if (diff < bestDiff) {
        bestDiff = diff;
        best = o;
      }
    }
    if (best) {
      const q = this.led(p, best);
      return { angle: this.angleTo(p, q.x, q.y), target: best, x: best.x, y: best.y, free: false };
    }
    const reach = PILLOW.range * 0.92;
    return { angle, target: null, x: p.x + Math.cos(angle) * reach, y: p.y + Math.sin(angle) * reach * 0.86, free: true };
  }

  private holdingThrow() {
    return this.keys.space.isDown || this.mouseDown || Boolean(this.hud?.touch.throwing);
  }

  private computeAim(p: Fighter, lead = true): Aim {
    const touchAim = this.hud?.touch.aim;
    if (touchAim !== null && touchAim !== undefined) return this.manualAim(p, touchAim);
    const picked = this.picked;
    if (picked && !picked.alive) this.picked = null;
    else if (picked && Math.hypot(picked.x - p.x, picked.y - p.y) < PILLOW.range * 1.05) {
      const q = lead ? this.led(p, picked) : picked;
      return { angle: this.angleTo(p, q.x, q.y), target: picked, x: picked.x, y: picked.y, free: false };
    }
    if (this.aimMode === "mouse") {
      const gx = this.aim.x;
      const gy = this.aim.y + PILLOW.lift;
      const raw = this.angleTo(p, gx, gy);
      const bank = this.bankAim(p, raw) ?? this.giftAim(p, raw);
      if (bank) return bank;
      let best: Fighter | null = null;
      let bestScore = Infinity;
      for (const o of this.fighters) {
        if (o === p || !o.alive || Math.hypot(o.x - p.x, o.y - p.y) > PILLOW.range * 1.02) continue;
        const cursor = Math.hypot(this.aim.x - o.x, this.aim.y - (o.y - 100));
        const diff = Math.abs(Phaser.Math.Angle.Wrap(this.angleTo(p, o.x, o.y) - raw));
        if (cursor > 130 && diff > 0.2) continue;
        const score = cursor + diff * 400;
        if (score < bestScore) {
          bestScore = score;
          best = o;
        }
      }
      if (best) {
        const q = lead ? this.led(p, best) : best;
        return { angle: this.angleTo(p, q.x, q.y), target: best, x: best.x, y: best.y, free: false };
      }
      return { angle: raw, target: null, x: gx, y: gy, free: true };
    }
    const found = this.assistTarget(p);
    let target = found.best;
    const keep = this.lock && this.lock.alive && Math.hypot(this.lock.x - p.x, this.lock.y - p.y) < PILLOW.range * 1.05 ? this.lock : null;
    if (keep && target && keep !== target && (found.scores.get(keep) ?? Infinity) < found.score * 1.3) target = keep;
    if (target) {
      const q = lead ? this.led(p, target) : target;
      return { angle: this.angleTo(p, q.x, q.y), target, x: target.x, y: target.y, free: false };
    }
    const k = this.keys;
    const tx = this.hud?.touch;
    const mx = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0) + (tx?.x ?? 0) + this.walkDir.x;
    const my = (k.down.isDown || k.s.isDown ? 1 : 0) - (k.up.isDown || k.w.isDown ? 1 : 0) + (tx?.y ?? 0) + this.walkDir.y;
    const angle = mx || my ? Math.atan2(my, mx) : p.facing > 0 ? 0 : Math.PI;
    return { angle, target: null, x: p.x + Math.cos(angle) * 400, y: p.y + Math.sin(angle) * 400 * 0.86, free: true };
  }

  private aimAngle(p: Fighter, lead = true) {
    return this.computeAim(p, lead).angle;
  }

  private assistTarget(p: Fighter) {
    let best: Fighter | null = null;
    let bestScore = Infinity;
    const scores = new Map<Fighter, number>();
    const k = this.keys;
    const tx = this.hud?.touch;
    let fx = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0) + (tx?.x ?? 0) + this.walkDir.x;
    let fy = (k.down.isDown || k.s.isDown ? 1 : 0) - (k.up.isDown || k.w.isDown ? 1 : 0) + (tx?.y ?? 0) + this.walkDir.y;
    if (!fx && !fy) {
      fx = p.facing;
      fy = 0;
    }
    const fa = Math.atan2(fy, fx);
    for (const o of this.fighters) {
      if (o === p || !o.alive) continue;
      const d = Math.hypot(o.x - p.x, o.y - p.y);
      if (d > PILLOW.range * 1.05) continue;
      const diff = Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(o.y - p.y, o.x - p.x) - fa));
      const score = d * (1 + diff * 0.55) * (d > PILLOW.range * 0.85 ? 1.6 : 1);
      scores.set(o, score);
      if (score < bestScore) {
        bestScore = score;
        best = o;
      }
    }
    return { best, score: bestScore, scores };
  }

  private resolve(f: Fighter) {
    resolveBody(f, ARENAS[this.levelIndex].bounds, this.room.solid);
  }

  private separate() {
    separateBodies(this.fighters.filter((f) => f.alive));
  }

  update(time: number, delta: number) {
    this.hud?.tick(this.time.now);
    if (time < this.freezeUntil) return;
    let left = Math.min(delta, FRAME_MAX_MS);
    while (left > 0 && this.time.now >= this.freezeUntil) {
      const ms = Math.min(left, STEP_MAX_MS);
      left -= ms;
      this.step(ms / 1000);
    }
    const t = this.t;
    for (const f of this.fighters) f.sync(t);
    this.drawGuide(t);
    if (this.youTag && this.player) this.youTag.setPosition(this.player.x, this.player.top - 46);
    this.placeFloorHint();
    if (this.alerts.length) {
      for (const a of this.alerts) {
        if (t >= a.until || !a.f.alive || this.mode === "over") a.img.destroy();
        else a.img.setPosition(a.f.x, a.f.top - 40);
      }
      this.alerts = this.alerts.filter((a) => a.img.active);
    }
    if (this.player && this.hud) {
      const at = this.toScreen(this.player.x, this.player.y - 100);
      this.hud.avoid(at.x, at.y);
      const p = this.player;
      this.hud.setCooldown(p.canThrow(t) ? 1 : Phaser.Math.Clamp(1 - (p.readyAt - t) / p.stats.cooldown, 0, 0.99), p.special);
    }
    if (this.walkShown && (this.mode !== "play" || !this.player?.alive)) this.stopWalk();
    if (this.winner) this.liftWinner(this.winner);
    this.trackOffscreen(t);
    if (this.drop && this.spawner?.spot) this.drop.update(t, this.matchTime - this.spawner.spawnedAt);
    this.sweat(t);
  }

  private sweat(t: number) {
    if (this.ctx.reducedMotion || this.mode !== "play") return;
    for (const f of this.fighters) {
      if (!f.alive || f.hp > 2) continue;
      const next = this.sweatAt.get(f) ?? 0;
      if (t < next) continue;
      this.sweatAt.set(f, t + 850);
      const side = Math.random() < 0.5 ? -1 : 1;
      const img = this.add.image(f.x + side * 34, f.top + 40, "drop").setDepth(f.y + 1).setAngle(side * 20).setScale(1.1);
      this.tweens.add({ targets: img, x: img.x + side * 26, y: img.y + 34, alpha: 0, duration: 520, ease: "Quad.easeIn", onComplete: () => img.destroy() });
    }
  }

  private step(dt: number) {
    const active = this.mode === "play" || this.mode === "attract" || this.mode === "over";
    if (active) this.t += dt * 1000;
    const t = this.t;
    if (this.mode === "play") {
      this.matchTime += dt * 1000;
      this.hud?.setTime(this.matchTime);
      this.escalate();
    }
    const heat = this.mode === "play" ? Phaser.Math.Clamp((this.matchTime - ESCALATE.heat) / (ESCALATE.final - ESCALATE.heat), 0, 1) : 0;

    if (active) {
      const warm = this.mode === "play" ? Phaser.Math.Clamp(this.matchTime / 15000, 0, 1) : 1;
      const view: BrainView = { fighters: this.fighters, pillows: this.pillows, room: this.room, heat, warm, windup: this.attract ? PILLOW.windup : this.aiWindup, playerSafeUntil: this.playerSafeUntil, targets: this.targets, hider: this.watchHiding(t), special: this.spawner?.spot ?? null, camper: this.watchCamping(t) };
      for (const f of this.fighters) {
        if (!f.alive) {
          f.update(t, dt, 0, 0);
          continue;
        }
        let mx = 0;
        let my = 0;
        if (f === this.player) {
          if (this.mode === "play") {
            const k = this.keys;
            mx = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0);
            my = (k.down.isDown || k.s.isDown ? 1 : 0) - (k.up.isDown || k.w.isDown ? 1 : 0);
            const touch = this.hud?.touch;
            if (touch && touch.active) {
              mx = touch.x;
              my = touch.y;
            }
            const walking = this.steerWalk(f, t, mx !== 0 || my !== 0 || Boolean(touch?.active));
            if (walking) {
              mx = walking.x;
              my = walking.y;
            }
            if (this.tutorial && touch) this.learn((touch.active && Math.hypot(touch.x, touch.y) > 0.3) || walking !== null, false);
            if (touch && touch.aim !== null && this.hud?.aiming) f.steer(this.manualAim(f, touch.aim).angle);
            const shotWindow = touch?.shot != null ? 1100 : 180;
            const tapped = this.time.now - (touch?.tapAt ?? -99999) < shotWindow;
            const queued = this.time.now - this.throwQueued < 180 || tapped;
            const wants = k.space.isDown || this.mouseDown || Boolean(touch?.throwing) || queued;
            if (wants && f.canThrow(t)) {
              const manual = touch && tapped && touch.shot !== null ? this.manualAim(f, touch.shot).angle : null;
              f.requestThrow(t, manual ?? this.aimAngle(f, queued), f.stats.windup + (f.special ? SPECIAL.windup : 0));
              if (this.tutorial) this.learn(false, true, manual !== null);
              this.throwQueued = -99999;
              if (touch) {
                touch.tapAt = -99999;
                touch.shot = null;
              }
            }
          }
        } else if (this.mode !== "over") {
          const brain = this.brains.get(f)!;
          const out = brain.think(t, view);
          mx = out.mx;
          my = out.my;
          const windup = (this.attract ? PILLOW.windup : this.aiWindup) + (f.special ? SPECIAL.windup : 0);
          if (out.angle !== null && f.requestThrow(t, out.angle, windup) && out.target && out.target === this.player) {
            this.playerSafeUntil = t + this.aiWindup + this.aiGap * (view.camper ? CAMP.gap : 1);
            this.telegraph(f, t);
          }
        }
        f.update(t, dt, mx, my);
        this.resolve(f);
      }
      this.updateGifts(t, dt);
      this.separate();
      for (const f of this.fighters) if (f.alive) this.resolve(f);
      this.updatePillows(t, dt);
      if (this.mode === "play") {
        this.updateSpecial();
        this.teachBreath(t);
      }
    }
    if (this.mode === "play" || this.mode === "intro" || (this.mode === "attract" && this.compact)) this.frameCamera(dt);
    this.room.update(t, dt, this.fighters.filter((f) => f.alive), (n, v) => this.sfx(n, v, 120));
  }

  private flightZ(d: number, range: number, special: boolean) {
    const p = d / range;
    const drop = p > 0.72 ? ((p - 0.72) / 0.28) ** 2 : 0;
    const lift = PILLOW.lift * (special ? SPECIAL.lift : 1);
    return Math.max(0, lift + Math.sin(Math.min(1, p) * Math.PI) * (special ? 70 : 22) - drop * lift);
  }

  private drawGuide(t: number) {
    const g = this.guide;
    g.clear();
    this.slideGuide?.clear();
    const marks = this.aimMarks;
    for (const m of Object.values(marks)) m.setVisible(false);
    const p = this.player;
    if (!p || !p.alive || this.mode !== "play") {
      this.aimNow = null;
      return;
    }
    const aim = this.computeAim(p, !this.holdingThrow());
    this.aimNow = aim;
    this.lock = aim.target;
    const ready = p.canThrow(t);
    const special = p.special;
    const ox = p.x + Math.cos(aim.angle) * 34;
    const oy = p.y + 6;
    const trace = traceShot(ox, oy, aim.angle, this.room.boxes, ARENAS[this.levelIndex].bounds, { range: PILLOW.range, special });
    const want = Math.min(PILLOW.range * 0.98, Math.max(140, Math.hypot(aim.x - ox, aim.y - oy)));
    const bounceAt = trace.bounce && trace.bounce.at < want + 60 ? trace.bounce.at : -1;
    const reach = Math.min(trace.length, bounceAt >= 0 ? Math.max(want, bounceAt + 300) : want);
    const step = 58;
    const max = bounceAt >= 0 ? 12 : 7;
    const dots = Math.max(1, Math.min(ready ? max : 3, Math.floor((reach - 100) / step) + 1));
    const gold = ready || special;
    const at = this.trail;
    for (let i = 0; i < dots; i += 1) {
      const d = 100 + i * step;
      if (d > trace.length) break;
      pointOnTrace(trace, d, at);
      const range = bounceAt >= 0 && d > bounceAt ? PILLOW.range + 260 : PILLOW.range;
      const z = this.flightZ(d, range, special);
      const after = bounceAt >= 0 && d > bounceAt;
      const fade = after ? 1 - (d - bounceAt) / (reach - bounceAt + step * 3) : 1 - i / (dots + 2);
      const big = special ? 1.35 : 1;
      const r = (ready ? 7.5 - Math.min(i, 7) * 0.35 : 5.5 - i * 0.3) * big;
      g.fillStyle(HEX.ink, (ready ? 0.75 : 0.3) * fade);
      g.fillCircle(at.x + 2, at.y - z + 3, r + (after ? 2.5 : 1.5));
      g.fillStyle(after ? HEX.screen : gold ? HEX.sun : HEX.paper, (ready ? 1 : 0.45) * fade);
      g.fillCircle(at.x, at.y - z, after ? Math.max(r, 6) : r);
    }
    if (trace.bounce && bounceAt >= 0 && ready) {
      const bx = trace.bounce.x;
      const by = trace.bounce.y - this.flightZ(bounceAt, PILLOW.range, false);
      const pulse = this.ctx.reducedMotion ? 1 : 1 + Math.sin(t / 90) * 0.12;
      for (let i = 0; i < 4; i += 1) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        g.lineStyle(6, HEX.ink, 0.85);
        g.lineBetween(bx + Math.cos(a) * 10, by + Math.sin(a) * 10, bx + Math.cos(a) * 22 * pulse, by + Math.sin(a) * 22 * pulse);
        g.lineStyle(3, HEX.screen, 1);
        g.lineBetween(bx + Math.cos(a) * 10, by + Math.sin(a) * 10, bx + Math.cos(a) * 22 * pulse, by + Math.sin(a) * 22 * pulse);
      }
    } else if (trace.box?.gift && this.room.gifts && ready && trace.length < want + 40) {
      this.drawSlide(this.room.gifts.predict(trace.box, Math.cos(aim.angle), Math.sin(aim.angle) * FLOOR_Y, this.fighters, p, giftReach(trace.box.gift!.power * shove(p.stats.pillow))), trace.box, t);
    } else if (trace.end === "block" && trace.length < want && ready) {
      const end = trace.pts[trace.pts.length - 1];
      const ez = this.flightZ(trace.length, PILLOW.range, false);
      marks.blockInk.setPosition(end.x, end.y - ez).setVisible(true);
      marks.block.setPosition(end.x, end.y - ez).setVisible(true);
    }
    {
      const cx = Math.cos(aim.angle);
      const cy = Math.sin(aim.angle) * FLOOR_Y;
      const len = Math.hypot(cx, cy);
      const ux = cx / len;
      const uy = cy / len;
      const ax = p.x + ux * 74;
      const ay = p.y + 2 + uy * 30;
      const nx = -uy;
      const ny = ux;
      const tip = { x: ax + ux * 26, y: ay + uy * 14 };
      const l = { x: ax + nx * 15, y: ay + ny * 9 };
      const r = { x: ax - nx * 15, y: ay - ny * 9 };
      g.fillStyle(HEX.ink, 0.85);
      g.fillTriangle(tip.x + 2, tip.y + 3, l.x + 2, l.y + 3, r.x + 2, r.y + 3);
      g.fillStyle(gold ? HEX.sun : HEX.paper, ready ? 1 : 0.7);
      g.fillTriangle(tip.x, tip.y, l.x, l.y, r.x, r.y);
      g.lineStyle(3, HEX.ink, 1);
      g.strokeTriangle(tip.x, tip.y, l.x, l.y, r.x, r.y);
    }
    if (aim.target) {
      const o = aim.target;
      const pulse = this.ctx.reducedMotion ? 1 : 1 + Math.sin(t / 110) * 0.06;
      const a = ready ? 1 : 0.5;
      const spin = this.ctx.reducedMotion ? 0 : t / 900;
      this.dashedRing(g, o.x, o.y + 2, 68 * pulse, 23 * pulse, spin, 9, HEX.ink, 0.8 * a);
      this.dashedRing(g, o.x, o.y + 2, 68 * pulse, 23 * pulse, spin, 5, HEX.sun, a);
      const pop = o === this.picked && !this.ctx.reducedMotion ? 1 + Math.max(0, 1 - (this.time.now - this.pickedAt) / 260) * 0.6 : 1;
      marks.lock.setPosition(o.x, o.top - 32).setAlpha(a).setScale(pop).setVisible(true);
    } else if (this.aimMode === "mouse" || this.hud?.aiming) {
      const end = Math.min(1, (PILLOW.range * 0.98) / Math.max(1, Math.hypot(aim.x - ox, aim.y - oy)));
      const rx = ox + (aim.x - ox) * end;
      const ry = oy + (aim.y - oy) * end - PILLOW.lift;
      marks.reticleInk.setPosition(rx, ry).setVisible(true);
      marks.reticle.setPosition(rx, ry).setTint(ready ? HEX.sun : HEX.paper).setAlpha(ready ? 1 : 0.6).setVisible(true);
    }
    if (!ready) {
      const k = Phaser.Math.Clamp(1 - (p.readyAt - t) / p.stats.cooldown, 0, 1);
      const steps = Math.max(2, Math.floor(40 * k));
      g.lineStyle(6, HEX.sun, 0.9);
      g.beginPath();
      for (let i = 0; i <= steps; i += 1) {
        const a = -Math.PI / 2 + (i / 40) * Math.PI * 2;
        const x = p.x + Math.cos(a) * 58;
        const y = p.y + 2 + Math.sin(a) * 21;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokePath();
    }
  }

  private drawSlide(slide: Slide, box: Box, t: number) {
    const g = this.slideGuide;
    if (!g) return;
    const cx = (box.x0 + box.x1) / 2;
    const cy = (box.y0 + box.y1) / 2;
    const dx = slide.x - cx;
    const dy = slide.y - cy;
    const len = Math.hypot(dx, dy);
    if (len > 24) {
      const ux = dx / len;
      const uy = dy / len;
      const hw = (box.x1 - box.x0) / 2;
      const hh = (box.y1 - box.y0) / 2;
      const edge = Math.min(Math.abs(ux) > 0.01 ? hw / Math.abs(ux) : Infinity, Math.abs(uy) > 0.01 ? hh / Math.abs(uy) : Infinity);
      const from = edge + 18;
      const to = len + (slide.body ? 0 : edge);
      const gap = 44;
      const run = this.ctx.reducedMotion ? 0 : (t / 9) % gap;
      const v = (along: number, side: number) => new Phaser.Math.Vector2(cx + ux * along - uy * side, cy + uy * along + ux * side * 0.6);
      for (let d = from + run; d < to; d += gap) {
        const k = Math.min(1, (d - from) / 40, (to - d) / 30 + 0.35);
        const pts = [v(d - 12, -24), v(d + 10, 0), v(d - 12, 24)];
        g.lineStyle(13, HEX.ink, 0.6 * k);
        g.strokePoints(pts);
        g.lineStyle(7, slide.body ? HEX.sun : HEX.paper, 0.95 * k);
        g.strokePoints(pts);
      }
    }
    const foe = slide.body as Fighter | null;
    if (!foe) return;
    const pulse = this.ctx.reducedMotion ? 1 : 1 + Math.sin(t / 90) * 0.08;
    g.lineStyle(13, HEX.ink, 0.7);
    g.strokeEllipse(foe.x, foe.y + 2, 150 * pulse, 54 * pulse);
    g.lineStyle(7, HEX.sun, 1);
    g.strokeEllipse(foe.x, foe.y + 2, 150 * pulse, 54 * pulse);
  }

  private dashedRing(g: Phaser.GameObjects.Graphics, x: number, y: number, rx: number, ry: number, spin: number, width: number, color: number, alpha: number) {
    const dashes = 10;
    const slot = (Math.PI * 2) / dashes;
    g.lineStyle(width, color, alpha);
    for (let i = 0; i < dashes; i += 1) {
      const from = spin + i * slot;
      g.beginPath();
      for (let s = 0; s <= 6; s += 1) {
        const ang = from + (s / 6) * slot * 0.62;
        const px = x + Math.cos(ang) * rx;
        const py = y + Math.sin(ang) * ry;
        if (s === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
    }
  }

  private updateSpecial() {
    const spawner = this.spawner;
    if (!spawner) return;
    const ev = spawner.update(this.matchTime, this.fighters);
    if (!ev) return;
    const reduced = this.ctx.reducedMotion;
    if (ev.kind === "spawn") {
      const { x, y } = ev.at;
      this.drop?.vanish();
      this.sfx("whoosh", 0.7);
      this.drop = new SpecialDrop(this, x, y, reduced, () => {
        this.sfx("thud", 0.7);
        this.feathers(x, y - 40, 8, 90);
        this.dust(x - 30, y, -1);
        this.dust(x + 30, y, 1);
        this.word(this.text.giant, x, y - 150, CSS.sun, 40);
      });
      this.ctx.onEvent({ type: "announce", message: this.text.giantDropped, transient: true });
      return;
    }
    if (ev.kind === "expire") {
      this.drop?.vanish();
      this.drop = null;
      this.sfx("plop", 0.5);
      return;
    }
    const f = ev.by as Fighter;
    if (f.isPlayer) this.feats.grabs += 1;
    this.drop?.grab(f.x, f.top + 40);
    this.drop = null;
    this.sfx("powerup", f.isPlayer ? 0.9 : 0.55);
    this.hud?.setSpecial(f.kid, true);
    this.word(f.isPlayer ? this.text.yours : this.text.grabbed, f.x, f.top - 30, f.isPlayer ? CSS.sun : KID_INFO[f.kid].css, 36);
    this.ctx.onEvent({ type: "announce", message: f.isPlayer ? this.text.youGrabbed : this.text.kidGrabbed(KID_INFO[f.kid].name), transient: !f.isPlayer });
  }

  private wave(x: number, y: number, owner: Fighter, victim: Fighter | null) {
    const t = this.t;
    const { rx, ry } = SPECIAL.wave;
    let touchedPlayer = owner.isPlayer;
    for (const f of this.fighters) {
      if (!f.alive || f === owner || f === victim) continue;
      const dx = (f.x - x) / rx;
      const dy = (f.y - y) / ry;
      if (dx * dx + dy * dy > 1) continue;
      f.shove(t, f.x - x || 1, f.y - y);
      if (f.isPlayer) touchedPlayer = true;
      this.word(this.text.shoved, f.x, f.top - 20, CSS.paper, 30);
    }
    this.sfx("wave", touchedPlayer || victim?.isPlayer ? 1 : 0.6);
    this.room.impact(x, y, 1.3, (n, v) => this.sfx(n, v, 120));
    this.feathers(x, y - 30, this.ctx.reducedMotion ? 3 : 14, 170);
    const g = this.add.graphics().setDepth(y + 2).setPosition(x, y);
    g.lineStyle(10, HEX.ink, 0.8);
    g.strokeEllipse(0, 0, rx * 2, ry * 2);
    g.lineStyle(6, HEX.sun, 1);
    g.strokeEllipse(0, 0, rx * 2, ry * 2);
    if (this.ctx.reducedMotion) {
      this.time.delayedCall(220, () => g.destroy());
      return;
    }
    g.setScale(0.2);
    this.tweens.add({ targets: g, scale: 1, alpha: 0, duration: 420, ease: "Quad.easeOut", onComplete: () => g.destroy() });
    if (touchedPlayer) this.cameras.main.shake(140, 0.004);
  }

  private onBounce(p: Pillow, blockIndex: number, x: number, y: number) {
    const blk = this.room.blockOf(blockIndex);
    const prop = blk?.prop ?? null;
    prop?.boing((n, v) => this.sfx(n, v, 90), 1);
    if (prop?.def.key === "sofa") this.room.hopCushions();
    this.feathers(x, y - p.z, 3, 40);
    const last = this.lastSound.get("boing-word") ?? -9999;
    if ((p.owner.isPlayer || this.time.now - last > 900) && !this.attract && this.mode !== "over") {
      this.lastSound.set("boing-word", this.time.now);
      this.word("BOING!", x, y - p.z - 30, CSS.sun, p.owner.isPlayer ? 34 : 28);
    }
    const g = this.add.graphics().setDepth(y + 4).setPosition(x, y - p.z);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      g.lineStyle(5, HEX.ink, 0.9);
      g.lineBetween(Math.cos(a) * 18, Math.sin(a) * 18, Math.cos(a) * 34, Math.sin(a) * 34);
      g.lineStyle(3, HEX.sun, 1);
      g.lineBetween(Math.cos(a) * 18, Math.sin(a) * 18, Math.cos(a) * 34, Math.sin(a) * 34);
    }
    this.tweens.add({ targets: g, alpha: 0, scale: 1.3, duration: 240, onComplete: () => g.destroy() });
  }

  private updatePillows(t: number, dt: number) {
    const arena = ARENAS[this.levelIndex];
    for (const p of this.pillows) {
      if (!p.alive || !p.flying) continue;
      const px = p.x;
      const py = p.y;
      p.update(dt);
      if (!p.flying) {
        this.feathers(p.x, p.y - 10, 3, 40);
        this.sfx("plop", 0.35, 90);
        this.room.impact(p.x, p.y, 0.4, (n, v) => this.sfx(n, v, 120));
        if (p.special && !this.attract) this.wave(p.x, p.y, p.owner, null);
        this.missed(p);
        this.landed(p);
        continue;
      }
      let hit = false;
      const hx = BODY.rx * (p.special ? SPECIAL.hit : 1);
      const hy = BODY.ry * (p.special ? SPECIAL.hit : 1);
      for (const f of this.mode === "over" ? [] : this.fighters) {
        if (!f.alive || f === p.owner || p.z < 8) continue;
        const dx = (p.x - f.x) / hx;
        const dy = (p.y - f.y) / hy;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) {
          const relevant = f.isPlayer || p.owner.isPlayer;
          const nx = (p.x - f.x) / (hx * 1.5);
          const ny = (p.y - f.y) / (hy * 2.8);
          if (relevant && nx * nx + ny * ny < 1) {
            if (f.isPlayer) p.nearPlayer = true;
            else p.nearFoe = f;
          } else if (relevant && (f.isPlayer ? p.nearPlayer : p.nearFoe === f)) {
            this.missed(p);
            p.nearPlayer = false;
            p.nearFoe = null;
          }
          continue;
        }
        if (t < f.invulnUntil) continue;
        const held = f.special;
        if (f.hurt(t, p.vx, p.vy, p.owner, p.special ? SPECIAL.knock : 1)) {
          if (held && !f.alive) {
            this.spawner?.lost(this.matchTime);
            this.hud?.setSpecial(f.kid, false);
          }
          this.onHit(p, f);
          hit = true;
          break;
        }
      }
      if (hit) continue;
      if (!p.special) {
        const blk = firstTallHit(this.room.boxes, px, py, p.x, p.y);
        if (blk) {
          const bx = px + (p.x - px) * blk.t;
          const by = py + (p.y - py) * blk.t;
          if (blk.box.bouncy && p.bounces < 1) {
            p.bounce(blk.side, bx, by);
            this.onBounce(p, blk.box.index, bx, by);
            continue;
          }
          this.feathers(bx, by - p.z, 6, 60);
          this.sfx("thud", 0.6, 60);
          this.room.blockOf(blk.box.index)?.prop?.poke(0.9, Math.sign(p.vx) || 1, (n, v) => this.sfx(n, v, 120));
          if (blk.box.fort) this.hitFort(blk.box, p);
          if (blk.box.gift) this.hitGift(blk.box, p);
          this.room.impact(bx, by, 0.7, (n, v) => this.sfx(n, v, 120));
          p.stop(bx, by, p.z);
          this.missed(p);
          this.landed(p);
          continue;
        }
      }
      if (p.y < arena.bounds.y0 - 70) {
        this.feathers(p.x, p.y - p.z, 5, 50);
        this.sfx("thud", 0.45, 60);
        this.room.impact(p.x, p.y, 0.8, (n, v) => this.sfx(n, v, 120));
        if (p.special && !this.attract) this.wave(p.x, arena.bounds.y0, p.owner, null);
        p.stop(p.x, p.y, p.z);
        this.missed(p);
        this.landed(p);
        continue;
      }
      if (p.x < 20 || p.x > W - 20 || p.y > H + 30) {
        this.missed(p);
        this.landed(p);
        p.kill();
      }
    }
    this.pillows = this.pillows.filter((p) => p.alive);
  }

  private watchCamping(t: number) {
    const p = this.player;
    if (!this.room.gifts || !p?.alive || this.mode !== "play") return null;
    if (Math.hypot(p.x - this.camp.x, p.y - this.camp.y) > CAMP.reach) this.camp = { x: p.x, y: p.y, since: t };
    return t - this.camp.since > CAMP.ms ? p : null;
  }

  private watchHiding(t: number) {
    const p = this.player;
    const foes = this.fighters.filter((f) => f.alive && !f.isPlayer);
    const hiding = this.mode === "play" && Boolean(p?.alive) && foes.length === 2 && t - this.engagedAt > HIDE_MS;
    if (hiding && !this.truce) {
      const lines = this.text.hiding;
      foes.forEach((f, i) => this.word(lines[i % lines.length], f.x, f.top - 40, CSS.tangerine, 34));
      this.sfx("warn", 0.8);
      this.ctx.onEvent({ type: "announce", message: this.text.truce });
    }
    this.truce = hiding;
    return hiding ? p : null;
  }

  private hitGift(box: Box, p: Pillow) {
    launchGift(box, p.vx, p.vy, p.owner, shove(p.owner.stats.pillow));
    if (p.owner.isPlayer) this.engagedAt = this.t;
    const loud = p.owner.isPlayer ? 1 : 0.65;
    this.room.giftView(box)?.launch(Math.sign(p.vx) || 1, (n, v) => this.sfx(n, v, 60), loud);
  }

  private clearFallen(t: number) {
    for (const f of this.fighters) if (!f.alive && t - f.koAt > KO_FLIGHT) this.resolve(f);
  }

  private updateGifts(t: number, dt: number) {
    const floor = this.room.gifts;
    if (!floor) return;
    this.clearFallen(t);
    if (!floor.busy) return;
    const events = this.giftEvents;
    events.length = 0;
    floor.step(dt, this.fighters, events);
    for (const ev of events) {
      const view = this.room.giftView(ev.box);
      if (ev.kind === "strike") this.strike(t, ev.box, ev.body as Fighter, ev.vx, ev.vy);
      else if (ev.kind === "bump") {
        view?.bump(ev.speed, (n, v) => this.sfx(n, v, 70));
        if (ev.other?.gift) this.room.giftView(ev.other)?.launch(Math.sign(ev.other.gift.vx) || 1, (n, v) => this.sfx(n, v, 70), 0.6, true);
        else if (ev.other) {
          const prop = this.room.blockOf(ev.other.index)?.prop;
          const power = Math.min(1, ev.speed / GIFT.speed);
          const dir = Math.sign(ev.box.gift!.vx) || 1;
          prop?.poke(0.7 * power, dir, (n, v) => this.sfx(n, v, 120));
          if (prop) this.room.ambient.dining?.thump(prop.def.key, power, dir, (n, v) => this.sfx(n, v, 90));
        }
      } else this.settleGift(ev.box);
    }
  }

  private settleGift(box: Box) {
    const nav = this.room.nav;
    const stuck = () => {
      nav.refresh();
      return this.fighters.filter((f) => f.alive && !nav.reachable(f.x, f.y));
    };
    const now = stuck();
    const origin = box.gift?.trail[0];
    if (!this.room.gifts || !origin || !now.length) return;
    const settled = giftCenter(box);
    moveTo(box, origin);
    const before = stuck();
    moveTo(box, settled);
    const pinned = (f: Fighter) => f.x > box.x0 - PIN.x && f.x < box.x1 + PIN.x && f.y > box.y0 - PIN.y && f.y < box.y1 + PIN.y;
    const trapped = (list: Fighter[]) => list.some((f) => pinned(f) || !before.includes(f));
    if (trapped(now)) this.room.gifts.retreat(box, () => !trapped(stuck()));
    nav.refresh();
  }

  private strike(t: number, box: Box, f: Fighter, vx: number, vy: number) {
    const gift = box.gift!;
    const owner = gift.by as Fighter;
    const before = f.hp;
    const view = this.room.giftView(box);
    if (this.mode === "over" || t < f.invulnUntil || !f.hurt(t, vx, vy, owner, GIFT.knock, GIFT.damage)) {
      gift.vx *= 0.3;
      gift.vy *= 0.3;
      gift.spent = true;
      view?.bump(GIFT.speed * 0.4, (n, v) => this.sfx(n, v, 70));
      return;
    }
    gift.spent = true;
    gift.vx *= 0.22;
    gift.vy *= 0.22;
    f.bowl(t, GIFT.stun);
    view?.burst(Math.sign(vx) || 1);
    owner.hits += 1;
    if (owner.isPlayer) this.engagedAt = this.t;
    if (owner.isPlayer && this.mode === "play") {
      this.feats.gifts += 1;
      this.feats.streak += 1;
      this.feats.bestStreak = Math.max(this.feats.bestStreak, this.feats.streak);
      if (!f.alive) this.feats.giftKos += 1;
    }
    const counting = owner.isPlayer && this.mode === "play" && ARENAS[this.levelIndex].feats.includes("gifts") && this.feats.gifts <= NEED.gifts;
    this.land(owner, f, f.x, f.y - 70, counting ? this.text.giftCount(this.feats.gifts, NEED.gifts) : this.text.giftHit, CSS.sun, Math.min(GIFT.damage, before));
    this.sfx("bowl", f.isPlayer || owner.isPlayer ? 1 : 0.6);
    if (!f.alive) this.onKo(f, owner);
  }

  private hitFort(box: Box, p: Pillow) {
    const fort = box.fort!;
    if (this.attract || fort.hp <= 0) return;
    const before = fortStage(fort);
    fort.hp -= 1;
    if (p.owner.isPlayer) this.engagedAt = this.t;
    const view = this.room.forts.find((f) => f.box === box)?.view;
    const dir = Math.sign(p.vx) || 1;
    const sfx = (n: PajamaSfx, v?: number) => this.sfx(n, (v ?? 1) * (p.owner.isPlayer ? 1 : 0.7), 60);
    if (fort.hp <= 0) this.caveIn(box, dir, p.owner);
    else if (fortStage(fort) !== before) view?.sag(dir, sfx);
    else view?.hit(dir, sfx);
  }

  private caveIn(box: Box, dir: number, by: Fighter) {
    box.tall = false;
    const cx = (box.x0 + box.x1) / 2;
    const cy = box.y1;
    this.room.forts.find((f) => f.box === box)?.view.collapse(dir, (n, v) => this.sfx(n, v));
    this.word(this.text.caveIn, cx, cy - 170, CSS.sun, 44);
    this.room.impact(cx, cy, 0.9, (n, v) => this.sfx(n, v, 120));
    let playerTripped = false;
    const tripped: Fighter[] = [];
    for (const f of this.fighters) {
      if (!f.alive) continue;
      const dx = Math.max(box.x0 - f.x, 0, f.x - box.x1) / FORT.reachX;
      const dy = Math.max(box.y0 - f.y, 0, f.y - box.y1) / FORT.reachY;
      if (dx * dx + dy * dy > 1) continue;
      if (!f.trip(this.t, FORT.trip)) continue;
      tripped.push(f);
      this.word(this.text.tripped, f.x, f.top - 20, f.isPlayer ? CSS.paper : KID_INFO[f.kid].css, 32);
      this.sfx("trip", f.isPlayer ? 0.9 : 0.5);
      if (f.isPlayer) playerTripped = true;
    }
    if (by.isPlayer && this.mode === "play" && tripped.some((f) => !f.isPlayer)) this.feats.caveIns += 1;
    if (tripped.length && this.mode === "play") {
      const near = (f: Fighter) => Math.hypot(f.x - cx, f.y - cy);
      const laugher = this.fighters.filter((f) => f.alive && !f.isPlayer && !tripped.includes(f) && near(f) < GLOAT.reach).sort((a, b) => near(a) - near(b))[0];
      laugher?.gloat(this.t, GLOAT.laugh);
    }
    if (playerTripped && !this.ctx.reducedMotion) this.cameras.main.shake(110, 0.0035);
    this.ctx.onEvent({ type: "announce", message: playerTripped ? this.text.youTripped : this.text.fortDown, transient: !playerTripped });
  }

  private missed(p: Pillow) {
    if (p.owner.isPlayer && p.nearFoe) this.engagedAt = this.t;
    if (p.hitSomeone || this.mode !== "play") return;
    const now = this.time.now;
    const pl = this.player;
    if (p.nearPlayer && pl?.alive) {
      this.feats.dodges += 1;
      this.feats.bestDodges = Math.max(this.feats.bestDodges, this.feats.dodges);
    }
    if (p.nearPlayer && pl && pl.alive && now - this.lastUfa > 1400) {
      this.lastUfa = now;
      this.word(this.text.phew, pl.x + 40, pl.top - 30, CSS.screen, 34);
    } else if (p.nearFoe && p.nearFoe.alive && now - this.lastQuase > 1200) {
      this.lastQuase = now;
      const foe = p.nearFoe;
      if (now - this.lastTaunt > 5000 && Math.random() < 0.4) {
        this.lastTaunt = now;
        this.word(Phaser.Utils.Array.GetRandom(this.text.taunts[foe.kid]) as string, foe.x, foe.top - 30, foe.isPlayer ? CSS.paper : KID_INFO[foe.kid].css, 32);
      } else this.word(this.text.close, foe.x, foe.top - 30, CSS.paper, 32);
    }
  }

  private landed(p: Pillow) {
    if (p.owner.isPlayer && !p.hitSomeone) this.feats.streak = 0;
  }

  private telegraph(f: Fighter, t: number) {
    const img = cartoonText(this, f.x, f.top - 40, "!", { size: 58, color: CSS.tangerine, font: this.ctx.fonts.display, stroke: 0.24 }).setOrigin(0.5).setDepth(1455);
    if (!this.ctx.reducedMotion) {
      img.setScale(0.3);
      this.tweens.add({ targets: img, scale: 1, duration: 120, ease: "Back.easeOut" });
    }
    this.alerts.push({ f, img, until: t + this.aiWindup + 60 });
    this.sfx("warn", 0.7);
    this.ctx.onEvent({ type: "announce", message: this.text.incoming(KID_INFO[f.kid].name), transient: true });
  }

  private onHit(p: Pillow, f: Fighter) {
    const owner = p.owner;
    owner.hits += 1;
    if (owner.isPlayer) this.engagedAt = this.t;
    if (owner.isPlayer && this.mode === "play") this.countHit(p, f);
    p.hitSomeone = true;
    const banked = owner.isPlayer && p.bounces > 0 && this.mode === "play";
    const counting = banked && ARENAS[this.levelIndex].feats.includes("bank") && this.feats.banks <= NEED.banks;
    this.land(owner, f, p.img.x, p.img.y, banked ? (counting ? this.text.bankCount(this.feats.banks, NEED.banks) : this.text.bankHit) : null);
    p.stop(p.x, p.y, p.z, true);
    if (p.special) {
      this.word(this.text.thump, f.x, f.top - 80, CSS.sun, 64);
      this.wave(f.x, f.y, owner, f);
      if (f.alive && !this.attract) {
        f.daze(this.t, SPECIAL.daze);
        this.dropPillow(f);
        this.dazeStars(f, SPECIAL.daze);
      }
    }
    if (!this.attract && !f.alive) this.onKo(f, owner);
  }

  private land(owner: Fighter, f: Fighter, x: number, y: number, shout: string | null, color: string = CSS.screen, damage = 1) {
    if (f.isPlayer) this.playerSafeUntil = Math.max(this.playerSafeUntil, this.t + 1000);
    const playerInvolved = f.isPlayer || owner.isPlayer;
    const ending = !this.attract && this.mode === "play" && !f.alive && (f.isPlayer || this.fighters.every((o) => o === f || o.isPlayer || !o.alive));
    if (f.isPlayer) {
      this.damageTaken += damage;
      this.feats.dodges = 0;
    }
    this.impact(x, y, f.y + 4, !f.alive);
    this.heartPop(f);
    if (f.isPlayer && this.hurtFlash) {
      this.tweens.killTweensOf(this.hurtFlash);
      this.hurtFlash.setAlpha(0.45);
      this.tweens.add({ targets: this.hurtFlash, alpha: 0, duration: 420, ease: "Quad.easeOut" });
    }
    this.feathers(f.x, f.y - 120, f.alive ? 7 : ending ? 26 : 16, f.alive ? 80 : ending ? 190 : 140);
    if (shout) {
      this.word(shout, f.x, f.top - 20, color, f.alive ? 46 : 56);
      if (owner.isPlayer) this.ctx.onEvent({ type: "announce", message: shout });
    } else this.word(Phaser.Utils.Array.GetRandom(this.text.hitWords) as string, f.x + Phaser.Math.Between(-20, 20), f.top - 20, CSS.sun, f.alive ? 46 : 56);
    this.sfx("hit", playerInvolved ? 0.95 : 0.55, 0, f.isPlayer ? 0.84 : Phaser.Math.FloatBetween(0.92, 1.1));
    if (f.isPlayer && this.time.now - this.lastOuch > 300) {
      this.lastOuch = this.time.now;
      this.sfx("ouch", 0.8);
    }
    if ((playerInvolved || ending) && !this.ctx.reducedMotion) {
      this.freezeUntil = this.time.now + (f.alive ? 45 : ending ? 260 : 90);
      if (ending) this.cameras.main.shake(220, 0.006);
      else if (f.isPlayer || !f.alive) this.cameras.main.shake(f.alive ? 90 : 120, f.alive ? 0.0035 : 0.004);
    }
    this.room.impact(f.x, f.y, 0.7, (n, v) => this.sfx(n, v, 120));
    if (!this.attract && owner.alive) this.hud?.cheerFace(owner.kid);
    if (!this.attract && this.mode === "play" && !owner.isPlayer && owner.alive && owner !== f && this.rng() < GLOAT.chance[owner.kid] + (f.alive ? 0 : 0.35)) owner.gloat(this.t, GLOAT.ms);
    if (this.attract) {
      if (f.hp < 4) f.hp = HP;
      return;
    }
    this.hud?.setHp(f.kid, f.hp, "hit");
    if (f.isPlayer && f.alive) this.ctx.onEvent({ type: "announce", message: this.text.hit(this.text.hearts(f.hp)) });
    if (owner.isPlayer) this.ctx.onEvent({ type: "score", score: owner.hits * SCORE.hit + owner.kos * SCORE.ko });
  }

  private countHit(p: Pillow, f: Fighter) {
    const m = this.feats;
    m.streak += 1;
    m.bestStreak = Math.max(m.bestStreak, m.streak);
    if (p.bounces > 0) m.banks += 1;
    if (f.alive) return;
    if (p.bounces > 0) m.bankKos += 1;
    if (p.special) m.giantKos += 1;
  }

  private onKo(f: Fighter, by: Fighter) {
    by.kos += 1;
    this.sfx("ko", 1);
    this.word(this.text.knockout, f.x, f.top - 70, CSS.tomato, 60);
    this.time.delayedCall(650, () => {
      this.feathers(f.x, f.y - 40, 12, 120);
      this.orbitStars(f);
    });
    const name = KID_INFO[f.kid].name;
    this.ctx.onEvent({ type: "announce", message: f.isPlayer ? this.text.youOut : this.text.kidOut(name) });
    this.checkEnd();
  }

  private dropPillow(f: Fighter) {
    const hand = f.hand();
    const img = this.add.image(hand.x, hand.y - 20, "pillow").setScale(0.62 / 1.25).setTint(KID_INFO[f.kid].tint).setDepth(f.y + 1);
    const x = hand.x - f.facing * 70;
    const y = f.y - 8;
    if (this.ctx.reducedMotion) {
      img.setPosition(x, y).setAngle(f.facing * 80);
      this.tweens.add({ targets: img, alpha: 0, delay: 500, duration: 300, onComplete: () => img.destroy() });
      return;
    }
    this.tweens.add({ targets: img, x, y, angle: -f.facing * 220, duration: 380, ease: "Quad.easeIn", onComplete: () => {
      img.setDepth(y + 1).setTint(0xb8aec8);
      this.tweens.add({ targets: img, scaleY: img.scaleY * 0.7, duration: 120, yoyo: true });
      this.tweens.add({ targets: img, alpha: 0, delay: 450, duration: 300, onComplete: () => img.destroy() });
    } });
  }

  private dazeStars(f: Fighter, ms: number) {
    if (this.ctx.reducedMotion) return;
    const stars = [0, 1].map(() => this.add.image(f.x, f.top, "star").setScale(0.5).setDepth(1440));
    const state = { a: 0 };
    this.tweens.add({
      targets: state,
      a: Math.PI * 4,
      duration: ms,
      onUpdate: () => stars.forEach((s, i) => s.setPosition(f.x + Math.cos(state.a + i * Math.PI) * 42, f.top + 4 + Math.sin(state.a + i * Math.PI) * 11)),
      onComplete: () => stars.forEach((s) => s.destroy()),
    });
  }

  private orbitStars(f: Fighter) {
    if (this.ctx.reducedMotion) return;
    const stars = [0, 1, 2].map(() => this.add.image(f.x, f.y - 150, "star").setScale(0.55).setDepth(f.y + 1));
    this.koStars.push(...stars);
    const state = { a: 0 };
    this.tweens.add({
      targets: state,
      a: Math.PI * 2,
      duration: 1400,
      repeat: -1,
      onUpdate: () => stars.forEach((s, i) => s.active && s.setPosition(f.x - 6 + Math.cos(state.a + (i * Math.PI * 2) / 3) * 50, f.y - 160 + Math.sin(state.a + (i * Math.PI * 2) / 3) * 14)),
    });
  }

  private escalate() {
    if (this.heatStage === 0 && this.matchTime >= ESCALATE.heat) {
      this.heatStage = 1;
      for (const f of this.fighters) f.regenScale = 1.7;
      const line = Phaser.Utils.Array.GetRandom(this.text.adult[this.levelIndex] ?? this.text.adult[0]) as string;
      this.hud?.voice(line, ARENAS[this.levelIndex].call, 1500);
      this.sfx("call", 0.9);
      this.ctx.onEvent({ type: "announce", message: this.text.adultSay(line), transient: true });
      this.time.delayedCall(450, () => {
        if (this.mode !== "play") return;
        let laughed = false;
        for (const f of this.fighters) if (!f.isPlayer && f.alive && f.gloat(this.t, GLOAT.laugh)) laughed = true;
        if (laughed) this.sfx("giggle", 0.7);
      });
      this.time.delayedCall(1100, () => {
        if (this.mode !== "play") return;
        this.hud?.flash(this.text.heat, CSS.tangerine, 1500, { sub: this.text.heatSub, at: "event" });
        this.sfx("alarm", 0.8);
        this.music?.play("heat");
        this.ctx.onEvent({ type: "announce", message: this.text.heatSay });
      });
    } else if (this.heatStage === 1 && this.matchTime >= ESCALATE.final) {
      this.heatStage = 2;
      for (const f of this.fighters) f.regenScale = 0;
      this.hud?.flash(this.text.final, CSS.tomato, 1600, { sub: this.text.finalSub, at: "event" });
      this.sfx("alarm", 1);
      this.music?.play("final");
      this.ctx.onEvent({ type: "announce", message: this.text.finalSay });
    }
  }

  private checkEnd() {
    if (this.mode !== "play") return;
    const p = this.player!;
    const others = this.fighters.filter((f) => f !== p && f.alive);
    if (!p.alive) this.finish(false, others);
    else if (others.length === 0) this.finish(true, []);
  }

  private finish(won: boolean, others: Fighter[]) {
    this.mode = "over";
    this.mouseDown = false;
    const hud = this.hud!;
    const p = this.player!;
    hud.hideControls();
    this.input.setDefaultCursor("default");
    const reduced = this.ctx.reducedMotion;
    for (const f of this.fighters) {
      f.vx = 0;
      f.vy = 0;
      f.cancelThrow();
    }
    this.music?.quiet();
    const arena = ARENAS[this.levelIndex];
    const finale = won && this.levelIndex === CAMPAIGN.length - 1;
    const santa = won && Boolean(this.room.ambient.dining);
    this.time.delayedCall(won ? 900 : 1500, () => this.music?.finale(won, finale));
    const placement = won ? 1 : others.length === 1 ? 2 : 3;
    const winner = won ? p : others.length === 1 ? others[0] : null;
    this.winner = winner;
    this.endAt = this.time.now;
    this.hud?.hideHint();
    this.drop?.vanish();
    this.drop = null;
    for (const f of this.fighters) if (f.special) this.hud?.setSpecial(f.kid, false);
    this.fighters.filter((f) => !f.alive).forEach((f, i) => this.time.delayedCall(won ? 650 + i * 260 : 1250 + i * 260, () => this.plopOn(f)));
    this.time.delayedCall(won ? 300 : 900, () => {
      if (winner) {
        winner.cheer();
        hud.setCheer(winner.kid);
        if (!reduced) {
          if (!finale && !santa) this.celebrateCamera(winner);
          this.confetti(winner.x, winner.y - 260);
        }
      }
      if (won) {
        hud.flash(this.text.youWin, CSS.sun, 1900, { sub: winShout(this.levelIndex, this.locale), at: "end" });
        this.starBurst();
        this.sfx("win", 1);
        this.time.delayedCall(350, () => this.sfx("cheer", 0.9));
      } else if (winner) {
        hud.flash(this.text.kidWins(KID_INFO[winner.kid].name), CSS.paper, 1900, { sub: this.text.again, at: "end" });
        this.sfx("lose", 1);
      } else {
        hud.flash(this.text.knockout, CSS.tomato, 1900, { sub: this.text.lost });
        this.sfx("lose", 1);
      }
    });
    hud.hideTop();

    const hits = p.hits;
    const kos = p.kos;
    const { rows, score, stars } = matchScore({ won, place: placement, hits, kos, hp: p.alive ? p.hp : 0 }, this.locale);
    const stats = loadStats();
    stats.matches += 1;
    if (!this.registry.get("forcedKid")) stats.lastKid = p.kid;
    if (won) {
      stats.wins[p.kid] += 1;
    }
    this.feats.fortsLeft = this.room.forts.filter((f) => (f.box.fort?.hp ?? 0) > 0).length;
    const challenges = settleChallenges(stats, arena.id, arena.feats, p.kid, won, this.feats);
    saveStats(stats);
    const achievements: string[] = [];
    if (won) achievements.push("pajama-first");
    if (won && this.damageTaken === 0) achievements.push("pajama-flawless");
    if (won && KIDS.every((k) => stats.wins[k] > 0)) achievements.push("pajama-trio");
    if (won && arena.special) achievements.push("pajama-christmas");
    const record = getGameRecord("pajama-war");
    const copy = resultCopy({
      arena: this.levelIndex,
      total: CAMPAIGN.length,
      special: Boolean(arena.special),
      won,
      place: placement,
      kid: p.kid,
      winner: winner ? winner.kid : null,
      beatenBefore: ARENAS.map((a) => (record.levels?.[a.id]?.stars ?? 0) > 0),
    }, this.locale);
    const result: GameResult = {
      won,
      score,
      stars,
      breakdown: rows.filter((r, i) => i === 0 || r.value !== 0),
      stats: {
        hits,
        kos,
        throws: p.throws,
        hp: p.alive ? p.hp : 0,
        damageTaken: this.damageTaken,
        place: placement,
        timeMs: Math.round(this.matchTime),
        kid: KIDS.indexOf(p.kid),
      },
      achievements,
      level: { index: this.levelIndex, id: arena.id, title: arena.title[this.locale], total: CAMPAIGN.length, ...(arena.special ? { special: true } : {}) },
      copy,
      summary: this.text.summary(fmt(this.matchTime), p.throws, hits, arena.mechanic ? this.text.mechanicCount[arena.mechanic](arena.mechanic === "ricochet" ? this.feats.banks : arena.mechanic === "special" ? this.feats.grabs : arena.mechanic === "gift" ? this.feats.gifts : this.feats.fortsLeft) : null),
      ...(won && stars < 3 ? { starHint: this.text.starHint(stars) } : {}),
      alt: this.text.alt,
      featured: p.kid,
      ...challengeGoals(challenges, this.locale),
    };
    this.ctx.onEvent({ type: "score", score });
    this.pending = result;
    if (finale) this.playFinale(p);
    if (santa) this.playSanta(p);
    this.resultTimer = this.time.delayedCall(santa ? SANTA.result : finale ? FINALE.result : won ? 2600 : 2400, () => this.sendResult());
  }

  private playFinale(w: Fighter) {
    const c = this.text.finale;
    const reply = this.damageTaken === 0 ? c.flawless : w.hp <= 2 ? c.lastHeart : this.feats.caveIns > 0 ? c.caveIn : c.kid[w.kid];
    const beat = (ms: number, fn: () => void) => this.time.delayedCall(ms, () => this.pending && fn());
    beat(FINALE.closeUp, () => this.closeIn(w));
    beat(FINALE.toss, () => this.tossPillow(w));
    beat(FINALE.adult, () => {
      const line = this.text.finale.adult;
      this.hud?.voice(line, ARENAS[this.levelIndex].call, FINALE.adultHold);
      this.sfx("call", 0.9);
      this.ctx.onEvent({ type: "announce", message: this.text.adultSay(line), transient: true });
    });
    beat(FINALE.line, () => this.finaleLine(w, reply));
  }

  private playSanta(w: Fighter) {
    const dining = this.room.ambient.dining!;
    const beat = (ms: number, fn: () => void) => this.time.delayedCall(ms, () => this.pending && fn());
    const night = this.add.rectangle(W / 2, H / 2, W * 2, H * 3, HEX.plum950, 1).setDepth(1300).setAlpha(0);
    const dark = { k: 0 };
    const dimTo = (k: number, duration: number) =>
      this.tweens.add({
        targets: dark,
        k,
        duration: this.ctx.reducedMotion ? 1 : duration,
        onUpdate: () => {
          night.setAlpha(dark.k * SANTA.night);
          dining.setDim(dark.k);
        },
      });
    beat(SANTA.listen, () => {
      this.music?.quiet();
      this.sfx("sleigh", 0.7);
      w.listen();
      this.word("!", w.x, w.top - 30, CSS.tangerine, 62);
    });
    beat(SANTA.look, () => this.lookAt(dining.sky.x, dining.sky.y, 560, SANTA_ZOOM.sky[this.frame.kind]));
    beat(SANTA.fly, () => {
      dining.fly();
      this.sfx("sleigh", 1);
      this.ctx.onEvent({ type: "announce", message: this.text.santa.seen, transient: true });
    });
    beat(SANTA.line, () => {
      this.lookAt(w.x, w.y - 130, 520, CLOSE_ZOOM[this.frame.kind]);
      this.finaleLine(w, this.text.santa.kid[w.kid], SANTA.lineHold, "hush");
    });
    beat(SANTA.sleep, () => {
      this.koStars.forEach((star) => star.destroy());
      this.koStars = [];
      for (const f of this.fighters) f.lieDown();
      this.music?.lullaby();
    });
    beat(SANTA.sleep + 260, () => this.fighters.forEach((f) => this.snore(f)));
    beat(SANTA.dark, () => {
      this.sfx("switch", 0.9);
      dimTo(1, 160);
      this.lookAt(dining.snack.x, dining.snack.y, 640, SANTA_ZOOM.snack[this.frame.kind]);
    });
    beat(SANTA.snack, () => {
      const { x, y } = dining.snack;
      [0, 1, 2].forEach((i) =>
        beat(i * SANTA.bite + 1, () => {
          const last = i === 2;
          this.sfx(last ? "gulp" : "munch", 0.9);
          this.word(last ? this.text.santa.gulp : this.text.santa.munch, x - 36 + i * 44, y - 34 - (i % 2) * 22, CSS.paper, 34);
          dining.nibble(last);
        }),
      );
    });
    beat(SANTA.light, () => {
      this.sfx("switch", 0.9);
      dimTo(0, 200);
      dining.sparkle();
    });
    beat(SANTA.voice, () => {
      this.sfx("hoho", 0.9);
      this.hud?.voice(this.text.santa.voice, this.frame.kind === "tall" ? "bottom" : "right", SANTA.voiceHold);
      this.ctx.onEvent({ type: "announce", message: this.text.santa.done });
    });
  }

  private snore(f: Fighter) {
    if (this.ctx.reducedMotion) return;
    for (let i = 0; i < 3; i += 1) {
      const z = cartoonText(this, f.x + f.facing * 46, f.y - 60, "z", { size: 34 + i * 8, color: CSS.paper, font: this.ctx.fonts.display, stroke: 0.2 }).setOrigin(0.5).setDepth(1440).setAlpha(0);
      this.tweens.add({ targets: z, x: z.x + f.facing * (18 + i * 14), y: z.y - 60 - i * 30, alpha: { from: 1, to: 0 }, delay: 200 + i * 420, duration: 1100, onComplete: () => z.destroy() });
    }
  }

  private lookAt(x: number, y: number, ms: number, zoom: number) {
    const f = this.frame;
    const cam = this.cameras.main;
    const z = (f.kind === "full" ? 1 : f.zoom) * zoom;
    const vw = f.width / z;
    const vh = f.height / z;
    const minTop = f.kind === "tall" ? Math.max(-WALL_EXT, this.ceilingY) : 0;
    const maxBottom = f.kind === "tall" ? LIP + f.deck / z : H;
    const shift = f.kind === "full" ? 0 : (f.hud - f.deck) / 2 / z;
    const cx = vw >= W ? W / 2 : Phaser.Math.Clamp(x, vw / 2, W - vw / 2);
    const cy = Phaser.Math.Clamp(y - shift, minTop + vh / 2, Math.max(minTop + vh / 2, maxBottom - vh / 2));
    if (this.ctx.reducedMotion) {
      cam.setZoom(z).centerOn(cx, cy);
      return;
    }
    cam.pan(cx, cy, ms, "Sine.easeInOut", true);
    cam.zoomTo(z, ms, "Sine.easeInOut", true);
  }

  private closeUpPose(w: Fighter) {
    const f = this.frame;
    const z = (f.kind === "full" ? 1 : f.zoom) * CLOSE_ZOOM[f.kind];
    const vw = f.width / z;
    const vh = f.height / z;
    const top = f.hud / z;
    const field = vh - top - f.deck / z;
    const minTop = f.kind === "tall" ? Math.max(-WALL_EXT, this.ceilingY) : 0;
    const maxBottom = f.kind === "tall" ? LIP + f.deck / z : H;
    const sy = Phaser.Math.Clamp(w.y - top - field * 0.72, minTop, Math.max(minTop, maxBottom - vh));
    const sx = vw >= W ? (W - vw) / 2 : Phaser.Math.Clamp(w.x - vw / 2, 0, W - vw);
    return { x: sx + vw / 2, y: sy + vh / 2, zoom: z };
  }

  private snapCloseUp(w: Fighter) {
    this.closeTween?.stop();
    this.closeTween = null;
    const to = this.closeUpPose(w);
    this.cameras.main.setZoom(to.zoom).centerOn(to.x, to.y);
  }

  private closeIn(w: Fighter) {
    this.closeOn = w;
    const cam = this.cameras.main;
    if (this.ctx.reducedMotion) {
      this.snapCloseUp(w);
      return;
    }
    const from = { x: cam.midPoint.x, y: cam.midPoint.y, zoom: cam.zoom };
    this.closeTween = this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: FINALE.closeMs,
      ease: "Sine.easeInOut",
      onUpdate: (tw) => {
        const k = tw.getValue() ?? 1;
        const to = this.closeUpPose(w);
        cam.setZoom(Phaser.Math.Linear(from.zoom, to.zoom, k)).centerOn(Phaser.Math.Linear(from.x, to.x, k), Phaser.Math.Linear(from.y, to.y, k));
      },
      onComplete: () => {
        this.closeTween = null;
      },
    });
  }

  private closeView(w: Fighter) {
    const f = this.frame;
    const to = this.closeUpPose(w);
    const vw = f.width / to.zoom;
    const vh = f.height / to.zoom;
    return { left: to.x - vw / 2, right: to.x + vw / 2, top: to.y - vh / 2 + f.hud / to.zoom, zoom: to.zoom };
  }

  private tossPillow(w: Fighter) {
    const view = this.closeView(w);
    const from = w.held.visible ? { x: w.held.x, y: w.held.y } : { x: w.x + w.facing * 40, y: w.top };
    const apex = { x: from.x, y: Math.max(view.top + 70 / view.zoom + 40, from.y - 280) };
    w.tossed = true;
    this.sfx("whoosh", 0.8);
    if (this.ctx.reducedMotion) {
      this.featherRain(apex.x, apex.y, w.y);
      return;
    }
    const pillow = this.add.image(from.x, from.y, "pillow").setScale(w.held.scaleX).setTint(KID_INFO[w.kid].tint).setAngle(w.held.angle).setDepth(1399);
    this.tweens.add({
      targets: pillow,
      y: apex.y,
      angle: pillow.angle + 540,
      duration: 460,
      ease: "Quad.easeOut",
      onComplete: () => {
        this.sfx("hit", 1);
        this.word(this.text.hitWords[0], apex.x, apex.y - 70, CSS.sun, 44);
        this.tweens.add({ targets: pillow, scale: pillow.scale * 1.6, alpha: 0, duration: 140, onComplete: () => pillow.destroy() });
        this.featherRain(apex.x, apex.y, w.y);
      },
    });
  }

  private featherRain(x: number, y: number, floor: number) {
    const reduced = this.ctx.reducedMotion;
    const n = reduced ? 5 : FINALE.feathers;
    for (let i = 0; i < n; i += 1) {
      const img = this.add.image(x, y, "feather").setDepth(1400).setScale(Phaser.Math.FloatBetween(0.6, 1)).setAngle(Phaser.Math.Between(0, 360));
      const a = (i / n) * Math.PI * 2 + Phaser.Math.FloatBetween(-0.2, 0.2);
      const d = Phaser.Math.FloatBetween(80, 260);
      const bx = x + Math.cos(a) * d;
      const by = y + Math.sin(a) * d * 0.55;
      if (reduced) {
        img.setPosition(bx, by);
        this.tweens.add({ targets: img, alpha: 0, delay: 900, duration: 500, onComplete: () => img.destroy() });
        continue;
      }
      const land = floor + Phaser.Math.Between(-70, 30);
      const fall = Phaser.Math.Between(2300, 3300);
      const amp = Phaser.Math.Between(22, 46);
      const period = Phaser.Math.Between(700, 1050);
      const phase = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const tilt = img.angle;
      this.tweens.add({ targets: img, x: bx, y: by, duration: 320, ease: "Quad.easeOut" });
      this.tweens.addCounter({
        from: 0,
        to: 1,
        delay: 320,
        duration: fall,
        onUpdate: (tw) => {
          const k = tw.getValue() ?? 1;
          const s = Math.sin(phase + ((k * fall) / period) * Math.PI * 2);
          img.setPosition(bx + s * amp, Phaser.Math.Linear(by, land, k)).setAngle(tilt + s * 35).setAlpha(k > 0.8 ? (1 - k) / 0.2 : 1);
        },
        onComplete: () => img.destroy(),
      });
    }
  }

  private finaleLine(w: Fighter, line: string, hold = FINALE.lineHold, pose: "react" | "hush" = "react") {
    w.boast(pose);
    this.sfx(pose === "hush" ? "shush" : "giggle", 0.6);
    const view = this.closeView(w);
    const f = this.frame;
    const k = (f.kind === "full" ? LINE_FONT.full : LINE_FONT.compact * f.unit) / BALLOON_FONT / view.zoom;
    const label = cartoonText(this, 0, 0, line, { size: BALLOON_FONT, color: CSS.ink, font: this.ctx.fonts.display, stroke: 0, shadow: false, align: "center" }).setOrigin(0.5);
    const bw = label.width + 44;
    const bh = label.height + 24;
    const tail = 30;
    const pad = 16 / view.zoom;
    const cx = Phaser.Math.Clamp(w.x, view.left + pad + (bw / 2) * k, view.right - pad - (bw / 2) * k);
    const cy = Math.max(view.top + pad + (bh / 2) * k, w.top - 10 - (bh / 2 + tail) * k);
    const g = this.add.graphics();
    speechBalloon(g, -bw / 2, -bh / 2, bw, bh, { x: (w.x - cx) / k, y: (w.top - 6 - cy) / k });
    const box = this.add.container(cx, cy, [g, label]).setDepth(1500);
    this.ctx.onEvent({ type: "announce", message: `${KID_INFO[w.kid].name}: ${line.replace(/\n/g, " ")}` });
    if (this.ctx.reducedMotion) {
      box.setScale(k);
      this.tweens.add({ targets: box, alpha: 0, delay: hold, duration: 220, onComplete: () => box.destroy() });
      return;
    }
    box.setScale(k * 0.5).setAlpha(0);
    this.tweens.add({ targets: box, scale: k, alpha: 1, duration: 200, ease: "Back.easeOut" });
    this.tweens.add({ targets: box, alpha: 0, y: cy - 12 / view.zoom, delay: hold, duration: 240, onComplete: () => box.destroy() });
  }

  private liftWinner(w: Fighter) {
    let floor = -Infinity;
    for (const f of this.fighters) {
      if (f.alive || f === w || Math.abs(f.x - w.x) > 120 || f.y <= w.y || f.y - w.y > 150) continue;
      floor = Math.max(floor, f.y + 3);
    }
    w.depthFloor = floor;
  }

  private celebrateCamera(winner: Fighter) {
    const cam = this.cameras.main;
    const f = this.frame;
    if (f.kind === "full") {
      const hw = W / CHEER_ZOOM / 2;
      const hh = H / CHEER_ZOOM / 2;
      cam.pan(Phaser.Math.Clamp(winner.x, hw, W - hw), Phaser.Math.Clamp(winner.y - 150, hh, H - hh), 900, "Sine.easeInOut");
      cam.zoomTo(CHEER_ZOOM, 900, "Sine.easeInOut");
      return;
    }
    const z = f.zoom * 1.12;
    const vw = f.width / z;
    const vh = f.height / z;
    const shift = (f.height / 2 - (f.hud + f.height - f.deck) / 2) / z;
    const minTop = f.kind === "tall" ? Math.max(-WALL_EXT, this.ceilingY) : 0;
    const maxBottom = f.kind === "tall" ? LIP + f.deck / z : H;
    const cx = vw >= W ? W / 2 : Phaser.Math.Clamp(winner.x, vw / 2, W - vw / 2);
    const cy = Phaser.Math.Clamp(winner.y - 130 + shift, minTop + vh / 2, Math.max(minTop + vh / 2, maxBottom - vh / 2));
    cam.pan(cx, cy, 900, "Sine.easeInOut");
    cam.zoomTo(z, 900, "Sine.easeInOut");
  }

  settle() {
    this.sendResult();
  }

  private sendResult() {
    const result = this.pending;
    if (!result) return;
    this.pending = null;
    this.resultTimer?.remove();
    this.resultTimer = null;
    this.ctx.onEvent({ type: "finished", result });
  }

  private press(skip: boolean) {
    const now = this.time.now;
    const calm = now - this.lastInputAt >= SKIP_CALM;
    this.lastInputAt = now;
    if (skip && calm && this.mode === "over") this.skipCelebration();
  }

  private skipCelebration() {
    if (!this.pending || this.time.now - this.endAt < SKIP_AFTER) return;
    this.sendResult();
  }

  private plopOn(f: Fighter) {
    const reduced = this.ctx.reducedMotion;
    const x = f.x + 6;
    const y = f.y - 46;
    const img = this.add.image(x, reduced ? y : y - 420, "pillow").setScale(0.56).setTint(0xb8aec8).setDepth(f.y + 2).setAngle(-20);
    const land = () => {
      this.sfx("plop", 0.7);
      this.feathers(x, y, 5, 50);
      if (reduced) return;
      img.setScale(0.7, 0.42);
      this.tweens.add({ targets: img, scaleX: 0.58, scaleY: 0.5, duration: 260, ease: "Back.easeOut" });
      this.tweens.add({ targets: f.sprite, angle: { from: -7, to: 7 }, duration: 110, yoyo: true, repeat: 3, onComplete: () => f.sprite.setAngle(0) });
    };
    if (reduced) {
      land();
      return;
    }
    this.tweens.add({ targets: img, y, angle: 12, duration: 340, ease: "Quad.easeIn", onComplete: land });
  }

  private starBurst() {
    if (this.ctx.reducedMotion || !this.uiCam) return;
    this.buildingHud = true;
    const f = this.frame;
    const u = f.kind === "full" ? 1 : f.unit / 2.4;
    const cx = f.width / 2;
    const cy = f.kind === "full" ? 175 : f.hud + 70 * f.unit;
    for (let i = 0; i < 7; i += 1) {
      const a = -Math.PI + (i / 6) * Math.PI;
      const star = this.add.image(cx, cy, "star").setDepth(2009).setScale(0.4 * u);
      this.tweens.add({
        targets: star,
        x: cx + Math.cos(a) * Phaser.Math.Between(330, 470) * Math.min(u, (f.width * 0.42) / 470),
        y: cy + (Math.sin(a) * Phaser.Math.Between(110, 170) + 30) * u,
        scale: Phaser.Math.FloatBetween(1, 1.5) * u,
        angle: Phaser.Math.Between(-180, 180),
        duration: 520,
        ease: "Back.easeOut",
      });
      this.tweens.add({ targets: star, alpha: 0, delay: 1300, duration: 400, onComplete: () => star.destroy() });
    }
    this.buildingHud = false;
  }

  private confetti(x: number, y: number) {
    const colors = [HEX.tomato, HEX.sun, HEX.mint, HEX.sky, HEX.bubblegum, 0x8a6fd6];
    for (let i = 0; i < 40; i += 1) {
      const c = this.add.image(x + Phaser.Math.Between(-60, 60), y, "confetti").setTint(colors[i % colors.length]).setDepth(1460).setAngle(Phaser.Math.Between(0, 180));
      this.tweens.add({
        targets: c,
        x: c.x + Phaser.Math.Between(-420, 420),
        y: y + Phaser.Math.Between(120, 420),
        angle: c.angle + Phaser.Math.Between(180, 720),
        alpha: { from: 1, to: 0 },
        duration: Phaser.Math.Between(1200, 2000),
        ease: "Quad.easeOut",
      });
    }
    this.feathers(x, y + 120, 16, 220);
  }
}
