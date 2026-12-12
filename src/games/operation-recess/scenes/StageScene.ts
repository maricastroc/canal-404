import * as Phaser from "phaser";
import type { GameHostContext, GameResult, LevelRecord, ResultTelemetry } from "@/games/types";
import { ARENA_GROW, ARENA_ZOOM, EXTRAS_CAP, FLOOR_Y, GRAVITY, H, HEARTS, HIT_STOP_MS, INVULN_MS, JUMP_V, KID_SCALE, KNOCK_X, KNOCK_Y, SCORE, TILE, W, ZOOM } from "../config";
import { notifyAlbum, STICKER_IDS, STICKER_NAMES, type StickerId } from "../album";
import { COPY, levelCopy, type Blame, type LevelCopy, type RecessCopy } from "../copy";
import { FULL_FRAME, type Frame } from "../layout";
import { LEVELS, type EnemyStyle, type LevelDef, type Theme } from "../levels";
import { recessStarHint, recessStars } from "../score";
import { RecessMusic } from "../music";
import { addSticker, loadSave, writeSave, type RecessSave } from "../save";
import { RECESS_SFX, type RecessSfx } from "../sounds";
import { TraceRecorder } from "../trace";
import { BALLOON_FONT, cartoonText, speechBalloon } from "../../kit/ui";
import { eachKeyOnce } from "../../kit/keys";
import { reportFailedLoads } from "../../kit/load";
import { coarsePointer, isTouchPointer } from "../../kit/touch";
import { Inspector } from "./boss";
import { loadLevelArt } from "./BootScene";
import { FrameCamera, type Focus, type High } from "./camera";
import { TouchDeck } from "./deck";
import { CommonMonitor, makeEnemy, ShieldMonitor, Wave, WhistleMonitor, type Enemy, type HeroView, type MonitorRank, type Orderer, type StageApi, type Summon } from "./enemies";
import { Ball, BallSpawner, Bell, Cart, Item } from "./hazards";
import { currentFrame, watchFrame } from "./frame";
import { GraphicsCull } from "./cull";
import { BookTower } from "./bookTower";
import { Locker, makeGadgetTextures, Pad, Rope, Searchlight, Watcher, WobblyShelf, type HeroState } from "./gadgets";
import { RecessHud } from "./hud";
import { EdgeMarkers, type Mark } from "./markers";
import { Hero, type JumpPress } from "./player";
import { Scenery } from "./scenery";
import { buildWorld, cx, cy, type World } from "./world";
import { CSS, HEX } from "@/games/kit/colors";
import { PopWords } from "@/games/kit/fx";
import { PadPoller, stageFocused, type PadEdge } from "../../kit/gamepad";
import { currentDevice } from "@/lib/input-device";

type Mode = "attract" | "play" | "ko" | "won";
type Finisher = "sword" | "wave";
type CamPose = { x: number; y: number; zoom: number };
type Lesson = "walk" | "jump" | "hold" | "attack" | "locker" | "returns" | "watcher" | "rope" | "pad" | "light" | "shield" | "order" | "wobbly" | "tower" | "high" | "sticker" | "guard" | "stomp" | "rush" | "return" | "brace" | "bigwave";
type Anchor = () => { x: number; y: number } | null;
type Chip = { box: Phaser.GameObjects.Container; w: number; h: number; half: number; lift: number; dx: number; leaving: boolean; anchor?: Anchor; at?: { x: number; y: number }; owner?: object };
type Hint = { lesson: Lesson; anchor: Anchor; past: number; owner?: object };
type Checkpoint = { level: number; col: number; score: number; kills: number; killScore: number; stickers: number; extras: number; hits: number };
type Warning = { text: Phaser.GameObjects.Text; x: number; y: number };
type Speech = { box: Phaser.GameObjects.Container; bg: Phaser.GameObjects.Graphics; tail: number; anchor: Anchor; at: { x: number; y: number }; w: number; h: number; half: number; lift: number; who?: object; done: () => void; closing: boolean };
type SayOptions = { scale?: number; who?: object };

function sayBalloon(g: Phaser.GameObjects.Graphics, w: number, h: number, tail: number) {
  g.clear();
  speechBalloon(g, -w / 2, -h / 2, w, h, { x: tail, y: h / 2 + 22 }, { k: 26 / BALLOON_FONT });
}

function chipNote(g: Phaser.GameObjects.Graphics, w: number, h: number) {
  speechBalloon(g, -w / 2, -h / 2, w, h, null, { k: 24 / BALLOON_FONT, fill: HEX.sun });
}

const STEP_MAX_MS = 50;
const FRAME_MAX_MS = 200;
const FIGHT_RANGE = 480;
const TUTORIAL: Lesson[] = ["walk", "jump", "hold", "attack"];
const TAP_RISE = 140;
const HOLD_RISE = 230;
const FULL_RISE = (JUMP_V * JUMP_V) / (2 * GRAVITY);
const LESSON_GAP = 800;
const HINT_GAP = 3500;
const FINAL_VIGNETTE = 0.72;
const RESUME_GRACE_MS = 1500;
const BIG_WAVE_LESSON_MS = 3200;
const STATUE_MARGIN = 260;
const STATUE_SEEN = 60;
const VARY = new Set<RecessSfx>(["hit", "bossHit", "boing", "squash", "block", "step", "whistle", "pop", "land", "swing", "shout", "lunge", "ko"]);
const PITCH_SPREAD = 0.14;
const KNOCKOUT_BELL = 1.3;
const CHEER_HOP = { sticker: 12, knockout: 12, snack: 6 };
const PAGE = { delay: 380, rise: 150, confetti: 12 };
const ALBUM_FLIGHT = { size: 74, right: 70, top: 30, pop: 180, fly: 620 };
const ENTRANCE: Record<Theme, { sound: RecessSfx; volume: number; tone: number; delay: number; repeat: number }> = {
  corridor: { sound: "latch", volume: 0.7, tone: 1, delay: 140, repeat: 1 },
  yard: { sound: "step", volume: 0.5, tone: 1, delay: 0, repeat: 3 },
  library: { sound: "bell", volume: 0.28, tone: 1.7, delay: 120, repeat: 2 },
  office: { sound: "bigWhistle", volume: 0.14, tone: 0.86, delay: 650, repeat: 1 },
};
const BEYOND = { w: 1600, color: HEX.ink };
const HARD_LANDING = 330;
const SAY_GAP = 700;
const CROWD = { reach: 340, tie: 12 };
const SAY_HOLD = 1400;
const SAY_CLOSE_MS = 120;
const TOP_DEPTH = 46;
const WINGS_REVEAL = 300;
const SAFE_MARGIN = 200;
const TITLE_HOLD_MS = 1300;
const BANNER_AFTER_FALL_MS = 740;
const CONFETTI_REST = { door: 1200, final: 2600, fade: 400 };
const VICTORY = { banner: 2800, closeUp: 1900, line: 2900, lineHold: 2500, result: 5600, confetti: 30 };
const CLOSE_UP = { ms: 1000, zoom: { full: 1.6, band: 1.3, tall: 1.15 }, pair: { full: 1.25, band: 1.05, tall: 1 }, widest: 0.68, shift: 0.3, above: 250, below: 80, side: 200, pad: 40 };
const INPUT_EVENTS = ["keydown", "pointerdown", "keyup", "pointerup", "pointercancel"] as const;
const DOWN_EVENTS = new Set<string>(["keydown", "pointerdown"]);
const STOMP = { half: 62, above: 50, below: 45, fall: 150, bounce: 900 };
const BIG_RETURN_REACH = 170;
const RESPAWN_HOLD_MS = 450;
const DOOR_KID: Record<Theme, string> = { corridor: "deco", yard: "lina", library: "mila", office: "lina" };
const learned = new Set<Lesson>();

function leading<K>(counts: Map<K, number>) {
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
}

export class StageScene extends Phaser.Scene {
  private ctx!: GameHostContext;
  private copy!: RecessCopy;
  private text!: LevelCopy;
  private levelIndex = 0;
  private level!: LevelDef;
  private world!: World;
  private hero!: Hero;
  private hud!: RecessHud;
  private enemies: Enemy[] = [];
  private waves: Wave[] = [];
  private balls: Ball[] = [];
  private spawners: BallSpawner[] = [];
  private carts: Cart[] = [];
  private items: Item[] = [];
  private bells: Bell[] = [];
  private lockers: Locker[] = [];
  private watchers: Watcher[] = [];
  private ropes: Rope[] = [];
  private pads: Pad[] = [];
  private spotlights: Searchlight[] = [];
  private shelves: WobblyShelf[] = [];
  private towers: BookTower[] = [];
  private boss: Inspector | null = null;
  private music!: RecessMusic;
  private album!: RecessSave;
  private trace!: TraceRecorder;
  private enemyIndex!: Map<Enemy, number>;
  private arena = { left: 0, right: 0, entered: false };
  private gate: Phaser.GameObjects.Zone | null = null;
  private keys!: Record<"left" | "right" | "a" | "d" | "space" | "up" | "w", Phaser.Input.Keyboard.Key>;
  private mode: Mode = "attract";
  private t = 0;
  private hitStopUntil = 0;
  private hearts = HEARTS;
  private score = 0;
  private kills = 0;
  private killScore = 0;
  private stickers = 0;
  private extras = 0;
  private resumed = false;
  private furthest = 0;
  private hits = 0;
  private invulnUntil = 0;
  private safe = { x: 0, y: 0 };
  private lookAhead = 0;
  private camTop = 0;
  private tutorialOn = false;
  private tutorialFrom = 0;
  private takeoff = FLOOR_Y;
  private lessonEnd = 0;
  private lesson: Lesson | null = null;
  private lessonUntil = 0;
  private lessonPast = Infinity;
  private hintsAt = 0;
  private shown = new Set<Lesson>();
  private called = false;
  private arrows = false;
  private upAt = -1e9;
  private downAt = -1e9;
  private pad = { left: false, right: false, jump: false };
  private heldBefore = false;
  private press: JumpPress | null = null;
  private blamed = new Map<Blame, number>();
  private foes = new Map<MonitorRank, number>();
  private chips: Chip[] = [];
  private words!: PopWords;
  private exitZone: Phaser.Geom.Rectangle | null = null;
  private lastSound = new Map<string, number>();
  private api!: StageApi;
  private uiCam: Phaser.Cameras.Scene2D.Camera | null = null;
  private buildingHud = false;
  private scenery!: Scenery;
  private frame: Frame = FULL_FRAME;
  private frameCam!: FrameCamera;
  private cull!: GraphicsCull;
  private deck!: TouchDeck;
  private markers!: EdgeMarkers;
  private vignette!: Phaser.GameObjects.Image;
  private warnings: Warning[] = [];
  private speech: Speech[] = [];
  private lastSay = -1e9;
  private controlsOn = false;
  private touchUi = coarsePointer();
  private lastDt = 0;
  private finisher: Finisher = "sword";
  private closeTween: Phaser.Tweens.Tween | null = null;
  private closedUp = false;
  private closeK = 0;

  constructor() {
    super("stage");
  }

  init() {
    this.trace = new TraceRecorder();
    this.enemyIndex = new Map();
    this.enemies = [];
    this.waves = [];
    this.balls = [];
    this.spawners = [];
    this.carts = [];
    this.items = [];
    this.bells = [];
    this.lockers = [];
    this.watchers = [];
    this.ropes = [];
    this.pads = [];
    this.spotlights = [];
    this.shelves = [];
    this.towers = [];
    this.boss = null;
    this.arena = { left: 0, right: 0, entered: false };
    this.gate = null;
    this.mode = "attract";
    this.t = 0;
    this.hitStopUntil = 0;
    this.hearts = HEARTS;
    this.score = 0;
    this.kills = 0;
    this.killScore = 0;
    this.stickers = 0;
    this.extras = 0;
    this.resumed = false;
    this.furthest = 0;
    this.hits = 0;
    this.invulnUntil = 0;
    this.lookAhead = 0;
    this.camTop = 0;
    this.tutorialOn = false;
    this.takeoff = FLOOR_Y;
    this.lessonEnd = 0;
    this.lesson = null;
    this.lessonUntil = 0;
    this.lessonPast = Infinity;
    this.hintsAt = 0;
    this.shown = new Set();
    this.called = false;
    this.arrows = false;
    this.blamed = new Map();
    this.foes = new Map();
    this.chips = [];
    this.exitZone = null;
    this.lastSound = new Map();
    this.warnings = [];
    this.speech = [];
    this.lastSay = -1e9;
    this.controlsOn = false;
    this.finisher = "sword";
    this.closeTween = null;
    this.closedUp = false;
    this.closeK = 0;
  }

  preload() {
    loadLevelArt(this, (this.registry.get("level") as number | undefined) ?? 0);
    reportFailedLoads(this, (this.registry.get("ctx") as GameHostContext).onError);
  }

