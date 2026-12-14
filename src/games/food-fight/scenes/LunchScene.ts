import * as Phaser from "phaser";
import type { GameHostContext, GameResult, ResultTelemetry } from "@/games/types";
import { ACCIDENT, AMMO_MAX, CATCH, IMPACT, COUNTDOWN_MS, AMMO_SPOTS, DECO, DUCK_ZONE, EVENTS, FOOD_EFFECTS, FOOD_STAINS, H, HABITS, LESSON_ROUNDS, LIVES, LOB, COOK, LUNCH_LADY, MENU_BOARD, MILA, OPENING_ORDER, OUR_TABLE, PHASES, RELOAD_MS, RESPITE, ROUND_MS, RIVAL_KINDS, RIVAL_LOOKS, SCORE, SLOTS, STAINS, TABLE_PROPS, THROW_GAP_MS, TRAY_RUSH, W, type Food, type Phase, type RivalKind, type RunningOrder } from "../config";
import { todayMenu, type DayMenu } from "../menu";
import { HELP, drawOrder, nextHelp, puddingFlight, startingHelp } from "../help";
import { getGameRecord } from "@/lib/progress/store";
import { freshFeats, settleChallenges, type RoundFeats } from "../challenges";
import { challengeGoals, COPY, type FoodFightCopy } from "../copy";
import { LANDSCAPE_FRAME, SCENERY, frameFor, frameX, landscapeX, landscapeY, rowShift, walkScale, wallSplat, type Frame } from "../layout";
import { LUNCH_SFX, type LunchSfx } from "../sounds";
import { LunchMusic, type LunchMood } from "../music";
import { loadSave, writeSave, type LessonId } from "../save";
import { Bubble } from "../../kit/ui";
import { insetsOf } from "../../kit/insets";
import { coarsePointer } from "../../kit/touch";
import { eachKeyOnce } from "../../kit/keys";
import { HAT_ORIGIN, KidRig, kidHand, wearHat, wearKid, type Squash } from "../kids";
import { Cook, LunchLady, Rival, type Reaction } from "./actors";
import { LunchHud } from "./hud";
import { hasArt, loadLateArt } from "./BootScene";
import { Ambience } from "./ambience";
import { PopWords, type HeadlineTone } from "@/games/kit/fx";
import { CSS, HEX } from "@/games/kit/colors";

type Mode = "attract" | "tutorial" | "playing" | "ending" | "over";
type Pt = { x: number; y: number };
type Pose = "idle" | "throw" | "splat" | "cheer";
type MilaFace = "peek" | "shout" | "cheer";

type Projectile = {
  img: Phaser.GameObjects.Image;
  t0: number;
  dur: number;
  from: Pt;
  ctrl: Pt;
  to: Pt;
  spin: number;
  scaleFrom: number;
  scaleTo: number;
  onArrive: () => void;
  ring?: Phaser.GameObjects.Image;
  thrower?: Rival;
  lesson?: boolean;
  lob?: boolean;
};

type Target = { kind: "rival"; rival: Rival } | { kind: "lunchLady" } | { kind: "point"; x: number; y: number };

type Wipe = { stage: "wait" | "go" | "rub" | "back"; at: number; x: number };

type Peel = { img: Phaser.GameObjects.Image; dx: number; landed: boolean; armed: boolean };

function bezier(a: Pt, c: Pt, b: Pt, k: number): Pt {
  const u = 1 - k;
  return { x: u * u * a.x + 2 * u * k * c.x + k * k * b.x, y: u * u * a.y + 2 * u * k * c.y + k * k * b.y };
}

type Gloat = Extract<Reaction, "taunt" | "cheer" | "laugh">;
const PERSONALITY: Record<RivalKind, [Gloat, Gloat]> = { cap: ["taunt", "laugh"], speedy: ["cheer", "taunt"], big: ["laugh", "cheer"] };
const BALLOON = { x: 10, y: -240, depth: 13.5, left: 240, pad: 48, gap: 8, phone: 1.25 };
const WORD_REPEAT = { ms: 500, reach: 140 };
const TOSS = { ms: 260, arc: 200, lift: 24, poseMs: 150 };
const PHEW_MS = 650;
const CHAT_GAP_MS = 4500;
const SPLAT = { popMs: 70, holdMs: 90, slideMs: 280, drop: 190, calmMs: 160 };
const WIPE = { wait: 430, go: 230, rub: 480, back: 260, x: 480, hop: 26, sway: 9, tilt: 2.4, beat: 120, retry: 160, calm: 900 };
const BRAWL_RAIN = { gap: [140, 240], ms: [520, 760], arc: 240, depth: 2.4 };
const DECO_THROW: Squash[] = [[0.94, 1.07, 70, "Quad.easeOut"], [1.05, 0.96, 90, "Quad.easeIn"], [1, 1, 170, "Back.easeOut"]];
const DECO_DUCK: Squash[] = [[1.08, 0.9, 70, "Quad.easeOut"], [1, 1, 160, "Back.easeOut"]];
const DECO_RISE: Squash[] = [[0.95, 1.06, 90, "Quad.easeOut"], [1, 1, 170, "Back.easeOut"]];
const DECO_PHEW: Squash[] = [[1.05, 0.93, 60, "Quad.easeOut"], [1, 1, 200, "Back.easeOut"]];
const DECO_HIT: Squash[] = [[1.1, 0.88, 60, "Quad.easeOut"], [0.96, 1.04, 120, "Sine.easeOut"], [1, 1, 200, "Back.easeOut"]];
const DECO_CHEER: Squash[] = [[0.92, 1.1, 120, "Quad.easeOut"], [1.04, 0.97, 120, "Quad.easeIn"], [1, 1, 200, "Back.easeOut"]];
const MILA_HOP: Squash[] = [[0.93, 1.09, 100, "Quad.easeOut"], [1.03, 0.97, 90, "Quad.easeIn"], [1, 1, 160, "Back.easeOut"]];
const MILA_START: Squash[] = [[1.04, 0.95, 70, "Quad.easeOut"], [1, 1, 150, "Back.easeOut"]];
const MILA_TOSS: Squash[] = [[0.97, 1.04, 70, "Quad.easeOut"], [1, 1, 120, "Sine.easeOut"]];
const MILA_DUCK: Squash[] = [[1.06, 0.92, 80, "Quad.easeOut"], [1, 1, 170, "Back.easeOut"]];
const MILA_RISE: Squash[] = [[0.96, 1.05, 100, "Quad.easeOut"], [1, 1, 180, "Back.easeOut"]];

function tutorialSeen() {
  return loadSave().tutorialDone;
}

function rememberTutorial() {
  writeSave({ tutorialDone: true });
}

export class LunchScene extends Phaser.Scene {
  private ctx!: GameHostContext;
  private copy!: FoodFightCopy;
  private mode: Mode = "attract";
  private t = 0;
  private roundStart = 0;
  private roundT = 0;
  private lives = LIVES;
  private ammo: Food[] = [];
  private ammoImgs: Phaser.GameObjects.Image[] = [];
  private reloadAcc = 0;
  private ducking = false;
  private duckPointer: number | null = null;
  private keys!: Record<"down" | "s" | "shift", Phaser.Input.Keyboard.Key>;
  private invulnerableUntil = 0;
  private throwReadyAt = 0;
  private hitScore = 0;
  private comboScore = 0;
  private lunchLadyPenalty = 0;
  private hits = 0;
  private streak = 0;
  private bestStreak = 0;
  private hitsTaken = 0;
  private incoming = 0;
  private rivals: Rival[] = [];
  private lunchLady!: LunchLady;
  private lunchLadyIndex = 0;
  private ladyWasActive = false;
  private cook!: Cook;
  private cookIndex = 0;
  private cookTook = 0;
  private confiscated = 0;
  private ladyGoneAt = -Infinity;
  private nextSpawnAt = 0;
  private projectiles: Projectile[] = [];
  private decals: Phaser.GameObjects.Image[] = [];
  private deco!: Phaser.GameObjects.Image;
  private mila!: Phaser.GameObjects.Image;
  private poseUntil = 0;
  private milaUntil = 0;
  private ambience!: Ambience;
  private brawlRainAt = 0;
  private decoRig!: KidRig;
  private milaRig!: KidRig;
  private milaFace: MilaFace = "peek";
  private landing = new Map<number, Phaser.GameObjects.Image>();
  private tossUntil = 0;
  private phewUntil = 0;
  private hiding = 0;
  private holdFire = 0;
  private lobLandsAt = 0;
  private idleLobs = 0;
  private lobShot: Projectile | null = null;
  private lobSpot!: Phaser.GameObjects.Graphics;
  private lobWarned = false;
  private accidents = 0;
  private secondFrom: Rival | null = null;
  private encore: { look: number; at: number; not: Rival } | null = null;
  private hat!: Phaser.GameObjects.Image;
  private wipe: Wipe | null = null;
  private messy = false;
  private napkinInHand = false;
  private lastHit = "clean";
  private roseAt = -Infinity;
  private report: ResultTelemetry | null = null;
  private quietUntil = 0;
  private order: RunningOrder = OPENING_ORDER;
  private respiteUntil = 0;
  private overlay!: Phaser.GameObjects.Image;
  private bubble!: Bubble;
  private hud!: LunchHud;
  private words!: PopWords;
  private clockHands!: Phaser.GameObjects.Graphics;
  private bell!: Phaser.GameObjects.Image;
  private tutorial: "throw" | "duck" | "catch" | null = null;
  private tutorialRival: Rival | null = null;
  private lastSaid = new Map<string, number>();
  private lastSecond = -1;
  private warnedLast = false;
  private keyboardUsed = false;
  private highScore = 0;
  private trayIntroduced = false;
  private trayHinted = false;
  private interrupts = 0;
  private interruptScore = 0;
  private throws = 0;
  private brawlDone = false;
  private brawlUntil = 0;
  private brawlNext = 0;
  private brawlFillAt = 0;
  private milaPriorityUntil = 0;
  private lastLaughAt = -Infinity;
  private frame: Frame = LANDSCAPE_FRAME;
  private frozenUntil = 0;
  private catchLockUntil = 0;
  private slowScale = 1;
  private slowShot: Projectile | null = null;
  private catchLesson = false;
  private flightScale = 1;
  private help = 0;
  private tables: Phaser.GameObjects.Image[] = [];
  private rowMasks = new Map<number, Phaser.GameObjects.Graphics>();
  private peels = new Map<number, Peel>();
  private ladyStop = 0;
  private ladyWasPaused = false;
  private taught = new Set<LessonId>();
  private topStrip!: Phaser.GameObjects.Image;
  private extension!: Phaser.GameObjects.Graphics;
  private clock!: Phaser.GameObjects.Image;
  private ourTable!: Phaser.GameObjects.Image;
  private ourMaskShape!: Phaser.GameObjects.Graphics;
  private props: Phaser.GameObjects.Image[] = [];
  private napkins: Phaser.GameObjects.Image[] = [];
  private music!: LunchMusic;
  private menu: DayMenu = todayMenu();
  private rushTold = false;
  private earlySaidAt = -Infinity;
  private escapedAt = new Map<Rival, number>();
  private recentWords = new Map<string, Pt & { t: number }>();
  private duckZone!: Phaser.GameObjects.Zone;
  private menuParts: (Phaser.GameObjects.Text | Phaser.GameObjects.Graphics)[] = [];
  private menuDim?: Phaser.Time.TimerEvent;
  private touch = false;
  private feats: RoundFeats = freshFeats();
  private napkinsFound = 0;
  private duckTries = 0;

  constructor() {
    super("lunch");
  }

  init() {
    this.mode = "attract";
    this.t = 0;
    this.roundStart = 0;
    this.roundT = 0;
    this.lives = LIVES;
    this.ammo = [];
    this.ammoImgs = [];
    this.reloadAcc = 0;
    this.ducking = false;
    this.duckPointer = null;
    this.invulnerableUntil = 0;
    this.throwReadyAt = 0;
    this.hitScore = 0;
    this.comboScore = 0;
    this.lunchLadyPenalty = 0;
    this.hits = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.hitsTaken = 0;
    this.incoming = 0;
    this.rivals = [];
    this.lunchLadyIndex = 0;
    this.ladyWasActive = false;
    this.ladyGoneAt = -Infinity;
    this.cookIndex = 0;
    this.cookTook = 0;
    this.confiscated = 0;
    this.nextSpawnAt = 0;
    this.projectiles = [];
    this.decals = [];
    this.poseUntil = 0;
    this.milaUntil = 0;
    this.milaFace = "peek";
    this.landing = new Map();
    this.tossUntil = 0;
    this.phewUntil = 0;
    this.tutorial = null;
    this.tutorialRival = null;
    this.lastSaid = new Map();
    this.lastSecond = -1;
    this.warnedLast = false;
    this.keyboardUsed = false;
    this.trayIntroduced = false;
    this.trayHinted = false;
    this.interrupts = 0;
    this.interruptScore = 0;
    this.throws = 0;
    this.brawlDone = false;
    this.brawlUntil = 0;
    this.brawlNext = 0;
    this.brawlFillAt = 0;
    this.milaPriorityUntil = 0;
    this.lastLaughAt = -Infinity;
    this.tables = [];
    this.rowMasks = new Map();
    this.props = [];
    this.napkins = [];
    this.menuParts = [];
    this.menuDim = undefined;
    this.peels = new Map();
    this.taught = new Set();
    this.ladyStop = 0;
    this.ladyWasPaused = false;
    this.frame = LANDSCAPE_FRAME;
    this.frozenUntil = 0;
    this.catchLockUntil = 0;
    this.slowScale = 1;
    this.slowShot = null;
    this.catchLesson = false;
    this.help = 0;
    this.feats = freshFeats();
    this.napkinsFound = 0;
    this.duckTries = 0;
    this.menu = todayMenu();
    this.rushTold = false;
    this.hiding = 0;
    this.holdFire = 0;
    this.lobLandsAt = 0;
    this.idleLobs = 0;
    this.lobShot = null;
    this.lobWarned = false;
    this.accidents = 0;
    this.secondFrom = null;
    this.encore = null;
    this.wipe = null;
    this.messy = false;
    this.napkinInHand = false;
    this.lastHit = "clean";
    this.roseAt = -Infinity;
    this.report = null;
    this.quietUntil = 0;
    this.order = OPENING_ORDER;
    this.respiteUntil = 0;
    this.earlySaidAt = -Infinity;
    this.escapedAt = new Map();
    this.recentWords = new Map();
  }