  create() {
    this.ctx = this.registry.get("ctx") as GameHostContext;
    this.levelIndex = Phaser.Math.Clamp((this.registry.get("level") as number | undefined) ?? 0, 0, LEVELS.length - 1);
    this.level = LEVELS[this.levelIndex];
    this.copy = COPY[this.ctx.locale];
    this.text = levelCopy(this.copy, this.level.id);
    const reduced = this.ctx.reducedMotion;
    this.words = new PopWords(this, this.ctx.fonts.display, reduced, TOP_DEPTH);
    const cp = this.registry.get("checkpoint") as Checkpoint | null;
    const resume = Boolean(this.registry.get("resume")) && cp?.level === this.levelIndex ? cp : null;
    if (!resume) this.registry.set("checkpoint", null);

    this.frame = currentFrame(this);
    this.frameCam = new FrameCamera(this.cameras.main);
    this.cameras.main.setZoom(ZOOM);
    this.uiCam = this.cameras.add(0, 0, this.frame.width, this.frame.height).setName("ui");
    this.events.on(Phaser.Scenes.Events.ADDED_TO_SCENE, this.route, this);
    this.scenery = new Scenery(this, this.level, this.level.length * TILE, reduced, this.ctx.fonts, this.copy.signs);
    this.world = buildWorld(this, this.level);
    const width = this.world.width;
    this.physics.world.setBounds(0, -400, width, H + 800);
    this.cameras.main.setBounds(0, 0, width, H);
    this.cameras.main.setBackgroundColor(CSS.ink);

    this.api = {
      scene: this,
      reduced,
      words: this.copy.words,
      barks: this.copy.barks,
      sfx: (name, volume, tone) => this.sfx(name, volume, 0, tone),
      warn: (x, y, ms) => this.warn(x, y, ms),
      word: (text, x, y, color, size) => this.word(text, x, y, color, size),
      burst: (x, y, n, tex) => this.burst(x, y, n, tex),
      dust: (x, y, dir) => this.dust(x, y, dir),
      spawnWave: (x, y, dir, big) => this.addWave(x, y, dir, big),
      groundAt: (x) => this.world.groundAt(x) || this.carts.some((c) => Math.abs(c.img.x - x) < 120),
      parted: (x) => this.parted(x),
      seen: (x, pad) => this.onScreen(x, pad),
      quake: (power) => this.scenery.quake(power),
      room: (event, dir) => this.scenery.room(event, dir),
      busy: (self) => this.crowded(self),
      ahead: (self) => this.spacing(self),
      clang: (x, y) => this.clang(x, y),
      surface: (x, y) => this.surface(x, y),
      impact: (x, power) => this.scenery.impact(x, power),
      say: (text, anchor, force, hold, who) => this.say(text, anchor, force, hold, { who }),
      orderClear: (self) => this.orderClear(self),
      summon: (call) => this.summon(call),
      ordered: (self) => this.ordered(self),
      braced: (self) => this.braced(self),
      phase: (n) => this.bossPhase(n),
    };

    if (this.level.exit) {
      const ex = cx(this.level.exit.col) + TILE / 2;
      this.add.image(ex, FLOOR_Y, "door-plain").setOrigin(0.5, 1).setDepth(3);
      const plaque = cartoonText(this, ex, FLOOR_Y - 290, this.copy.signs.exits[this.level.id as keyof RecessCopy["signs"]["exits"]], { size: 34, color: CSS.ink, font: this.ctx.fonts.display, stroke: 0, shadow: false }).setOrigin(0.5).setDepth(3.2);
      const pg = this.add.graphics().setDepth(3.1);
      pg.fillStyle(HEX.ink, 1);
      pg.fillRoundedRect(ex - plaque.width / 2 - 18, FLOOR_Y - 318, plaque.width + 36, 56, 10);
      pg.fillStyle(HEX.sun, 1);
      pg.fillRoundedRect(ex - plaque.width / 2 - 14, FLOOR_Y - 314, plaque.width + 28, 48, 8);
      this.exitZone = new Phaser.Geom.Rectangle(ex - 50, FLOOR_Y - 250, 100, 250);
    }
    for (const c of this.level.carts ?? []) this.carts.push(new Cart(this, c));
    this.album = loadSave();
    for (const it of this.level.items) this.items.push(it.kind === "sticker" ? new Item(this, it.kind, it.col, it.row, reduced, it.id, this.album.stickers.includes(it.id)) : new Item(this, it.kind, it.col, it.row, reduced));
    for (const col of this.level.checkpoints) this.bells.push(new Bell(this, col));
    for (const b of this.level.balls ?? []) {
      const near = (this.world.props.boxes ?? []).find((img) => Math.abs(img.x - (cx(b.col) + TILE)) < 200) ?? null;
      this.spawners.push(new BallSpawner(this.api, b, (ball) => this.balls.push(ball), near));
    }
    makeGadgetTextures(this);
    (this.level.lockers ?? []).forEach((col, i) => this.lockers.push(new Locker(this.api, col, i, i === 0 && !resume, this.level.theme === "library" ? "returns" : "locker")));
    for (const w of this.level.watchers ?? []) this.watchers.push(new Watcher(this.api, w.col, w.look, this.ctx.fonts.display, this.copy.signs.watcher, this.copy.signs.headline, (x, dir, rehearsal) => this.watcherCaught(x, dir, rehearsal)));
    for (const r of this.level.ropes ?? []) this.ropes.push(new Rope(this.api, r));
    for (const col of this.level.pads ?? []) this.pads.push(new Pad(this.api, col));
    for (const l of this.level.lights ?? []) this.spotlights.push(new Searchlight(this.api, l));
    for (const pl of this.level.platforms) if (pl.wobbly) this.shelves.push(new WobblyShelf(this.api, pl));
    (this.level.towers ?? []).forEach((col, i) => this.towers.push(new BookTower(this.api, col, i, (x0, x1, dir) => this.bury(x0, x1, dir))));

    const startCol = resume ? resume.col : this.level.start;
    if (resume) {
      this.score = resume.score;
      this.kills = resume.kills;
      this.killScore = resume.killScore;
      this.stickers = resume.stickers;
      this.extras = resume.extras;
      this.hits = resume.hits;
      this.resumed = true;
      for (const b of this.bells) if (b.x <= cx(resume.col) + TILE) b.ring(this, true);
      this.ctx.onEvent({ type: "score", score: this.score });
    }
    this.level.enemies.forEach((e, index) => {
      if (resume && e.col < startCol + 4) return;
      const feet = cy((e.row ?? 11) + 1);
      const enemy = makeEnemy(this.api, e.kind, cx(e.col) + TILE / 2, feet, e.style, e.orders);
      this.enemies.push(enemy);
      this.enemyIndex.set(enemy, index);
    });
    if (resume) for (const it of this.items) if (it.img.x < cx(startCol)) it.take(this);

    if (this.level.boss) {
      this.arena.left = cx(this.level.boss.arena);
      this.arena.right = this.arena.left + W;
      this.boss = new Inspector(this.api, this.arena.right - 360, this.arena.left, this.arena.right);
    }

    this.hero = new Hero(this, cx(startCol) + TILE / 2 + (resume ? 60 : 0), FLOOR_Y, {
      sfx: (name, volume) => this.sfx(name, volume, name === "step" ? 120 : 0),
      dust: (x, y, dir) => this.dust(x, y, dir),
      land: (x, drop) => {
        if (!reduced) this.world.flex(x, this.hero.feet, 0.25 + drop / 500);
        if (drop > HARD_LANDING) this.scenery.impact(x, Math.min(1, drop / 600));
        if (Math.abs(this.hero.feet - FLOOR_Y) < 8 && this.scenery.crumble(x, Math.min(1, drop / 400))) this.sfx("creak", 0.5);
      },
      leave: (x, feet) => !reduced && this.world.flex(x, feet, 0.2),
      surface: (x, y) => this.surface(x, y),
    });
    this.safe = { x: this.hero.rect.x, y: this.hero.rect.y };
    this.hero.body.moves = false;

    const solids = this.world.solids;
    const oneWays = this.world.oneWays;
    const carts = this.carts.map((c) => c.img);
    this.physics.add.collider(this.hero.rect, solids);
    this.physics.add.collider(this.hero.rect, oneWays);
    for (const z of [...this.pads.map((p) => p.zone), ...this.shelves.map((s) => s.zone)]) this.physics.add.collider(this.hero.rect, z);
    if (carts.length) this.physics.add.collider(this.hero.rect, carts);
    for (const e of this.enemies) {
      this.physics.add.collider(e.rect, solids);
      this.physics.add.collider(e.rect, oneWays);
      if (carts.length) this.physics.add.collider(e.rect, carts);
    }
    if (this.boss) this.physics.add.collider(this.boss.rect, solids);

    this.camTop = H - H / ZOOM;
    this.cameras.main.startFollow(this.hero.rect, true, 0.14, 0, 0, 0);
    this.cameras.main.centerOn(this.hero.rect.x + 400, H - H / ZOOM / 2);

    this.buildingHud = true;
    const vignette = { corridor: 0.32, yard: 0.18, library: 0.42, office: 0.5 }[this.level.theme];
    this.vignette = this.add.image(0, 0, "vignette").setOrigin(0, 0).setDisplaySize(W, H).setScrollFactor(0).setDepth(50).setAlpha(vignette);
    this.hud = new RecessHud(this, this.ctx.fonts, this.text.title, this.levelIndex, LEVELS.length, reduced, this.ctx.locale, (a) => this.onPad(a), this.level.checkpoints.length);
    this.deck = new TouchDeck(this, this.ctx.fonts, this.copy.deck, this.level.theme, this.hud.touch, (a) => this.onPad(a), reduced);
    this.markers = new EdgeMarkers(this, reduced);
    this.buildingHud = false;
    this.hud.setHearts(this.hearts);
    this.hud.setScore(this.score);
    this.hud.setMonitors(this.kills, this.level.enemies.length);
    this.updateProgress();
    this.setupInput();

    this.events.on(Phaser.Scenes.Events.POST_UPDATE, this.syncVisual, this);
    this.events.on(Phaser.Scenes.Events.RESUME, this.onResume, this);
    this.events.on(Phaser.Scenes.Events.PAUSE, this.onPause, this);
    this.music = new RecessMusic();
    watchFrame(this, (frame) => this.applyFrame(frame));
    const stamp = (e: Event) => {
      if (DOWN_EVENTS.has(e.type)) this.downAt = e.timeStamp;
      else this.upAt = e.timeStamp;
    };
    for (const type of INPUT_EVENTS) window.addEventListener(type, stamp, true);
    const unlisten = () => INPUT_EVENTS.forEach((type) => window.removeEventListener(type, stamp, true));
    this.events.once(Phaser.Scenes.Events.DESTROY, () => {
      this.music.destroy();
      unlisten();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.music.destroy();
      unlisten();
      this.events.off(Phaser.Scenes.Events.RESUME, this.onResume, this);
      this.events.off(Phaser.Scenes.Events.PAUSE, this.onPause, this);
      this.events.off(Phaser.Scenes.Events.POST_UPDATE, this.syncVisual, this);
      this.events.off(Phaser.Scenes.Events.ADDED_TO_SCENE, this.route, this);
      this.uiCam = null;
    });

    this.cull = new GraphicsCull(this.cameras.main);
    this.cull.collect(this.children.list);

    if (!this.registry.get("readySent")) {
      this.registry.set("readySent", true);
      this.ctx.onReady();
    }
    if (this.registry.get("autostart")) {
      this.registry.set("autostart", false);
      this.begin(Boolean(resume));
    }
  }

  private surface(x: number, y: number) {
    let best: number | null = null;
    const check = (body: Phaser.Physics.Arcade.Body | Phaser.Physics.Arcade.StaticBody | null | undefined) => {
      if (!body || !body.enable || x < body.left || x > body.right || body.top < y) return;
      if (best === null || body.top < best) best = body.top;
    };
    for (const z of this.world.solids) check(z.body as Phaser.Physics.Arcade.StaticBody);
    for (const z of this.world.oneWays) check(z.body as Phaser.Physics.Arcade.StaticBody);
    for (const p of this.pads) check(p.zone.body as Phaser.Physics.Arcade.StaticBody);
    for (const sh of this.shelves) check(sh.zone.body as Phaser.Physics.Arcade.StaticBody);
    for (const c of this.carts) check(c.img.body as Phaser.Physics.Arcade.Body);
    return best;
  }

  private floorOf(x: number) {
    return this.level.ground.findIndex(([a, b]) => x >= cx(a) && x < cx(b + 1));
  }

  private parted(x: number) {
    return this.level.posts === true && this.floorOf(x) !== this.floorOf(this.hero.x);
  }

  private queue(self: Enemy) {
    if (!this.hero) return [];
    const hx = this.hero.x;
    const side = Math.sign(self.x - hx) || 1;
    const gap = Math.abs(self.x - hx);
    return this.enemies.filter((o) => {
      if (o === self || o.dead || o.kind === "whistle" || Math.abs(o.feet - self.feet) >= 60 || (Math.sign(o.x - hx) || 1) !== side) return false;
      const near = Math.abs(o.x - hx);
      return near < gap - CROWD.tie || (Math.abs(near - gap) <= CROWD.tie && o.order < self.order);
    });
  }

  private crowded(self: Enemy) {
    return this.queue(self).some((o) => Math.abs(o.x - this.hero.x) < CROWD.reach);
  }

  private spacing(self: Enemy) {
    const gaps = this.queue(self).map((o) => Math.abs(o.x - self.x));
    return gaps.length ? Math.min(...gaps) : null;
  }

  private orderClear(self: Enemy) {
    if (this.mode !== "play" || this.arena.entered || !this.hero || this.t < this.hintsAt) return false;
    const h = this.hero;
    if (this.enemies.some((o) => o !== self && !o.dead && Math.abs(o.x - h.x) < 620 && Math.abs(o.feet - h.feet) < 240)) return false;
    return !this.waves.some((w) => w.alive && Math.abs(w.img.x - h.x) < 820);
  }

  private ordered(self: Orderer) {
    this.urgentLesson("order", 4200, () => (self.dead ? null : { x: self.x, y: self.body.top - 260 }), self);
  }

  private braced(self: Enemy) {
    this.urgentLesson("brace", 4600, () => (self.dead ? null : { x: self.x, y: self.body.top - 150 }), self);
  }