  create() {
    this.ctx = this.registry.get("ctx") as GameHostContext;
    this.copy = COPY[this.ctx.locale];
    this.highScore = (this.registry.get("highScore") as number | undefined) ?? this.ctx.highScore;
    const reduced = this.ctx.reducedMotion;
    const fonts = this.ctx.fonts;
    this.touch = coarsePointer();

    this.extension = this.add.graphics().setDepth(-1);
    this.add.image(0, 0, "cafeteria-bg").setOrigin(0).setDepth(0);
    this.topStrip = this.add.image(0, 0, "cafeteria-top").setOrigin(0).setDepth(0.1);
    this.ambience = new Ambience(this, reduced);
    loadLateArt(this);
    if (!this.textures.exists("threat-ring")) {
      const g = this.make.graphics({}, false);
      g.lineStyle(10, HEX.tomato, 1);
      g.strokeCircle(64, 64, 54);
      g.lineStyle(4, HEX.paper, 0.95);
      g.strokeCircle(64, 64, 45);
      g.generateTexture("threat-ring", 128, 128);
      g.destroy();
    }
    if (!this.textures.exists("lob-ring")) {
      const g = this.make.graphics({}, false);
      g.lineStyle(10, HEX.sky, 1);
      g.strokeCircle(64, 64, 54);
      g.lineStyle(4, HEX.paper, 0.95);
      g.strokeCircle(64, 64, 45);
      g.generateTexture("lob-ring", 128, 128);
      g.destroy();
    }
    if (!this.textures.exists("catch-ring")) {
      const g = this.make.graphics({}, false);
      g.lineStyle(10, HEX.lime, 1);
      g.strokeCircle(64, 64, 54);
      g.lineStyle(4, HEX.paper, 0.95);
      g.strokeCircle(64, 64, 45);
      g.generateTexture("catch-ring", 128, 128);
      g.destroy();
    }
    const scenery = SCENERY.landscape;
    this.clock = this.add.image(scenery.clock.x, scenery.clock.y, "clock").setScale(0.72).setDepth(1);
    this.clockHands = this.add.graphics().setDepth(1.1);
    this.bell = this.add.image(scenery.bell.x, scenery.bell.y, "bell").setOrigin(0.5, 0.1).setScale(0.72).setDepth(1);

    this.lunchLady = new LunchLady(this, reduced);
    this.cook = new Cook(this, reduced);

    const masks = new Map<number, Phaser.Display.Masks.GeometryMask>();
    for (const slot of SLOTS) {
      const back = slot.row === "back";
      if (!masks.has(slot.maskBottom)) {
        const shape = this.make.graphics({}, false).fillRect(-W, -H, W * 3, H + slot.maskBottom);
        this.rowMasks.set(slot.maskBottom, shape);
        masks.set(slot.maskBottom, shape.createGeometryMask());
      }
      const table = this.add
        .image(slot.x, slot.tableY, "rival-table")
        .setOrigin(0.5, 0)
        .setScale(back ? 0.7 : 0.95)
        .setDepth(back ? 4 : 7);
      this.tables.push(table);
      this.rivals.push(new Rival(this, slot, table, masks.get(slot.maskBottom)!, fonts, reduced));
    }
    this.buildMenu();

    this.ourMaskShape = this.make.graphics({}, false).fillRect(-W, -H, W * 3, H + 940);
    const ourMask = this.ourMaskShape.createGeometryMask();
    this.deco = wearKid(this.add.image(DECO.x, DECO.standY, "deco-idle"), "deco-idle", DECO.feet).setDepth(9).setMask(ourMask);
    this.mila = wearKid(this.add.image(MILA.x, MILA.y, "mila-peek"), "mila-peek", MILA.feet).setDepth(10).setMask(ourMask);
    this.decoRig = new KidRig(this, this.deco, reduced, 1150);
    this.milaRig = new KidRig(this, this.mila, reduced, 1350);
    this.decoRig.breathe();
    this.milaRig.breathe();
    this.hat = this.add.image(0, 0, "pudding-hat").setOrigin(HAT_ORIGIN.x, HAT_ORIGIN.y).setDepth(9.1).setMask(ourMask).setVisible(false);
    this.ourTable = this.add.image(OUR_TABLE.x, OUR_TABLE.y, "our-table").setOrigin(0.5, 0).setDepth(11);
    this.duckZone = this.add.zone(0, 0, DUCK_ZONE.width, 100).setOrigin(0).setDepth(11).setInteractive();
    this.buildTableProps();
    for (const spot of AMMO_SPOTS) {
      this.ammoImgs.push(this.add.image(spot.x, spot.y, "sandwich").setOrigin(0.5, 1).setScale(0.62).setDepth(12).setVisible(false));
    }
    for (let i = 0; i < AMMO_MAX; i += 1) this.ammo.push(this.randomFood());
    this.refreshAmmo(false);

    this.lobSpot = this.add.graphics().setDepth(11.7);
    this.overlay = this.add.image(380, 560, "splat-screen").setDepth(25).setScale(1.7).setVisible(false);
    this.bubble = new Bubble(this, fonts, "right", 32, BALLOON.depth);

    this.hud = new LunchHud(this, fonts, reduced, this.ctx.locale);
    this.words = new PopWords(this, fonts.display, reduced);
    this.hud.setRecord(this.highScore);
    this.hud.setLives(this.lives);
    this.hud.setScore(0);
    this.hud.setTimer(ROUND_MS, ROUND_MS, false);

    this.setupInput();
    this.music = new LunchMusic();
    const holdMusic = () => this.music.hold();
    const releaseMusic = () => this.music.release();
    this.events.on(Phaser.Scenes.Events.PAUSE, holdMusic);
    this.events.on(Phaser.Scenes.Events.RESUME, releaseMusic);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.PAUSE, holdMusic);
      this.events.off(Phaser.Scenes.Events.RESUME, releaseMusic);
    });
    const stopMusic = () => this.music.destroy();
    this.events.once(Phaser.Scenes.Events.DESTROY, stopMusic);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      stopMusic();
      this.events.off(Phaser.Scenes.Events.DESTROY, stopMusic);
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.mode === "playing" && this.lives === 1) this.settleHelp(false);
    });
    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize, this));
    this.onResize();
    const releaseDuck = () => {
      this.duckPointer = null;
    };
    this.events.on(Phaser.Scenes.Events.RESUME, releaseDuck);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.RESUME, releaseDuck));

    if (!this.registry.get("readySent")) {
      this.registry.set("readySent", true);
      this.ctx.onReady();
    }
    if (this.registry.get("autostart")) {
      this.registry.set("autostart", false);
      this.begin();
    }
  }

  begin() {
    if (this.mode !== "attract") return;
    if (this.registry.get("tutorialDone") || tutorialSeen()) this.countdown();
    else this.startTutorial();
  }

  setHighScore(value: number) {
    this.highScore = value;
    this.hud?.setRecord(value);
  }

  insight(): ResultTelemetry | null {
    if (this.mode === "attract") return null;
    if (this.tutorial) return { phase: `lesson-${this.tutorial}` };
    return { phase: `${this.brawlUntil ? "in" : this.brawlDone ? "after" : "before"}-brawl:${this.lastHit}` };
  }

  private onResize() {
    const parent = this.scale.parentSize;
    const game = this.scale.gameSize;
    const frame = parent.width > 0 && parent.height > 0 ? frameFor(parent.width, parent.height, insetsOf(this.ctx.parent)) : frameFor(game.width, game.height);
    const center = frame.kind === "portrait" ? Phaser.Scale.CENTER_HORIZONTALLY : Phaser.Scale.CENTER_BOTH;
    if (this.scale.autoCenter !== center) {
      this.scale.autoCenter = center;
      this.scale.updateCenter();
    }
    if (frame.width !== game.width || frame.height !== game.height) {
      this.game.canvas.style.margin = "0px";
      this.scale.setGameSize(frame.width, frame.height);
      return;
    }
    this.applyLayout(frame);
  }

  private applyLayout(frame: Frame) {
    const previous = this.frame;
    if (previous.kind !== frame.kind) this.bubble.hide();
    if (previous.kind !== frame.kind || previous.drop !== frame.drop || previous.front !== frame.front || previous.back !== frame.back) this.clearStains();
    this.frame = frame;
    const portrait = frame.kind === "portrait";
    const dy = frame.drop;
    this.cameras.main.setScroll(0, frame.top);
    this.ourMaskShape.setY(dy);
    this.ourTable.setY(OUR_TABLE.y + dy);
    const zoneTop = OUR_TABLE.y + DUCK_ZONE.below + dy;
    const zoneHeight = Math.max(100, frame.top + (portrait ? frame.height : H) - zoneTop);
    this.duckZone.setPosition(0, zoneTop).setSize(DUCK_ZONE.width, zoneHeight);
    this.duckZone.input?.hitArea.setTo(0, 0, DUCK_ZONE.width, zoneHeight);
    this.props.forEach((img) => img.setY(TABLE_PROPS.y + dy));
    this.napkins.forEach((img) => img.visible && img.getData("seated") && img.setY(TABLE_PROPS.y - 20 + dy));
    this.ammoImgs.forEach((img, i) => img.setY(this.ammoY(i)));
    this.overlay.setY(560 + dy);
    this.cook.setBaseY(COOK.y + dy);
    if (this.mode !== "ending" && this.mode !== "over") {
      this.tweens.killTweensOf([this.deco, this.mila]);
      this.deco.setPosition(DECO.x, DECO.standY + dy + (this.ducking ? DECO.duckDrop : 0)).setAngle(0);
      this.mila.setY(MILA.y + dy + (this.ducking ? MILA.duckDrop : 0));
      this.decoRig.breathe();
      this.milaRig.breathe();
    } else {
      this.deco.setY(this.deco.y + dy - previous.drop);
      this.mila.setY(this.mila.y + dy - previous.drop);
    }
    this.lunchLady.setBaseY(LUNCH_LADY.y + frame.back);
    this.lunchLady.retarget(frameX(frame, landscapeX(previous, this.lunchLady.img.x)), frameX(frame, LUNCH_LADY.exitX), walkScale(frame), this.ladyStopX(frame));
    this.topStrip.setY(frame.top > 0 ? frame.top - 40 : frame.top);
    this.ambience.setTop(this.topStrip.y);
    this.drawExtension(frame);
    const scenery = SCENERY[frame.kind];
    this.clock.setPosition(scenery.clock.x, scenery.clock.y);
    this.bell.setPosition(scenery.bell.x, scenery.bell.y);
    this.updateClock();
    for (const slot of SLOTS) this.rowMasks.get(slot.maskBottom)?.setY(rowShift(frame, slot));
    this.rivals.forEach((r, i) => {
      const x = portrait ? r.slot.portraitX : r.slot.x;
      this.tables[i].setPosition(x, r.slot.tableY + rowShift(frame, r.slot));
      r.placeAt(x, rowShift(frame, r.slot), this.t);
    });
    this.peels.forEach((peel, i) => {
      const slot = this.rivals[i].slot;
      if (peel.landed) peel.img.setPosition(this.rivals[i].x + peel.dx, peel.img.y + rowShift(frame, slot) - rowShift(previous, slot));
    });
    if (this.tutorialRival) {
      const face = this.tutorialRival.face();
      this.hud.movePointer(face.x, face.y);
    }
    this.hud.layout({ frame, perCss: this.scale.displayScale.x, slotX: this.rivals.map((r) => r.x), slotY: this.rivals.map((r) => r.tableY) });
    const bubbleScale = portrait ? Math.max(this.hud.uiScale, Math.min(BALLOON.phone, this.scale.displayScale.x * 0.5)) : Math.min(this.hud.uiScale, 1.5);
    this.bubble.setBaseScale(bubbleScale);
    this.bubble.setBounds(portrait ? BALLOON.left : 0, frame.width);
    this.bubble.setWrap(portrait ? (frame.width - 24 - BALLOON.left) / bubbleScale - BALLOON.pad : null, portrait);
  }

  private buildMenu() {
    const m = this.copy.menu;
    const chalk = (x: number, y: number, text: string, size: number, alpha: number) => {
      const t = this.add.text(x, y, text, { fontFamily: this.ctx.fonts.hand, fontSize: `${size}px`, color: "#e8f5ee" }).setAlpha(alpha).setDepth(0.5).setData("alpha", alpha);
      this.menuParts.push(t);
      return t;
    };
    chalk(MENU_BOARD.titleX, MENU_BOARD.titleY, m.title, 34, 0.9).setOrigin(0.5).setAngle(-1.5);
    chalk(MENU_BOARD.specialX, MENU_BOARD.specialY, m.specials[this.menu.id], 28, 0.88).setOrigin(0, 0.5).setAngle(-2);
    const dots = this.add.graphics().setDepth(0.5).fillStyle(0xe8f5ee, 0.5).setData("alpha", 1);
    this.menuParts.push(dots);
    m.prices.forEach(([item, price], i) => {
      const y = MENU_BOARD.rowY + i * MENU_BOARD.rowGap;
      const a = chalk(MENU_BOARD.left, y, item, 25, 0.85).setOrigin(0, 0.5);
      const b = chalk(MENU_BOARD.right, y, price, 25, 0.85).setOrigin(1, 0.5);
      for (let x = a.x + a.width + 10; x < b.x - b.width - 8; x += 12) dots.fillCircle(x, y + 7, 1.8);
    });
  }

  private flash(text: string, color: string, hold: number, sub = "", tone: HeadlineTone = "alert", exit: "fade" | "burst" = "fade") {
    this.hud.flash(text, color, hold, sub, tone, exit);
    if (this.frame.kind !== "landscape" || !this.menuParts.length) return;
    this.dimMenu(true);
    this.menuDim?.remove();
    this.menuDim = this.time.delayedCall(hold + 250, () => this.dimMenu(false));
  }

  private dimMenu(on: boolean) {
    this.tweens.killTweensOf(this.menuParts);
    for (const part of this.menuParts) {
      const alpha = (part.getData("alpha") as number) * (on ? 0.18 : 1);
      if (this.ctx.reducedMotion) part.setAlpha(alpha);
      else this.tweens.add({ targets: part, alpha, duration: on ? 120 : 260 });
    }
  }

  private buildTableProps() {
    const y = TABLE_PROPS.y;
    this.props.push(
      this.add.image(TABLE_PROPS.juice.x, y, "juice").setOrigin(0.5, 1).setScale(TABLE_PROPS.juice.scale).setDepth(11.4),
      this.add.image(TABLE_PROPS.plates.x, y + 2, "plates").setOrigin(0.5, 1).setScale(TABLE_PROPS.plates.scale).setDepth(11.5),
      this.add.image(TABLE_PROPS.holder.x, y, "napkin-holder").setOrigin(0.5, 1).setScale(TABLE_PROPS.holder.scale).setDepth(11.5),
    );
    TABLE_PROPS.napkins.forEach((x, i) => {
      this.napkins.push(this.add.image(x, y - 20, "napkin").setOrigin(0.5, 1).setScale(0.62).setAngle(-16 + i * 14).setDepth(11.3).setData("seated", true));
    });
  }

  private restoreNapkin(i: number) {
    const n = this.napkins[i];
    if (!n || n.getData("seated")) return;
    this.tweens.killTweensOf(n);
    n.setData("seated", true).setVisible(true).setAlpha(1).setPosition(TABLE_PROPS.napkins[i], TABLE_PROPS.y - 20 + this.frame.drop).setAngle(-16 + i * 14);
    if (this.ctx.reducedMotion) {
      n.setScale(0.62);
      return;
    }
    n.setScale(0.1);
    this.tweens.add({ targets: n, scale: 0.62, duration: 220, ease: "Back.easeOut" });
  }

  private takeNapkin() {
    this.napkins.forEach((n, i) => {
      if (i < this.lives || !n.getData("seated")) return;
      n.setData("seated", false);
      this.tweens.killTweensOf(n);
      if (this.ctx.reducedMotion) n.setVisible(false);
      else this.tweens.add({ targets: n, x: n.x + 40, y: n.y - 110, angle: 0, duration: WIPE.go * 0.5, ease: "Quad.easeOut", onComplete: () => n.setVisible(false) });
    });
  }

  private useNapkin(left: number) {
    const n = this.napkins[left];
    if (!n?.getData("seated")) return;
    n.setData("seated", false);
    if (this.ctx.reducedMotion) {
      n.setVisible(false);
      return;
    }
    this.tweens.add({
      targets: n,
      x: DECO.face.x + 40,
      y: DECO.face.y + this.frame.drop + 30,
      angle: n.angle + Phaser.Math.Between(140, 220),
      scale: 0.9,
      duration: 320,
      ease: "Quad.easeOut",
      onComplete: () => this.tweens.add({ targets: n, alpha: 0, y: n.y + 60, duration: 260, onComplete: () => n.setVisible(false) }),
    });
  }

  private drawExtension(frame: Frame) {
    const g = this.extension;
    g.clear();
    if (frame.kind !== "portrait") return;
    const bottom = frame.top + frame.height;
    if (frame.top < 0) {
      g.fillStyle(0xc8eadf, 1).fillRect(0, frame.top, frame.width, -frame.top);
      g.fillStyle(0xb9e0d3, 1);
      for (let x = 60; x < frame.width; x += 180) g.fillRect(x, frame.top, 70, -frame.top);
    }
    if (bottom > H) {
      g.fillStyle(0xe8d3a3, 1).fillRect(0, H, frame.width, bottom - H);
      g.fillStyle(0xd6bb88, 1);
      for (let row = 0; H + row * 45 < bottom; row += 1) {
        for (let x = row % 2 ? 60 : 0; x < frame.width; x += 120) g.fillRect(x, H + row * 45, 60, 45);
      }
    }
  }

  private sfx(name: LunchSfx, volume = 1, pitch = 1) {
    this.ctx.audio.play(LUNCH_SFX[name], { volume: Phaser.Math.Clamp(volume, 0.05, 1.2), pitch });
  }

  private announce(message: string, key = "", gap = 0) {
    if (key) {
      const last = this.lastSaid.get(key) ?? -100000;
      if (this.t - last < gap) return;
      this.lastSaid.set(key, this.t);
    }
    this.ctx.onEvent({ type: "announce", message });
  }

  private milaSay(text: string, ms = 1600, face: MilaFace = "shout", important = false) {
    if (!important && this.t < this.milaPriorityUntil) return false;
    if (important) this.milaPriorityUntil = this.t + ms;
    this.quietUntil = this.t + ms + CHAT_GAP_MS;
    this.milaShow(face, ms);
    this.bubble.say(text, (this.wipe ? this.mila.x : MILA.x) + BALLOON.x, this.balloonY(this.ducking), ms);
    this.parkWords();
    return true;
  }

  private parkWords(y?: number) {
    const area = this.bubble.areaAt(y);
    if (area) this.words.avoid(area, BALLOON.gap);
  }

  private milaChat(text: string, ms: number, face: MilaFace) {
    if (this.t < this.quietUntil) this.milaFeel(face, ms);
    else this.milaSay(text, ms, face);
  }

  private milaFeel(face: MilaFace, ms: number) {
    if (this.t >= this.milaPriorityUntil) this.milaShow(face, ms);
  }

  private milaTeach(id: LessonId, text: string, ms: number, face: MilaFace = "shout") {
    if (this.taught.has(id) || this.t < this.milaPriorityUntil) return;
    this.taught.add(id);
    const { heard } = loadSave();
    const times = heard[id] ?? 0;
    if (times >= LESSON_ROUNDS) return;
    writeSave({ heard: { ...heard, [id]: times + 1 } });
    this.milaSay(text, ms, face, true);
  }

  private milaShow(face: MilaFace, ms: number) {
    const changed = face !== this.milaFace;
    this.milaFace = face;
    this.dressMila();
    if (changed && !this.ducking && face !== "peek") this.milaRig.shape(face === "cheer" ? MILA_HOP : MILA_START);
    this.milaUntil = this.t + ms;
  }

  private balloonY(ducking: boolean) {
    return MILA.y + this.frame.drop + BALLOON.y + (ducking ? MILA.duckDrop : 0);
  }

  private dressMila() {
    const key = this.ducking ? (this.tossUntil ? "mila-toss" : "mila-duck") : this.napkinInHand ? "mila-wipe" : `mila-${this.milaFace}`;
    if (this.mila.texture.key !== key) wearKid(this.mila, key, MILA.feet);
  }

  private restDeco() {
    wearKid(this.deco, this.ducking ? "deco-duck" : "deco-idle", DECO.feet);
  }

  private tossSnack(i: number) {
    if (this.ctx.reducedMotion || (this.mode !== "playing" && this.mode !== "tutorial")) return;
    this.tossUntil = this.t + TOSS.poseMs;
    this.dressMila();
    this.milaRig.shape(MILA_TOSS);
    const food = this.ammo[i];
    const from = kidHand(this.mila, "mila-toss", MILA.feet, "far");
    const to = { x: this.ammoImgs[i].x, y: this.ammoY(i) - TOSS.lift };
    const scale = (food === "sandwich" || food === "banana" ? 0.62 : 0.78) * (i === this.ammo.length - 1 ? 1.25 : 1);
    const img = this.add.image(from.x, from.y, food).setDepth(12.5).setScale(scale * 0.7);
    this.landing.set(i, img);
    this.launch(img, from, to, TOSS.ms, TOSS.arc, scale, () => {
      img.destroy();
      if (this.landing.get(i) !== img) return;
      this.landing.delete(i);
      this.refreshAmmo(true);
    });
  }

  private dropLanding(i?: number) {
    const drop = i === undefined ? [...this.landing.keys()] : [i];
    for (const k of drop) {
      const img = this.landing.get(k);
      if (!img) continue;
      this.landing.delete(k);
      this.projectiles = this.projectiles.filter((p) => p.img !== img);
      img.destroy();
    }
  }

  private word(text: string, x: number, y: number, color: string, size = 50) {
    const last = this.recentWords.get(text);
    if (last && this.t - last.t < WORD_REPEAT.ms && Math.abs(last.x - x) < WORD_REPEAT.reach && Math.abs(last.y - y) < WORD_REPEAT.reach) return;
    this.recentWords.set(text, { x, y, t: this.t });
    this.words.word(text, x, this.clearOfBalloon(text, x, y, size), color, size);
  }

  private clearOfBalloon(text: string, x: number, y: number, size: number) {
    const area = this.bubble.areaAt();
    const halfW = text.length * size * 0.32;
    const halfH = size * 0.6;
    if (!area || x + halfW < area.x || x - halfW > area.x + area.w || y + halfH < area.y || y - halfH > area.y + area.h) return y;
    return area.y - halfH - BALLOON.gap;
  }

  private burst(x: number, y: number, count: number, tex = "star") {
    const n = this.ctx.reducedMotion ? Math.min(3, count) : count;
    for (let i = 0; i < n; i += 1) {
      const img = this.add.image(x, y, tex).setDepth(15).setScale(Phaser.Math.FloatBetween(0.5, 0.9));
      const a = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const d = Phaser.Math.Between(50, 130);
      this.tweens.add({
        targets: img,
        x: x + Math.cos(a) * d,
        y: y + Math.sin(a) * d,
        alpha: 0,
        angle: Phaser.Math.Between(-160, 160),
        duration: Phaser.Math.Between(450, 750),
        onComplete: () => img.destroy(),
      });
    }
  }

  private randomFood(): Food {
    const bag = this.menu.bag;
    return bag[Phaser.Math.Between(0, bag.length - 1)];
  }

  private ammoY(i: number) {
    return AMMO_SPOTS[i].y + this.frame.drop - (i === this.ammo.length - 1 ? 12 : 0);
  }

  private refreshAmmo(pop = true) {
    this.ammoImgs.forEach((img, i) => {
      const food = this.ammo[i];
      if (!food || this.landing.has(i)) {
        img.setVisible(false);
        return;
      }
      const wasHidden = !img.visible;
      img.setTexture(food).setVisible(true);
      const next = i === this.ammo.length - 1;
      const base = (food === "sandwich" || food === "banana" ? 0.62 : 0.78) * (next ? 1.25 : 1);
      this.tweens.killTweensOf(img);
      img.setScale(base).setY(this.ammoY(i));
      if (pop && wasHidden && !this.ctx.reducedMotion) {
        img.setScale(0.1);
        this.tweens.add({ targets: img, scale: base, duration: 180, ease: "Back.easeOut" });
      }
    });
  }

  private setPose(pose: Pose, ms = 0, left = false) {
    wearKid(this.deco, `deco-${pose}${left ? "-l" : ""}`, DECO.feet);
    this.poseUntil = ms ? this.t + ms : 0;
  }

  private setupInput() {
    const kb = this.input.keyboard!;
    this.keys = kb.addKeys({
      down: Phaser.Input.Keyboard.KeyCodes.DOWN,
      s: Phaser.Input.Keyboard.KeyCodes.S,
      shift: Phaser.Input.Keyboard.KeyCodes.SHIFT,
    }) as typeof this.keys;
    kb.addCapture([Phaser.Input.Keyboard.KeyCodes.SPACE, Phaser.Input.Keyboard.KeyCodes.DOWN, Phaser.Input.Keyboard.KeyCodes.UP]);
    kb.on("keydown", eachKeyOnce((event) => {
      const key = event.key.toLowerCase();
      if (key === "escape" || key === "p") {
        this.ctx.onEvent({ type: "pause-request" });
        return;
      }
      if (this.mode !== "playing" && this.mode !== "tutorial") return;
      if (key === "arrowdown" || key === "s" || key === "shift") this.markKeyboard();
      if (key === " " || key === "enter") {
        event.preventDefault();
        this.markKeyboard();
        if (!event.repeat) this.keysHint();
        return;
      }
      if (key === "arrowup" || key === "w") {
        event.preventDefault();
        this.markKeyboard();
        if (!event.repeat) this.tryCatch();
        return;
      }
      if (/^[1-5]$/.test(key)) {
        this.markKeyboard();
        if (!event.repeat) this.throwAtSlot(Number(key));
      }
    }));
    this.input.on("pointerdown", (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (over.includes(this.hud.duckHit) || over.includes(this.duckZone)) {
        this.duckPointer = p.id;
        return;
      }
      if (this.mode !== "playing" && this.mode !== "tutorial") return;
      if (this.tryCatch(p.worldX, p.worldY)) return;
      if (this.earlyTap(p.worldX, p.worldY)) return;
      this.throwAtPoint(p.worldX, p.worldY);
    });
    const release = (p: Phaser.Input.Pointer) => {
      if (p.id === this.duckPointer) this.duckPointer = null;
    };
    this.input.on("pointerup", release);
    this.input.on("pointerupoutside", release);
  }

  private markKeyboard() {
    if (this.keyboardUsed) return;
    this.keyboardUsed = true;
    this.hud.showTags(true);
  }

  private startTutorial() {
    this.mode = "tutorial";
    this.tutorial = "throw";
    this.hud.setTimer(0, ROUND_MS, true);
    const r = this.rivals[1];
    this.tutorialRival = r;
    r.rise("cap", 1, this.t, 0, { hold: true });
    r.taunt(this.copy.tutorial.taunt);
    this.time.delayedCall(320, () => {
      if (this.tutorial === "throw") this.hud.showPointer(r.face().x, r.face().y);
    });
    this.milaSay(this.touch ? this.copy.tutorial.tapSay : this.copy.tutorial.clickSay, 5000, "shout", true);
    this.announce(this.copy.tutorial.tapAnnounce);
  }

  private tutorialDuck() {
    this.tutorial = "duck";
    this.duckTries += 1;
    const retry = this.duckTries > 1;
    const r = this.rivals[retry ? 4 : 2];
    this.tutorialRival = r;
    r.rise("cap", retry ? 4 : 3, this.t, 400);
    this.announce(this.copy.tutorial.duckAnnounce);
  }

  private tutorialCatch() {
    if (this.tutorial !== "duck") return;
    this.tutorial = "catch";
    this.hud.pulseDuck(false);
    const r = this.rivals[3];
    this.tutorialRival = r;
    r.rise("cap", 2, this.t, 500);
    this.milaSay(this.copy.tutorial.catchIntro, 2600, "shout", true);
    this.announce(this.copy.tutorial.catchAnnounce);
  }

  private endTutorial() {
    if (!this.tutorial) return;
    this.endSlow();
    this.tutorial = null;
    this.tutorialRival = null;
    this.registry.set("tutorialDone", true);
    rememberTutorial();
    this.hud.pulseDuck(false);
    this.hud.hidePointer();
    for (const r of this.rivals) if (r.visible && r.state !== "lowering") r.lower(() => (r.readyAt = this.t + 400));
    this.time.delayedCall(700, () => this.countdown());
  }

  private countdown() {
    this.mode = "tutorial";
    this.hitScore = 0;
    this.comboScore = 0;
    this.interruptScore = 0;
    this.lunchLadyPenalty = 0;
    this.hits = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.interrupts = 0;
    this.throws = 0;
    this.feats = freshFeats();
    const save = loadSave();
    this.catchLesson = !this.registry.get("catchDone") && !save.catchDone && save.catchLessons < LESSON_ROUNDS;
    this.help = save.help ?? startingHelp(getGameRecord("food-fight"));
    this.flightScale = puddingFlight(this.help);
    this.order = drawOrder(this.help, this.registry.get("order") as RunningOrder | undefined);
    this.registry.set("order", this.order);
    this.hud.setStreak(0);
    this.updateScore();
    this.hud.setTimer(ROUND_MS, ROUND_MS, false);
    this.flash(this.copy.countdown.title, CSS.sun, 700, this.copy.countdown.sub);
    this.sfx("beep", 0.8);
    this.announce(this.copy.countdown.announce);
    const today = this.copy.menu.say[this.menu.id];
    if (today) {
      this.milaSay(today, 2600, "cheer", true);
      this.announce(today);
    }
    this.time.delayedCall(COUNTDOWN_MS, () => {
      this.flash(this.copy.countdown.go, CSS.lime, 500, "", "alert", "burst");
      this.sfx("go", 0.9);
      this.music.play("calm");
      this.mode = "playing";
      this.roundStart = this.t;
      this.nextSpawnAt = this.t + 500;
    });
  }

  private phaseAt(rt: number): Phase {
    let phase = PHASES[0];
    for (const p of PHASES) if (rt >= p.from) phase = p;
    return phase;
  }

  private pickLook(kind: RivalKind) {
    const taken = new Set(this.rivals.filter((r) => r.visible && r.def.kind === kind).map((r) => r.look));
    const free = RIVAL_LOOKS.filter((look) => !taken.has(look));
    return Phaser.Utils.Array.GetRandom(free.length ? free : RIVAL_LOOKS) as number;
  }

  private pickKind() {
    const open = RIVAL_KINDS.filter((kind) => this.rivals.filter((r) => r.visible && r.def.kind === kind).length < RIVAL_LOOKS.length);
    return Phaser.Utils.Array.GetRandom(open.length ? open : RIVAL_KINDS) as RivalKind;
  }

  private spawn() {
    if (this.brawlUntil) return;
    const phase = this.phaseAt(this.roundT);
    const active = this.rivals.filter((r) => r.visible).length;
    if (active >= phase.maxActive || this.t < this.nextSpawnAt) return;
    const free = this.rivals.filter((r) => r.state === "hidden" && this.t >= r.readyAt);
    if (!free.length) return;
    if (this.encore && this.t >= this.encore.at) {
      const { look, not } = this.encore;
      this.encore = null;
      const spots = free.filter((x) => x !== not);
      if (spots.length) {
        const next = Phaser.Utils.Array.GetRandom(spots) as Rival;
        next.rise("speedy", look, this.t, Phaser.Math.Between(...HABITS.speedy.idle));
        next.taunt(this.copy.habits.speedy[Phaser.Math.Between(1, 2)]);
        this.nextSpawnAt = this.t + Phaser.Math.Between(phase.gap[0], phase.gap[1]);
        return;
      }
    }
    const r = Phaser.Utils.Array.GetRandom(free) as Rival;
    const roll = Math.random();
    let kind: RivalKind = roll < phase.big ? "big" : roll < phase.big + phase.speedy ? "speedy" : "cap";
    const trayTime = this.roundT >= EVENTS.trayFrom;
    const firstTray = trayTime && !this.trayIntroduced;
    if (firstTray) kind = "cap";
    const rush = this.roundT >= TRAY_RUSH.from && this.roundT < TRAY_RUSH.to;
    const tray = kind === "cap" && trayTime && (firstTray || Math.random() < (rush ? TRAY_RUSH.chance : EVENTS.trayChance));
    const look = this.pickLook(kind);
    const glutton = kind === "cap" && !tray && look === HABITS.glutton.look && this.roundT > 8000 && Math.random() < HABITS.glutton.chance;
    const idle = kind === "speedy" ? Phaser.Math.Between(...HABITS.speedy.idle) : Phaser.Math.Between(tray ? 520 : 260, tray ? 900 : 600);
    r.rise(kind, look, this.t, idle, { tray, glutton, double: kind === "big" });
    if (tray) this.milaTeach("tray", this.copy.tray.say, 2600);
    if (firstTray) {
      this.trayIntroduced = true;
      this.announce(this.copy.tray.announce(r.slot.key));
    } else if (tray && Math.random() < 0.4) {
      r.taunt(this.copy.tray.taunt);
    } else if (kind === "big") {
      r.taunt(this.copy.habits.big);
    } else if (kind === "speedy") {
      if (Math.random() < 0.5) r.taunt(this.copy.habits.speedy[0]);
    } else if (Math.random() < 0.3) {
      r.taunt(Phaser.Utils.Array.GetRandom(this.copy.taunts[r.def.kind]) as string);
    }
    this.nextSpawnAt = this.t + Phaser.Math.Between(phase.gap[0], phase.gap[1]);
  }

  private startBrawl() {
    this.brawlDone = true;
    this.brawlUntil = this.t + EVENTS.brawlMs;
    this.brawlNext = this.t + 900;
    this.brawlFillAt = this.t + 380;
    this.brawlRainAt = this.t + 500;
    for (const r of this.rivals) {
      if (r.visible && r.state !== "lowering") r.lower(() => (r.readyAt = this.t + 150));
    }
    this.flash(this.copy.brawl.title, CSS.sun, 1300, this.copy.brawl.sub);
    this.ambience.gust(EVENTS.brawlMs);
    this.time.delayedCall(1550, () => this.brawlUntil && this.hud.setBrawl(true));
    if (!this.ctx.reducedMotion) this.cameras.main.shake(220, 0.004);
    this.rivals.forEach((r, i) => this.time.delayedCall(i * 70, () => r.shake(1.4)));
    this.sfx("crowd", 1);
    this.milaFeel("cheer", 2000);
    this.announce(this.copy.brawl.announce);
  }

  private fillBrawl() {
    const busy = this.rivals.filter((r) => r.visible).length;
    const free = Phaser.Utils.Array.Shuffle(this.rivals.filter((r) => r.state === "hidden" && this.t >= r.readyAt));
    for (const r of free.slice(0, Math.max(0, EVENTS.brawlers - busy))) {
      const roll = Math.random();
      const kind: RivalKind = roll < 0.2 ? "big" : roll < 0.5 ? "speedy" : "cap";
      r.rise(kind, this.pickLook(kind), this.t, 0, { hold: true, brawl: true });
    }
  }

  private updateBrawl() {
    if (!this.brawlUntil) {
      if (!this.brawlDone && this.roundT >= this.order.brawl) this.startBrawl();
      return;
    }
    if (this.t >= this.brawlUntil) {
      this.endBrawl();
      return;
    }
    if (this.t >= this.brawlFillAt) {
      this.fillBrawl();
      this.brawlFillAt = this.t + 420;
    }
    if (this.t >= this.brawlRainAt) {
      this.brawlRainAt = this.t + Phaser.Math.Between(BRAWL_RAIN.gap[0], BRAWL_RAIN.gap[1]);
      this.brawlRain();
    }
    if (this.t < this.brawlNext) return;
    this.brawlNext = this.t + Phaser.Math.Between(300, 520);
    const ready = this.rivals.filter((r) => r.brawl && r.state === "up");
    const straying = this.rivals.some((r) => r.brawl && (r.state === "windup" || r.state === "after"));
    if (ready.length && !straying && this.t >= this.respiteUntil && Math.random() < EVENTS.strayChance) {
      this.strayPudding(Phaser.Utils.Array.GetRandom(ready) as Rival);
      return;
    }
    if (ready.length < 2) return;
    const a = Phaser.Utils.Array.GetRandom(ready) as Rival;
    const b = Phaser.Utils.Array.GetRandom(ready.filter((x) => x !== a)) as Rival;
    const dir = b.x < a.x ? -1 : 1;
    a.throwPose(dir);
    a.shake(0.6);
    const from = a.hand(dir);
    const to = b.face();
    const food = this.randomFood();
    const img = this.add.image(from.x, from.y, food).setDepth(12.5).setScale(0.9 * a.scale);
    this.sfx("throw", 0.35, 1.2);
    this.launch(img, from, to, 460, 150, 0.8 * b.scale, () => {
      img.destroy();
      if (!b.brawl || b.state !== "up") return;
      b.getSplatted(FOOD_STAINS[food]);
      b.shake(0.9);
      this.sfx("splat", 0.3, 1.25);
      if (Math.random() < 0.35) a.taunt(this.copy.brawl.gloat);
    });
  }

  private brawlRain() {
    if (this.ctx.reducedMotion) return;
    const pick = () => Phaser.Utils.Array.GetRandom(this.rivals) as Rival;
    const a = pick();
    const b = pick();
    const food = this.randomFood();
    const from = { x: a.x + Phaser.Math.Between(-90, 90) * a.slot.scale, y: a.tableY - 10 };
    const to = { x: b.x + Phaser.Math.Between(-160, 160) * b.slot.scale, y: b.upY - Phaser.Math.Between(170, 260) * b.slot.scale };
    const img = this.add.image(from.x, from.y, food).setDepth(BRAWL_RAIN.depth).setScale(0.45 * a.slot.scale);
    this.launch(img, from, to, Phaser.Math.Between(BRAWL_RAIN.ms[0], BRAWL_RAIN.ms[1]), BRAWL_RAIN.arc, 0.4 * b.slot.scale, () => {
      img.destroy();
      if (this.mode !== "playing") return;
      const splat = this.add.image(to.x, to.y, FOOD_STAINS[food]).setDepth(BRAWL_RAIN.depth - 0.1).setScale(0.12).setAngle(Phaser.Math.Between(-30, 30)).setAlpha(0.85);
      this.tweens.add({ targets: splat, scale: 0.34 * b.slot.scale, duration: 110, ease: "Back.easeOut" });
      this.tweens.add({ targets: splat, alpha: 0, delay: 700, duration: 600, onComplete: () => splat.destroy() });
    });
  }

  private strayPudding(r: Rival) {
    r.startWindup(this.t, EVENTS.strayWindup);
    this.sfx("windup", 0.7);
    this.milaTeach("stray", this.copy.brawl.straySay, 1800);
    this.announce(this.copy.pudding.incoming(r.slot.key), "windup", 900);
  }

  private endBrawl() {
    this.brawlUntil = 0;
    this.hud.setBrawl(false);
    this.sfx("whistle", 1);
    this.word(this.copy.brawl.whistle, this.frame.width - 160, 470, CSS.paper, 56);
    for (const r of this.rivals) {
      if (r.visible && r.state !== "lowering") r.lower(() => (r.readyAt = this.t + 900));
    }
    this.nextSpawnAt = this.t + 1700;
    if (!this.lunchLady.active) this.startLunchLady();
    this.milaSay(this.copy.brawl.endSay, 2000, "shout", true);
    this.announce(this.copy.brawl.endAnnounce);
    if (this.lives < LIVES) this.time.delayedCall(EVENTS.napkinAfter, () => this.findNapkin());
  }

  private findNapkin() {
    if (this.mode !== "playing" || this.lives >= LIVES || this.napkinsFound > 0) return;
    this.restoreNapkin(this.lives);
    this.lives += 1;
    this.napkinsFound += 1;
    this.hud.setLives(this.lives);
    this.sfx("catch", 0.8, 0.9);
    this.burst(TABLE_PROPS.holder.x, TABLE_PROPS.y - 40 + this.frame.drop, 5, "spark");
    this.milaSay(this.copy.napkin.say, 2000, "cheer", true);
    this.announce(this.copy.napkin.announce(this.lives));
  }

  private updateRivals() {
    const phase = this.phaseAt(this.roundT);
    for (const r of this.rivals) {
      r.syncAttachments(this.t);
      if (this.mode !== "playing" && this.mode !== "tutorial") continue;
      if (this.peels.size) this.checkPeel(r);
      if (r.state === "dazed") {
        if (this.t >= r.until) r.recover(this.t, Phaser.Math.Between(...FOOD_EFFECTS.recoverMs));
        continue;
      }
      if (r.state === "up" && !r.hold && this.t >= r.until) {
        if (this.t < this.respiteUntil) {
          r.until = this.respiteEnd();
        } else if (this.t < this.holdFire) {
          r.until = this.holdFire + Phaser.Math.Between(60, 420);
        } else if (this.ladyClose(r)) {
          r.until = this.t + 500;
          if (Math.random() < 0.4) r.taunt(this.copy.accident.careful);
        } else if (this.lobClash(r, phase.windup * r.def.windup)) {
          r.until = this.t + this.lobClash(r, phase.windup * r.def.windup);
        } else {
          const tut = this.tutorial === "duck" && r === this.tutorialRival;
          const lesson = this.tutorial === "catch" && r === this.tutorialRival;
          r.startWindup(this.t, tut ? 2200 : lesson ? 1200 : phase.windup * r.def.windup);
          this.sfx("windup", 0.7);
          if (tut) {
            this.milaSay(this.touch ? this.copy.tutorial.duckSayTouch : this.copy.tutorial.duckSay, 3200, "shout", true);
            this.hud.pulseDuck(true);
          } else {
            this.announce(this.copy.pudding.incoming(r.slot.key), "windup", 900);
          }
        }
      } else if (r.state === "windup" && r.glutton && !r.lobbing && r.windupK(this.t) >= HABITS.glutton.at) {
        this.eatPudding(r);
      } else if (r.state === "windup" && this.t >= r.until) {
        this.throwPudding(r);
      } else if (r.state === "after" && r.second && this.t >= r.until) {
        if (this.t < Math.max(this.respiteUntil, this.holdFire) || this.lobClash(r, HABITS.big.windup)) {
          r.dropSecond();
          continue;
        }
        r.raiseSecond(this.t, HABITS.big.windup);
        this.sfx("windup", 0.8, 0.85);
      } else if ((r.state === "after" || r.state === "stunned") && this.t >= r.until) {
        r.lower(() => (r.readyAt = this.t + Phaser.Math.Between(400, 1200)));
      }
    }
  }

  private ladyStopX(frame: Frame) {
    const slot = SLOTS[this.ladyStop];
    return frame.kind === "portrait" ? slot.portraitX : slot.x;
  }

  private startLunchLady() {
    const f = this.frame;
    const backs = SLOTS.flatMap((slot, i) => (slot.row === "back" ? [i] : []));
    this.ladyStop = Phaser.Utils.Array.GetRandom(backs) as number;
    this.ladyWasPaused = false;
    this.lunchLady.start(frameX(f, LUNCH_LADY.enterX), frameX(f, LUNCH_LADY.exitX), walkScale(f), this.ladyStopX(f));
  }

  private behindLady(r: Rival, at = r.face(), margin = 0) {
    return r.slot.row === "back" && this.lunchLady.covers(at, margin);
  }

  private launch(img: Phaser.GameObjects.Image, from: Pt, to: Pt, dur: number, lift: number, scaleTo: number, onArrive: () => void) {
    const ctrl = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - lift };
    const p: Projectile = {
      img,
      t0: this.t,
      dur,
      from,
      ctrl,
      to,
      spin: this.ctx.reducedMotion ? 0 : Phaser.Math.Between(-420, 420),
      scaleFrom: img.scaleX,
      scaleTo,
      onArrive,
    };
    this.projectiles.push(p);
    return p;
  }

  private updateProjectiles() {
    const list = this.projectiles;
    this.projectiles = [];
    for (const p of list) {
      const k = Phaser.Math.Clamp((this.t - p.t0) / p.dur, 0, 1);
      const pos = bezier(p.from, p.ctrl, p.to, k);
      if (p.lob && k >= LOB.open) this.openChute(p);
      const sway = this.ctx.reducedMotion ? 0 : Math.sin(this.t / 230) * LOB.sway;
      p.img.setPosition(pos.x, pos.y).setAngle(p.lob ? (k < LOB.open ? 0 : sway) : p.spin * k).setScale(p.scaleFrom + (p.scaleTo - p.scaleFrom) * k);
      if (p.ring) {
        const catchable = p.thrower && k >= CATCH.from && !(p.lob && this.ducking);
        if (catchable && p.ring.texture.key !== "catch-ring") p.ring.setTexture("catch-ring");
        if (catchable && !p.lesson && !p.lob && this.wantsCatchLesson(p)) this.startCatchLesson(p);
        const pulse = this.ctx.reducedMotion ? 1 : 1 + Math.sin(this.t / 70) * 0.08;
        p.ring.setPosition(pos.x, pos.y).setScale(p.img.scaleX * 0.95 * pulse);
      }
      if (this.ladyInTheWay(p, pos, k)) this.ladyTakes(p, pos);
      else if (k >= 1) p.onArrive();
      else this.projectiles.push(p);
    }
    if (this.slowShot) {
      if (this.projectiles.includes(this.slowShot)) this.hud.movePointer(this.slowShot.img.x, this.slowShot.img.y);
      else this.endSlow();
    }
  }

  private warnSecond() {
    const r = this.secondFrom;
    if (!r) return;
    if (!r.busyHands) this.secondFrom = null;
    else if (this.ducking) {
      this.secondFrom = null;
      this.milaTeach("double", this.copy.habits.bigSay, 1700);
      this.announce(this.copy.habits.bigAnnounce, "double", 4000);
    }
  }

  private eatPudding(r: Rival) {
    r.glutton = false;
    r.snack(this.t, HABITS.glutton.mealMs);
    r.taunt(this.copy.habits.meal[0]);
    this.time.delayedCall(640, () => r.eating && this.sfx("nibble", 0.9));
    this.time.delayedCall(1120, () => {
      if (!r.eating) return;
      r.taunt(this.copy.habits.meal[1]);
      this.sfx("nibble", 0.8, 0.85);
    });
    this.time.delayedCall(1380, () => {
      const near = this.rivals.find((x) => x !== r && x.state === "up" && !x.hold && Math.abs(x.slot.key - r.slot.key) <= 2);
      if (!r.eating || !near?.sulk()) return;
      near.taunt(Phaser.Utils.Array.GetRandom(this.copy.habits.waste) as string);
    });
  }

  private ladyInTheWay(p: Projectile, pos: Pt, k: number) {
    if (!p.thrower || p.lob || k > ACCIDENT.reach || this.mode !== "playing" || !hasArt(this, "lady-shock", "lady-pull-0", "kid-legs-0", p.thrower.ledKey)) return false;
    return p.thrower.slot.row === "back" && !this.lunchLady.busy && this.lunchLady.covers(pos, -6);
  }

  private ladyTakes(p: Projectile, at: Pt) {
    const r = p.thrower as Rival;
    p.ring?.destroy();
    p.img.destroy();
    this.incoming = Math.max(0, this.incoming - 1);
    this.accidents += 1;
    this.impact(ACCIDENT.freeze);
    this.sfx("splat", 1);
    this.sfx("gasp", 0.9);
    this.burst(at.x, at.y, 5, "spark");
    this.lunchLady.stain(at, "splat-pudding");
    this.lunchLady.hold();
    this.word(this.copy.accident.word, this.lunchLady.img.x, this.lunchLady.top() - 30, CSS.tomato, 54);
    r.caught();
    this.holdFire = Math.max(this.holdFire, this.t + ACCIDENT.gawkMs);
    for (const other of this.rivals) other.relax(this.holdFire + Phaser.Math.Between(60, 500));
    const sorry = this.copy.accident.sorry[(this.accidents - 1) % this.copy.accident.sorry.length];
    this.time.delayedCall(220, () => {
      const crowd = this.rivals.filter((x) => x !== r && x.state === "up");
      crowd.forEach((x, i) => this.time.delayedCall(i * 110, () => (i % 2 ? x.laughAt() : x.sulk())));
      if (crowd[0]) this.time.delayedCall(260, () => crowd[0].taunt(Phaser.Utils.Array.GetRandom(this.copy.accident.gasp) as string));
    });
    this.milaFeel("cheer", 1500);
    this.milaTeach("accident", this.copy.accident.say, 2000, "cheer");
    this.announce(this.copy.accident.announce(r.slot.key));
    this.time.delayedCall(ACCIDENT.scoldMs, () => {
      if (this.mode !== "playing") return;
      if (r.state !== "caught") {
        this.lunchLady.resume();
        return;
      }
      const { ledKey, scale } = r;
      r.forceHide();
      r.readyAt = this.t + ACCIDENT.awayMs;
      this.nextSpawnAt = Math.min(this.nextSpawnAt, this.t + 250);
      this.sfx("whistle", 0.6);
      this.lunchLady.takeAway(ledKey, scale);
      this.word(sorry, this.lunchLady.kidSpot.x, this.lunchLady.kidSpot.y, CSS.paper, 32);
    });
  }

  private ladyClose(r: Rival) {
    if (this.accidents < ACCIDENT.wary || r.slot.row !== "back" || !this.lunchLady.active) return false;
    const gap = this.lunchLady.img.x - r.x;
    return gap > -120 && gap < ACCIDENT.waryReach;
  }

  private updateLob(dt: number) {
    const shot = this.lobShot;
    if (shot && !this.projectiles.includes(shot)) this.lobShot = null;
    this.drawLobSpot();
    if (this.brawlUntil || this.t < this.respiteUntil) return;
    if (this.lobShot || this.rivals.some((r) => r.lobbing && r.state === "windup")) return;
    this.lobLandsAt = 0;
    this.hiding = Math.max(0, this.hiding + (this.ducking ? dt : -dt * LOB.forget));
    const pressed = this.idleLobs >= LOB.idleLobs;
    const patience = pressed ? LOB.pressedAfter : this.help >= HELP.opening ? LOB.newcomerAfter : LOB.after;
    if (this.hiding < patience || !this.ducking) return;
    const ready = this.rivals.filter((r) => r.state === "up" && !r.hold && !r.shielded && !r.glutton);
    if (!ready.length) return;
    const r = Phaser.Utils.Array.GetRandom(ready) as Rival;
    const lands = this.t + LOB.windup + this.lobFlight();
    if (this.directLandings().some((at) => Math.abs(at - lands) < this.lobGap())) return;
    this.lobLandsAt = lands;
    r.startWindup(this.t, LOB.windup, true);
    r.taunt(Phaser.Utils.Array.GetRandom(this.copy.lob.where) as string);
    this.sfx("seek", 0.9);
  }

  private lobFlight() {
    return LOB.flight * Math.max(1, this.flightScale * 0.9);
  }

  private lobGap() {
    return this.help >= HELP.opening ? LOB.newcomerGap : LOB.gap;
  }

  private directFlight(r: Rival) {
    return this.phaseAt(this.roundT).flight * this.flightScale * (r.slot.row === "back" ? 1050 : 900);
  }

  private directLandings() {
    const flying = this.projectiles.filter((p) => p.thrower && !p.lob).map((p) => p.t0 + p.dur);
    const aiming = this.rivals.filter((r) => r.state === "windup" && !r.lobbing).map((r) => r.until + this.directFlight(r));
    return [...flying, ...aiming];
  }

  private lobClash(r: Rival, windup: number) {
    if (!this.lobLandsAt) return 0;
    const lands = this.t + windup + this.directFlight(r);
    return Math.abs(lands - this.lobLandsAt) < this.lobGap() ? this.lobLandsAt + this.lobGap() - lands : 0;
  }

  private throwLob(r: Rival) {
    const from = r.release(this.t);
    const dur = this.lobFlight();
    this.lobLandsAt = this.t + dur;
    this.idleLobs += 1;
    const to = { x: DECO.x, y: OUR_TABLE.y - 40 + this.frame.drop };
    const img = this.add.image(from.x, from.y, "pudding").setDepth(14).setScale(r.scale * 0.95);
    const ring = this.add.image(from.x, from.y, "lob-ring").setDepth(13.9).setAlpha(0.95);
    r.until = this.t + dur + 350;
    this.incoming += 1;
    this.hiding = 0;
    this.sfx("lob", 0.9);
    const shot = this.launch(img, from, to, dur, LOB.lift, 1.2, () => {
      ring.destroy();
      this.lobLands(img, r);
    });
    shot.ctrl = { x: to.x + (from.x - to.x) * LOB.steep, y: Math.min(from.y, to.y) - LOB.lift };
    shot.ring = ring;
    shot.thrower = r;
    shot.lob = true;
    this.lobShot = shot;
    if (this.idleLobs === LOB.idleLobs + 1) this.milaSay(this.copy.lob.pressed, 2000, "shout", true);
    else this.milaTeach("lob", this.copy.lob.say, 1600);
    this.announce(this.copy.lob.announce);
  }

  private openChute(p: Projectile) {
    if (p.img.texture.key === "pudding-chute" || !hasArt(this, "pudding-chute")) return;
    p.img.setTexture("pudding-chute").setOrigin(0.5, 147 / 176);
    this.sfx("chute", 0.8);
  }

  private foldChute(p: Projectile) {
    if (p.img.texture.key !== "pudding-chute") return;
    p.img.setTexture("pudding").setOrigin(0.5, 0.5);
    this.dropChute(p.img.x, p.img.y - 80);
  }

  private dropChute(x: number, y: number) {
    if (this.ctx.reducedMotion) return;
    const n = this.add.image(x, y, "napkin").setDepth(13.6).setScale(0.95).setAngle(-12);
    this.tweens.add({ targets: n, x: x - 70, y: y + 150, angle: 46, duration: 760, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: n, alpha: 0, delay: 520, duration: 240, onComplete: () => n.destroy() });
  }

  private lobLands(img: Phaser.GameObjects.Image, thrower: Rival) {
    this.incoming = Math.max(0, this.incoming - 1);
    this.lobShot = null;
    this.hiding = 0;
    const at = { x: img.x, y: img.y };
    if (img.texture.key === "pudding-chute") this.dropChute(at.x, at.y - 90);
    img.destroy();
    if (this.mode !== "playing") return;
    const first = !this.lobWarned && (loadSave().heard.lob ?? 0) <= 1;
    this.lobWarned = true;
    if (this.ducking && !first && this.t >= this.invulnerableUntil) {
      if (thrower.celebrate()) thrower.taunt(Phaser.Utils.Array.GetRandom(this.copy.gloat) as string);
      this.takeHit(false, false, "above");
      if (this.lives > 0) {
        this.milaSay(this.copy.lob.hitSay, 2600, "shout", true);
        this.announce(`${this.copy.pudding.hit(this.lives)} ${this.copy.lob.hitSay}`);
      }
      return;
    }
    this.sfx("splat", 0.8);
    this.decal("splat-pudding", at.x, OUR_TABLE.y + 70 + this.frame.drop, 11.6, 0.7, 0.9);
    if (this.ducking) {
      this.milaSay(this.copy.lob.warned, 1900, "shout", true);
      return;
    }
    this.word(this.copy.lob.dodged, DECO.x, DECO.phewY + this.frame.drop, CSS.sky, 46);
    if (thrower.sulk()) thrower.taunt(Phaser.Utils.Array.GetRandom(this.copy.sulk) as string);
    if (!this.ctx.reducedMotion) this.tweens.add({ targets: this.deco, x: DECO.x - 54, angle: -9, duration: 110, ease: "Quad.easeOut", yoyo: true, hold: 140, onComplete: () => this.deco.setPosition(DECO.x, this.deco.y).setAngle(0) });
  }

  private drawLobSpot() {
    const g = this.lobSpot.clear();
    const shot = this.lobShot;
    if (!shot) return;
    const k = Phaser.Math.Clamp((this.t - shot.t0) / shot.dur, 0, 1);
    const y = OUR_TABLE.y + LOB.spotY + this.frame.drop;
    const pulse = this.ctx.reducedMotion ? 1 : 1 + Math.sin(this.t / 80) * 0.07;
    g.fillStyle(HEX.sky, 0.45).fillEllipse(DECO.x, y, 200 * pulse, 46 * pulse);
    g.fillStyle(HEX.ink, 0.35 + 0.3 * k).fillEllipse(DECO.x, y, 50 + 110 * k, 14 + 18 * k);
    g.lineStyle(9, HEX.ink, 1).strokeEllipse(DECO.x, y, 200 * pulse, 46 * pulse);
    g.lineStyle(5, HEX.sky, 1).strokeEllipse(DECO.x, y, 200 * pulse, 46 * pulse);
  }

  private throwPudding(r: Rival) {
    if (r.lobbing) {
      this.throwLob(r);
      return;
    }
    const from = r.release(this.t);
    const tut = this.tutorial === "duck" && r === this.tutorialRival;
    const lesson = this.tutorial === "catch" && r === this.tutorialRival;
    const dur = tut || lesson ? 1.5 * (r.slot.row === "back" ? 1050 : 900) : this.directFlight(r);
    const big = r.big;
    const img = this.add.image(from.x, from.y, "pudding").setDepth(14).setScale(r.scale * (big ? 1.25 : 0.95));
    const ring = this.add.image(from.x, from.y, "threat-ring").setDepth(13.9).setAlpha(0.9);
    r.until = this.t + (r.second ? HABITS.big.gap : dur + 350);
    if (r.second) this.secondFrom = r;
    if (r.def.kind === "speedy" && this.mode === "playing") {
      r.until = this.t + HABITS.speedy.fleeMs;
      if (!this.encore && Math.random() < 0.6) this.encore = { look: r.look, at: this.t + HABITS.speedy.returnMs, not: r };
    }
    this.incoming += 1;
    this.sfx("incoming", 0.7);
    const shot = this.launch(img, from, { x: DECO.face.x, y: DECO.face.y + this.frame.drop }, dur, 260, big ? 1.7 : 1.3, () => {
      ring.destroy();
      this.puddingArrives(img, big, tut, r);
    });
    shot.ring = ring;
    if (this.mode === "playing" || lesson) shot.thrower = r;
  }

  private wantsCatchLesson(p: Projectile) {
    if (this.tutorial === "catch") return p.thrower === this.tutorialRival;
    return this.mode === "playing" && this.catchLesson && !this.ducking;
  }

  private startCatchLesson(p: Projectile) {
    p.lesson = true;
    this.slowShot = p;
    this.slowScale = CATCH.lessonScale;
    this.hud.showPointer(p.img.x, p.img.y);
    this.bubble.hide();
    this.flash(this.copy.catch.lessonTitle, CSS.lime, 1400, this.keyboardUsed ? this.copy.catch.lessonKeys : this.touch ? this.copy.catch.lessonTap : this.copy.catch.lessonClick);
    this.announce(this.copy.catch.lessonAnnounce);
    if (this.tutorial === "catch") return;
    this.catchLesson = false;
    writeSave({ catchLessons: loadSave().catchLessons + 1 });
  }

  private endSlow() {
    if (!this.slowShot) return;
    this.slowShot = null;
    this.slowScale = 1;
    this.hud.hidePointer();
  }

  private impact(ms: number) {
    if (this.ctx.reducedMotion || ms <= 0) return;
    if (!this.frozenUntil) this.tweens.pauseAll();
    this.frozenUntil = Math.max(this.frozenUntil, this.time.now + ms);
  }

  private catchable(x?: number, y?: number) {
    let best: Projectile | null = null;
    let bestK = 0;
    for (const p of this.projectiles) {
      if (!p.thrower) continue;
      const k = (this.t - p.t0) / p.dur;
      if (k < CATCH.from) continue;
      if (x !== undefined && y !== undefined && Phaser.Math.Distance.Between(x, y, p.img.x, p.img.y) > Math.max(CATCH.radius, p.img.displayWidth * 0.75)) continue;
      if (k > bestK) {
        bestK = k;
        best = p;
      }
    }
    return best;
  }

  private tryCatch(x?: number, y?: number) {
    if ((this.mode !== "playing" && this.tutorial !== "catch") || this.ducking) return false;
    const pointer = x !== undefined;
    if (!pointer && this.t < this.catchLockUntil) return false;
    const p = this.catchable(x, y);
    if (!p?.thrower) {
      if (!pointer) {
        this.catchLockUntil = this.t + CATCH.whiffMs;
        this.tooEarly(this.incomingPudding());
      }
      return false;
    }
    this.catchPudding(p, p.thrower);
    return true;
  }

  private incomingPudding(x?: number, y?: number) {
    let best: Projectile | null = null;
    let bestK = -1;
    for (const p of this.projectiles) {
      if (!p.thrower) continue;
      const k = (this.t - p.t0) / p.dur;
      if (k >= CATCH.from) continue;
      if (x !== undefined && y !== undefined && Phaser.Math.Distance.Between(x, y, p.img.x, p.img.y) > Math.max(CATCH.radius, p.img.displayWidth * 0.75)) continue;
      if (k > bestK) {
        bestK = k;
        best = p;
      }
    }
    return best;
  }

  private earlyTap(x: number, y: number) {
    if ((this.mode !== "playing" && this.tutorial !== "catch") || this.ducking) return false;
    for (const r of this.rivals) {
      if (!r.targetable) continue;
      const f = r.face();
      if (Phaser.Math.Distance.Between(x, y, f.x, f.y) < (r.slot.row === "back" ? 125 : 160)) return false;
    }
    const p = this.incomingPudding(x, y);
    if (!p) return false;
    this.tooEarly(p);
    return true;
  }

  private tooEarly(p: Projectile | null) {
    if (!p || this.t - this.earlySaidAt < 500) return;
    this.earlySaidAt = this.t;
    this.sfx("empty", 0.5);
    this.word(this.copy.catch.early, p.img.x, p.img.y - 70, CSS.paper, 38);
    this.announce(this.copy.catch.earlyAnnounce, "catch-early", 3000);
  }

  private catchPudding(p: Projectile, thrower: Rival) {
    this.foldChute(p);
    this.projectiles = this.projectiles.filter((x) => x !== p);
    p.ring?.destroy();
    this.incoming = Math.max(0, this.incoming - 1);
    this.impact(IMPACT.catch);
    this.throws += 1;
    if (!this.registry.get("catchDone")) {
      this.registry.set("catchDone", true);
      writeSave({ catchDone: true });
    }
    this.catchLesson = false;
    this.throwReadyAt = this.t + THROW_GAP_MS;
    this.setPose("throw", 260);
    this.sfx("catch", 0.9);
    this.word(this.copy.catch.word, p.img.x, p.img.y - 80, CSS.lime, 46);
    this.milaFeel("cheer", 900);
    this.announce(this.copy.catch.announce, "catch", 2000);
    const img = p.img;
    const from = { x: img.x, y: img.y };
    const target = this.returnTarget(thrower);
    const to = target.face();
    const dist = Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y);
    const dur = 260 + dist * 0.12;
    if (target.state === "after" || target.state === "stunned") target.until = Math.max(target.until, this.t + dur + 80);
    this.launch(img, from, to, dur, 120, target.slot.row === "back" ? 0.6 : 0.8, () => this.returnArrives(img, target, to));
  }

  private returnTarget(thrower: Rival) {
    if (thrower.targetable || thrower.state === "stunned") return thrower;
    let best: Rival | null = null;
    for (const r of this.rivals) {
      if (r === thrower || !r.targetable) continue;
      if (!best || Math.abs(r.x - thrower.x) < Math.abs(best.x - thrower.x)) best = r;
    }
    return best ?? thrower;
  }

  private returnArrives(img: Phaser.GameObjects.Image, r: Rival, to: Pt) {
    img.destroy();
    if (this.mode === "ending" || this.mode === "over") return;
    if (r.targetable || r.state === "stunned") {
      this.rivalHit(r, "pudding");
      return;
    }
    this.sfx("splat", 0.4);
    this.escapedWord(r, to);
    this.decal("splat-pudding", to.x, to.y, 1.5, 0.6, 0.7);
    if (this.tutorial === "catch" && r === this.tutorialRival) {
      this.milaSay(this.copy.tutorial.caught, 1800, "cheer", true);
      this.time.delayedCall(1300, () => this.endTutorial());
    }
  }

  private puddingArrives(img: Phaser.GameObjects.Image, big: boolean, tut: boolean, thrower: Rival) {
    this.incoming = Math.max(0, this.incoming - 1);
    if (this.tutorial === "catch" && thrower === this.tutorialRival) {
      this.tweens.add({ targets: img, alpha: 0, duration: 200, onComplete: () => img.destroy() });
      const missed = this.touch ? this.copy.tutorial.catchMissed : this.copy.tutorial.catchMissedClick;
      this.milaSay(missed, 2600, "shout", true);
      this.announce(missed);
      this.time.delayedCall(2000, () => this.endTutorial());
      return;
    }
    if (this.mode === "ending" || this.mode === "over") {
      this.tweens.add({ targets: img, alpha: 0, duration: 200, onComplete: () => img.destroy() });
      return;
    }
    const safe = this.ducking || this.t < this.invulnerableUntil;
    if (!safe) {
      img.destroy();
      if (thrower.celebrate()) {
        thrower.taunt(Phaser.Utils.Array.GetRandom(this.copy.gloat) as string);
        this.sfx("laugh", 0.7);
      }
      this.takeHit(big, tut);
      if (tut) this.time.delayedCall(1900, () => (this.duckTries < 2 ? this.tutorialDuck() : this.tutorialCatch()));
      return;
    }
    if (this.ducking) {
      this.sfx("phew", 0.8);
      this.word(this.copy.pudding.phew, DECO.x, DECO.phewY + this.frame.drop, CSS.screen, 46);
      wearKid(this.deco, "deco-phew", DECO.feet);
      this.phewUntil = this.t + PHEW_MS;
      this.decoRig.shape(DECO_PHEW);
      if (Math.random() < 0.5 && thrower.sulk()) thrower.taunt(Phaser.Utils.Array.GetRandom(this.copy.sulk) as string);
      if (tut) {
        this.milaSay(this.copy.tutorial.dodged, 1800, "cheer", true);
        this.time.delayedCall(1100, () => this.tutorialCatch());
      } else if (Math.random() < 0.3) {
        this.milaChat(Phaser.Utils.Array.GetRandom(this.copy.phew) as string, 1100, "peek");
      }
    }
    const splat = wallSplat(this.frame);
    const spread = this.frame.kind === "portrait" ? 0.4 : 1;
    const to = { x: splat.x + Phaser.Math.Between(-60, 60) * spread, y: splat.y + Phaser.Math.Between(-80, 40) * spread };
    this.launch(img, { x: img.x, y: img.y }, to, 220, 20, img.scaleX * 0.9, () => {
      img.destroy();
      this.decal("splat-pudding", to.x, to.y, 1.5, 0.75, 0.8);
      this.sfx("splat", 0.45);
    });
  }

  private decal(tex: string, x: number, y: number, depth: number, scale: number, alpha = 0.5) {
    const d = this.add.image(x, y, tex).setDepth(depth).setScale(scale * 0.4).setAlpha(alpha).setAngle(Phaser.Math.Between(-30, 30));
    if (this.ctx.reducedMotion) d.setScale(scale);
    else this.tweens.add({ targets: d, scale, duration: 120, ease: "Back.easeOut" });
    this.decals.push(d);
    this.time.delayedCall(4500, () => {
      if (!d.active || !this.decals.includes(d)) return;
      this.tweens.add({ targets: d, alpha: alpha * STAINS.keep, duration: STAINS.fadeMs });
    });
    if (this.decals.length > STAINS.max) this.dropStain(this.decals[0]);
  }

  private dropStain(old: Phaser.GameObjects.Image) {
    this.decals = this.decals.filter((x) => x !== old);
    this.tweens.killTweensOf(old);
    this.tweens.add({ targets: old, alpha: 0, duration: 400, onComplete: () => old.destroy() });
  }

  private clearStains() {
    for (const d of this.decals) d.destroy();
    this.decals = [];
  }

  private takeHit(big: boolean, tut: boolean, moment = this.hitMoment()) {
    this.giveRespite();
    this.streak = 0;
    this.hud.setStreak(0);
    this.setPose("splat", tut ? 900 : 0);
    this.decoRig.shape(DECO_HIT);
    this.sfx("ouch", 0.9);
    this.sfx("splat", 1);
    this.splatScreen(big);
    if (!this.ctx.reducedMotion) this.cameras.main.shake(140, 0.006);
    if (tut) {
      this.milaSay(this.duckTries < 2 ? this.copy.tutorial.hitRetry : this.copy.tutorial.hitSay, 2400, "shout", true);
      this.announce(this.copy.tutorial.hitAnnounce);
      return;
    }
    this.lives -= 1;
    this.hitsTaken += 1;
    this.lastHit = moment;
    this.hud.setLives(this.lives);
    this.neighborLaugh(null);
    if (this.lives <= 0) {
      for (let i = LIVES - 1; i >= 0; i -= 1) this.useNapkin(i);
      this.lose();
      return;
    }
    this.milaFeel("shout", 900);
    this.messy = true;
    this.wipeStage(this.napkinInHand ? "back" : "wait");
    this.announce(this.copy.pudding.hit(this.lives));
  }

  private hitMoment() {
    if (this.t < this.throwReadyAt + 250) return "throwing";
    if (!this.ammo.length) return "empty";
    return this.t - this.roseAt < 600 ? "rose" : "standing";
  }

  private giveRespite() {
    this.respiteUntil = this.t + RESPITE.ms;
    this.invulnerableUntil = this.respiteUntil;
    this.nextSpawnAt = Math.max(this.nextSpawnAt, this.t + RESPITE.spawnMs);
    for (const r of this.rivals) r.relax(this.respiteEnd());
  }

  private respiteEnd() {
    return this.respiteUntil + Phaser.Math.Between(...RESPITE.stagger);
  }

  private splatScreen(big: boolean) {
    const o = this.overlay;
    const y = 560 + this.frame.drop;
    const size = big ? 2.1 : 1.7;
    this.tweens.killTweensOf(o);
    o.setVisible(true).setAlpha(1).setY(y).setScale(size).setAngle(Phaser.Math.Between(-12, 12));
    const hide = () => o.setVisible(false);
    if (this.ctx.reducedMotion) {
      this.tweens.add({ targets: o, alpha: 0, delay: SPLAT.calmMs, duration: SPLAT.slideMs, onComplete: hide });
      return;
    }
    this.tweens.add({ targets: o, scale: { from: size * 0.6, to: size }, duration: SPLAT.popMs, ease: "Back.easeOut" });
    this.tweens.add({ targets: o, y: y + SPLAT.drop, alpha: 0, delay: SPLAT.popMs + SPLAT.holdMs, duration: SPLAT.slideMs, ease: "Quad.easeIn", onComplete: hide });
  }

  private wipeStage(stage: Wipe["stage"]) {
    this.wipe = { stage, at: this.t, x: this.mila.x };
    if (stage === "go") this.takeNapkin();
    if (stage === "back") this.napkinInHand = false;
    this.dressMila();
  }

  private updateWipe() {
    const w = this.wipe;
    if (!w) return;
    const k = (ms: number) => Phaser.Math.Clamp((this.t - w.at) / ms, 0, 1);
    if (w.stage === "wait") {
      if (this.ducking) w.at = Math.max(w.at, this.t - WIPE.wait + WIPE.retry);
      else if (this.ctx.reducedMotion && k(WIPE.calm) >= 1) {
        this.takeNapkin();
        this.cleanFace();
        this.wipe = null;
      } else if (!this.ctx.reducedMotion && k(WIPE.wait) >= 1) this.wipeStage("go");
      return;
    }
    if (w.stage === "back") {
      const done = k(WIPE.back);
      this.mila.setX(Phaser.Math.Linear(w.x, MILA.x, Phaser.Math.Easing.Sine.InOut(done)));
      if (done < 1) return;
      this.wipe = null;
      if (this.messy) this.wipeStage("wait");
      return;
    }
    if (this.ducking) {
      this.wipeStage("back");
      return;
    }
    const base = MILA.y + this.frame.drop;
    if (w.stage === "go") {
      const done = k(WIPE.go);
      this.mila.setPosition(Phaser.Math.Linear(w.x, WIPE.x, Phaser.Math.Easing.Quadratic.Out(done)), base - Math.sin(done * Math.PI) * WIPE.hop);
      if (done >= 0.5 && !this.napkinInHand) {
        this.napkinInHand = true;
        this.dressMila();
      }
      if (done < 1) return;
      this.wipeStage("rub");
      this.milaSay(Phaser.Utils.Array.GetRandom(this.copy.ouch) as string, WIPE.rub, "shout");
      return;
    }
    const done = k(WIPE.rub);
    const rub = Math.sin(((this.t - w.at) / WIPE.beat) * Math.PI);
    this.mila.setX(WIPE.x + rub * WIPE.sway);
    this.deco.setAngle(done < 1 ? rub * WIPE.tilt : 0);
    if (done >= 0.65) this.cleanFace();
    if (done >= 1) this.wipeStage("back");
  }

  private cleanFace() {
    if (!this.messy) return;
    this.messy = false;
    this.burst(DECO.face.x, DECO.face.y - 70 + this.frame.drop, 5, "spark");
    this.sfx("phew", 0.5, 1.2);
    if (this.deco.texture.key !== "deco-splat") return;
    wearKid(this.deco, "deco-phew", DECO.feet);
    this.phewUntil = this.t + PHEW_MS;
    this.decoRig.shape(DECO_PHEW);
  }

  private updateHat() {
    const on = this.messy && this.deco.texture.key !== "deco-splat";
    this.hat.setVisible(on);
    if (on) wearHat(this.hat, this.deco, DECO.feet);
  }

  private keysHint() {
    if (this.t - (this.lastSaid.get("keys") ?? -9999) < 4000) return;
    this.lastSaid.set("keys", this.t);
    this.milaSay(this.copy.throwing.keysHint, 2200, "shout", true);
    this.announce(this.copy.throwing.keysHint);
  }

  private throwAtSlot(key: number) {
    const r = this.rivals.find((x) => x.slot.key === key);
    if (!r) return;
    if (r.targetable) this.tryThrow({ kind: "rival", rival: r });
    else this.tryThrow({ kind: "point", x: r.x, y: r.tableY - 40 * r.slot.scale });
  }

  private throwAtPoint(x: number, y: number) {
    let best: Rival | null = null;
    let bestD = Infinity;
    for (const r of this.rivals) {
      if (!r.targetable) continue;
      const f = r.face();
      const d = Phaser.Math.Distance.Between(x, y, f.x, f.y);
      const reach = r.slot.row === "back" ? 125 : 160;
      if (d < reach && d < bestD) {
        best = r;
        bestD = d;
      }
    }
    if (this.lunchLady.active) {
      const c = this.lunchLady.center();
      const d = Phaser.Math.Distance.Between(x, y, c.x, c.y);
      if (d < 120 && d < bestD) {
        this.tryThrow({ kind: "lunchLady" });
        return;
      }
    }
    if (best) this.tryThrow({ kind: "rival", rival: best });
    else this.tryThrow({ kind: "point", x, y });
  }

  private tryThrow(target: Target) {
    if (this.mode !== "playing" && this.mode !== "tutorial") return;
    if (this.ducking) {
      if (this.t - (this.lastSaid.get("duckhint") ?? -9999) > 2500) {
        this.lastSaid.set("duckhint", this.t);
        this.milaSay(this.copy.throwing.releaseDuck, 1400, "shout");
      }
      return;
    }
    if (this.t < this.throwReadyAt) return;
    const food = this.ammo.pop();
    if (food) this.dropLanding(this.ammo.length);
    if (!food) {
      this.sfx("empty", 0.8);
      if (this.t - (this.lastSaid.get("empty") ?? -9999) > 2200) {
        this.lastSaid.set("empty", this.t);
        this.milaSay(this.copy.throwing.empty, 1800, "shout");
        this.announce(this.copy.throwing.empty);
        this.hud.pulseDuck(true);
        this.time.delayedCall(1600, () => this.tutorial !== "duck" && this.hud.pulseDuck(false));
      }
      return;
    }
    this.refreshAmmo(false);
    this.idleLobs = 0;
    this.throws += 1;
    this.throwReadyAt = this.t + THROW_GAP_MS;
    this.sfx("throw", 0.8);
    let to: Pt;
    let scaleTo = 0.8;
    if (target.kind === "rival") {
      to = target.rival.face();
      scaleTo = target.rival.slot.row === "back" ? 0.55 : 0.75;
    } else if (target.kind === "lunchLady") {
      to = this.lunchLady.center();
      scaleTo = 0.55;
    } else {
      to = { x: target.x, y: target.y };
      scaleTo = landscapeY(this.frame, target.y) < 700 ? 0.55 : 0.75;
    }
    const flip = this.frame.kind === "portrait" && to.x < DECO.x;
    this.setPose("throw", 220, flip);
    this.decoRig.shape(DECO_THROW);
    if (!this.ctx.reducedMotion) this.tweens.add({ targets: this.deco, angle: { from: flip ? -4 : 4, to: 0 }, duration: 240, ease: "Quad.easeOut" });
    const from = { x: flip ? 2 * DECO.x - DECO.hand.x : DECO.hand.x, y: DECO.hand.y + this.frame.drop };
    const dist = Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y);
    const fairX = target.kind === "rival" ? target.rival.slot.x : landscapeX(this.frame, to.x);
    const fairY = target.kind === "rival" ? to.y - rowShift(this.frame, target.rival.slot) : target.kind === "point" ? landscapeY(this.frame, to.y) : to.y;
    const fair = Phaser.Math.Distance.Between(DECO.hand.x, DECO.hand.y, fairX, fairY);
    const img = this.add.image(from.x, from.y, food).setDepth(13).setScale(0.9);
    this.launch(img, from, to, 240 + fair * 0.2, 90 + dist * 0.08, scaleTo, () => this.foodArrives(img, target, to, food));
  }

  private foodArrives(img: Phaser.GameObjects.Image, target: Target, to: Pt, food: Food) {
    img.destroy();
    if (this.mode === "ending" || this.mode === "over") return;
    if (target.kind === "rival" && target.rival.targetable) {
      if (this.behindLady(target.rival, to)) this.lunchLadyHit(food);
      else this.contact(target.rival, food, to);
      return;
    }
    const escaped = target.kind === "rival" && (target.rival.state === "lowering" || target.rival.state === "hidden");
    if (target.kind !== "lunchLady" && this.lunchLady.covers(to)) {
      this.lunchLadyHit(food);
      if (escaped) this.announce(this.copy.throwing.overLady);
      return;
    }
    if (escaped && target.kind === "rival") this.escapedWord(target.rival, to);
    if (target.kind === "lunchLady" && this.lunchLady.active) {
      const c = this.lunchLady.center();
      if (Phaser.Math.Distance.Between(c.x, c.y, to.x, to.y) < 140) {
        this.lunchLadyHit(food);
        return;
      }
    }
    if (target.kind === "point") {
      for (const r of this.rivals) {
        if (!r.targetable) continue;
        const f = r.face();
        if (Phaser.Math.Distance.Between(f.x, f.y, to.x, to.y) < 80) {
          this.contact(r, food, to);
          return;
        }
      }
    }
    this.miss(to, food, target.kind === "rival" ? target.rival : undefined);
  }

  private escapedWord(r: Rival, to: Pt) {
    if (this.t - (this.escapedAt.get(r) ?? -Infinity) < 600) return;
    this.escapedAt.set(r, this.t);
    this.word(this.copy.throwing.escaped, to.x, to.y - 40, CSS.paper, r.slot.row === "back" ? 28 : 34);
  }

  private contact(r: Rival, food: Food, at: Pt) {
    if (!r.shielded) {
      this.rivalHit(r, food);
      return;
    }
    if (food !== "apple") {
      this.blocked(r, food, at);
      return;
    }
    r.loseTray();
    this.sfx("clang", 0.8, 0.8);
    this.word(this.copy.food.trayWord, r.x + 90 * r.scale, r.top() - 6, CSS.paper, r.slot.row === "back" ? 30 : 36);
    this.foodNews("knock", this.copy.food.traySay, this.copy.food.trayAnnounce);
    this.rivalHit(r, food);
  }

  private neighborLaugh(source: Rival | null) {
    if (this.mode !== "playing" || this.t - this.lastLaughAt < 2200 || Math.random() > 0.6) return;
    const pool = this.rivals.filter((r) => r !== source && r.state === "up" && !r.brawl);
    const near = source ? pool.filter((r) => Math.abs(r.slot.key - source.slot.key) === 1) : [];
    const r = Phaser.Utils.Array.GetRandom(near.length ? near : pool) as Rival | undefined;
    if (!r?.laughAt()) return;
    this.lastLaughAt = this.t;
    if (Math.random() < 0.35) r.taunt(Phaser.Utils.Array.GetRandom(this.copy.laughAt) as string);
  }

  private foodNews(key: LessonId, say: string, message: string) {
    if (this.mode !== "playing") return;
    this.milaTeach(key, say, 2400, "cheer");
    this.announce(message, `food-${key}`, 2500);
  }

  private peelSlot(at: Pt, near?: Rival) {
    if (near) return this.rivals.indexOf(near);
    let best = -1;
    let bestD = Infinity;
    this.rivals.forEach((r, i) => {
      const back = r.slot.row === "back";
      const halfW = back ? 133 : 180;
      if (Math.abs(at.x - r.x) >= halfW || at.y < r.upY - 240 * r.slot.scale || at.y > r.tableY + (back ? 112 : 150)) return;
      const d = Phaser.Math.Distance.Between(at.x, at.y, r.x, r.tableY);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return best;
  }

  private dropPeel(at: Pt, near?: Rival) {
    const i = this.peelSlot(at, near);
    if (i < 0 || this.peels.has(i)) return false;
    const r = this.rivals[i];
    const back = r.slot.row === "back";
    const tableScale = back ? 0.7 : 0.95;
    const dx = Phaser.Math.Clamp(at.x - r.x, -90, 90) * tableScale;
    const scale = back ? 0.8 : 1.02;
    const to = { x: r.x + dx, y: r.tableY + 22 * tableScale };
    const img = this.add.image(at.x, at.y, "banana").setDepth(13).setScale(back ? 0.5 : 0.65);
    const peel: Peel = { img, dx, landed: false, armed: false };
    this.peels.set(i, peel);
    this.launch(img, at, to, 300, 70, scale, () => {
      if (this.peels.get(i) !== peel) return;
      img.setTexture("banana-peel").setOrigin(0.5, 1).setPosition(this.rivals[i].x + dx, to.y).setAngle(0).setScale(scale).setDepth(back ? 4.3 : 7.3);
      peel.landed = true;
      peel.armed = r.state === "hidden" || r.state === "lowering";
      this.sfx("splat", 0.3, 1.4);
      this.foodNews("peel", this.copy.food.peelSay, this.copy.food.peelAnnounce(r.slot.key));
    });
    return true;
  }

  private checkPeel(r: Rival) {
    const i = this.rivals.indexOf(r);
    const peel = this.peels.get(i);
    if (!peel?.landed) return;
    if (!peel.armed) {
      if (r.state === "hidden") peel.armed = true;
      return;
    }
    if (r.state !== "up" || this.mode !== "playing") return;
    this.peels.delete(i);
    r.daze(this.t, FOOD_EFFECTS.slipMs, "slip");
    this.sfx("slip", 0.9);
    const back = r.slot.row === "back";
    this.word(this.copy.food.slipWord, r.x, r.top() - 40, CSS.sun, back ? 34 : 42);
    const img = peel.img;
    if (this.ctx.reducedMotion) img.destroy();
    else this.tweens.add({ targets: img, x: img.x + Phaser.Math.Between(-90, 90), y: img.y - 110, angle: 320, alpha: 0, duration: 420, ease: "Quad.easeOut", onComplete: () => img.destroy() });
    this.foodNews("slip", this.copy.food.slipSay, this.copy.food.slipAnnounce(r.slot.key));
    this.neighborLaugh(r);
  }

  private splash(source: Rival) {
    const from = source.face();
    for (const r of this.rivals) {
      if (r === source || Math.abs(r.slot.key - source.slot.key) !== 1 || !r.targetable || r.shielded) continue;
      const to = r.face();
      const img = this.add.image(from.x, from.y, "grapes").setDepth(13).setScale(0.4 * source.scale);
      this.launch(img, from, to, 230, 70, 0.32 * r.scale, () => {
        img.destroy();
        if (this.mode === "ending" || this.mode === "over" || !r.targetable || r.shielded) return;
        r.daze(this.t, FOOD_EFFECTS.splashMs, "splash");
        this.sfx("splat", 0.35, 1.3);
        this.word(this.copy.food.splashWord, r.x, r.top() - 40, CSS.plum300, r.slot.row === "back" ? 30 : 36);
        this.foodNews("splash", this.copy.food.splashSay, this.copy.food.splashAnnounce);
      });
    }
  }

  private miss(at: Pt, food: Food, near?: Rival) {
    this.streak = 0;
    this.hud.setStreak(0);
    this.sfx("splat", 0.5);
    if (food === "banana" && this.mode === "playing" && this.dropPeel(at, near)) return;
    let depth = 1.5;
    let scale = 0.7;
    for (const { slot, x, tableY } of this.rivals) {
      const back = slot.row === "back";
      const halfW = back ? 133 : 180;
      const bottom = tableY + (back ? 112 : 150);
      if (Math.abs(at.x - x) < halfW && at.y > tableY - 20 && at.y < bottom) {
        depth = back ? 4.2 : 7.2;
        scale = back ? 0.5 : 0.65;
      }
    }
    this.decal(FOOD_STAINS[food], at.x, at.y, depth, scale);
  }

  private appleBounce(r: Rival, from: Pt) {
    if (this.ctx.reducedMotion) return;
    const dir = from.x < this.frame.width / 2 ? -1 : 1;
    const s = r.slot.row === "back" ? 0.5 : 0.7;
    const img = this.add.image(from.x, from.y, "apple").setDepth(13).setScale(s);
    this.tweens.add({ targets: img, x: from.x + dir * Phaser.Math.Between(90, 150), angle: dir * 300, duration: 560, ease: "Sine.easeOut" });
    this.tweens.chain({
      targets: img,
      tweens: [
        { y: from.y - Phaser.Math.Between(70, 110), duration: 230, ease: "Quad.easeOut" },
        { y: r.tableY + 10, alpha: 0.2, duration: 330, ease: "Quad.easeIn" },
      ],
      onComplete: () => img.destroy(),
    });
  }

  private blocked(r: Rival, food: Food, at: Pt) {
    r.block();
    this.streak = 0;
    this.hud.setStreak(0);
    this.sfx("clang", 0.9);
    const back = r.slot.row === "back";
    this.word(this.copy.tray.word, r.x, r.top() - 40, CSS.paper, back ? 34 : 42);
    const img = this.add.image(at.x, at.y, food).setDepth(13).setScale(back ? 0.5 : 0.65);
    const to = { x: at.x + Phaser.Math.Between(-110, 110), y: r.tableY + 6 };
    this.launch(img, at, to, 420, 70, back ? 0.45 : 0.6, () => {
      img.destroy();
      this.decal(FOOD_STAINS[food], to.x, to.y, back ? 4.2 : 7.2, back ? 0.45 : 0.6);
    });
    if (!this.trayHinted) {
      this.trayHinted = true;
      this.milaTeach("block", this.copy.tray.hitSay, 2200);
      this.announce(this.copy.tray.hitAnnounce);
    } else if (Math.random() < 0.5) {
      r.taunt(this.copy.tease);
    }
  }

  private rivalHit(r: Rival, food: Food | "pudding") {
    const f = r.face();
    const top = r.top();
    const back = r.slot.row === "back";
    const wasBig = r.hp > 1;
    const meal = r.eating;
    const out = r.hit(this.t, food === "apple" || food === "pudding", FOOD_STAINS[food]);
    if (food === "apple") this.appleBounce(r, f);
    if (food === "grapes") this.splash(r);
    if (food === "apple" && wasBig) this.foodNews("big", this.copy.food.bigSay, this.copy.food.bigAnnounce);
    if (out.result === "down") this.impact(Math.max(out.interrupted ? IMPACT.interrupt : 0, r.def.kind === "big" ? IMPACT.big : 0));
    if (out.result === "hurt") {
      this.sfx("bonk", 0.9);
      this.hitScore += SCORE.bigHurt;
      this.word(this.copy.throwing.ouch, f.x, top - 40, CSS.paper, back ? 36 : 44);
      this.popScore(`+${SCORE.bigHurt}`, f.x + 64 * r.scale, f.y, undefined, 36);
      this.updateScore();
      return;
    }
    this.sfx("hit", 0.9);
    if (food === "apple") this.sfx("bonk", 0.5, 1.3);
    this.hits += 1;
    if (meal) this.time.delayedCall(120, () => r.taunt(this.copy.habits.mine));
    if (this.mode === "playing") this.countHit(r, food);
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const combo = this.streak >= 2 ? SCORE.comboStep * (Math.min(this.streak, SCORE.comboCap) - 1) : 0;
    const points = r.def.points * (r.brawl ? SCORE.brawlMultiplier : 1);
    const bonus = out.interrupted ? SCORE.interruptBonus : 0;
    this.hitScore += points;
    this.comboScore += combo;
    if (bonus) {
      this.interrupts += 1;
      this.interruptScore += bonus;
      this.time.delayedCall(this.ctx.reducedMotion ? 0 : 240, () => this.sfx("plop", 0.9));
      this.milaFeel("cheer", 900);
      this.announce(this.copy.throwing.interruptAnnounce, "interrupt", 2500);
    } else if (out.early && this.mode === "playing") {
      this.milaTeach("early", this.copy.throwing.earlySay, 1800);
      this.announce(this.copy.throwing.earlyAnnounce, "early", ROUND_MS);
    }
    this.updateScore();
    const word = bonus ? this.copy.throwing.interruptWord : food === "pudding" ? this.copy.catch.hitWord : (Phaser.Utils.Array.GetRandom(this.copy.hitWords[food]) as string);
    this.word(word, f.x, top - 44, bonus ? CSS.mint : CSS.sun, back ? 38 : 48);
    this.popScore(`+${points + combo + bonus}`, f.x + 64 * r.scale, f.y, r.brawl ? CSS.sun : CSS.screen, 36);
    this.burst(f.x, f.y, 4, "spark");
    this.hud.setStreak(this.streak);
    if (this.streak > 0 && this.streak % 5 === 0) {
      this.sfx("combo", 0.9);
      this.milaChat(Phaser.Utils.Array.GetRandom(this.copy.cheer) as string, 1000, "cheer");
    }
    this.announce(this.copy.throwing.hit, "hit", 1200);
    this.neighborLaugh(r);
    if (this.tutorial === "throw" && r === this.tutorialRival) {
      this.hud.hidePointer();
      this.milaSay(this.copy.tutorial.thrown, 1400, "cheer", true);
      this.time.delayedCall(1100, () => this.tutorialDuck());
    } else if (this.tutorial === "duck" && r === this.tutorialRival) {
      this.hud.pulseDuck(false);
      const retry = this.duckTries < 2;
      const line = retry ? this.copy.tutorial.earlyRetry : this.copy.tutorial.early;
      this.milaSay(line, 2200, "cheer", true);
      this.announce(line);
      this.time.delayedCall(retry ? 1700 : 1500, () => (retry ? this.tutorialDuck() : this.tutorialCatch()));
    } else if (this.tutorial === "catch" && r === this.tutorialRival) {
      const caught = food === "pudding";
      const line = caught ? this.copy.tutorial.caught : this.copy.tutorial.catchEarly;
      this.milaSay(line, caught ? 1800 : 2800, "cheer", true);
      this.announce(line);
      this.time.delayedCall(caught ? 1300 : 2400, () => this.endTutorial());
    }
  }

  private countHit(r: Rival, food: Food | "pudding") {
    if (r.brawl) this.feats.brawlHits += 1;
    if (food === "pudding" && !this.feats.returned.includes(r.def.kind)) this.feats.returned.push(r.def.kind);
  }

  private popScore(text: string, x: number, y: number, color = CSS.screen, rise = 60) {
    if (!this.tutorial) this.words.score(text, x, y, color, rise);
  }

  private updateScore() {
    if (this.tutorial) return;
    const score = Math.max(0, this.hitScore + this.comboScore + this.interruptScore - this.lunchLadyPenalty);
    this.hud.setScore(score, true);
    this.ctx.onEvent({ type: "score", score });
  }

  private cookWarn() {
    this.cook.warn();
    this.cookTook = 0;
    this.sfx("clang", 0.45);
    this.word(this.copy.cook.word, 150, 500 + this.frame.drop, CSS.paper, 40);
    this.milaSay(this.copy.cookLines[(this.cookIndex - 1) % this.copy.cookLines.length], 2200, "shout", true);
    this.announce(this.copy.cook.announce);
  }

  private confiscate(food: Food, from: { x: number; y: number }) {
    this.cookTook += 1;
    this.confiscated += 1;
    const to = this.cook.basket();
    const img = this.add.image(from.x, from.y - 20, food).setDepth(12.5).setScale(0.7);
    if (this.ctx.reducedMotion) {
      img.destroy();
      return;
    }
    this.tweens.add({ targets: img, x: to.x, y: to.y, scale: 0.45, angle: Phaser.Math.Between(-90, 90), duration: 380, ease: "Quad.easeIn", onComplete: () => img.destroy() });
  }

  private cookArrive() {
    const take = Math.min(COOK.take, this.ammo.length);
    for (let i = 0; i < take; i += 1) {
      const food = this.ammo.pop();
      const spot = { x: AMMO_SPOTS[this.ammo.length].x, y: AMMO_SPOTS[this.ammo.length].y + this.frame.drop };
      if (food) this.time.delayedCall(i * 140, () => this.confiscate(food, spot));
    }
    this.refreshAmmo(false);
    const at = { x: this.cook.img.x + 70, y: this.cook.img.y - this.cook.img.displayHeight - 10 };
    if (take > 0) {
      this.sfx("plop", 0.8);
      this.word(this.copy.cook.took, at.x, at.y, CSS.tomato, 44);
      this.milaFeel("shout", 1200);
      this.announce(this.copy.cook.tookAnnounce(take));
    } else {
      this.sfx("laugh", 0.6);
      this.word(this.copy.cook.nothing, at.x, at.y, CSS.paper, 44);
      this.milaFeel("cheer", 1600);
      this.announce(this.copy.cook.nothingAnnounce);
    }
  }

  private lunchLadyHit(food: Food = "sandwich") {
    if (!this.lunchLady.busy) this.lunchLady.scold();
    this.lunchLady.stain(this.lunchLady.center(), FOOD_STAINS[food]);
    this.lunchLadyPenalty += SCORE.lunchLadyPenalty;
    this.streak = 0;
    this.hud.setStreak(0);
    this.updateScore();
    const c = this.lunchLady.center();
    this.sfx("splat", 0.7);
    this.sfx("honk", 0.9);
    this.word(this.copy.lady.hey, c.x, c.y - 140, CSS.tomato, 56);
    this.popScore(`-${SCORE.lunchLadyPenalty}`, c.x, c.y - 70);
    if (this.lunchLadyPenalty === SCORE.lunchLadyPenalty) this.milaSay(this.copy.lady.hitSay, 1500, "shout", true);
    else this.milaFeel("shout", 1200);
    this.announce(this.copy.lady.hitAnnounce(SCORE.lunchLadyPenalty));
  }

  private updateDuck(dt: number) {
    const canAct = this.mode === "playing" || this.mode === "tutorial";
    const want = canAct && (this.keys.down.isDown || this.keys.s.isDown || this.keys.shift.isDown || this.duckPointer !== null);
    if (want !== this.ducking) {
      this.ducking = want;
      this.tweens.killTweensOf([this.deco, this.mila]);
      this.deco.setX(DECO.x).setAngle(0);
      const ms = this.ctx.reducedMotion ? 60 : 110;
      const dy = this.frame.drop;
      this.tweens.add({ targets: this.deco, y: DECO.standY + dy + (want ? DECO.duckDrop : 0), duration: ms, ease: "Quad.easeOut" });
      this.tweens.add({ targets: this.mila, y: MILA.y + dy + (want ? MILA.duckDrop : 0), duration: ms + 30, ease: "Quad.easeOut" });
      this.phewUntil = 0;
      this.tossUntil = 0;
      this.poseUntil = 0;
      this.restDeco();
      this.dressMila();
      this.decoRig.shape(want ? DECO_DUCK : DECO_RISE);
      this.milaRig.shape(want ? MILA_DUCK : MILA_RISE);
      if (want) {
        this.sfx("duck", 0.6);
        this.bubble.hide();
      } else {
        this.roseAt = this.t;
        if (this.bubble.container.visible) this.tweens.add({ targets: this.bubble.container, y: this.balloonY(false), duration: ms + 30, ease: "Quad.easeOut" });
        this.parkWords(this.balloonY(false));
      }
    }
    if (this.ducking) {
      this.reloadAcc += dt;
      while (this.reloadAcc >= RELOAD_MS) {
        this.reloadAcc -= RELOAD_MS;
        if (this.ammo.length < AMMO_MAX) {
          this.ammo.push(this.randomFood());
          this.tossSnack(this.ammo.length - 1);
          this.refreshAmmo(true);
          this.sfx("reload", 0.5, 1 + this.ammo.length * 0.05);
        }
      }
    } else {
      this.reloadAcc = Math.min(this.reloadAcc, RELOAD_MS * 0.5);
    }
    const above = this.lobShot !== null;
    const danger = !above && this.incoming > 0 && this.t >= this.invulnerableUntil && !this.slowShot && this.tutorial !== "catch";
    this.hud.setDuck(this.ducking ? (above ? "rise" : "down") : danger && canAct ? "danger" : "idle");
  }

  private updateClock() {
    const g = this.clockHands;
    g.clear();
    const cx = this.clock.x;
    const cy = this.clock.y;
    const k = this.mode === "playing" || this.mode === "ending" ? Phaser.Math.Clamp(this.roundT / ROUND_MS, 0, 1) : 0;
    const a = -Math.PI / 2 + k * Math.PI * 2;
    g.lineStyle(8, HEX.ink, 1);
    g.lineBetween(cx, cy, cx + Math.cos(a) * 32, cy + Math.sin(a) * 32);
    const s = -Math.PI / 2 + ((this.roundT % 6000) / 6000) * Math.PI * 2;
    g.lineStyle(3, HEX.tomato, 1);
    g.lineBetween(cx, cy, cx + Math.cos(s) * 38, cy + Math.sin(s) * 38);
  }

  private moodAt(rt: number): LunchMood {
    if (this.brawlUntil) return "brawl";
    if (rt >= PHASES[PHASES.length - 1].from) return "final";
    return rt >= PHASES[2].from ? "heat" : "calm";
  }

  private win() {
    if (this.mode !== "playing") return;
    this.mode = "ending";
    this.finishRound();
    this.setPose("cheer");
    this.milaFace = "cheer";
    wearKid(this.mila, "mila-cheer", MILA.feet);
    this.milaUntil = 0;
    this.decoRig.shape(DECO_CHEER);
    this.milaRig.shape(MILA_HOP);
    this.sfx("bell", 1);
    this.music.quiet();
    this.time.delayedCall(650, () => this.music.finale(true));
    if (!this.ctx.reducedMotion) {
      this.tweens.add({ targets: this.bell, angle: { from: -12, to: 12 }, duration: 60, yoyo: true, repeat: 9, onComplete: () => this.bell.setAngle(0) });
      this.tweens.add({ targets: [this.deco, this.mila], y: "-=30", duration: 180, yoyo: true, repeat: 2, ease: "Quad.easeOut" });
    }
    this.word(this.copy.win.ring, this.bell.x, this.bell.y + 120, CSS.sun, 56);
    this.flash(this.copy.win.title, CSS.sun, 1500, this.copy.win.sub, "headline");
    this.standUp(true);
    this.burst(DECO.x, 520 + this.frame.drop, 14);
    this.announce(this.copy.win.announce);
    this.time.delayedCall(2500, () => this.finish(true));
  }

  private lose() {
    this.mode = "ending";
    this.finishRound();
    this.setPose("splat");
    this.milaFace = "shout";
    wearKid(this.mila, "mila-shout", MILA.feet);
    this.decoRig.shape(DECO_HIT);
    this.milaRig.shape(MILA_START);
    this.sfx("lose", 1);
    this.music.quiet();
    this.time.delayedCall(700, () => this.music.finale(false));
    this.flash(this.copy.lose.title, CSS.tomato, 1500, this.copy.lose.sub, "headline");
    this.standUp(false);
    this.announce(this.copy.lose.announce);
    this.time.delayedCall(2000, () => this.finish(false));
  }

  private rantSpot() {
    const backs = this.rivals.filter((r) => r.slot.row === "back").sort((a, b) => a.x - b.x);
    return { backs, x: (backs[backs.length - 2].x + backs[backs.length - 1].x) / 2 };
  }

  private standUp(won: boolean) {
    const lines = this.copy.ending;
    const stopX = this.rantSpot().x;
    const picked = new Map<number, Gloat>();
    let speakers = 0;
    const react = (r: Rival) => {
      if (won) {
        const speaks = speakers < 2 && Math.abs(r.x - stopX) > 200;
        if (speaks) speakers += 1;
        r.react("huff", speaks ? (Phaser.Utils.Array.GetRandom(lines.sulk) as string) : undefined);
        return;
      }
      const [main, alt] = PERSONALITY[r.def.kind];
      const kind = [r.slot.key - 1, r.slot.key + 1].some((k) => picked.get(k) === main) ? alt : main;
      picked.set(r.slot.key, kind);
      const speaks = speakers < 2 && Math.abs(r.x - stopX) > 200;
      if (speaks) speakers += 1;
      r.react(kind, speaks ? (Phaser.Utils.Array.GetRandom(lines[kind]) as string) : undefined);
    };
    let standing = 0;
    let rising = 0;
    for (const r of this.rivals) {
      if (r.state === "stunned" || r.state === "dazed") continue;
      if (r.state === "hidden") {
        const delay = 150 + rising * 120;
        rising += 1;
        this.time.delayedCall(delay, () => {
          const kind = this.pickKind();
          r.rise(kind, this.pickLook(kind), this.t, 0, { hold: true });
        });
        this.time.delayedCall(delay + 260, () => react(r));
        continue;
      }
      r.stay(this.t);
      this.time.delayedCall(r.state === "rising" ? 260 : 60 + standing * 110, () => react(r));
      standing += 1;
    }
    this.time.delayedCall(420, () => this.ladyStorms(won));
  }

  private ladyStorms(won: boolean) {
    if (this.mode !== "ending" && this.mode !== "over") return;
    const { backs, x: stopX } = this.rantSpot();
    this.lunchLady.storm(frameX(this.frame, LUNCH_LADY.enterX), stopX, () => {
      const x = this.lunchLady.img.x;
      this.sfx("whistle", 0.7);
      this.word(this.copy.lady.whistle, x, this.lunchLady.top() - 30, CSS.paper, 46);
      let spoke = false;
      for (const r of backs) {
        if (Math.abs(r.x - x) > 200 || !r.react("surprise", spoke ? undefined : this.copy.ending.surprise)) continue;
        spoke = true;
        this.time.delayedCall(380, () => r.visible && r.state !== "lowering" && r.lower(() => undefined));
      }
      if (won) this.time.delayedCall(250, () => this.milaSay(this.copy.win.ladySay, 1600, "cheer", true));
    });
  }

  private finishRound() {
    this.lobShot = null;
    this.lobSpot.clear();
    this.report = this.insight();
    this.wipe = null;
    this.messy = false;
    this.napkinInHand = false;
    this.hat.setVisible(false);
    this.endSlow();
    this.brawlUntil = 0;
    this.hud.setBrawl(false);
    this.cook.hide();
    this.hud.hideControls();
    this.hud.setStreak(0);
    this.bubble.hide();
    this.ducking = false;
    this.duckPointer = null;
    this.tossUntil = 0;
    this.phewUntil = 0;
    this.dropLanding();
    this.refreshAmmo(false);
    this.tweens.killTweensOf([this.deco, this.mila]);
    this.deco.setPosition(DECO.x, DECO.standY + this.frame.drop).setAngle(0);
    this.mila.setPosition(MILA.x, MILA.y + this.frame.drop);
    this.decoRig.breathe();
    this.milaRig.breathe();
    for (const p of this.projectiles) {
      p.ring?.destroy();
      this.tweens.add({ targets: p.img, alpha: 0, duration: 200, onComplete: () => p.img.destroy() });
    }
    this.projectiles = [];
    this.incoming = 0;
  }

  private settleHelp(won: boolean, stars = 0) {
    const best = Math.max(getGameRecord("food-fight").bestStars, stars);
    writeSave({ help: nextHelp(this.help, { won, lives: this.lives, timeMs: this.roundT }, best) });
  }

  private finish(won: boolean) {
    this.mode = "over";
    const lifeBonus = won ? this.lives * SCORE.lifeBonus : 0;
    const spotless = won && this.hitsTaken === 0 && this.hits >= SCORE.cleanHits;
    const clean = spotless ? SCORE.cleanBonus : 0;
    const text = this.copy.result;
    const breakdown = [
      { label: text.hits(this.hits), value: this.hitScore },
      { label: text.interrupts(this.interrupts), value: this.interruptScore },
      { label: text.streaks, value: this.comboScore },
    ];
    if (won) breakdown.push({ label: text.napkinsLeft, value: lifeBonus });
    if (clean) breakdown.push({ label: text.spotless, value: clean });
    if (this.lunchLadyPenalty) breakdown.push({ label: text.scolding, value: -this.lunchLadyPenalty });
    const score = Math.max(0, breakdown.reduce((a, b) => a + b.value, 0));
    const rows = breakdown.filter((row, i) => i === 0 || row.value !== 0);
    const stars = won ? (score >= SCORE.threeStars ? 3 : score >= SCORE.twoStars ? 2 : 1) : 0;
    const achievements: string[] = [];
    if (won) achievements.push("fight-win");
    if (spotless) achievements.push("fight-clean");
    if (this.bestStreak >= 10) achievements.push("fight-sharpshooter");
    this.feats.hitsTaken = this.hitsTaken;
    this.feats.stars = stars;
    const book = loadSave();
    const challenges = settleChallenges(book, this.feats);
    writeSave({ feats: book.feats, returned: book.returned });
    this.settleHelp(won, stars);
    this.ctx.onEvent({ type: "score", score });
    const result: GameResult = {
      won,
      score,
      stars,
      breakdown: rows,
      stats: {
        hits: this.hits,
        hitPoints: this.hitScore,
        interrupts: this.interrupts,
        interruptPoints: this.interruptScore,
        comboPoints: this.comboScore,
        lives: this.lives,
        hitsTaken: this.hitsTaken,
        napkins: this.napkinsFound,
        lunchLadyHits: Math.round(this.lunchLadyPenalty / SCORE.lunchLadyPenalty),
        bestStreak: this.bestStreak,
        throws: this.throws,
        timeMs: Math.round(this.roundT),
      },
      achievements,
      telemetry: this.report ?? undefined,
      copy: won ? text.won : text.lost,
      summary: text.summary(this.hits, this.bestStreak, this.confiscated),
      ...(won && stars < 3 ? { starHint: text.starHint((stars === 1 ? SCORE.twoStars : SCORE.threeStars) - score, stars + 1) } : {}),
      ...challengeGoals(challenges, this.ctx.locale),
    };
    this.ctx.onEvent({ type: "finished", result });
  }

  update(_time: number, delta: number) {
    if (this.frozenUntil) {
      if (this.time.now < this.frozenUntil) return;
      this.frozenUntil = 0;
      this.tweens.resumeAll();
    }
    this.ambience.update(this.time.now);
    if (this.mode === "attract" || this.mode === "over") return;
    const dt = Math.min(delta, 100) * this.slowScale;
    this.t += dt;
    if (this.mode === "playing") this.roundT = this.t - this.roundStart;
    this.updateDuck(dt);
    this.updateProjectiles();
    this.updateRivals();
    this.lunchLady.update(dt);
    if (this.lunchLady.paused && !this.ladyWasPaused && this.mode === "playing") {
      const table = SLOTS[this.ladyStop].key;
      this.milaTeach("stop", this.copy.lady.stopSay(table), 1600);
      this.announce(this.copy.lady.stopAnnounce(table));
    }
    this.ladyWasPaused = this.lunchLady.paused;
    this.cook.update(dt, () => this.cookArrive(), () => this.cook.leave(this.cookTook > 0));
    if (this.ladyWasActive && !this.lunchLady.active) this.ladyGoneAt = this.t;
    this.ladyWasActive = this.lunchLady.active;
    if (this.poseUntil && this.t >= this.poseUntil && this.mode !== "ending") {
      this.poseUntil = 0;
      this.restDeco();
    }
    if (this.phewUntil && this.t >= this.phewUntil && this.mode !== "ending") {
      this.phewUntil = 0;
      this.restDeco();
    }
    if (this.milaUntil && this.t >= this.milaUntil && this.mode !== "ending") {
      this.milaUntil = 0;
      this.milaFace = "peek";
      this.dressMila();
    }
    if (this.tossUntil && this.t >= this.tossUntil && this.mode !== "ending") {
      this.tossUntil = 0;
      this.dressMila();
    }
    this.updateWipe();
    this.updateHat();
    this.updateClock();
    if (this.mode !== "playing") return;
    const left = ROUND_MS - this.roundT;
    this.hud.setTimer(left, ROUND_MS, false);
    this.updateBrawl();
    this.updateLob(dt);
    this.warnSecond();
    this.spawn();
    this.music.play(this.moodAt(this.roundT));
    if (!this.rushTold && this.roundT >= TRAY_RUSH.from && !this.brawlUntil && this.t >= this.milaPriorityUntil) {
      this.rushTold = true;
      this.milaTeach("rush", this.copy.tray.rushSay, 2400);
      this.announce(this.copy.tray.rushAnnounce);
    }
    const ladyDue = this.lunchLadyIndex < this.order.lady.length && this.roundT >= this.order.lady[this.lunchLadyIndex];
    if (ladyDue && !this.lunchLady.active && !this.brawlUntil && this.t >= this.ladyGoneAt + LUNCH_LADY.minGap) {
      this.lunchLadyIndex += 1;
      this.startLunchLady();
      this.sfx("whistle", 0.45);
      this.word(this.copy.lady.whistle, this.frame.width - 120, 400, CSS.paper, 40);
      if (this.lunchLadyIndex === 1) this.milaSay(this.copy.lady.say, 2000, "shout", true);
      else this.milaFeel("shout", 1200);
      this.announce(this.copy.lady.announce);
    }
    const cookDue = this.cookIndex < this.order.cook.length && this.roundT >= this.order.cook[this.cookIndex];
    if (cookDue && !this.cook.busy && !this.brawlUntil) {
      this.cookIndex += 1;
      this.cookWarn();
    }
    const sec = Math.ceil(left / 1000);
    if (left <= 10000 && !this.warnedLast) {
      this.warnedLast = true;
      this.flash(this.copy.lastSeconds.title, CSS.tomato, 900);
      this.announce(this.copy.lastSeconds.announce);
    }
    if (left <= 10000 && sec !== this.lastSecond) {
      this.lastSecond = sec;
      this.sfx("tick", 0.7);
    }
    if (left <= 0) this.win();
  }
}