  private urgentLesson(lesson: "order" | "brace" | "bigwave", ms: number, anchor: Anchor, owner?: object) {
    if (learned.has(lesson) || this.shown.has(lesson) || this.mode !== "play") return;
    if (this.lesson) this.endLesson();
    this.shown.add(lesson);
    learned.add(lesson);
    this.lesson = lesson;
    this.lessonUntil = this.t + ms;
    this.lessonPast = Infinity;
    this.showChip(this.copy.hints[lesson], [], anchor, owner);
    this.announce(this.copy.hintSpeech[lesson]);
    if (lesson === "bigwave") {
      this.hud.pulseJump(true);
      this.deck.pulseJump(true);
    }
  }

  private bossPhase(n: number) {
    if (n !== 3) return;
    this.announce(this.copy.say.bossFinal);
    if (this.ctx.reducedMotion) this.vignette.setAlpha(FINAL_VIGNETTE);
    else this.tweens.add({ targets: this.vignette, alpha: FINAL_VIGNETTE, duration: 700, ease: "Sine.easeInOut" });
  }

  private watcherCaught(x: number, dir: number, rehearsal: boolean) {
    if (this.mode !== "play") return;
    if (rehearsal) {
      this.announce(this.copy.say.watcherWarned);
      return;
    }
    this.addWave(x, FLOOR_Y, dir, true);
  }

  private addWave(x: number, y: number, dir: number, big: boolean) {
    this.waves.push(new Wave(this, x, y, dir, big));
    if (big) this.urgentLesson("bigwave", BIG_WAVE_LESSON_MS, () => ({ x: this.hero.x, y: this.hero.top - 34 }));
  }

  private statue(e: Enemy) {
    if (e.dead) return false;
    if (e.summoned && this.boss?.ordering) return true;
    return this.watchers.some((w) => w.watching && w.sees(e.x, STATUE_MARGIN) && this.onScreen(w.x, STATUE_SEEN));
  }

  private onScreen(x: number, pad: number) {
    const v = this.cameras.main.worldView;
    return x > v.x + pad && x < v.right - pad;
  }

  private freezeRule() {
    const h = this.hero;
    if (this.boss?.ordering) return true;
    if (this.watchers.some((w) => w.alert && w.sees(h.x))) return true;
    return this.enemies.some((e) => e instanceof ShieldMonitor && e.ordering && Math.abs(e.x - h.x) < 900);
  }

  private route(obj: Phaser.GameObjects.GameObject) {
    if (this.buildingHud) this.cameras.main.ignore(obj);
    else this.uiCam?.ignore(obj);
  }

  get currentLevel() {
    return this.levelIndex;
  }

  get isAttract() {
    return this.mode === "attract";
  }

  get knockedOut() {
    return this.mode === "ko";
  }

  begin(resumed = false) {
    if (this.mode !== "attract") return;
    this.mode = "play";
    this.hero.body.moves = true;
    this.setControls(true);
    if (resumed) {
      this.invulnUntil = this.t + RESUME_GRACE_MS;
      this.hud.flash(this.copy.banner.backAtBell, CSS.mint, 900);
      this.announce(this.copy.say.resumed);
      if (!this.arena.entered) this.music.stage(this.level.theme);
      return;
    }
    this.hud.flash(this.text.title.toUpperCase(), CSS.sun, TITLE_HOLD_MS, this.text.intro);
    this.hintsAt = this.t + TITLE_HOLD_MS + 400;
    this.entrance();
    this.music.stage(this.level.theme);
    this.announce(this.copy.say.levelStart(this.levelIndex + 1, LEVELS.length, this.text.title, this.text.intro));
    if (this.levelIndex === 0 && !TUTORIAL.every((l) => learned.has(l))) {
      this.tutorialOn = true;
      this.tutorialFrom = this.hero.x;
    }
  }

  private entrance() {
    this.scenery.entrance();
    const cue = ENTRANCE[this.level.theme];
    for (let i = 0; i < cue.repeat; i += 1) this.time.delayedCall(cue.delay + i * 150, () => this.sfx(cue.sound, cue.volume, 0, cue.tone));
    if (this.level.theme === "yard" && !this.ctx.reducedMotion) for (let i = 0; i < 2; i += 1) this.time.delayedCall(i * 90, () => this.dust(this.hero.x - 40 - i * 30, FLOOR_Y, 1));
  }

  private get compact() {
    return this.frame.kind !== "full";
  }

  private applyFrame(frame: Frame) {
    const prev = this.frame;
    this.frame = frame;
    const main = this.cameras.main;
    const viewH = frame.height - frame.deck;
    main.setViewport(0, 0, frame.width, viewH);
    this.uiCam?.setSize(frame.width, frame.height);
    this.vignette.setDisplaySize(frame.width, viewH);
    this.scenery.fit(this.compact);
    this.hud.layout(frame, this.scale.displayScale.x);
    this.deck.layout(frame, this.compact);
    this.setControls(this.controlsOn);
    if (this.compact) {
      main.stopFollow();
      main.removeBounds();
      if (prev.kind === "full" || prev !== frame) this.frameCam.reset();
      this.updateCamera(0);
    } else {
      this.markers.hide();
      if (prev.kind !== "full") this.desktopCamera();
    }
    if (this.closedUp) this.snapCloseUp();
  }

  private desktopCamera() {
    const cam = this.cameras.main;
    if (this.arena.entered) {
      cam.stopFollow();
      cam.setBounds(this.arena.left, 0, W, H);
      cam.setZoom(ARENA_ZOOM);
      cam.centerOn(this.arena.left + W / 2, H / 2);
      return;
    }
    cam.setZoom(ZOOM);
    cam.setBounds(0, 0, this.world.width, H);
    this.camTop = H - H / ZOOM;
    cam.startFollow(this.hero.rect, true, 0.14, 0, 0, 0);
    cam.centerOn(this.hero.x, H - H / ZOOM / 2);
  }

  private setControls(on: boolean) {
    this.controlsOn = on;
    if (this.compact) {
      this.hud.showTouch(false);
      this.deck.enable(on);
    } else {
      this.deck.enable(false);
      this.hud.showTouch(on && this.touchUi);
    }
  }

  private onResume() {
    this.deck.release();
    this.music.release();
  }

  private onPause() {
    this.music.hold();
  }

  private sfx(name: RecessSfx, volume = 1, throttleMs = 0, tone = 1) {
    if (throttleMs) {
      const last = this.lastSound.get(name) ?? -10000;
      if (this.time.now - last < throttleMs) return;
      this.lastSound.set(name, this.time.now);
    }
    const pitch = (VARY.has(name) ? 1 + (Math.random() - 0.5) * PITCH_SPREAD : 1) * tone;
    this.ctx.audio.play(RECESS_SFX[name], { volume: Phaser.Math.Clamp(volume, 0.05, 1.2), pitch });
  }

  private announce(message: string) {
    this.ctx.onEvent({ type: "announce", message });
  }

  private word(text: string, x: number, y: number, color: string, size = 48) {
    this.words.word(text, x, y, color, size);
  }

  private burst(x: number, y: number, count: number, tex = "pow") {
    const n = this.ctx.reducedMotion ? Math.min(2, count) : count;
    for (let i = 0; i < n; i += 1) {
      const img = this.add.image(x, y, tex === "pow" ? "spark" : tex).setDepth(39).setScale(Phaser.Math.FloatBetween(0.5, 0.9));
      const a = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const d = Phaser.Math.Between(40, 110);
      this.tweens.add({ targets: img, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, alpha: 0, angle: Phaser.Math.Between(-120, 120), duration: Phaser.Math.Between(300, 520), onComplete: () => img.destroy() });
    }
  }

  private pow(x: number, y: number, scale = 0.8) {
    const img = this.add.image(x, y, "pow").setDepth(38).setScale(scale * 0.4).setAngle(Phaser.Math.Between(0, 40));
    this.tweens.add({ targets: img, scale, duration: 90, ease: "Back.easeOut" });
    this.tweens.add({ targets: img, alpha: 0, delay: 120, duration: 160, onComplete: () => img.destroy() });
  }

  private dust(x: number, y: number, dir: number) {
    if (this.ctx.reducedMotion) return;
    const img = this.add.image(x - dir * 20, y - 14, "dust").setDepth(19).setScale(0.5).setAlpha(0.9);
    this.tweens.add({ targets: img, x: img.x - dir * 50, y: img.y - 20, scale: 0.9, alpha: 0, duration: 380, onComplete: () => img.destroy() });
  }

  private warn(x: number, y: number, ms: number) {
    const t = cartoonText(this, x, y, "!", { size: 70, color: CSS.tomato, font: this.ctx.fonts.display, stroke: 0.22 }).setOrigin(0.5).setDepth(TOP_DEPTH);
    this.warnings.push({ text: t, x, y });
    if (!this.ctx.reducedMotion) {
      t.setScale(0.4);
      this.tweens.add({ targets: t, scale: 1.15, duration: 130, ease: "Back.easeOut" });
      this.tweens.add({ targets: t, scale: 0.92, delay: 150, duration: 110, yoyo: true, repeat: Math.max(0, Math.ceil((ms - 150) / 220)) });
    }
    this.time.delayedCall(Math.max(260, ms), () => t.destroy());
    return t;
  }

  private say(text: string, anchor: Anchor, force = false, hold = SAY_HOLD, { scale, who }: SayOptions = {}) {
    const at = anchor();
    const view = this.cameras.main.worldView;
    if (!at || (!force && this.t - this.lastSay < SAY_GAP) || at.x < view.x + 40 || at.x > view.right - 40) return false;
    if (who && this.chips.some((c) => !c.leaving && c.owner === who)) return false;
    this.lastSay = this.t;
    const label = this.add.text(0, 0, text, { fontFamily: this.ctx.fonts.display, fontSize: "26px", color: CSS.ink, align: "center", padding: { x: 2, y: 3 }, wordWrap: { width: 300 } }).setOrigin(0.5);
    const w = label.width + 30;
    const h = label.height + 16;
    const bg = this.add.graphics();
    sayBalloon(bg, w, h, 0);
    const k = scale ?? this.chipScale();
    const box = this.add.container(at.x, at.y, [bg, label]).setDepth(42).setScale(k);
    const done = () => {
      box.destroy();
      this.speech = this.speech.filter((sp) => sp !== speech);
    };
    const speech: Speech = { box, bg, tail: 0, anchor, at, w, h, half: (h / 2 + 22) * k, lift: 0, who, done, closing: false };
    this.speech.push(speech);
    if (this.ctx.reducedMotion) {
      box.setAlpha(0);
      this.tweens.add({ targets: box, alpha: 1, duration: 120 });
      this.tweens.add({ targets: box, alpha: 0, delay: hold + 100, duration: 200, onComplete: done });
      return true;
    }
    box.setScale(k * 0.5).setAlpha(0);
    this.tweens.add({ targets: box, scale: k, alpha: 1, duration: 170, ease: "Back.easeOut" });
    this.tweens.add({ targets: box, alpha: 0, delay: hold, duration: 240, onComplete: done });
    this.tweens.add({ targets: speech, lift: 14, delay: hold, duration: 240 });
    return true;
  }

  private placeSpeech() {
    if (!this.speech.length) return;
    const view = this.cameras.main.worldView;
    const field = !this.compact ? view.y : this.closedUp ? view.y + this.frame.hud / this.cameras.main.zoom : this.frameCam.playTop(this.frame);
    const hb = this.hero.body;
    for (const sp of this.speech) {
      const live = sp.anchor();
      if (!live) this.closeSpeech(sp);
      const at = live ?? sp.at;
      sp.at = at;
      const k = sp.box.scaleX || 1;
      const halfW = (sp.w / 2) * k;
      const reach = halfW - 26 * k;
      const y = Math.max(at.y - sp.half - sp.lift, field + sp.half + 12);
      let x = at.x;
      const top = y - (sp.h / 2) * k - 6;
      const bottom = y + sp.half;
      const covers = (bx: number) => bottom > hb.top - 30 && top < hb.bottom && bx + halfW > hb.left - 16 && bx - halfW < hb.right + 16;
      if (covers(x)) {
        const side = Math.sign(at.x - hb.center.x) || 1;
        const clear = side > 0 ? hb.right + 16 + halfW : hb.left - 16 - halfW;
        x = Phaser.Math.Clamp(clear, at.x - reach, at.x + reach);
      }
      x = Phaser.Math.Clamp(x, view.x + halfW + 12, view.right - halfW - 12);
      const dim = covers(x) ? 0.45 : 1;
      for (const part of sp.box.list) (part as unknown as Phaser.GameObjects.Components.Alpha).setAlpha(dim);
      sp.box.setPosition(x, y);
      const tail = (at.x - x) / k;
      if (Math.abs(tail - sp.tail) > 0.5) {
        sp.tail = tail;
        sayBalloon(sp.bg, sp.w, sp.h, tail);
      }
    }
  }

  private closeSpeech(sp: Speech) {
    if (sp.closing) return;
    sp.closing = true;
    this.tweens.killTweensOf([sp.box, sp]);
    this.tweens.add({ targets: sp.box, alpha: 0, duration: SAY_CLOSE_MS, onComplete: sp.done });
  }

  private teach(lesson: Lesson, past = Infinity) {
    if (this.lesson || this.shown.has(lesson)) return;
    this.shown.add(lesson);
    this.lesson = lesson;
    this.lessonUntil = this.t + 9000;
    this.lessonPast = past;
    const tut = this.copy.tutorial;
    const pad = !this.touchUi && currentDevice() === "pad";
    if (lesson === "hold") this.announce(this.touchUi ? tut.holdTouchSay : pad ? tut.holdPadSay : tut.holdKeysSay);
    if (this.compact && this.touchUi) {
      const role = lesson === "walk" ? "move" : lesson === "attack" ? "attack" : "jump";
      this.deck.coach(role, lesson === "hold" ? tut.holdTouch : tut.coach[role]);
      if (lesson === "attack") this.announce(tut.attackTouchSay);
      return;
    }
    if (lesson === "walk") this.showChip(tut.walk, this.touchUi ? ["chip-pad-left", "chip-pad-right"] : ["chip-left", "chip-right"]);
    if (lesson === "jump" || lesson === "hold") {
      const text = lesson === "jump" ? (this.touchUi ? tut.jumpTouch : pad ? tut.jumpPad : tut.jumpKeys) : this.touchUi ? tut.holdTouch : pad ? tut.holdPad : tut.holdKeys;
      this.showChip(text, this.touchUi ? ["chip-jump"] : []);
      this.hud.pulseJump(true);
      this.deck.pulseJump(true);
    }
    if (lesson === "attack") {
      this.showChip(this.touchUi ? tut.attackTouch : pad ? tut.attackPad : this.arrows ? tut.attackArrows : tut.attackKeys, this.touchUi ? ["chip-attack"] : []);
      this.announce(this.touchUi ? tut.attackTouchSay : pad ? tut.attackPadSay : this.arrows ? tut.attackArrowsSay : tut.attackKeysSay);
    }
  }

  private learn(lesson: Lesson) {
    learned.add(lesson);
    if (this.lesson !== lesson) return;
    this.endLesson();
  }

  private endLesson() {
    if (this.lesson === "jump" || this.lesson === "hold" || this.lesson === "bigwave") {
      this.hud.pulseJump(false);
      this.deck.pulseJump(false);
    }
    this.deck.coach(null);
    if (this.lesson) this.lessonEnd = this.t;
    this.lesson = null;
    this.hideChip();
  }

  private chipScale() {
    if (!this.compact) return 1;
    const css = this.cameras.main.zoom / this.frame.unit;
    return Math.max(1, 15 / (24 * css));
  }

  private showChip(text: string, icons: string[] = [], anchor?: Anchor, owner?: object) {
    this.hideChip();
    if (owner) for (const sp of this.speech) if (sp.who === owner) this.closeSpeech(sp);
    const k = this.chipScale();
    const iconW = 30;
    const iconsW = icons.length ? icons.length * iconW + 4 : 0;
    const wrap = this.compact ? Math.max(200, (this.frameCam.width || this.cameras.main.worldView.width) / k - 70 - iconsW) : 0;
    const label = this.add.text(0, 0, text, { fontFamily: this.ctx.fonts.display, fontSize: "24px", color: CSS.ink, padding: { x: 2, y: 3 }, align: "center", ...(wrap ? { wordWrap: { width: wrap } } : {}) }).setOrigin(0, 0.5);
    const w = iconsW + label.width + 28;
    const h = Math.max(46, label.height + 14);
    const bg = this.add.graphics();
    chipNote(bg, w, h);
    const parts: Phaser.GameObjects.GameObject[] = [bg];
    let x = -w / 2 + 14;
    for (const key of icons) {
      parts.push(this.add.image(x + iconW / 2, 0, key).setScale(0.8));
      x += iconW;
    }
    if (icons.length) x += 4;
    label.setX(x);
    parts.push(label);
    const start = anchor?.() ?? { x: this.hero.x, y: this.hero.top - 34 };
    const chip: Chip = { box: this.add.container(start.x, start.y, parts).setDepth(45).setAlpha(0).setScale(k), w, h, half: (w / 2) * k, lift: 0, dx: 0, leaving: false, anchor, at: start, owner };
    chip.box.setData("k", k).setData("h", h * k);
    this.chips.push(chip);
    if (this.ctx.reducedMotion) {
      this.tweens.add({ targets: chip.box, alpha: 1, duration: 160 });
      return;
    }
    chip.lift = -10;
    chip.box.setScale(0.9 * k);
    this.tweens.add({ targets: chip.box, alpha: 1, scale: k, duration: 200, ease: "Back.easeOut" });
    this.tweens.add({ targets: chip, lift: 0, duration: 200, ease: "Quad.easeOut" });
  }

  private hideChip() {
    for (const chip of this.chips) {
      if (chip.leaving) continue;
      chip.leaving = true;
      const done = () => {
        chip.box.destroy();
        this.chips = this.chips.filter((c) => c !== chip);
      };
      if (this.ctx.reducedMotion) this.tweens.add({ targets: chip.box, alpha: 0, duration: 160, onComplete: done });
      else {
        this.tweens.add({ targets: chip.box, alpha: 0, scale: 0.92 * ((chip.box.getData("k") as number | undefined) ?? 1), duration: 260, ease: "Quad.easeIn", onComplete: done });
        this.tweens.add({ targets: chip, lift: 18, duration: 260, ease: "Quad.easeOut" });
      }
    }
  }

  private placeChips() {
    if (!this.chips.length) return;
    const foe = this.enemies.filter((e) => !e.dead && Math.abs(e.x - this.hero.x) < 420).sort((a, b) => Math.abs(a.x - this.hero.x) - Math.abs(b.x - this.hero.x))[0];
    const want = foe ? -Math.sign(foe.x - this.hero.x) * 70 : 0;
    const view = this.cameras.main.worldView;
    const field = this.compact ? this.frameCam.playTop(this.frame) : view.y;
    for (const chip of this.chips) {
      if (chip.anchor) {
        const live = chip.anchor();
        if (!live && !chip.leaving && this.lesson) {
          this.endLesson();
          continue;
        }
        const at = live ?? chip.at!;
        chip.at = at;
        const x = Phaser.Math.Clamp(at.x, view.x + chip.half + 16, view.right - chip.half - 16);
        const half = ((chip.box.getData("h") as number | undefined) ?? 46) / 2;
        const y = this.compact ? Phaser.Math.Clamp(at.y, field + half + 24, view.bottom - half - 40) : Phaser.Math.Clamp(at.y, view.y + 150, view.bottom - 160);
        chip.box.setPosition(x, y - chip.lift);
        continue;
      }
      chip.dx = Phaser.Math.Linear(chip.dx, want, 0.12);
      const x = Phaser.Math.Clamp(this.hero.x + chip.dx, view.x + chip.half + 16, view.right - chip.half - 16);
      const half = ((chip.box.getData("h") as number | undefined) ?? 46) / 2;
      const y = this.compact ? Math.max(this.hero.top - 12 - half, field + half + 16) : this.hero.top - 34;
      chip.box.setPosition(x, y - chip.lift);
    }
  }

  private setupInput() {
    const kb = this.input.keyboard!;
    this.keys = kb.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      w: Phaser.Input.Keyboard.KeyCodes.W,
    }) as typeof this.keys;
    kb.addCapture([
      Phaser.Input.Keyboard.KeyCodes.SPACE,
      Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
    ]);
    kb.on("keydown", eachKeyOnce((event) => {
      const key = event.key.toLowerCase();
      if (key === "escape" || key === "p") {
        this.ctx.onEvent({ type: "pause-request" });
        return;
      }
      if (this.mode !== "play" || event.repeat) return;
      if (key === "arrowleft" || key === "arrowright") this.arrows = true;
      else if (key === "a" || key === "d") this.arrows = false;
      if ([" ", "arrowup", "w", "spacebar"].includes(key)) {
        event.preventDefault();
        this.jump();
      } else if (key === "j" || key === "k" || key === "x") {
        this.attack();
      }
    }));
    const poller = new PadPoller((edges) => this.onGamepad(edges));
    poller.start();
    const stopPad = () => {
      this.events.off(Phaser.Scenes.Events.SHUTDOWN, stopPad);
      this.events.off(Phaser.Scenes.Events.DESTROY, stopPad);
      poller.stop();
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, stopPad);
    this.events.once(Phaser.Scenes.Events.DESTROY, stopPad);
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer) => {
      if (this.touchUi || !isTouchPointer(p)) return;
      this.touchUi = true;
      this.setControls(this.controlsOn);
    });
  }

  private onGamepad(edges: PadEdge[]) {
    if (this.sys.settings.status === Phaser.Scenes.DESTROYED) return;
    for (const { button, down } of edges) {
      if (this.scene.isPaused()) {
        if (!down && (button === "left" || button === "right")) this.pad[button] = false;
        if (!down && button === "south") this.pad.jump = false;
        continue;
      }
      if (down && !stageFocused(this.ctx.keyboardTarget)) continue;
      if (button === "start") {
        if (down) this.ctx.onEvent({ type: "pause-request" });
      } else if (button === "left" || button === "right") {
        this.pad[button] = down;
        if (down) this.arrows = true;
      } else if (button === "south") {
        this.pad.jump = down;
        if (down) {
          this.downAt = performance.now();
          if (this.mode === "play") this.jump();
        } else this.upAt = performance.now();
      } else if ((button === "west" || button === "east") && down && this.mode === "play") this.attack();
    }
  }

  private onPad(action: "left" | "right" | "jump" | "attack") {
    if (this.mode !== "play") return;
    if (action === "jump") this.jump();
    if (action === "attack") this.attack();
  }

  jump() {
    if (this.mode !== "play") return;
    this.hero.requestJump(this.t);
    this.learn("jump");
  }

  attack() {
    if (this.mode !== "play") return;
    if (this.hero.requestAttack(this.t)) this.learn("attack");
  }

  private heroView(): HeroView {
    const b = this.hero.body;
    return { x: b.center.x, feet: b.bottom, top: b.top, grounded: this.hero.grounded, vx: b.velocity.x };
  }

  private heroRect() {
    const b = this.hero.body;
    return new Phaser.Geom.Rectangle(b.x + 6, b.y + 10, b.width - 12, b.height - 14);
  }

  private addExtra() {
    if (this.extras >= EXTRAS_CAP) return;
    this.extras += 1;
    this.addScore(SCORE.wave);
  }

  private addScore(n: number) {
    this.score += n;
    this.hud.setScore(this.score);
    this.ctx.onEvent({ type: "score", score: this.score });
  }

  private hurt(fromX: number, cause?: { word: string; say: (hearts: number) => string }, blame: Blame = "monitor", foe?: Enemy) {
    if (this.t < this.invulnUntil || this.mode !== "play") return;
    this.blamed.set(blame, (this.blamed.get(blame) ?? 0) + 1);
    if (foe) this.foes.set(foe.rank, (this.foes.get(foe.rank) ?? 0) + 1);
    this.hearts -= 1;
    this.hits += 1;
    this.trace.hit(this.t);
    this.invulnUntil = this.t + INVULN_MS;
    this.hero.knock(fromX, this.t, KNOCK_X, KNOCK_Y);
    this.sfx("hurt", 0.9);
    this.hud.setHearts(this.hearts, "lost");
    this.hero.sprite.setTintFill(0xffffff);
    this.time.delayedCall(80, () => this.hero.sprite.clearTint());
    if (!this.ctx.reducedMotion) this.cameras.main.shake(140, 0.006);
    this.word(cause?.word ?? this.copy.words.ouch[this.hits % this.copy.words.ouch.length], this.hero.x, this.hero.body.top - 40, cause ? CSS.bubblegum : CSS.tomato, 50);
    if (this.hearts <= 0) {
      this.knockOut();
      return;
    }
    this.announce(cause ? cause.say(this.hearts) : this.copy.say.heartsLeft(this.hearts));
  }

  private fell() {
    this.blamed.set("pit", (this.blamed.get("pit") ?? 0) + 1);
    this.hearts -= 1;
    this.hits += 1;
    this.trace.hit(this.t);
    this.hud.setHearts(this.hearts, "lost");
    this.sfx("hurt", 0.8);
    if (this.hearts <= 0) {
      this.knockOut();
      return;
    }
    this.hero.body.reset(this.safe.x, this.safe.y);
    this.hero.settle(this.t, RESPAWN_HOLD_MS);
    for (const sh of this.shelves) sh.restore();
    this.invulnUntil = this.t + INVULN_MS;
    this.word(this.copy.words.oops, this.safe.x, FLOOR_Y - 240, CSS.paper, 54);
    this.announce(this.copy.say.fell);
  }

  private clearShots() {
    for (const e of this.enemies) if (!e.dead) e.body.setVelocityX(0);
    this.boss?.body.setVelocityX(0);
    for (const w of this.waves) {
      if (!w.alive) continue;
      this.tweens.add({ targets: w.img, alpha: 0, duration: 200, onComplete: () => w.kill() });
    }
    for (const b of this.balls) b.kill();
    this.balls = [];
  }

  private knockOut() {
    this.mode = "ko";
    this.music.quiet();
    this.clearShots();
    this.hero.dizzy();
    this.burst(this.hero.x, this.hero.body.top - 20, 6, "star");
    if (this.boss && this.arena.entered) this.time.delayedCall(350, () => this.boss?.taunt());
    else {
      const foe = this.enemies.filter((e) => !e.dead && Math.abs(e.x - this.hero.x) < 1100).sort((a, b) => Math.abs(a.x - this.hero.x) - Math.abs(b.x - this.hero.x))[0];
      if (foe) this.time.delayedCall(300, () => foe.taunt());
    }
    this.endLesson();
    this.hud.hideControls();
    this.setControls(false);
    this.hero.body.setVelocityX(0);
    this.sfx("lose", 1);
    this.time.delayedCall(950, () => this.music.finale("caught"));
    const cp = this.registry.get("checkpoint") as Checkpoint | null;
    if (cp) cp.hits = this.hits;
    const lose = this.copy.result;
    const byBoss = Boolean(this.boss && this.arena.entered);
    this.hud.flash(this.copy.banner.caught, CSS.tomato, 1200, cp ? this.copy.banner.caughtFromBell : this.copy.banner.caughtAgain, false, "headline");
    this.announce(byBoss ? this.copy.say.caughtBoss : this.copy.say.caught);
    const result: GameResult = {
      won: false,
      score: this.score,
      stars: 0,
      breakdown: this.breakdown(false),
      stats: this.resultStats(false),
      replay: this.trace.toReplay(),
      telemetry: this.telemetry(false),
      level: { index: this.levelIndex, id: this.level.id, title: this.text.title, total: LEVELS.length },
      copy: { title: lose.loseTitle, text: [byBoss ? (cp ? lose.loseBossFromBell : lose.loseBossText) : cp ? lose.loseFromBell : lose.loseText, this.blameLine()].filter(Boolean).join(" ") },
      ...(cp ? { restartLabel: lose.restartFromBell, alt: lose.restartFromStart, altIcon: "restart" as const } : {}),
      summary: `${lose.loseSummary(this.kills, this.stickers)} · ${lose.album(this.album.stickers.length, STICKER_IDS.length)}`,
    };
    this.time.delayedCall(1500, () => this.ctx.onEvent({ type: "finished", result }));
  }

  private campaignStars(stars: number) {
    const records = (this.registry.get("records") as LevelRecord[] | undefined) ?? [];
    return LEVELS.reduce((sum, _l, i) => sum + (i === this.levelIndex ? Math.max(stars, records[i]?.stars ?? 0) : (records[i]?.stars ?? 0)), 0);
  }

  insight(): ResultTelemetry | null {
    return this.mode === "attract" ? null : this.telemetry(this.mode === "won");
  }

  private telemetry(won: boolean): ResultTelemetry {
    const top = leading(this.blamed);
    const foe = leading(this.foes);
    const end = this.level.exit ? cx(this.level.exit.col) : this.level.boss ? cx(this.level.boss.arena) : this.world.width;
    return {
      ...(top ? { cause: top[0], causeHits: top[1] } : {}),
      ...(foe ? { mishap: foe[0] } : {}),
      reach: won ? 100 : Math.round(Phaser.Math.Clamp(this.furthest / end, 0, 1) * 100),
      ...(this.boss && this.arena.entered ? { bossHp: this.boss.hp } : {}),
      bell: this.resumed,
    };
  }

  private blameLine() {
    const top = leading(this.blamed);
    return top ? this.copy.result.caughtBy(top[0], top[1]) : "";
  }

  private breakdown(won: boolean) {
    const labels = this.copy.result;
    const rows = [
      { label: labels.monitors(this.kills), value: this.killScore },
      { label: labels.stickers(this.stickers), value: this.stickers * SCORE.sticker },
      { label: labels.extras(this.extras), value: this.extras * SCORE.wave },
    ];
    if (won) {
      rows.push({ label: labels.cleared, value: SCORE.phase });
      if (!this.resumed) rows.push({ label: labels.hearts(this.hearts), value: this.hearts * SCORE.heart });
      if (this.boss) rows.push({ label: labels.boss, value: SCORE.boss });
    }
    return rows.filter((r, i) => i === 0 || r.value !== 0);
  }

  private resultStats(won: boolean) {
    return {
      kills: this.kills,
      killPoints: this.killScore,
      stickers: this.stickers,
      extras: this.extras,
      hits: this.hits,
      hearts: this.hearts,
      resumed: this.resumed ? 1 : 0,
      boss: won && this.boss ? 1 : 0,
      timeMs: Math.round(this.t),
    };
  }

  private win() {
    if (this.mode !== "play") return;
    this.mode = "won";
    this.clearShots();
    this.endLesson();
    this.hud.hideControls();
    this.setControls(false);
    this.hero.body.setVelocity(0, this.hero.body.velocity.y);
    this.hero.cheer();
    this.registry.set("checkpoint", null);
    const bonus = SCORE.phase + (this.resumed ? 0 : this.hearts * SCORE.heart) + (this.boss ? SCORE.boss : 0);
    this.score += bonus;
    this.hud.setScore(this.score);
    this.ctx.onEvent({ type: "score", score: this.score });
    const last = this.levelIndex === LEVELS.length - 1;
    const run = { won: true, hits: this.hits, kills: this.kills, monitors: this.level.enemies.length };
    const stars = recessStars(run);
    const starHint = recessStarHint(run, this.ctx.locale);
    const achievements: string[] = [];
    if (this.levelIndex === 0) achievements.push("recess-first");
    if (this.hits === 0) achievements.push("recess-flawless");
    if (last) achievements.push("recess-boss");
    const result: GameResult = {
      won: true,
      score: this.score,
      stars,
      breakdown: this.breakdown(true),
      stats: this.resultStats(true),
      replay: this.trace.toReplay(),
      telemetry: this.telemetry(true),
      achievements,
      level: { index: this.levelIndex, id: this.level.id, title: this.text.title, total: LEVELS.length },
      copy: last ? { title: this.copy.result.finalTitle, text: this.copy.result.finalText } : { title: this.copy.result.passedTitle, text: this.text.win },
      summary: [this.copy.result.winSummary(this.kills, this.hits), this.copy.result.album(this.album.stickers.length, STICKER_IDS.length), ...(last ? [this.copy.result.campaign(this.campaignStars(stars), LEVELS.length * 3)] : [])].join(" · "),
      ...(starHint ? { starHint } : {}),
    };
    if (last) {
      this.celebrate();
      this.time.delayedCall(VICTORY.result, () => this.ctx.onEvent({ type: "finished", result }));
      return;
    }
    this.sfx("door", 1);
    this.time.delayedCall(420, () => this.music.finale("clear"));
    this.hud.flash(this.copy.banner.passed, CSS.lime, 1100, this.copy.banner.next, false, "headline");
    this.kidAtDoor();
    this.announce(this.copy.say.passed(this.text.title));
    this.time.delayedCall(1600, () => this.ctx.onEvent({ type: "finished", result }));
  }

  private kidAtDoor() {
    if (!this.level.exit) return;
    const ex = cx(this.level.exit.col) + TILE / 2;
    const name = DOOR_KID[this.level.theme];
    const kid = this.add.image(ex, FLOOR_Y, `kid-${name}-a`).setOrigin(0.5, 1).setDepth(3.5).setScale(KID_SCALE);
    this.word(this.copy.words.letsGo, ex + 60, FLOOR_Y - 270, CSS.sun, 40);
    this.time.addEvent({ delay: 200, repeat: 6, callback: () => kid.setTexture(kid.texture.key.endsWith("-a") ? `kid-${name}-b` : `kid-${name}-a`) });
    if (this.ctx.reducedMotion) return;
    kid.setAlpha(0).setY(FLOOR_Y + 30);
    this.tweens.add({ targets: kid, alpha: 1, y: FLOOR_Y, x: ex + 70, duration: 260, ease: "Back.easeOut" });
    this.tweens.add({ targets: kid, y: FLOOR_Y - 34, duration: 180, delay: 300, yoyo: true, repeat: 2 });
    const colors = [HEX.tomato, HEX.sun, HEX.mint, HEX.sky, HEX.bubblegum];
    for (let i = 0; i < 16; i += 1) {
      const c = this.add.image(ex, FLOOR_Y - 200, "confetti").setTint(colors[i % colors.length]).setDepth(36);
      this.tweens.add({ targets: c, x: ex + Phaser.Math.Between(-260, 260), y: FLOOR_Y - Phaser.Math.Between(0, 60), angle: Phaser.Math.Between(-400, 400), duration: Phaser.Math.Between(900, 1400), ease: "Quad.easeOut", onComplete: () => this.fadeConfetti(c, CONFETTI_REST.door) });
    }
  }

  private celebrate() {
    const reduced = this.ctx.reducedMotion;
    this.sfx("bell", 1);
    this.time.delayedCall(300, () => this.sfx("cheer", 1));
    this.time.delayedCall(700, () => this.music.finale("recess"));
    if (this.boss && !reduced) this.time.delayedCall(BANNER_AFTER_FALL_MS, () => this.hud.flash(this.copy.banner.recess, CSS.lime, VICTORY.banner - BANNER_AFTER_FALL_MS, this.copy.banner.recessSub, true, "headline"));
    else this.hud.flash(this.copy.banner.recess, CSS.lime, VICTORY.banner, this.copy.banner.recessSub, false, "headline");
    this.announce(this.copy.say.recess);
    this.time.delayedCall(VICTORY.closeUp, () => this.closeIn());
    this.time.delayedCall(VICTORY.line, () => this.victoryLine());
    if (reduced) return;
    const view = this.cameras.main.worldView;
    const top = this.compact ? this.frameCam.playTop(this.frame) - 20 : view.y - 20;
    const colors = [HEX.tomato, HEX.sun, HEX.mint, HEX.sky, HEX.bubblegum, HEX.lime];
    for (let i = 0; i < VICTORY.confetti; i += 1) {
      const c = this.add.image(view.x + Phaser.Math.Between(80, Math.max(81, view.width - 80)), top, "confetti").setTint(colors[i % colors.length]).setDepth(36).setAngle(Phaser.Math.Between(0, 180));
      this.tweens.add({ targets: c, y: FLOOR_Y - Phaser.Math.Between(0, 40), angle: c.angle + Phaser.Math.Between(180, 540), x: c.x + Phaser.Math.Between(-80, 80), duration: Phaser.Math.Between(1600, 2600), delay: Phaser.Math.Between(0, 900), ease: "Sine.easeIn", onComplete: () => this.fadeConfetti(c, CONFETTI_REST.final) });
    }
  }

  private fadeConfetti(piece: Phaser.GameObjects.Image, rest: number) {
    this.tweens.add({ targets: piece, alpha: 0, delay: rest, duration: CONFETTI_REST.fade, onComplete: () => piece.destroy() });
  }

  private closeUpPose(): CamPose {
    const cam = this.cameras.main;
    const f = this.frame;
    const h = this.hero;
    const hud = this.compact ? f.hud : 0;
    const top = h.top - CLOSE_UP.above;
    const bottom = FLOOR_Y + CLOSE_UP.below;
    const fit = (cam.height - hud) / (bottom - top);
    const shot = (k: number) => Math.max(cam.zoom, Math.min(k * f.zoom, fit));
    const room = this.arena.right - this.arena.left;
    let zoom = shot(CLOSE_UP.zoom[f.kind]);
    let x = h.x;
    const rest = this.boss?.restSpan;
    if (rest) {
      const lo = Math.min(h.x - CLOSE_UP.side, rest.left - CLOSE_UP.pad);
      const hi = Math.max(h.x + CLOSE_UP.side, rest.right + CLOSE_UP.pad);
      const pair = Math.max(cam.zoom * CLOSE_UP.widest, cam.width / room, Math.min(shot(CLOSE_UP.pair[f.kind]), cam.width / (hi - lo)));
      if (hi - lo <= cam.width / pair + 1) {
        zoom = pair;
        x = (lo + hi) / 2;
      } else {
        const half = cam.width / zoom / 2;
        const away = Math.sign(h.x - (rest.left + rest.right) / 2) || 1;
        const need = away > 0 ? rest.right + CLOSE_UP.pad - (x - half) : x + half - (rest.left - CLOSE_UP.pad);
        if (need > 0) x += away * Math.min(need, half * 2 * CLOSE_UP.shift);
      }
    }
    const vw = cam.width / zoom;
    const vh = cam.height / zoom;
    x = vw >= room ? (this.arena.left + this.arena.right) / 2 : Phaser.Math.Clamp(x, this.arena.left + vw / 2, this.arena.right - vw / 2);
    return { x, y: bottom - vh / 2, zoom };
  }

  private frameCloseUp(p: CamPose, k = 1) {
    this.closeK = k;
    const cam = this.cameras.main;
    cam.setZoom(p.zoom);
    cam.centerOn(p.x, p.y);
    this.scenery.frameSky(cam);
  }

  private snapCloseUp() {
    this.closeTween?.stop();
    this.closeTween = null;
    this.cameras.main.stopFollow();
    this.frameCloseUp(this.closeUpPose());
  }

  private closeIn() {
    const cam = this.cameras.main;
    cam.stopFollow();
    this.closedUp = true;
    const to = this.closeUpPose();
    if (this.ctx.reducedMotion) {
      this.frameCloseUp(to);
      return;
    }
    const from = { x: cam.midPoint.x, y: cam.midPoint.y, zoom: cam.zoom };
    this.closeTween = this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: CLOSE_UP.ms,
      ease: "Sine.easeInOut",
      onUpdate: (tw) => {
        const k = tw.getValue() ?? 1;
        this.frameCloseUp({ x: Phaser.Math.Linear(from.x, to.x, k), y: Phaser.Math.Linear(from.y, to.y, k), zoom: Phaser.Math.Linear(from.zoom, to.zoom, k) }, k);
      },
      onComplete: () => {
        this.closeTween = null;
      },
    });
  }

  private victoryLine() {
    const lines = this.copy.victory;
    const complete = this.album.stickers.length >= STICKER_IDS.length;
    const line =
      !this.resumed && this.hits === 0
        ? lines.flawless
        : this.resumed
          ? lines.retake
          : this.hearts === 1
            ? lines.lastHeart
            : this.finisher === "wave"
              ? lines.returned
              : complete
                ? lines.album
                : this.kills >= this.level.enemies.length
                  ? lines.monitors
                  : lines.bell;
    this.hero.cheer(1);
    this.say(line, () => ({ x: this.hero.x, y: this.hero.top - 6 }), true, VICTORY.lineHold, { scale: this.compact ? undefined : Math.sqrt(ARENA_ZOOM / this.cameras.main.zoom) });
    this.announce(line);
  }

  private enterArena() {
    this.arena.entered = true;
    this.music.quiet();
    this.trace.enter(this.t);
    if (!this.compact) {
      const cam = this.cameras.main;
      cam.stopFollow();
      cam.setBounds(this.arena.left, 0, W, H);
      cam.zoomTo(ARENA_ZOOM, 700, "Sine.easeInOut");
      cam.pan(this.arena.left + W / 2, H / 2, 700, "Sine.easeInOut");
    }
    this.gate = this.add.zone(this.arena.left - 20, FLOOR_Y - 400, 40, 800);
    this.physics.add.existing(this.gate, true);
    this.physics.add.collider(this.hero.rect, this.gate);
    for (const e of this.enemies) if (!e.dead && e.x < this.arena.left) e.leave();
    const beyond = this.add.graphics().setDepth(7.9);
    beyond.fillStyle(BEYOND.color, 1);
    beyond.fillRect(this.arena.left - 40 - BEYOND.w, -400, BEYOND.w, H + 800);
    beyond.fillRect(this.arena.right, -400, BEYOND.w, H + 800);
    const g = this.add.graphics().setDepth(8);
    g.fillStyle(HEX.woodDark, 1);
    g.fillRect(this.arena.left - 40, 60, 40, FLOOR_Y - 60);
    g.lineStyle(6, HEX.ink, 1);
    g.strokeRect(this.arena.left - 40, 60, 40, FLOOR_Y - 60);
    this.hud.showBoss(true);
    this.hud.setBossMarks(this.boss!.marks);
    this.hud.setBoss(this.boss!.hp, this.boss!.maxHp);
    const seen = Boolean(this.registry.get("bossSeen"));
    this.registry.set("bossSeen", true);
    this.boss!.intro(this.t, seen);
    this.hero.grow(ARENA_GROW, 700);
    if (seen) this.hud.flash(this.copy.hud.boss, CSS.bubblegum, 700);
    else this.hud.flash(this.copy.hud.boss, CSS.bubblegum, 1300, this.copy.banner.bossSub);
    this.announce(this.copy.say.boss);
  }

  private updateProgress() {
    const end = this.level.exit ? cx(this.level.exit.col) : this.level.boss ? cx(this.level.boss.arena) : this.world.width;
    const k = (this.hero?.x ?? 0) / end;
    this.hud.setProgress(k, this.level.checkpoints.map((c, i) => ({ at: cx(c) / end, rung: Boolean(this.bells[i]?.reached) })));
  }

  private attackLessonReach() {
    if (!this.compact) return 640;
    return Math.min(640, this.cameras.main.worldView.right - 90 - this.hero.x);
  }

  private updateTutorial() {
    if (!this.tutorialOn) return;
    const h = this.hero;
    if (Math.abs(h.x - this.tutorialFrom) > 140) this.learn("walk");
    if (h.grounded) this.takeoff = h.feet;
    else if (this.takeoff - h.feet > HOLD_RISE) this.learn("hold");
    if (this.lesson || this.t < this.hintsAt) return;
    if (!learned.has("walk")) {
      this.teach("walk");
      return;
    }
    const tall = learned.has("jump") && !learned.has("hold") && h.grounded && this.t - this.lessonEnd > LESSON_GAP ? this.tallAhead() : null;
    if (!learned.has("jump") && h.x > cx(4)) this.teach("jump");
    else if (tall !== null) this.teach("hold", tall + 240);
    else if (!learned.has("attack") && h.grounded && this.enemies.some((e) => !e.dead && e.x > h.x && e.x - h.x < this.attackLessonReach() && Math.abs(e.feet - h.feet) < 200)) this.teach("attack");
    if (TUTORIAL.every((l) => learned.has(l) || this.shown.has(l))) this.tutorialOn = false;
  }

  private tallAhead() {
    const h = this.hero;
    const right = this.cameras.main.worldView.right - 60;
    const tops = [...this.level.platforms, ...this.level.blocks].map((p) => ({ x: cx(p.col), y: cy(p.row) }));
    const tall = tops.filter((p) => p.x > h.x && p.x - h.x < 520 && p.x < right && h.feet - p.y > TAP_RISE && h.feet - p.y < FULL_RISE).sort((a, b) => a.x - b.x)[0];
    return tall ? tall.x : null;
  }

  private focusPoints(): Focus[] {
    const h = this.hero;
    const focus: Focus[] = [];
    for (const e of this.enemies) {
      if (e.dead || Math.abs(e.feet - h.feet) > 520) continue;
      const fight = Math.abs(e.x - h.x) < FIGHT_RANGE && Math.abs(e.feet - h.feet) < 200;
      focus.push({ x: e.x, pad: fight ? 130 : 150, fight });
    }
    for (const w of this.waves) if (w.alive) focus.push({ x: w.img.x, pad: 90 });
    for (const b of this.balls) if (b.harmful) focus.push({ x: b.img.x, pad: 70 });
    for (const w of this.watchers) if (w.awake) focus.push({ x: w.x, pad: 170 });
    for (const l of this.lockers) if (l.shaking) focus.push({ x: l.x, pad: 130 });
    for (const l of this.spotlights) focus.push({ x: l.spotX, pad: 160 });
    for (const r of this.ropes) focus.push({ x: r.mid, pad: (r.x1 - r.x0) / 2 + 40 });
    if (this.exitZone) focus.push({ x: this.exitZone.centerX, pad: 140 });
    if (this.boss && this.arena.entered && this.boss.state !== "beaten") focus.push({ x: this.boss.x, pad: 240, always: true });
    if (this.boss?.state === "beaten") {
      const s = this.boss.restSpan;
      focus.push({ x: (s.left + s.right) / 2, pad: (s.right - s.left) / 2 + 40, always: true });
    }
    return focus;
  }

  private highPoints(): High[] {
    const highs: High[] = [];
    for (const pl of this.level.platforms) highs.push({ x0: cx(pl.col), x1: cx(pl.col + pl.w), y: cy(pl.row) });
    for (const e of this.enemies) if (!e.dead && e.feet < FLOOR_Y - 40) highs.push({ x0: e.x - 90, x1: e.x + 90, y: e.body.top - 20 });
    for (const it of this.items) if (!it.taken && it.img.y < FLOOR_Y - 120) highs.push({ x0: it.img.x - 40, x1: it.img.x + 40, y: it.img.y - 40 });
    return highs;
  }

  private updateFrameCamera(dt: number) {
    const h = this.hero;
    const margin = this.deck.sideRoom() / this.cameras.main.zoom;
    const bounds = this.arena.entered ? { left: this.arena.left - margin, right: this.arena.right + margin } : { left: -margin, right: this.world.width + margin };
    const under = this.enemies.filter((e) => !e.dead && Math.abs(e.x - h.x) < 700 && e.feet > h.feet + 120).map((e) => e.feet);
    const below = under.length ? Math.max(...under) : null;
    const scale = this.arena.entered ? ARENA_GROW : 1;
    const b = h.body;
    const boss = this.arena.entered && this.boss?.state === "intro" ? this.boss : null;
    const subject = boss ? { x: boss.x - 140, top: boss.body.top, feet: boss.body.bottom, facing: -1, vy: 0, grounded: true, scale } : { x: h.x, top: h.top, feet: h.feet, facing: h.facing, vy: b.velocity.y, grounded: h.grounded, scale };
    this.frameCam.update(dt, this.frame, subject, this.focusPoints(), this.highPoints(), bounds, this.arena.entered, below);
    this.scenery.frameSky(this.cameras.main);
  }

  private updateCamera(dt: number) {
    if (this.compact) {
      this.updateFrameCamera(dt);
      return;
    }
    if (this.arena.entered) return;
    const cam = this.cameras.main;
    const h = this.hero;
    const viewW = W / cam.zoom;
    const viewH = H / cam.zoom;
    const maxTop = H - viewH;
    const near = this.enemies.filter((e) => !e.dead && Math.abs(e.x - h.x) < viewW * 0.6);
    const behind = near.some((e) => (e.x - h.x) * h.facing < 0 && Math.abs(e.x - h.x) < 520 && Math.abs(e.feet - h.feet) < 200);
    this.lookAhead += ((behind ? 0 : -h.facing * 170) - this.lookAhead) * (1 - Math.exp(-dt * 2.4));
    cam.setFollowOffset(this.lookAhead, 0);
    const below = near.some((e) => e.feet > h.feet + 120);
    const want = Phaser.Math.Clamp(Math.min(maxTop, h.top - (below ? 60 : 130)), 0, maxTop);
    const rate = want < this.camTop ? (h.top - this.camTop < 50 ? 14 : 6) : h.body.velocity.y > 0 ? 4.5 : 3;
    this.camTop += (want - this.camTop) * (1 - Math.exp(-dt * rate));
    cam.scrollY = this.camTop - (H - viewH) / 2;
  }

  private syncVisual() {
    if (!this.hero) return;
    this.cull.update();
    this.hero.sync(this.t, this.invulnUntil);
    for (const e of this.enemies) e.sync();
    this.boss?.sync(this.t);
    this.placeChips();
    this.placeSpeech();
    const cam = this.cameras.main;
    const v = cam.worldView;
    const z = cam.zoom;
    const sp = (x: number, y: number): [number, number] => [(x - v.x) * z, (y - v.y) * z];
    const others: [number, number][] = this.enemies.filter((e) => !e.dead).map((e) => sp(e.x, e.body.center.y));
    if (this.boss) others.push(sp(this.boss.x, this.boss.body.center.y));
    for (const w of this.waves) others.push(sp(w.img.x, w.img.y - 60));
    for (const b of this.balls) others.push(sp(b.img.x, b.img.y));
    const [hx, hy] = sp(this.hero.x, this.hero.body.center.y);
    this.hud.avoid(hx, hy, others, sp(this.hero.x, this.hero.top)[1]);
    if (this.compact) this.syncCompact(v, sp, hx, hy, others);
    if (this.scenery.spotlight && this.boss) this.scenery.spotlight.x = Phaser.Math.Linear(this.scenery.spotlight.x, this.boss.centerX, 0.08);
  }

  private syncCompact(v: Phaser.Geom.Rectangle, sp: (x: number, y: number) => [number, number], hx: number, hy: number, others: [number, number][]) {
    this.warnings = this.warnings.filter((w) => w.text.active);
    const marks: Mark[] = [];
    const out = (x: number): -1 | 1 | 0 => (x < v.x + 24 ? -1 : x > v.right - 24 ? 1 : 0);
    if (this.mode === "play") {
      const boss = this.boss && this.arena.entered && this.boss.state !== "beaten" ? this.boss : null;
      let bossWarn = false;
      for (const w of this.warnings) {
        const side = out(w.x);
        if (side === 0) continue;
        if (boss && Math.abs(w.x - boss.x) < 220) bossWarn = true;
        else marks.push({ side, y: sp(w.x, w.y)[1], tone: "warn" });
      }
      for (const w of this.waves) {
        if (!w.alive) continue;
        const side = out(w.img.x);
        const dist = side < 0 ? v.x - w.img.x : w.img.x - v.right;
        if (side !== 0 && dist < 900 && (w.img.flipX ? -1 : 1) === -side) marks.push({ side, y: sp(w.img.x, w.img.y - 50)[1], tone: "shot" });
      }
      for (const b of this.balls) {
        const side = out(b.img.x);
        if (b.harmful && side === 1 && b.img.x - v.right < 900) marks.push({ side, y: sp(b.img.x, b.img.y)[1], tone: "shot" });
      }
      for (const w of this.watchers) {
        const side = out(w.x);
        const dist = side < 0 ? v.x - w.x : w.x - v.right;
        if (side !== 0 && w.alert && dist < 700) marks.push({ side, y: sp(w.x, FLOOR_Y - 330)[1], tone: "warn" });
      }
      if (boss) {
        const side = out(boss.x);
        if (side !== 0) marks.push({ side, y: sp(boss.x, boss.body.center.y)[1], tone: boss.vulnerable ? "open" : bossWarn ? "warn" : "boss" });
      }
    }
    const f = this.frame;
    this.markers.update(marks, f, f.hud, f.height - f.deck, this.lastDt);
    const zones = f.kind === "band" ? this.deck.zones() : null;
    if (zones && this.closedUp) this.deck.fade(1 - this.closeK, 1 - this.closeK);
    else if (zones) {
      const near = (z: Phaser.Geom.Rectangle) => (x: number, y: number) => x > z.x - 40 && x < z.right + 40 && y > z.y - 30 && y < z.bottom + 60;
      const [l, r] = zones.map(near);
      this.deck.fade(l(hx, hy) || others.some(([x, y]) => l(x, y)) ? 0.6 : 1, r(hx, hy) || others.some(([x, y]) => r(x, y)) ? 0.6 : 1);
    }
  }

  update(time: number, delta: number) {
    this.trackJump(time, delta);
    if (this.mode === "attract") return;
    if (time < this.hitStopUntil) {
      if (!this.physics.world.isPaused) this.physics.world.pause();
      return;
    }
    if (this.physics.world.isPaused) this.physics.world.resume();
    let left = Math.min(delta, FRAME_MAX_MS);
    while (left > 0 && this.time.now >= this.hitStopUntil) {
      const ms = Math.min(left, STEP_MAX_MS);
      left -= ms;
      this.step(ms / 1000);
    }
  }

  private trackJump(time: number, delta: number) {
    const held = this.keys.space.isDown || this.keys.up.isDown || this.keys.w.isDown || this.hud.touch.jump || this.pad.jump;
    const frameMs = Math.min(delta, FRAME_MAX_MS);
    const at = (stamp: number) => (stamp <= time && time - stamp <= frameMs ? stamp : time);
    if (held && !this.heldBefore) this.press = { now: time, frameMs, downAt: at(this.downAt), upAt: null };
    else if (this.press) this.press = { ...this.press, now: time, frameMs };
    if (!held && this.heldBefore && this.press) this.press.upAt = at(this.upAt);
    this.heldBefore = held;
  }

  private step(dt: number) {
    this.lastDt = dt;
    this.t += dt * 1000;
    const t = this.t;

    const playing = this.mode === "play";
    const input = playing
      ? {
          left: this.keys.left.isDown || this.keys.a.isDown || this.hud.touch.left || this.pad.left,
          right: this.keys.right.isDown || this.keys.d.isDown || this.hud.touch.right || this.pad.right,
          jumpHeld: this.keys.space.isDown || this.keys.up.isDown || this.keys.w.isDown || this.hud.touch.jump || this.pad.jump,
          press: this.press ?? undefined,
        }
      : { left: false, right: false, jumpHeld: false };
    const hx = this.hero.x;
    this.furthest = Math.max(this.furthest, hx);
    const slippery = this.hero.grounded && this.world.slips.some(([a, b]) => hx > a && hx < b);
    this.hero.update(t, dt, input, slippery, 0);
    for (const c of this.carts) c.update(dt);

    if (this.mode === "won" || this.mode === "ko") return;

    const view = this.heroView();
    for (const e of this.enemies) {
      if (this.statue(e)) e.freeze(t, dt);
      else e.update(t, dt, view);
    }
    this.boss?.update(t, dt, view);
    if (this.boss?.fighting && this.arena.entered) this.music.fight(this.boss.angry);
    for (const s of this.spawners) s.update(dt, view.x);
    for (const w of this.waves) w.update(dt);
    for (const b of this.balls) b.update(dt);
    for (const it of this.items) it.update(t);
    this.updateGadgets(t, dt);
    const hb = this.hero.body;
    if (this.scenery.update(t, { x: hb.center.x, top: hb.top, feet: hb.bottom, vx: hb.velocity.x, grounded: this.hero.grounded }, this.cameras.main.worldView)) this.sfx("swing", 0.25);

    this.updateCamera(dt);

    const atk = this.hero.attackBox(t);
    if (atk) this.resolveAttack(atk, t);
    const hr = this.heroRect();
    for (const e of this.enemies) {
      if (this.stompable(e)) {
        this.stompOn(e);
        continue;
      }
      const box = e.frozen ? null : e.attackBox();
      if (box && Phaser.Geom.Intersects.RectangleToRectangle(hr, box)) {
        e.landed();
        this.hurt(e.x, undefined, e instanceof CommonMonitor && e.dashing ? "dash" : "monitor", e);
      }
      const body = e.contactBox();
      if (body && this.t >= this.invulnUntil && this.mode === "play" && Phaser.Geom.Intersects.RectangleToRectangle(hr, body)) {
        e.gloat();
        this.hurt(e.x, { word: this.copy.words.bumped, say: this.copy.say.bumped }, "monitor", e);
      }
    }
    if (this.boss) {
      const box = this.boss.attackBox();
      if (box && Phaser.Geom.Intersects.RectangleToRectangle(hr, box)) this.hurt(this.boss.x, undefined, this.boss.state === "slam" ? "bossSlam" : "bossCharge");
      const body = this.boss.contactBox();
      if (body && Phaser.Geom.Intersects.RectangleToRectangle(hr, body)) this.hurt(this.boss.x, { word: this.copy.words.bumped, say: this.copy.say.bumpedBoss }, "boss");
    }
    for (const w of this.waves) {
      if (w.alive && w.friendly) {
        this.waveStrike(w);
        continue;
      }
      if (w.alive && Phaser.Geom.Intersects.RectangleToRectangle(hr, w.box())) {
        this.hurt(w.img.x, undefined, !w.big ? "wave" : this.arena.entered ? "bossWave" : "watcher");
        if (!w.big) w.kill();
      }
    }
    for (const b of this.balls) if (b.harmful && Phaser.Geom.Intersects.RectangleToRectangle(hr, b.box())) {
      this.hurt(b.img.x, undefined, "ball");
      b.kill();
    }
    this.waves = this.waves.filter((w) => w.alive);
    this.balls = this.balls.filter((b) => b.alive);
    this.enemies = this.enemies.filter((e) => !(e.dead && !e.sprite.active));
    if (this.mode !== "play") return;

    for (const [index, it] of this.items.entries()) {
      if (!it.near(view.x, view.top, view.feet)) continue;
      it.take(this);
      this.trace.item(t, index);
      if (it.kind === "snack") {
        this.hearts = Math.min(HEARTS, this.hearts + 1);
        this.hud.setHearts(this.hearts, "gained");
        this.sfx("heal", 0.9);
        this.hero.cue(t, CHEER_HOP.snack);
        this.word(this.copy.words.snack, it.img.x, it.img.y - 50, CSS.lime, 40);
        this.announce(this.copy.say.snack);
      } else {
        this.stickers += 1;
        this.addScore(SCORE.sticker);
        const fresh = Boolean(it.sticker && this.collect(it.sticker));
        this.sfx(fresh ? "album" : "coin", 0.8);
        this.words.score(`+${SCORE.sticker}`, it.img.x, it.img.y - 40, CSS.sun);
        if (it.sticker && fresh) {
          this.hero.cue(t, CHEER_HOP.sticker);
          if (this.pageDone()) this.pageComplete(it.img.x, it.img.y);
          this.word(this.copy.words.newSticker, it.img.x, it.img.y - 96, CSS.bubblegum, 40);
          this.toAlbum(it.sticker, it.img.x, it.img.y);
          this.announce(this.copy.say.newSticker(STICKER_NAMES[this.ctx.locale][it.sticker], this.album.stickers.length, STICKER_IDS.length));
        }
      }
    }
    for (const bell of this.bells) {
      if (bell.reached || view.x < bell.x - 30) continue;
      bell.ring(this, this.ctx.reducedMotion);
      this.trace.bell(t);
      this.sfx("bell", 0.9);
      if (this.registry.get("checkpoints") === false) {
        this.word("DING!", bell.x, FLOOR_Y - 260, CSS.mint, 44);
        this.announce(this.copy.say.bellMission);
        continue;
      }
      this.word(this.copy.words.saved, bell.x, FLOOR_Y - 260, CSS.mint, 44);
      const col = Math.round((bell.x - TILE / 2) / TILE);
      this.registry.set("checkpoint", { level: this.levelIndex, col, score: this.score, kills: this.kills, killScore: this.killScore, stickers: this.stickers, extras: this.extras, hits: this.hits } satisfies Checkpoint);
      this.announce(this.copy.say.bellSaved);
    }

    if (this.hero.feet > H + 120) {
      this.fell();
      return;
    }
    if (this.hero.body.blocked.down && this.world.groundAt(view.x - SAFE_MARGIN) && this.world.groundAt(view.x + SAFE_MARGIN) && t > this.invulnUntil) {
      this.safe = { x: this.hero.rect.x, y: this.hero.rect.y };
    }
    if (this.lesson && (this.t > this.lessonUntil || this.hero.x > this.lessonPast)) this.endLesson();
    this.updateTutorial();
    this.updateHints(this.hero.x);
    this.updateProgress();
    if (this.exitZone && Phaser.Geom.Intersects.RectangleToRectangle(hr, this.exitZone)) this.win();
    if (this.boss && !this.arena.entered && view.x > this.arena.left + 260) this.enterArena();
  }

  private heroState(): HeroState {
    const b = this.hero.body;
    return { x: b.center.x, feet: b.bottom, top: b.top, vx: b.velocity.x, vy: b.velocity.y, grounded: this.hero.grounded };
  }

  private updateGadgets(t: number, dt: number) {
    if (!this.lockers.length && !this.watchers.length && !this.ropes.length && !this.pads.length && !this.spotlights.length && !this.shelves.length && !this.towers.length) return;
    const h = this.heroState();
    const hr = this.heroRect();
    for (const l of this.lockers) {
      l.update(t, h);
      const box = l.hitBox(t);
      if (box && Phaser.Geom.Intersects.RectangleToRectangle(hr, box)) this.hurt(l.hinge, undefined, l.returns ? "returns" : "locker");
    }
    for (const w of this.watchers) w.update(t, h);
    for (const r of this.ropes) if (r.update(t, h)) this.trip();
    for (const p of this.pads) {
      if (!p.landed(h)) continue;
      this.hero.bounce(JUMP_V * 1.45);
      p.boing();
      this.word("BOING!", p.x, p.top - 60, CSS.sky, 40);
    }
    const hush = this.spotlights.length > 0 && this.freezeRule();
    for (const l of this.spotlights) if (l.update(t, dt, h, t < this.invulnUntil, hush)) this.hurt(l.spotX, undefined, "light");
    for (const s of this.shelves) s.update(t, h);
    if (this.mode === "play") for (const tw of this.towers) tw.update(h);
  }

  private collect(id: StickerId) {
    const save = loadSave();
    const added = addSticker(save, id);
    if (added) {
      writeSave(save);
      notifyAlbum();
    }
    this.album = save;
    return added;
  }

  private toAlbum(id: StickerId, x: number, y: number) {
    if (this.ctx.reducedMotion) return;
    const cam = this.cameras.main;
    const view = cam.worldView;
    const u = this.frame.unit;
    this.buildingHud = true;
    const card = this.add.image(cam.x + (x - view.x) * cam.zoom, cam.y + (y - view.y) * cam.zoom, `sticker-${id}`).setDepth(61).setScrollFactor(0).setDisplaySize(ALBUM_FLIGHT.size * cam.zoom, ALBUM_FLIGHT.size * cam.zoom);
    this.buildingHud = false;
    const k = card.scaleX;
    this.tweens.add({ targets: card, scale: k * 1.5, angle: -10, duration: ALBUM_FLIGHT.pop, ease: "Back.easeOut" });
    this.tweens.add({ targets: card, x: this.frame.width - ALBUM_FLIGHT.right * u, y: -ALBUM_FLIGHT.top * u, scale: k * 0.5, angle: 20, delay: ALBUM_FLIGHT.pop + 80, duration: ALBUM_FLIGHT.fly, ease: "Cubic.easeIn", onComplete: () => card.destroy() });
  }

  private pageDone() {
    return this.level.items.every((item) => item.kind !== "sticker" || this.album.stickers.includes(item.id));
  }

  private pageComplete(x: number, y: number) {
    this.time.delayedCall(PAGE.delay, () => {
      this.word(this.copy.words.pageComplete, x, y - PAGE.rise, CSS.mint, 46);
      this.sfx("cheer", 0.45);
      this.announce(this.copy.say.pageComplete);
      if (this.ctx.reducedMotion) return;
      const colors = [HEX.tomato, HEX.sun, HEX.mint, HEX.sky, HEX.bubblegum];
      for (let i = 0; i < PAGE.confetti; i += 1) {
        const c = this.add.image(x, y - 40, "confetti").setTint(colors[i % colors.length]).setDepth(36);
        this.tweens.add({ targets: c, x: x + Phaser.Math.Between(-160, 160), y: y - Phaser.Math.Between(-60, 120), angle: Phaser.Math.Between(-400, 400), alpha: 0, duration: Phaser.Math.Between(700, 1100), ease: "Quad.easeOut", onComplete: () => c.destroy() });
      }
    });
  }

  private trip() {
    if (this.t < this.invulnUntil || this.mode !== "play") return;
    this.invulnUntil = this.t + 700;
    this.hero.knock(this.hero.x + this.hero.facing * 10, this.t, 300, 320);
    this.word(this.copy.words.tripped, this.hero.x, this.hero.body.top - 40, CSS.bubblegum, 40);
    this.sfx("land", 0.9);
    this.announce(this.copy.say.tripped);
  }

  private nextHint(x: number): Hint | null {
    const view = this.cameras.main.worldView;
    const edge = this.compact ? 60 : 140;
    const seen = (at: number) => at > view.x + edge && at < view.right - edge;
    const fixed = (ax: number, ay: number) => () => ({ x: ax, y: ay });
    const follow = (e: Enemy) => () => (e.dead ? null : { x: e.x, y: e.body.top - 150 });
    const fresh = (lesson: Lesson) => !learned.has(lesson) && !this.shown.has(lesson);
    const locker = this.lockers.find((l) => l.shaking && seen(l.x) && x < l.x);
    const shelf = locker?.returns ? "returns" : "locker";
    if (locker && fresh(shelf)) return { lesson: shelf, anchor: fixed(locker.x, FLOOR_Y - 330), past: locker.x + 60 };
    const watcher = this.watchers.find((w) => x > w.x - 900 && x < w.x - (this.compact ? 240 : 400) && seen(w.x));
    if (watcher && fresh("watcher")) return { lesson: "watcher", anchor: fixed(watcher.x, FLOOR_Y - 500), past: watcher.x };
    const rope = this.ropes.find((r) => seen(r.mid) && x < r.x0);
    if (rope && fresh("rope")) return { lesson: "rope", anchor: fixed(rope.mid, FLOOR_Y - 300), past: rope.x1 };
    const pad = this.pads.find((p) => seen(p.x) && x < p.x - 120);
    if (pad && fresh("pad")) return { lesson: "pad", anchor: fixed(pad.x, FLOOR_Y - 220), past: pad.x };
    const light = this.spotlights.find((l) => seen(l.mid) && x < l.mid + l.reach);
    if (light && fresh("light")) return { lesson: "light", anchor: fixed(light.mid, FLOOR_Y - 330), past: light.mid + light.reach };
    const tower = this.towers.find((tw) => tw.standing && seen(tw.x) && x < tw.x - 60);
    if (tower && fresh("tower")) return { lesson: "tower", anchor: () => (tower.standing ? { x: tower.x, y: tower.top - 110 } : null), past: tower.x };
    const shield = this.enemies.find((e) => !e.dead && e instanceof ShieldMonitor && !e.orders && seen(e.x) && x < e.x);
    if (shield && fresh("shield")) return { lesson: "shield", anchor: follow(shield), past: Infinity, owner: shield };
    const wobbly = this.shelves.find((s) => s.near(x) && seen(s.x0 + s.w / 2));
    if (wobbly && fresh("wobbly")) return { lesson: "wobbly", anchor: fixed(wobbly.x0 + wobbly.w / 2, wobbly.y - 150), past: wobbly.x0 + wobbly.w };
    const common = (style: EnemyStyle) => this.enemies.find((e) => !e.dead && !e.summoned && e instanceof CommonMonitor && e.style === style && seen(e.x) && x < e.x);
    const guard = common("guard");
    if (guard && fresh("guard")) return { lesson: "guard", anchor: follow(guard), past: Infinity, owner: guard };
    const patrol = common("patrol");
    if (patrol && fresh("stomp")) return { lesson: "stomp", anchor: follow(patrol), past: Infinity, owner: patrol };
    const runner = common("rush");
    if (runner && fresh("rush")) return { lesson: "rush", anchor: follow(runner), past: Infinity, owner: runner };
    const whistle = this.enemies.find((e) => !e.dead && e instanceof WhistleMonitor && !e.mixed && seen(e.x) && Math.abs(e.x - x) < 900);
    if (whistle && fresh("return")) return { lesson: "return", anchor: follow(whistle), past: Infinity, owner: whistle };
    const high = this.enemies.find((e) => !e.dead && e instanceof WhistleMonitor && e.mixed && seen(e.x) && Math.abs(e.x - x) < 900);
    if (high && fresh("high")) return { lesson: "high", anchor: follow(high), past: Infinity, owner: high };
    const sticker = this.items.find((it) => it.kind === "sticker" && !it.taken && !it.owned && seen(it.img.x) && it.img.x > x + 120);
    if (sticker && fresh("sticker")) return { lesson: "sticker", anchor: () => (sticker.taken ? null : { x: sticker.img.x, y: sticker.img.y - 78 }), past: sticker.img.x + 40 };
    return null;
  }

  private updateHints(x: number) {
    if (this.lesson || this.tutorialOn || this.mode !== "play" || this.t < this.hintsAt || this.t - this.lessonEnd < HINT_GAP) return;
    const hint = this.nextHint(x);
    if (!hint) return;
    this.shown.add(hint.lesson);
    learned.add(hint.lesson);
    this.lesson = hint.lesson;
    this.lessonUntil = this.t + 5000;
    this.lessonPast = hint.past;
    const hints: Partial<Record<Lesson, string>> = this.copy.hints;
    const speech: Partial<Record<Lesson, string>> = this.copy.hintSpeech;
    this.showChip(hints[hint.lesson]!, [], hint.anchor, hint.owner);
    this.announce(speech[hint.lesson]!);
  }

  private resolveAttack(atk: Phaser.Geom.Rectangle, t: number) {
    const id = this.hero.attackId;
    const fromX = this.hero.x;
    for (const l of this.lockers) if (Phaser.Geom.Intersects.RectangleToRectangle(atk, l.bounds()) && l.slam()) this.hitStopUntil = this.time.now + HIT_STOP_MS;
    const dir = this.hero.facing;
    const felled = this.towers.filter((tw) => Phaser.Geom.Intersects.RectangleToRectangle(atk, tw.bounds()) && tw.topple(dir));
    if (felled.length) this.hitStopUntil = this.time.now + HIT_STOP_MS;
    const struck: { e: Enemy; top: number; kill: boolean }[] = [];
    for (const e of this.enemies) {
      if (e.dead || !Phaser.Geom.Intersects.RectangleToRectangle(atk, e.bounds())) continue;
      if (felled.some((tw) => (e.x - tw.x) * dir > -20)) continue;
      const res = e.hitBy(id, fromX, t);
      if (!res || res === "dodge") continue;
      if (res === "block") {
        this.hero.recoil(e.x, t, 260, 120);
        continue;
      }
      const top = e.body.top;
      struck.push({ e, top, kill: res === "kill" });
      if (res === "kill") this.countKill(e, t, top);
    }
    struck.sort((a, b) => Number(a.e.knockedOut) - Number(b.e.knockedOut));
    for (const { e, top, kill } of struck) this.onEnemyHit(e.x, top, e.body.bottom, kill, false, e.knockedOut);
    if (this.boss) {
      const b = this.boss.body;
      const r = new Phaser.Geom.Rectangle(b.x, b.y, b.width, b.height);
      if (Phaser.Geom.Intersects.RectangleToRectangle(atk, r)) {
        const res = this.boss.hitBy(id, fromX, t);
        if (res === "block") this.hero.recoil(this.boss.x, t, 300, 160);
        else if (res) {
          this.onEnemyHit(this.boss.x, b.top, b.bottom, res === "kill", true);
          this.hud.setBoss(this.boss.hp, this.boss.maxHp);
          if (res === "kill") this.bossDown("sword");
        }
      }
    }
    const prop = this.scenery.hitReactive(atk, id);
    if (prop) this.sfx(prop === "locker" || prop === "metal" ? "block" : prop === "bin" ? "boing" : "swing", 0.35);
    for (const w of this.waves) {
      if (!w.alive || w.friendly || w.heading === dir || !Phaser.Geom.Intersects.RectangleToRectangle(atk, w.box())) continue;
      if (w.big && Math.abs(w.img.x - this.hero.x) > BIG_RETURN_REACH) continue;
      w.reflect();
      this.sfx("pop", 0.8);
      this.addExtra();
      this.hitStopUntil = this.time.now + HIT_STOP_MS;
      this.word(this.copy.words.wavePop, w.img.x, w.big ? w.img.y - 170 : w.img.y - 40, CSS.screen, w.big ? 44 : 32);
    }
    for (const b of this.balls) {
      if (b.harmful && Phaser.Geom.Intersects.RectangleToRectangle(atk, b.box())) {
        b.kick(this.hero.facing);
        this.addExtra();
        this.word(this.copy.words.kick, b.img.x, b.img.y - 50, CSS.paper, 34);
      }
    }
  }

  private stompable(e: Enemy) {
    const hb = this.hero.body;
    if (this.mode !== "play" || hb.velocity.y < STOMP.fall || !e.canStomp(this.t)) return false;
    const top = e.body.top;
    return Math.abs(this.hero.x - e.x) < STOMP.half && hb.bottom >= top - STOMP.above && hb.bottom <= top + STOMP.below;
  }

  private stompOn(e: Enemy) {
    e.stomp(this.t);
    this.hero.bounce(STOMP.bounce);
    this.sfx("squash", 0.9);
    this.hitStopUntil = this.time.now + HIT_STOP_MS;
    this.dust(e.x, e.body.top, 0);
    this.word(this.copy.words.stomped, e.x, e.body.top - 90, CSS.sun, 44);
  }

  private waveStrike(w: Wave) {
    const box = w.box();
    const fromX = w.img.x - w.heading * 40;
    for (const e of this.enemies) {
      if (e.dead || !Phaser.Geom.Intersects.RectangleToRectangle(box, e.bounds())) continue;
      const res = e.hitBy(w.hitId, fromX, this.t);
      if (!res || res === "dodge") continue;
      if (res === "block") {
        w.kill();
        return;
      }
      const top = e.body.top;
      this.onEnemyHit(e.x, top, e.body.bottom, res === "kill", false, e.knockedOut);
      if (res === "kill") this.countKill(e, this.t, top);
      if (!w.big) {
        w.kill();
        return;
      }
    }
    const boss = this.boss;
    if (!boss) return;
    const b = boss.body;
    if (!Phaser.Geom.Intersects.RectangleToRectangle(box, new Phaser.Geom.Rectangle(b.x, b.y, b.width, b.height))) return;
    w.kill();
    const res = boss.stagger(w.hitId, fromX, this.t);
    if (!res || res === "block") return;
    this.onEnemyHit(boss.x, b.top, b.bottom, res === "kill", true);
    this.hud.setBoss(boss.hp, boss.maxHp);
    if (res === "kill") this.bossDown("wave");
  }

  private summon({ from, to, style, reply }: Summon) {
    const enemy = new CommonMonitor(this.api, from, FLOOR_Y, style);
    enemy.summoned = true;
    this.physics.add.collider(enemy.rect, this.world.solids);
    this.enemies.push(enemy);
    const dir = Math.sign(to - from) || 1;
    enemy.enter(to, this.scenery.backstage, WINGS_REVEAL, reply ? this.copy.barks.called : null);
    this.scenery.room("wings", dir);
    this.sfx("shout", 0.5);
    if (!this.called) {
      this.called = true;
      this.announce(this.copy.say.bossCall);
    }
  }

  private countKill(e: Enemy, t: number, top: number) {
    if (e.summoned) return;
    this.stir(e);
    this.kills += 1;
    this.trace.kill(t, this.enemyIndex.get(e) ?? -1);
    this.hud.setMonitors(this.kills, this.level.enemies.length, true);
    const pts = e.kind === "shield" ? SCORE.shield : e.kind === "whistle" ? SCORE.whistle : SCORE.common;
    this.killScore += pts;
    this.addScore(pts);
    const x = e.x;
    this.time.delayedCall(150, () => this.words.score(`+${pts}`, x, top - 110, CSS.screen));
  }

  private bury(x0: number, x1: number, dir: number) {
    if (this.mode !== "play") return;
    let buried = 0;
    for (const e of this.enemies) {
      if (e.dead || e.x < x0 || e.x > x1 || Math.abs(e.feet - FLOOR_Y) > 40) continue;
      const top = e.body.top;
      if (!e.crush(dir)) continue;
      buried += 1;
      this.countKill(e, this.t, top);
    }
    if (!buried) return;
    this.hitStopUntil = this.time.now + HIT_STOP_MS * 1.6;
    this.time.delayedCall(60, () => this.sfx("ko", 0.8));
  }

  private stir(fallen: Enemy) {
    const x = fallen.x;
    const near = this.enemies.filter((o) => o !== fallen && !o.dead && Math.abs(o.x - x) < 1000 && Math.abs(o.feet - fallen.feet) < 420).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
    near.slice(0, 2).forEach((o, i) => this.time.delayedCall(260 + i * 220, () => o.startle(x)));
    for (const r of this.ropes) if (Math.abs(r.mid - x) < 1000) this.time.delayedCall(200, () => r.cheer());
  }

  private onEnemyHit(x: number, top: number, bottom: number, kill: boolean, boss = false, knockout = false) {
    const side = Math.sign(x - this.hero.x) || this.hero.facing;
    const px = x - side * (boss ? 70 : 34);
    const py = Phaser.Math.Clamp(this.hero.body.center.y - 24, top + 40, bottom - 50);
    this.hitStopUntil = this.time.now + (knockout ? HIT_STOP_MS * 2.4 : kill ? HIT_STOP_MS * 1.6 : HIT_STOP_MS);
    this.sfx(boss ? "bossHit" : "hit", 0.9);
    if (knockout) this.sfx("bell", 0.55, 0, KNOCKOUT_BELL);
    if (kill && !boss) this.time.delayedCall(60, () => this.sfx("ko", knockout ? 1 : 0.8));
    this.pow(px, py, knockout ? 1.1 : kill ? 0.9 : 0.68);
    this.burst(px, py, knockout ? 9 : kill ? 6 : 3);
    const word = knockout ? this.copy.words.knockout : (Phaser.Utils.Array.GetRandom(this.copy.words.hits) as string);
    if (!(boss && kill)) this.word(word, x + side * 24, top - 34, knockout ? "#ff9b3d" : CSS.sun, knockout ? 62 : kill ? 54 : 44);
    if (knockout) {
      this.announce(this.copy.say.knockout);
      this.hero.cue(this.t, CHEER_HOP.knockout);
    }
    if (!this.ctx.reducedMotion) this.cameras.main.shake(knockout ? 150 : kill ? 110 : 70, knockout ? 0.008 : kill ? 0.006 : 0.003);
  }

  private clang(x: number, y: number) {
    const ring = this.add.graphics().setDepth(39).setPosition(x, y);
    ring.lineStyle(9, HEX.ink, 0.85);
    ring.strokeCircle(0, 0, 32);
    ring.lineStyle(5, 0xdcecff, 1);
    ring.strokeCircle(0, 0, 32);
    if (this.ctx.reducedMotion) {
      this.tweens.add({ targets: ring, alpha: 0, duration: 220, onComplete: () => ring.destroy() });
      return;
    }
    ring.setScale(0.45);
    this.tweens.add({ targets: ring, scale: 1.25, alpha: 0, duration: 240, ease: "Quad.easeOut", onComplete: () => ring.destroy() });
    for (let i = 0; i < 4; i += 1) {
      const img = this.add.image(x, y, "spark").setDepth(39).setScale(0.55).setTint(0xcfe4ff);
      const a = -Math.PI / 2 + (i - 1.5) * 0.7;
      this.tweens.add({ targets: img, x: x + Math.cos(a) * 70, y: y + Math.sin(a) * 60, alpha: 0, duration: 260, onComplete: () => img.destroy() });
    }
  }

  private bossDown(by: Finisher) {
    this.finisher = by;
    this.music.quiet();
    this.sfx("crash", 1);
    if (!this.ctx.reducedMotion) this.cameras.main.shake(400, 0.012);
    this.hud.hideTop();
    for (const e of this.enemies) if (e.summoned) e.leave();
    this.clearShots();
    this.word(this.copy.words.silenceBroken, this.boss!.x, FLOOR_Y - 380, CSS.paper, 44);
    this.time.delayedCall(600, () => this.win());
  }
}
