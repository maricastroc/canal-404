import * as Phaser from "phaser";
import type { GameHostContext, GameResult } from "@/games/types";
import { CHAR_RES, FOOT, H, HINT_R, INTERACT_R, resortResult, RIDE_AREAS, SCORE, TAP_R, W, type AreaId, type Dir } from "../config";
import { sameFrame, type Frame } from "../layout";
import { ALL_POSTERS, ALL_TOKENS, freshState, saveState, type FolkKey, type Item, type State } from "../save";
import { RESORT_SFX, type ResortSfx } from "../sounds";
import { MUSIC_LEVEL, PARTY_END, PARTY_TUNE, RADIO_JINGLE, WorldMusic } from "../music";
import { EXTRAS_TOTAL, ITEM_ICON, POSTER_SCRIPT, SCRIPTS, SPEAKERS, extrasDone, extrasFound, foundText, hasMain, mainObjective, score, spotLabel, type Director, type Mood, type Speaker } from "../story";
import type { VacationText } from "../text/pt-BR";
import { ArcadeGame } from "../ui/arcade";
import { DeckHud } from "../ui/deck";
import { DialogBox } from "../ui/dialog";
import { ResortHud, liveTag, signOffTag, type VhsMode } from "../ui/hud";
import { Journal, pinUi, type Tab } from "../ui/journal";
import { PhoneJournal } from "../ui/phoneJournal";
import { cartoonText, fitText } from "../../kit/ui";
import { eachKeyOnce } from "../../kit/keys";
import { AREAS, POOL, type BedDef, type Builder, type NearOpts, type PropOpts, type React, type SeatDef, type Show, type SpotDef, type Surface } from "./areas";
import { critter, dustAt, footprint, resident, splashAt, tread, type CritterDef, type ResidentDef } from "./life";
import { barkBubble, Npc, type NpcOpts } from "./npc";
import { currentFrame, watchFrame } from "./frame";
import { findPath } from "./path";
import { Player } from "./player";
import { queueShades } from "./BootScene";
import { makeTextures } from "./textures";
import { CSS, HEX } from "@/games/kit/colors";
import { coarsePointer, isTouchPointer } from "@/games/kit/touch";
import { popMotion } from "@/games/kit/fx";

type Mode = "attract" | "play" | "party";
type Data = { mode?: Mode; area?: AreaId; spawn?: string; intro?: boolean };
type Rect = { x: number; y: number; w: number; h: number; show?: Show };
type Circle = { x: number; y: number; r: number; show?: Show };
type Exit = Rect & { to: AreaId; spawn: string };
type PropRec = { img: Phaser.GameObjects.Image; opts: PropOpts; key: string; shadow?: Phaser.GameObjects.Image };
const WET_MARK = 0x33618a;
const WALL_SHOT = { x: 1000, y: 300, w: 1120 };
type Kick = { img: Phaser.GameObjects.Image; vx: number; vy: number; next: number; home: [number, number]; water?: (x: number, y: number) => boolean; floating: number; hop?: boolean; onWater?: (sendBack: (ms: number) => void) => void };
type Near = NearOpts & { x: number; y: number; r: number; inside: boolean; next: number };
type Reactive = { img: Phaser.GameObjects.Image; kind: React; r: number; band: [number, number]; inside: boolean; next: number; sx: number; sy: number; angle: number };

const TOUCH_UI = coarsePointer();
const OPEN_AIR: AreaId[] = ["pool", "beach", "forest"];
const SPEAKER_COLOR: Record<Speaker, number> = {
  deco: HEX.sun,
  bigodes: HEX.tomato,
  marola: HEX.sky,
  tilt: HEX.plum300,
  marisa: HEX.sunPale,
  psiu: HEX.mint,
  lento: HEX.lime,
  mascot: HEX.screen,
  capi: HEX.mint,
  clique: HEX.tangerine,
  cavuca: HEX.sun,
  chiado: HEX.sky,
  placar: HEX.tomato,
  narrator: HEX.plum800,
};
const FACE_MOOD: Record<Mood, string> = { normal: "normal", talk: "talk", look: "normal", happy: "happy", sad: "sad", surprised: "surprised" };

const fmt = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export class WorldScene extends Phaser.Scene implements Builder {
  s!: State;
  text!: VacationText;
  reduced = false;
  vars: Record<string, unknown> = {};
  private ctx!: GameHostContext;
  private mode: Mode = "attract";
  private area: AreaId = "pool";
  private spawnName = "attract";
  private intro = false;
  private w = W;
  private h = H;
  private minY = 0;
  private maxY = H;
  private rects: Rect[] = [];
  private circles: Circle[] = [];
  private blockers: ((x: number, y: number) => boolean)[] = [];
  private exits: Exit[] = [];
  private spawns: Record<string, [number, number, Dir, number]> = {};
  private props: PropRec[] = [];
  private spots: SpotDef[] = [];
  private npcs = new Map<FolkKey, Npc>();
  private residents: Phaser.GameObjects.Image[] = [];
  private staged = new Map<object, Set<Phaser.GameObjects.Image>>();
  private updaters: ((t: number, dt: number) => void)[] = [];
  private kicks: Kick[] = [];
  private hintMarks = new Map<string, Phaser.GameObjects.Image>();
  private thought: { box: Phaser.GameObjects.Container; until: number } | null = null;
  private player: Player | null = null;
  private hud!: ResortHud | DeckHud;
  private cursorOver = false;
  private dialog!: DialogBox;
  private journal!: Journal | PhoneJournal;
  private arcade!: ArcadeGame;
  private keys!: Record<"up" | "down" | "left" | "right" | "w" | "a" | "s" | "d", Phaser.Input.Keyboard.Key>;
  private busy = false;
  private leaving = false;
  private nearest: SpotDef | null = null;
  private seats = new Map<string, SeatDef>();
  private seated: { def: SeatDef; at: number; rested: boolean } | null = null;
  private standSpot: SpotDef | null = null;
  private target: { x: number; y: number; spot: SpotDef | null; since: number; lastD: number; path: [number, number][] } | null = null;
  private pendingGoto: [AreaId, string] | null = null;
  private saveAt = 0;
  private lastObjective = "";
  private ambientAt = 0;
  private ambientSet: { sounds: [ResortSfx, number][]; min: number; max: number } | null = null;
  private beds: { def: BedDef; next: number }[] = [];
  private cam = { x: 0, y: 0 };
  private auto: { x: number; y: number; done: () => void } | null = null;
  private speakLabel: string | undefined;
  private focus: Phaser.GameObjects.Graphics | null = null;
  private arrows: { img: Phaser.GameObjects.Image; x: number; y: number; angle: number }[] = [];
  private frames: { rect: [number, number, number, number]; zone: [number, number, number, number]; fit?: boolean }[] = [];
  private screen!: Frame;
  private uiCam: Phaser.Cameras.Scene2D.Camera | null = null;
  private pendingFrame: Frame | null = null;
  private stopWatch: (() => void) | null = null;
  private talkFocus: Npc | null = null;
  private lookAt: FolkKey | null = null;
  private shot: { x: number; y: number; w: number } | null = null;
  private zoomGoal = 1;
  private openHighUntil = 0;
  private areaActions = new Map<string, () => Promise<void> | void>();
  private greets: { who: FolkKey; lines: string[] | (() => string[]); r: number; inside: boolean; next: number; i: number }[] = [];
  private nears: Near[] = [];
  private reactive: Reactive[] = [];
  private surfaces: ((x: number, y: number) => Surface | null)[] = [];
  private stepSide = 1;
  private music = new WorldMusic();
  private completing = false;
  private over = false;
  fx = {
    vhs: (mode: VhsMode, ms: number) => {
      this.hud.vhsOn(true, mode);
      return this.wait(ms).then(() => this.hud.vhsOn(false));
    },
    flash: (alpha = 0.6) => {
      if (this.reduced) return;
      const veil = this.add.rectangle(0, 0, this.scale.gameSize.width, this.scale.gameSize.height, 0xffffff, alpha).setOrigin(0, 0).setScrollFactor(0).setDepth(9500);
      pinUi(veil);
      this.tweens.add({ targets: veil, alpha: 0, duration: 220, ease: "Quad.easeOut", onComplete: () => veil.destroy() });
    },
    shake: (ms = 200, i = 0.004) => {
      if (!this.reduced) this.cameras.main.shake(ms, i);
    },
    sfx: (name: ResortSfx, v = 1, pitch = 1) => this.sfx(name, v, pitch),
    wait: (ms: number) => this.wait(ms),
    gull: (x: number, y: number, i: number) => this.flyGull(x, y, i),
    word: (text: string, x: number, y: number, color = CSS.paper) => this.word(text, x, y, color),
    icon: (key: string, x: number, y: number) => this.wordIcon(key, x, y),
  };
  private tall: { img: Phaser.GameObjects.Image; x0: number; x1: number; y0: number; y1: number; alpha: number; cover: number }[] = [];

  constructor() {
    super("world");
  }

  get world() {
    return this;
  }

  init(data: Data) {
    this.mode = data?.mode ?? "attract";
    this.area = data?.area ?? "pool";
    this.spawnName = data?.spawn ?? (this.mode === "attract" ? "attract" : "");
    this.intro = Boolean(data?.intro);
    this.vars = {};
    this.rects = [];
    this.circles = [];
    this.blockers = [];
    this.exits = [];
    this.spawns = {};
    this.props = [];
    this.spots = [];
    this.seats = new Map();
    this.seated = null;
    this.standSpot = null;
    this.npcs = new Map();
    this.residents = [];
    this.staged = new Map();
    this.updaters = [];
    this.kicks = [];
    this.hintMarks = new Map();
    this.thought = null;
    this.player = null;
    this.busy = false;
    this.leaving = false;
    this.nearest = null;
    this.target = null;
    this.pendingGoto = null;
    this.ambientSet = null;
    this.beds = [];
    this.auto = null;
    this.tall = [];
    this.arrows = [];
    this.frames = [];
    this.areaActions = new Map();
    this.greets = [];
    this.nears = [];
    this.reactive = [];
    this.surfaces = [];
    this.uiCam = null;
    this.pendingFrame = null;
    this.stopWatch = null;
    this.talkFocus = null;
    this.lookAt = null;
    this.shot = null;
    this.speakLabel = undefined;
    this.music = new WorldMusic();
    this.completing = false;
    this.over = false;
    this.openHighUntil = 0;
  }

  preload() {
    const s = this.registry.get("state") as State | null;
    if (this.mode !== "attract" && s?.flags.shades) queueShades(this);
  }

  create() {
    this.ctx = this.registry.get("ctx") as GameHostContext;
    this.text = this.registry.get("text") as VacationText;
    this.reduced = this.ctx.reducedMotion;
    makeTextures(this);
    this.s = (this.registry.get("state") as State | null) ?? freshState();
    this.registry.set("state", this.s);
    this.screen = currentFrame(this);
    const tall = this.screen.kind === "tall";
    if (tall) {
      this.uiCam = this.cameras.add(0, 0, this.screen.width, this.screen.height, false, "ui");
      this.events.on(Phaser.Scenes.Events.ADDED_TO_SCENE, this.routeObject, this);
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.ADDED_TO_SCENE, this.routeObject, this));
    }
    this.cameras.main.setBackgroundColor(CSS.ink);
    this.vars.mode = this.mode;
    AREAS[this.area](this);
    if (this.area === "station") this.buildFeeds(true);
    this.focus = this.add.graphics().setDepth(1.35).setVisible(false);
    this.collectTall();
    if (tall) this.placeMain();
    else this.cameras.main.setBounds(0, 0, this.w, this.h);

    this.hud = tall ? new DeckHud(this, this.ctx.fonts, this.reduced, { ...this.text.touch, vhs: this.text.hud }, this.screen) : new ResortHud(this, this.ctx.fonts, this.reduced, this.text.hud);
    this.hud.enableTouch(TOUCH_UI);
    this.dialog = new DialogBox(this, this.ctx.fonts, this.reduced, () => this.sfx("select", 0.6), this.screen);
    this.journal = tall ? new PhoneJournal(this, this.ctx.fonts, this.reduced, this.text, this.screen) : new Journal(this, this.ctx.fonts, this.reduced, this.text);
    this.arcade = new ArcadeGame(this, this.ctx.fonts, this.reduced, (n, v) => this.sfx(n, v), this.text.arcade);
    this.arcade.layout(this.screen);

    if (this.mode === "attract") {
      this.hud.hide(true);
      const [sx, sy] = this.spawns.attract ?? [this.w / 2, this.h / 2];
      this.cameras.main.centerOn(sx, sy - 200);
    } else {
      const firstVisit = !this.s.visited.includes(this.area);
      if (firstVisit) this.s.visited.push(this.area);
      this.s.area = this.area;
      const sp = this.spawns[this.spawnName];
      const x = sp ? sp[0] : this.s.x;
      const y = sp ? sp[1] : this.s.y;
      this.player = new Player(this, x, y, this.reduced);
      this.player.dir = sp ? sp[2] : this.s.dir;
      this.player.facing = sp ? sp[3] : this.s.facing;
      this.player.onStep = () => this.onStep();
      this.player.wear(Boolean(this.s.flags.shades));
      this.player.ride(this.canRide());
      this.player.sync(0);
      this.unstick();
      this.snapCamera();
      if (firstVisit && this.mode === "play" && this.vars.openHigh && !this.upright && !this.reduced) {
        this.openHighUntil = this.time.now + 1400;
        this.cam.y = 0;
        this.cameras.main.setScroll(Math.round(this.cam.x), 0);
      }
      this.save();
      if (this.mode === "play" && !this.openHighUntil) this.hud.flashArea(this.text.areas[this.area]);
      this.lastObjective = mainObjective(this.s, this.text).text;
      this.syncDeck(false);
      this.emitScore();
      if (this.area === "beach" && this.s.flags.seaPaused && !this.s.flags.gotOrder) this.hud.vhsOn(true, "pause");
    }
    this.refresh();
    this.setupInput();
    this.cameras.main.fadeIn(this.reduced ? 0 : 320, 20, 15, 38);
    if (!this.registry.get("readySent")) {
      this.registry.set("readySent", true);
      this.ctx.onReady();
    }
    if (this.mode === "play") {
      this.ctx.onEvent({ type: "announce", message: `${this.text.areas[this.area]}.` });
      if (this.intro) this.time.delayedCall(500, () => void this.runScript("intro"));
      if (this.area === "station" && !this.s.flags.stationIntro) {
        this.s.flags.stationIntro = true;
        this.time.delayedCall(450, () => void this.say("narrator", this.text.world.stationIntro).then(() => this.dialog.close()));
      }
      if (this.area === "room404" && !this.s.secrets.includes("room404") && !this.s.flags.roomIntro) {
        this.s.flags.roomIntro = true;
        this.time.delayedCall(450, () => void this.say("narrator", this.text.world.roomIntro).then(() => this.dialog.close()));
      }
      if (this.s.flags.ended) this.afterEnd();
    }
    if (this.mode === "party") this.time.delayedCall(400, () => void this.party());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.save());
    const release = () => this.hud.releaseStick();
    this.events.on(Phaser.Scenes.Events.PAUSE, release);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.PAUSE, release));
    const music = this.music;
    const hush = () => music.halt(true);
    const unhush = () => music.halt(false);
    const silence = () => {
      music.destroy();
      this.events.off(Phaser.Scenes.Events.PAUSE, hush);
      this.events.off(Phaser.Scenes.Events.RESUME, unhush);
    };
    this.events.on(Phaser.Scenes.Events.PAUSE, hush);
    this.events.on(Phaser.Scenes.Events.RESUME, unhush);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, silence);
    this.events.once(Phaser.Scenes.Events.DESTROY, silence);
    this.stopWatch = watchFrame(
      this,
      (frame) => this.relayout(frame),
      (frame) => {
        this.pendingFrame = frame;
      },
    );
  }

  private routeObject(obj: Phaser.GameObjects.GameObject) {
    this.uiCam?.ignore(obj);
  }

  private get upright() {
    return this.screen.kind === "tall";
  }

  private placeMain() {
    const f = this.screen;
    if (f.kind !== "tall") return;
    const r = this.mode === "play" ? f.stage : { x: 0, y: 0, w: f.width, h: f.height };
    const cam = this.cameras.main;
    cam.setViewport(r.x, r.y, r.w, r.h);
    cam.setZoom(f.zoom);
    this.zoomGoal = f.zoom;
  }

  private relayout(frame: Frame) {
    if (frame.kind === this.screen.kind) this.pendingFrame = null;
    if (sameFrame(this.screen, frame)) return;
    this.screen = frame;
    if (frame.kind !== "tall") return;
    this.uiCam?.setSize(frame.width, frame.height);
    this.placeMain();
    if (this.hud instanceof DeckHud) this.hud.layout(frame);
    this.dialog.layoutFrame(frame);
    if (this.journal instanceof PhoneJournal) this.journal.layout(frame);
    this.arcade.layout(frame);
    if (!this.vars.panLock) this.snapCamera();
  }

  private trySwap() {
    const next = this.pendingFrame;
    if (!next || this.leaving || this.mode === "party") return;
    if (this.mode === "play" && (this.busy || this.dialog.open || this.journal.open || this.arcade.active)) return;
    this.pendingFrame = null;
    this.stopWatch?.();
    this.save();
    this.registry.set("frame", next);
    this.scale.setGameSize(next.width, next.height);
    this.scene.restart({ mode: this.mode, area: this.area, spawn: this.mode === "attract" ? "attract" : "" });
  }

  private syncDeck(flash: boolean) {
    const hud = this.hud;
    if (!(hud instanceof DeckHud)) {
      if (this.mode === "play") hud.setObjective(mainObjective(this.s, this.text).text, flash);
      return;
    }
    const sc = score(this.s);
    hud.setCounts([sc.posters, ALL_POSTERS.length], [sc.tokens, ALL_TOKENS.length]);
    if (this.mode === "play") hud.setObjective(mainObjective(this.s, this.text).text, flash);
  }

  private tapMark(x: number, y: number) {
    if (!TOUCH_UI && !this.upright) return;
    const g = this.add.graphics().setDepth(1.36);
    g.lineStyle(6, HEX.white, 0.9);
    g.strokeEllipse(0, 0, 90, 28);
    g.setPosition(x, y);
    if (this.reduced) {
      this.time.delayedCall(260, () => g.destroy());
      return;
    }
    g.setScale(0.5);
    this.tweens.add({ targets: g, scale: 1.25, alpha: 0, duration: 420, ease: "Quad.easeOut", onComplete: () => g.destroy() });
  }

  size(w: number, h: number, minY: number, maxY: number) {
    this.w = w;
    this.h = h;
    this.minY = minY;
    this.maxY = maxY;
  }

  tiles(key: string, x: number, y: number, w: number, h: number, depth = 0) {
    return this.add.tileSprite(x, y, w, h, key).setOrigin(0, 0).setDepth(depth);
  }

  g(depth: number) {
    return this.add.graphics().setDepth(depth);
  }

  private depthOf(opts: PropOpts, y: number) {
    if (typeof opts.depth === "number") return opts.depth;
    if (opts.depth === "floor") return 1 + y / 10000;
    if (opts.depth === "wall") return 2 + y / 10000;
    if (opts.depth === "over") return 5000;
    return y;
  }

  prop(key: string, x: number, y: number, opts: PropOpts = {}) {
    const img = this.add.image(x, y, opts.key2 ? opts.key2(this.s) : key);
    const [ox, oy] = opts.origin ?? [0.5, 1];
    img.setOrigin(ox, oy).setScale(opts.scale ?? 1).setFlipX(Boolean(opts.flip)).setAngle(opts.angle ?? 0).setDepth(this.depthOf(opts, y));
    const shadow = opts.shadow
      ? this.add
          .image(x, y + 2, "blob")
          .setDisplaySize(opts.shadow, Math.max(22, opts.shadow * 0.26))
          .setAlpha(0.38)
          .setDepth(1.05 + y / 10000)
      : undefined;
    if (opts.tint !== undefined) img.setTint(opts.tint);
    if (opts.alpha !== undefined) img.setAlpha(opts.alpha);
    if (opts.rect) {
      const [dx, dy, w, h] = opts.rect;
      this.rects.push({ x: x + dx, y: y + dy, w, h, show: opts.show });
    }
    if (opts.circle) this.circles.push({ x, y: y - 6, r: opts.circle, show: opts.show });
    if (opts.anim && !this.reduced) {
      const amp = opts.amp ?? 2;
      if (opts.anim === "sway" || opts.anim === "swing") {
        img.setAngle((opts.angle ?? 0) - amp);
        this.tweens.add({ targets: img, angle: (opts.angle ?? 0) + amp, duration: 1600 + Math.random() * 1400, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: Math.random() * 800 });
      } else if (opts.anim === "bob") {
        this.tweens.add({ targets: img, y: y - amp * 4, duration: 1200, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      } else if (opts.anim === "pulse") {
        this.tweens.add({ targets: img, scale: (opts.scale ?? 1) * (1 + amp / 50), duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      }
    }
    if (opts.react) {
      const w = img.displayWidth;
      const kind = opts.react === "wobble" && opts.anim ? "rustle" : opts.react;
      this.reactive.push({ img, kind, r: opts.reactR ?? Math.max(70, w * 0.5), band: [y - Math.max(60, img.displayHeight * 0.25), y + 70], inside: false, next: 0, sx: img.scaleX, sy: img.scaleY, angle: img.angle });
    }
    this.props.push({ img, opts, key, shadow });
    return img;
  }

  npc(id: FolkKey, x: number, y: number, opts: NpcOpts & { show?: Show; mood?: Mood; noShadow?: boolean } = {}) {
    if (opts.show && !opts.show(this.s)) return null;
    const n = new Npc(this, id, x, y, opts, this.reduced, !opts.noShadow);
    n.font = this.ctx.fonts.display;
    if (opts.mood) n.setMood(opts.mood);
    this.npcs.set(id, n);
    return n;
  }

  spot(def: SpotDef) {
    this.spots.push(def);
  }

  seat(def: SeatDef) {
    this.seats.set(`seat:${def.id}`, def);
    this.spots.push({ id: def.id, x: def.stand[0], y: def.stand[1], r: def.r ?? 130, verb: this.text.verbs.sit, script: `seat:${def.id}` });
  }

  exit(x: number, y: number, w: number, h: number, to: AreaId, spawn: string, show?: Show) {
    this.exits.push({ x, y, w, h, to, spawn, show });
  }

  spawn(name: string, x: number, y: number, dir: Dir, facing = 1) {
    this.spawns[name] = [x, y, dir, facing];
  }

  block(x: number, y: number, w: number, h: number, show?: Show) {
    this.rects.push({ x, y, w, h, show });
  }

  circleBlock(x: number, y: number, r: number, show?: Show) {
    this.circles.push({ x, y, r, show });
  }

  blocker(fn: (x: number, y: number) => boolean) {
    this.blockers.push(fn);
  }

  glow(x: number, y: number, w: number, h: number, color: number, alpha: number, depth = 0.5) {
    return this.add.image(x, y, "glow").setDisplaySize(w, h).setTint(color).setAlpha(alpha).setBlendMode(Phaser.BlendModes.ADD).setDepth(depth);
  }

  onUpdate(fn: (t: number, dt: number) => void) {
    this.updaters.push(fn);
  }

  radio(x: number, y: number) {
    const on = () => this.music.play(RADIO_JINGLE, MUSIC_LEVEL.radio, { x, y });
    if (this.mode === "play" && !this.s.flags.radioOff) on();
    return {
      power: (live: boolean) => (live ? on() : this.music.stop()),
      freeze: () => this.music.freeze(),
      thaw: () => this.music.thaw(),
      tune: (ms: number) => this.music.drop(this.time.now, ms),
    };
  }

  ambient(sounds: [ResortSfx, number][], min: number, max: number) {
    this.ambientSet = { sounds, min, max };
    this.ambientAt = 800 + Math.random() * min;
  }

  bed(def: BedDef) {
    this.beds.push({ def, next: 600 + Math.random() * def.every[0] });
  }

  kickable(key: string, x: number, y: number, water?: (x: number, y: number) => boolean, onWater?: (sendBack: (ms: number) => void) => void) {
    const img = this.add.image(x, y, key).setOrigin(0.5, 0.85).setDepth(y);
    this.kicks.push({ img, vx: 0, vy: 0, next: 0, home: [x, y], water, floating: 0, onWater });
  }

  near(x: number, y: number, r: number, opts: NearOpts) {
    this.nears.push({ ...opts, x, y, r, inside: false, next: 0 });
  }

  critter(def: CritterDef) {
    return critter(this, def);
  }

  resident(def: ResidentDef) {
    const img = resident(this, def);
    this.residents.push(img);
    return img;
  }

  surface(fn: (x: number, y: number) => Surface | null) {
    this.surfaces.push(fn);
  }

  announce(message: string) {
    if (this.mode === "play") this.ctx.onEvent({ type: "announce", message });
  }

  isBlocked(x: number, y: number) {
    return this.blocked(x, y);
  }

  pushHero(x: number, y: number) {
    const p = this.player;
    if (!p || this.blocked(x, y)) return false;
    p.x = x;
    p.y = y;
    p.sync(this.time.now);
    return true;
  }

  arrow(x: number, y: number, angle: number) {
    const img = this.add.image(x, y, "ui-exit").setAngle(angle).setDepth(1.9).setDisplaySize(80, 80).setAlpha(0);
    this.arrows.push({ img, x, y, angle });
  }

  frame(rect: [number, number, number, number], zone: [number, number, number, number], fit = false) {
    this.frames.push({ rect, zone, fit });
  }

  act(name: string, fn: () => Promise<void> | void) {
    this.areaActions.set(name, fn);
  }

  bark(who: FolkKey, text: string, sound: ResortSfx | null = "blipSoft") {
    const n = this.npcs.get(who);
    if (!n || this.mode !== "play") return;
    n.bark(text, this.ctx.fonts.round ?? this.ctx.fonts.body, this.time.now);
    if (sound) this.sfx(sound, 0.5, SPEAKERS[who].pitch);
    this.ctx.onEvent({ type: "announce", message: `${this.text.speakers[who]}: ${text}` });
  }

  think(text: string, awayFromX?: number) {
    const p = this.player;
    if (!p || this.mode !== "play" || this.busy || this.dialog.open || this.journal.open) return;
    this.thought?.box.destroy();
    const side = awayFromX === undefined ? 0 : awayFromX > p.x ? -1 : 1;
    const box = barkBubble(this, text, this.ctx.fonts.round ?? this.ctx.fonts.body, this.reduced, { side }).setPosition(p.x, p.top - 6);
    this.thought = { box, until: this.time.now + 2800 + text.length * 30 };
    this.sfx("blipSoft", 0.35, SPEAKERS.deco.pitch);
    this.ctx.onEvent({ type: "announce", message: `${this.text.speakers.deco}: ${text}` });
  }

  private updateThought(time: number) {
    const th = this.thought;
    const p = this.player;
    if (!th) return;
    if (!p || time > th.until || this.busy || this.dialog.open) {
      this.thought = null;
      if (this.reduced) th.box.destroy();
      else this.tweens.add({ targets: th.box, alpha: 0, duration: 200, onComplete: () => th.box.destroy() });
      return;
    }
    th.box.setPosition(p.x, p.top - 6);
  }

  greet(who: FolkKey, lines: string[] | (() => string[]), r = 300) {
    this.greets.push({ who, lines, r, inside: false, next: 0, i: Math.floor(Math.random() * 4) });
  }

  hero() {
    const p = this.player;
    if (!p || this.mode !== "play") return null;
    return { x: p.x, y: p.y, speed: Math.hypot(p.vx, p.vy), busy: this.busy || this.dialog.open || this.journal.open };
  }

  npcOf(who: FolkKey) {
    return this.npcs.get(who) ?? null;
  }

  decoKey(key: string) {
    const shaded = `${key}-shades`;
    return this.s.flags.shades && this.textures.exists(shaded) ? shaded : key;
  }

  private loadShades() {
    return new Promise<void>((resolve) => {
      if (!queueShades(this)) return resolve();
      this.load.once("complete", () => resolve());
      this.load.start();
    });
  }

  private playBeds(time: number, x: number, y: number) {
    for (const bed of this.beds) {
      if (time < bed.next) continue;
      const { def } = bed;
      bed.next = time + def.every[0] + Math.random() * (def.every[1] - def.every[0]);
      if (def.when && !def.when()) continue;
      const t = Phaser.Math.Clamp((def.dist(x, y) - def.near) / (def.far - def.near), 0, 1);
      const floor = def.floor ?? 0;
      const vol = def.vol * (floor + (1 - floor) * (1 - t * t * (3 - 2 * t)));
      if (vol >= 0.06) this.sfx(def.sound, vol, 0.94 + Math.random() * 0.12);
    }
  }

  private sfx(name: ResortSfx, volume = 1, pitch = 1) {
    if (this.mode === "attract" || this.over) return;
    this.ctx.audio.play(RESORT_SFX[name], { volume: Phaser.Math.Clamp(volume, 0.05, 1.2), pitch });
  }

  persist() {
    if (this.s) this.save();
  }

  private save() {
    if (this.mode === "attract") return;
    if (this.player) {
      const [sx, sy] = this.seated?.def.stand ?? [this.player.x, this.player.y];
      this.s.x = Math.round(sx);
      this.s.y = Math.round(sy);
      this.s.dir = this.player.dir;
      this.s.facing = this.player.facing;
    }
    this.s.area = this.area;
    if (!saveState(this.s)) this.warnOtherTab();
  }

  private warnOtherTab() {
    if (this.registry.get("otherTab") || !this.sys.isActive()) return;
    this.registry.set("otherTab", true);
    this.hud.toast(this.text.hud.otherTab, this.text.hud.otherTabText, "ui-dot", HEX.tomato);
    this.ctx.onEvent({ type: "announce", message: `${this.text.hud.otherTab}. ${this.text.hud.otherTabText}` });
  }

  private refresh() {
    for (const p of this.props) {
      if (p.opts.show) p.img.setVisible(p.opts.show(this.s));
      if (p.opts.key2) {
        const k = p.opts.key2(this.s);
        if (p.img.texture.key !== k) p.img.setTexture(k);
      }
    }
    for (const [id, n] of this.npcs) n.setBubble(this.mode === "play" ? hasMain(this.s, id) : null);
  }

  private visible(r: { show?: Show }) {
    return !r.show || r.show(this.s);
  }

  private blocked = (x: number, y: number) => {
    if (x < 40 || x > this.w - 40 || y < this.minY || y > this.maxY) {
      const inExit = this.exits.some((e) => this.visible(e) && x > e.x - 10 && x < e.x + e.w + 10 && y > e.y - 30 && y < e.y + e.h + 30);
      if (!inExit) return true;
      if (x < 0 || x > this.w || y > this.h) return true;
    }
    const x0 = x - FOOT.hw;
    const x1 = x + FOOT.hw;
    const y0 = y - FOOT.up;
    const y1 = y + FOOT.down;
    for (const r of this.rects) {
      if (!this.visible(r)) continue;
      if (x1 > r.x && x0 < r.x + r.w && y1 > r.y && y0 < r.y + r.h) return true;
    }
    for (const c of this.circles) {
      if (!this.visible(c)) continue;
      if (Math.hypot(x - c.x, (y - c.y) * 1.4) < c.r + FOOT.hw * 0.7) return true;
    }
    for (const b of this.blockers) if (b(x, y)) return true;
    return false;
  };

  private setupInput() {
    const kb = this.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = kb.addKeys({ up: K.UP, down: K.DOWN, left: K.LEFT, right: K.RIGHT, w: K.W, a: K.A, s: K.S, d: K.D }) as typeof this.keys;
    kb.addCapture([K.SPACE, K.UP, K.DOWN, K.LEFT, K.RIGHT]);
    kb.on("keydown", eachKeyOnce((event) => this.onKey(event)));
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer) => this.onPointerDown(p));
    this.input.on(Phaser.Input.Events.POINTER_MOVE, (p: Phaser.Input.Pointer) => {
      if (this.mode === "attract") return;
      if (this.journal instanceof PhoneJournal && this.journal.open) this.journal.pointerMove(p);
      this.hud.pointerMove(p);
      if (this.arcade.active && p.isDown) this.arcade.pointer(p.x, true);
      if (this.dialog.waitingChoice) this.dialog.pointer(p.x, p.y, false);
      this.hoverCursor(p);
    });
    this.input.on(Phaser.Input.Events.POINTER_UP, (p: Phaser.Input.Pointer) => {
      if (this.journal instanceof PhoneJournal) this.journal.pointerUp(p);
      this.hud.pointerUp(p);
      this.arcade.release();
    });
    this.input.on(Phaser.Input.Events.POINTER_WHEEL, (_p: Phaser.Input.Pointer, _o: unknown, _dx: number, dy: number) => {
      if (this.journal instanceof PhoneJournal && this.journal.open) this.journal.scrollBy(dy / this.screen.unit);
    });
  }

  private onKey(event: KeyboardEvent) {
    if (this.mode === "attract") {
      if (event.key === "Escape" || event.key.toLowerCase() === "p") this.ctx.onEvent({ type: "pause-request" });
      return;
    }
    const key = event.key.toLowerCase();
    if (this.journal.open) {
      if (key === "escape" || (key === "j" && this.journal.tab !== "map") || (key === "m" && this.journal.tab === "map")) {
        event.preventDefault();
        this.closeJournal();
      } else if (key === "j" || key === "m") {
        this.sfx("select", 0.6);
        this.journal.switchTo(key === "m" ? "map" : "missions", this.s, this.area, ...this.mapRel());
      } else if (key === "arrowleft" || key === "a" || key === "q") this.journal.step(-1, this.s, this.area, ...this.mapRel());
      else if (key === "arrowright" || key === "d" || key === "e") this.journal.step(1, this.s, this.area, ...this.mapRel());
      else if (/^[1-5]$/.test(key)) this.journal.switchTo((["missions", "found", "collection", "people", "map"] as Tab[])[Number(key) - 1], this.s, this.area, ...this.mapRel());
      else if (this.journal instanceof PhoneJournal && (key === "arrowup" || key === "w")) this.journal.scrollBy(-60);
      else if (this.journal instanceof PhoneJournal && (key === "arrowdown" || key === "s")) this.journal.scrollBy(60);
      return;
    }
    if (key === "escape" || key === "p") {
      this.ctx.onEvent({ type: "pause-request" });
      return;
    }
    if (event.repeat) return;
    if (this.dialog.open) {
      if (key === "arrowup" || key === "w") this.dialog.key("up");
      else if (key === "arrowdown" || key === "s") this.dialog.key("down");
      else if (key === "e" || key === " " || key === "enter") {
        event.preventDefault();
        this.dialog.key("ok");
      }
      return;
    }
    if (this.busy || this.arcade.active || this.mode !== "play") return;
    if (key === "j") this.openJournal("missions"); else if (key === "m") this.openJournal("map");
    else if (key === "e" || key === " " || key === "enter") {
      event.preventDefault();
      this.interact();
    }
  }

  private spotHit(wx: number, wy: number) {
    let hit: SpotDef | null = null;
    let hitArea = Infinity;
    for (const sp of this.spots) {
      if (!this.visible(sp)) continue;
      const npc = this.npcs.get(sp.id as FolkKey);
      const r = sp.hit ? sp.hit() : npc && npc.sprite.visible && npc.sprite.alpha > 0.5 ? Phaser.Geom.Rectangle.Inflate(npc.sprite.getBounds(), -npc.sprite.displayWidth * 0.15, -npc.sprite.displayHeight * 0.06) : null;
      if (!r) continue;
      const padX = Math.max(0, TAP_R.min - r.width) / 2;
      const padY = Math.max(0, TAP_R.min - r.height) / 2;
      if (wx < r.x - padX || wx > r.x + r.width + padX || wy < r.y - padY || wy > r.y + r.height + padY) continue;
      const area = r.width * r.height;
      if (area < hitArea) {
        hitArea = area;
        hit = sp;
      }
    }
    return hit;
  }

  private spotAt(wx: number, wy: number, touch = false) {
    const hit = this.spotHit(wx, wy);
    if (hit) return hit;
    const reach = touch && !this.blocked(wx, wy) ? TAP_R.floor : TAP_R.scenery;
    let best: SpotDef | null = null;
    let bestD = Infinity;
    for (const sp of this.spots) {
      if (!this.visible(sp)) continue;
      const [sx, sy] = sp.at ? sp.at() : [sp.x, sp.y];
      const d = Math.hypot(wx - sx, (wy - (sy - 110)) * 0.8);
      if (d < reach && d < bestD) {
        bestD = d;
        best = sp;
      }
    }
    return best;
  }

  private exitAt(wx: number, wy: number, margin: number) {
    const open = this.exits.filter((e) => this.visible(e));
    const inside = open.find((e) => wx > e.x - margin && wx < e.x + e.w + margin && wy > e.y - margin && wy < e.y + e.h + margin);
    if (inside) return inside;
    const arrow = this.arrows.find((a) => Math.hypot(wx - a.x, wy - a.y) < TAP_R.arrow);
    if (!arrow) return null;
    const gap = (e: Exit) => Math.hypot(Math.max(e.x - arrow.x, 0, arrow.x - e.x - e.w), Math.max(e.y - arrow.y, 0, arrow.y - e.y - e.h));
    const near = open.reduce<Exit | null>((a, e) => (!a || gap(e) < gap(a) ? e : a), null);
    return near && gap(near) < TAP_R.exit * 3 ? near : null;
  }

  private exitPoint(e: Exit, wx: number, wy: number): [number, number] {
    const inset = (lo: number, size: number, v: number) => (size < 60 ? lo + size / 2 : Phaser.Math.Clamp(v, lo + 24, lo + size - 24));
    return [Phaser.Math.Clamp(inset(e.x, e.w, wx), 12, this.w - 12), Phaser.Math.Clamp(inset(e.y, e.h, wy), 12, this.h - 8)];
  }

  private overSpot(p: Phaser.Input.Pointer) {
    if (TOUCH_UI || this.mode !== "play" || this.busy || this.arcade.active || this.hud.buttonAt(p.x, p.y) !== null) return false;
    if (this.upright) {
      const st = this.screen.stage;
      if (p.y < st.y || p.y > st.y + st.h) return false;
    }
    const wp = p.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
    return this.spotAt(wp.x, wp.y) !== null;
  }

  private hoverCursor(p: Phaser.Input.Pointer) {
    const over = this.journal.open
      ? this.journal.overButton(p.x, p.y)
      : this.dialog.open
        ? this.dialog.choiceAt(p.x, p.y) >= 0
        : this.mode === "play" && !this.busy && !this.arcade.active && (this.hud.buttonAt(p.x, p.y) !== null || this.overSpot(p));
    if (over === this.cursorOver) return;
    this.cursorOver = over;
    this.input.setDefaultCursor(over ? "pointer" : "");
  }

  private onPointerDown(p: Phaser.Input.Pointer) {
    if (this.mode === "attract") return;
    if (this.journal.open) {
      const hit = this.journal instanceof PhoneJournal ? this.journal.hit(p.x, p.y, p.id) : this.journal.hit(p.x, p.y);
      if (hit === "close") this.closeJournal();
      else if (hit) {
        this.sfx("select", 0.6);
        this.journal.switchTo(hit, this.s, this.area, ...this.mapRel());
      }
      return;
    }
    if (this.arcade.active) {
      this.arcade.pointer(p.x, true);
      return;
    }
    if (this.dialog.open) {
      this.dialog.pointer(p.x, p.y, true);
      return;
    }
    if (this.mode !== "play" || this.busy) return;
    const btn = this.hud.buttonAt(p.x, p.y);
    if (btn) {
      this.hud.pressButton(btn);
      this.openJournal(btn === "map" ? "map" : "missions");
      return;
    }
    if (this.hud.pointerDown(p)) {
      if (this.hud.touch.action) this.interact();
      return;
    }
    if (this.upright) {
      const st = this.screen.stage;
      if (p.y < st.y || p.y > st.y + st.h) return;
    }
    const wp = p.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
    const touch = isTouchPointer(p);
    const hit = this.spotHit(wp.x, wp.y);
    const strict = touch && !hit ? this.exitAt(wp.x, wp.y, 0) : null;
    const best = hit ?? (strict ? null : this.spotAt(wp.x, wp.y, touch));
    const exit = strict ?? (touch && !best ? this.exitAt(wp.x, wp.y, TAP_R.exit) : null);
    if (exit) {
      const [ex, ey] = this.exitPoint(exit, wp.x, wp.y);
      this.walkTo(ex, ey, null);
      this.tapMark(ex, ey);
      return;
    }
    if (best) {
      const [sx, sy] = best.at ? best.at() : [best.x, best.y];
      this.walkTo(sx, sy, best);
      this.tapMark(sx, sy);
    } else {
      this.walkTo(wp.x, wp.y, null);
      this.tapMark(wp.x, wp.y);
    }
  }

  walkTo(x: number, y: number, spot: SpotDef | null) {
    if (!this.player) return;
    const path = findPath(this.blocked, this.w, this.h, this.player.x, this.player.y, x, y);
    this.target = { x, y, spot, since: this.time.now, lastD: Infinity, path };
  }

  private spotDistance(sp: SpotDef, px: number, py: number) {
    const [sx, sy] = sp.at ? sp.at() : [sp.x, sp.y];
    return Math.hypot(sx - px, (sy - py) * 1.25);
  }

  private mapRel(): [number, number] {
    if (!this.player) return [0, 0];
    return [(this.player.x / this.w - 0.5) * 1.2, (this.player.y / this.h - 0.5) * 1.2];
  }

  private openJournal(tab: Tab) {
    if (!this.player || this.busy) return;
    this.player.stop();
    this.target = null;
    this.hud.releaseStick();
    this.sfx("open", 0.6);
    this.journal.show(tab, this.s, this.area, ...this.mapRel());
  }

  private closeJournal() {
    this.sfx("close", 0.5);
    this.journal.hide();
  }

  private canRide() {
    return this.mode === "play" && !this.seated && Boolean(this.s.flags.bike) && RIDE_AREAS.includes(this.area);
  }

  private async sitDown(seat: SeatDef) {
    const p = this.player;
    if (!p || this.busy) return;
    this.busy = true;
    this.target = null;
    this.hud.showPrompt(0, 0, null);
    this.hud.releaseStick();
    if (Math.hypot(p.x - seat.stand[0], p.y - seat.stand[1]) > 12) await this.autoWalk(seat.stand[0], seat.stand[1]);
    this.seated = { def: seat, at: this.time.now, rested: false };
    p.ride(false);
    p.stop();
    p.x = seat.x;
    p.y = seat.y;
    p.dir = "s";
    p.facing = 1;
    p.sit(true, seat.lift);
    p.update(this.time.now, 0, 0, 0, () => false);
    this.sfx("creak", 0.35, 1.3);
    this.busy = false;
    if (seat.script) void this.runScript(seat.script);
  }

  private standUp() {
    const s = this.seated;
    const p = this.player;
    if (!s || !p) return;
    this.seated = null;
    p.sit(false);
    p.x = s.def.stand[0];
    p.y = s.def.stand[1];
    p.ride(this.canRide());
    p.sync(this.time.now);
  }

  private standPrompt(p: Player) {
    this.standSpot ??= { id: "standUp", x: 0, y: 0, verb: this.text.verbs.standUp, script: "", at: () => [p.x, p.y] };
    return this.standSpot;
  }

  private interact() {
    if (!this.nearest || this.busy || !this.player) return;
    if (this.seated && this.nearest === this.standSpot) return this.standUp();
    void this.useSpot(this.nearest);
  }

  private async useSpot(sp: SpotDef) {
    const p = this.player;
    if (!p || this.busy) return;
    const seat = this.seats.get(sp.script);
    if (seat) return this.sitDown(seat);
    const [sx, sy] = sp.at ? sp.at() : [sp.x, sp.y];
    const aside = sp.aside ?? 0;
    if (aside && p.y > sy - 70 && Math.abs(p.x - sx) < aside) {
      const side = Math.sign(p.x - sx) || 1;
      const x = [sx + side * aside, sx - side * aside].find((cx) => cx > 40 && cx < this.w - 40 && !this.blocked(cx, p.y));
      if (x !== undefined) {
        this.busy = true;
        this.target = null;
        this.hud.showPrompt(0, 0, null);
        await this.autoWalk(x, p.y);
        this.busy = false;
      }
    }
    p.face(sx - p.x, sy - 60 - p.y);
    void this.runScript(sp.script, this.labelOf(sp));
  }

  private labelOf(sp: SpotDef) {
    if (this.npcs.has(sp.id as FolkKey)) return undefined;
    return spotLabel(this.text, sp.id);
  }

  get fonts() {
    return this.ctx.fonts;
  }

  private director(): Director {
    const has = (i: Item) => this.s.items.includes(i);
    return {
      s: this.s,
      text: this.text,
      say: (who, text, mood) => this.say(who, text, mood),
      ask: async (who, text, options, mood) => {
        await this.say(who, text, mood, true);
        const i = await this.dialog.choose(options);
        return i;
      },
      has,
      give: async (i) => {
        if (!has(i)) this.s.items.push(i);
        this.sfx("pick", 0.9);
        this.popIcon(ITEM_ICON[i]);
        this.hud.toast(this.text.hud.backpack, this.text.items[i], ITEM_ICON[i]);
        this.ctx.onEvent({ type: "announce", message: this.text.hud.picked(this.text.items[i]) });
        this.refresh();
        this.save();
        await this.wait(450);
      },
      take: (i) => {
        this.s.items = this.s.items.filter((x) => x !== i);
        this.refresh();
        this.save();
      },
      flag: (n) => Boolean(this.s.flags[n]),
      set: (n) => {
        this.s.flags[n] = true;
        this.refresh();
        this.save();
      },
      unset: (n) => {
        delete this.s.flags[n];
        this.refresh();
        this.save();
      },
      poster: async (id) => {
        if (!this.s.posters.includes(id)) this.s.posters.push(id);
        this.emitScore();
        this.sfx("poster", 0.9);
        this.popIcon("item-poster");
        this.hud.toast(this.text.hud.posterSaved, `${this.text.posters[id].title} (${this.s.posters.length}/${ALL_POSTERS.length})`, "item-poster", HEX.tangerine);
        if (this.s.posters.length === ALL_POSTERS.length) this.ctx.onEvent({ type: "achievement", id: "offair-posters" });
        this.save();
        this.foundExtra();
        await this.wait(300);
      },
      token: async (id) => {
        if (!this.s.tokens.includes(id)) this.s.tokens.push(id);
        this.emitScore();
        this.sfx("pick", 0.9);
        this.popIcon("item-token");
        this.hud.toast(this.text.hud.token, this.text.hud.tokenCount(this.s.tokens.length), "item-token", HEX.sunPale);
        this.s.flags.tokensHint = true;
        this.save();
        this.foundExtra();
        await this.wait(300);
      },
      secret: async (id) => {
        if (this.s.secrets.includes(id)) return;
        this.s.secrets.push(id);
        this.emitScore();
        this.sfx("win", 0.8);
        this.hud.toast(this.text.hud.secretFound, this.text.secrets[id], "ui-star", HEX.bubblegum);
        if (id === "room404") this.ctx.onEvent({ type: "achievement", id: "offair-room" });
        this.save();
        this.foundExtra();
        await this.wait(300);
      },
      meet: (id) => {
        if (!this.s.met.includes(id)) this.s.met.push(id);
      },
      discover: (id) => {
        if (this.s.found.includes(id)) return;
        this.s.found.push(id);
        this.sfx("discover", 0.7);
        this.hud.toast(this.text.hud.discovery, foundText(this.text, id) ?? id, "ui-bulb", HEX.screen);
        this.save();
      },
      objective: () => this.announceObjective(),
      sfx: (n, v) => this.sfx(n, v),
      wait: (ms) => this.wait(ms),
      act: () => this.player?.act(this.time.now),
      mount: () => {
        const p = this.player;
        if (!p) return;
        p.ride(this.canRide());
        dustAt(this, p.x, p.y);
      },
      mood: (who, mood) => this.npcs.get(who)?.setMood(mood, 1800, this.time.now),
      action: (name) => this.action(name),
      goto: (area, spawn) => {
        this.pendingGoto = [area, spawn];
      },
      look: (who) => {
        this.lookAt = who;
      },
    };
  }

  private emitScore() {
    const sc = score(this.s);
    const total = resortResult(sc, Boolean(this.s.flags.ended)).score;
    if (this.hud instanceof DeckHud) this.hud.setCounts([sc.posters, ALL_POSTERS.length], [sc.tokens, ALL_TOKENS.length]);
    this.ctx.onEvent({ type: "score", score: total });
  }

  private afterEnd() {
    if (this.completeDue()) {
      this.time.delayedCall(700, () => void this.complete());
      return;
    }
    this.record();
    if (this.s.flags.afterEnd || extrasDone(this.s)) return;
    this.s.flags.afterEnd = true;
    this.save();
    this.time.delayedCall(900, () => {
      if (!this.sys.isActive() || this.busy) return;
      const T = this.text.hud;
      const left = EXTRAS_TOTAL - extrasFound(this.s);
      this.sfx("quest", 0.8);
      this.hud.toast(T.afterTitle, T.afterText(left), this.upright ? "ui-target-l" : "ui-target", HEX.sun);
      this.syncDeck(true);
      this.ctx.onEvent({ type: "announce", message: `${T.afterTitle}. ${T.afterText(left)}` });
    });
  }

  private foundExtra() {
    if (this.mode !== "play" || !this.s.flags.ended) return;
    this.syncDeck(true);
    if (!extrasDone(this.s)) this.record();
  }

  private completeDue() {
    return this.mode === "play" && Boolean(this.s.flags.ended) && !this.s.flags.complete && !this.completing && extrasDone(this.s);
  }

  private record() {
    if (this.mode !== "play" || !this.s.flags.ended) return;
    this.ctx.onEvent({ type: "record", result: this.resortRecord() });
  }

  private wait(ms: number) {
    return new Promise<void>((r) => this.time.delayedCall(this.reduced ? Math.min(ms, 300) : ms, () => r()));
  }

  private announceObjective() {
    const m = mainObjective(this.s, this.text);
    if (m.text === this.lastObjective) return;
    this.lastObjective = m.text;
    this.sfx("quest", 0.8);
    if (!this.upright) this.hud.toast(m.done ? this.text.hud.missionDone : this.text.hud.mission, m.text, "ui-target", HEX.sun);
    this.syncDeck(true);
    this.ctx.onEvent({ type: "announce", message: this.text.hud.missionAnnounce(m.text) });
  }

  private popIcon(key: string) {
    if (!this.player) return;
    const img = this.add.image(this.player.x, this.player.top - 20, key).setDepth(5900).setDisplaySize(90, 90);
    if (this.reduced) {
      this.time.delayedCall(700, () => img.destroy());
      return;
    }
    this.tweens.add({ targets: img, y: img.y - 70, duration: 600, ease: "Back.easeOut" });
    this.tweens.add({ targets: img, alpha: 0, delay: 650, duration: 300, onComplete: () => img.destroy() });
  }

  private async say(who: Speaker, text: string, mood: Mood = "normal", keepOpen = false) {
    void keepOpen;
    const info = SPEAKERS[who];
    const name = this.text.speakers[who];
    const npc = who !== "deco" && who !== "narrator" ? this.npcs.get(who as FolkKey) : undefined;
    if (npc) {
      npc.setMood(mood, 0, 0);
      npc.talk(true);
      if (this.player) this.player.face(npc.x - this.player.x, npc.y - this.player.y);
      this.talkFocus = npc;
    }
    let face: string | null = null;
    if (who === "deco") face = this.decoKey(`face-deco-${mood === "happy" ? "happy" : mood === "surprised" ? "wow" : "normal"}`);
    else if (who === "mascot") face = `face-mascot-${mood === "surprised" ? "surprised" : "normal"}`;
    else if (who !== "narrator") face = `face-${who}-${FACE_MOOD[mood]}`;
    this.ctx.onEvent({ type: "announce", message: name ? `${name}: ${text}` : text });
    await this.dialog.show({
      name,
      face,
      label: who === "narrator" ? this.speakLabel : undefined,
      text,
      color: SPEAKER_COLOR[who],
      blip: () => {
        if (info.voice) this.sfx(info.voice, 0.6, info.pitch * (0.95 + Math.random() * 0.1));
        npc?.blip();
      },
    });
    npc?.talk(false);
  }

  private async runScript(id: string, label?: string) {
    if (this.busy) return;
    const script = id.startsWith("poster:") ? POSTER_SCRIPT(id.slice(7) as Parameters<typeof POSTER_SCRIPT>[0]) : SCRIPTS[id];
    if (!script) return;
    this.busy = true;
    this.speakLabel = label;
    this.target = null;
    this.player?.stop();
    this.hud.showPrompt(0, 0, null);
    this.hud.releaseStick();
    this.vars.lentoTalking = id === "lento";
    this.vars.talking = id;
    try {
      await script(this.director());
    } finally {
      this.vars.lentoTalking = false;
      this.speakLabel = undefined;
      this.vars.talking = null;
      this.talkFocus = null;
      this.lookAt = null;
      this.shot = null;
      if (this.dialog.open) this.dialog.close();
      this.busy = false;
      this.refresh();
      this.syncDeck(false);
      this.save();
      const go = this.pendingGoto;
      this.pendingGoto = null;
      if (go) this.transition(go[0], go[1]);
      else if (this.completeDue()) void this.complete();
    }
  }

  private transition(to: AreaId, spawn: string) {
    if (this.leaving) return;
    this.leaving = true;
    this.busy = true;
    this.player?.stop();
    this.sfx("door", 0.5);
    this.s.area = to;
    this.save();
    const go = () => this.scene.restart({ mode: "play", area: to, spawn });
    if (this.reduced) {
      go();
      return;
    }
    this.cameras.main.fadeOut(240, 20, 15, 38);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, go);
  }

  private async action(name: string) {
    const custom = this.areaActions.get(name);
    if (custom) {
      await custom();
      return;
    }
    const flamingo = this.vars.flamingo as Phaser.GameObjects.Image | undefined;
    switch (name) {
      case "wearShades": {
        await this.loadShades();
        const p = this.player;
        this.s.flags.shades = true;
        this.refresh();
        this.save();
        if (!p) return;
        p.face(0, 1);
        p.wear(true);
        p.cheer(true);
        this.sfx("win", 0.7);
        await this.wait(900);
        p.cheer(false);
        return;
      }
      case "fishFlamingo": {
        if (!flamingo || !this.player) return;
        this.vars.flamingoBusy = true;
        this.sfx("splash", 0.7);
        const reachX = Phaser.Math.Clamp(this.player.x, 960, 1520);
        await new Promise<void>((r) => this.tweens.add({ targets: flamingo, x: reachX, y: POOL.fishY, angle: 12, duration: this.reduced ? 10 : 900, ease: "Sine.easeInOut", onComplete: () => r() }));
        this.sfx("splash", 0.5);
        flamingo.setTexture("flamingo-empty");
        await this.wait(250);
        await new Promise<void>((r) => this.tweens.add({ targets: flamingo, x: POOL.flamingoHome[0], y: POOL.flamingoHome[1], angle: -8, duration: this.reduced ? 10 : 1200, ease: "Sine.easeInOut", onComplete: () => r() }));
        this.vars.flamingoBusy = false;
        return;
      }
      case "marolaBlow": {
        const m = this.npcs.get("marola");
        m?.setFrames({ normal: "normal", talk: "talk-w", look: "look-w", happy: "happy", sad: "normal", surprised: "talk-w" });
        m?.setMood("happy", 1600, this.time.now);
        this.sfx("whistle", 1);
        if (m) this.word(this.text.world.whistle, m.x + 90, m.topY - 40, CSS.paper);
        if (!this.reduced) this.cameras.main.shake(260, 0.004);
        for (let i = 0; i < 3; i += 1) this.flyGull((m?.x ?? 800) - 300 + i * 220, (m?.topY ?? 1100) - 40 - i * 80, i);
        if (flamingo && !this.reduced) {
          this.vars.flamingoBusy = true;
          this.tweens.add({ targets: flamingo, angle: 360, duration: 900, onComplete: () => (this.vars.flamingoBusy = false) });
        }
        await this.wait(1300);
        m?.setMood("normal", 0, 0);
        return;
      }
      case "arcade": {
        this.dialog.close();
        this.hud.hide(true);
        await this.arcade.play(TOUCH_UI || this.upright);
        this.hud.hide(false);
        return;
      }
      case "rewind": {
        this.sfx("pause", 0.8, 0.7);
        this.hud.vhsOn(true, "rewind");
        if (!this.reduced) this.cameras.main.shake(700, 0.002);
        await this.wait(1000);
        this.hud.vhsOn(false);
        this.sfx("play", 0.6);
        return;
      }
      case "openCurtain":
        this.s.flags.curtainOpen = true;
        this.refresh();
        return;
      case "goldMachine": {
        const g = this.vars.goldGlow as Phaser.GameObjects.Image | undefined;
        g?.setVisible(true);
        this.sfx("win", 0.9);
        if (g && !this.reduced) this.tweens.add({ targets: g, alpha: { from: 0.8, to: 0.35 }, duration: 600, yoyo: true, repeat: 2 });
        await this.wait(900);
        return;
      }
      case "pauseSea": {
        this.sfx("pause", 1);
        this.vars.seaPaused = true;
        this.hud.vhsOn(true, "pause");
        (this.vars.paintNotch as (on: boolean) => void)?.(true);
        if (!this.reduced) this.cameras.main.shake(200, 0.003);
        this.s.flags.seaPaused = true;
        this.refresh();
        if (this.npcs.get("clique") && !this.s.flags.photoDone) this.time.delayedCall(700, () => this.bark("clique", this.text.world.cliqueSea));
        await this.wait(900);
        return;
      }
      case "playSea": {
        const p = this.player;
        if (p && p.y < 700 && p.x > 1040 && p.x < 1460) await this.autoWalk(p.x, 740);
        this.sfx("play", 1);
        this.hud.vhsOn(true, "play");
        await this.wait(800);
        this.hud.vhsOn(false);
        this.vars.seaPaused = false;
        this.s.flags.seaPaused = false;
        (this.vars.paintNotch as (on: boolean) => void)?.(false);
        this.unstick();
        this.refresh();
        return;
      }
      case "pauseFall": {
        this.sfx("pause", 1);
        this.hud.vhsOn(true, "pause");
        const fall = this.vars.fall as Phaser.GameObjects.TileSprite;
        const scan = this.vars.fallScan as Phaser.GameObjects.TileSprite;
        this.s.flags.fallPaused = true;
        if (this.reduced) {
          fall.setAlpha(0.3);
          scan.setAlpha(0.6);
        } else {
          this.tweens.add({ targets: fall, alpha: 0.3, duration: 700 });
          this.tweens.add({ targets: scan, alpha: 0.6, duration: 700 });
        }
        await this.wait(1100);
        this.hud.vhsOn(false);
        this.refresh();
        return;
      }
      case "monitorsOn": {
        this.shot = WALL_SHOT;
        this.sfx("bars", 0.7);
        this.vars.feedsLive = true;
        this.buildFeeds();
        const msg = cartoonText(this, 1000, 160, this.text.world.orderReceived, { size: 44, color: CSS.sun, font: this.ctx.fonts.display, stroke: 0.2 }).setOrigin(0.5).setDepth(3);
        this.vars.orderMsg = msg;
        if (!this.reduced) this.tweens.add({ targets: msg, alpha: 0.3, duration: 300, yoyo: true, repeat: 3 });
        await this.wait(1400);
        msg.destroy();
        return;
      }
      case "psiuIn": {
        const n = new Npc(this, "psiu", 700, 960, { scale: 0.8 }, this.reduced, true);
        this.npcs.set("psiu", n);
        this.shot = { x: n.x, y: (n.topY + n.y) / 2, w: 460 };
        n.sprite.setAlpha(0);
        this.tweens.add({ targets: n.sprite, alpha: 1, duration: this.reduced ? 10 : 600 });
        this.sfx("blipSoft", 0.6);
        await this.wait(700);
        return;
      }
      case "endOff": {
        this.sfx("bars", 1);
        const sw = this.scale.gameSize.width;
        const sh = this.scale.gameSize.height;
        const bars = this.add.graphics().setDepth(9600).setScrollFactor(0);
        const colors = [HEX.paper, HEX.sun, HEX.mint, HEX.lime, HEX.bubblegum, HEX.tomato, HEX.sky];
        colors.forEach((c, i) => {
          bars.fillStyle(c, 1);
          bars.fillRect((i * sw) / 7, 0, sw / 7 + 1, sh * 0.72);
        });
        bars.fillStyle(HEX.ink, 1);
        bars.fillRect(0, sh * 0.72, sw, sh * 0.28);
        const t = cartoonText(this, sw / 2, sh * 0.86, this.text.world.endOff, { size: 72, color: CSS.paper, font: this.ctx.fonts.display, stroke: 0.2 }).setOrigin(0.5).setDepth(9601).setScrollFactor(0);
        if (this.upright) fitText(t, sw - 40 * this.screen.unit, 72, 30);
        pinUi(bars);
        pinUi(t);
        await this.wait(2000);
        bars.clear();
        bars.fillStyle(0x000000, 1);
        bars.fillRect(0, 0, sw, sh);
        bars.setDepth(8900);
        t.destroy();
        for (const f of (this.vars.feeds as Phaser.GameObjects.Container[] | undefined) ?? []) signOffTag(f.getData("dot"), f.getData("live"), this.text.world.offAir);
        this.vars.blackout = bars;
        await this.wait(1100);
        return;
      }
      case "lightsBack": {
        const b = this.vars.blackout as Phaser.GameObjects.Graphics | undefined;
        this.sfx("open", 0.8);
        if (b) {
          if (this.reduced) b.destroy();
          else this.tweens.add({ targets: b, alpha: 0, duration: 700, onComplete: () => b.destroy() });
        }
        await this.wait(800);
        return;
      }
      case "endOn": {
        this.shot = WALL_SHOT;
        this.sfx("win", 1);
        const feeds = this.vars.feeds as Phaser.GameObjects.Container[] | undefined;
        feeds?.forEach((f) => (f.getData("live") as Phaser.GameObjects.Text | undefined)?.setText(this.text.world.live));
        const msg = cartoonText(this, 1000, 160, this.text.world.liveTitle, { size: 44, color: CSS.tomato, font: this.ctx.fonts.display, stroke: 0.2 }).setOrigin(0.5).setDepth(3);
        if (!this.reduced) this.tweens.add({ targets: msg, scale: { from: 0.6, to: 1 }, duration: 300, ease: "Back.easeOut" });
        await this.wait(1200);
        this.tweens.add({ targets: msg, alpha: 0, duration: this.reduced ? 10 : 400, onComplete: () => msg.destroy() });
        return;
      }
      case "party": {
        this.s.ending = this.s.ending ?? "on";
        this.s.flags.ended = true;
        this.save();
        this.pendingGoto = null;
        this.leaving = true;
        const go = () => this.scene.restart({ mode: "party", area: "pool", spawn: "party" });
        if (this.reduced) go();
        else {
          this.cameras.main.fadeOut(700, 20, 15, 38);
          this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, go);
        }
        await this.wait(100000);
        return;
      }
      case "mascotWake": {
        const sleeper = this.vars.sleeper as Npc | undefined;
        sleeper?.sprite.setVisible(false);
        this.sfx("open", 0.8);
        const m = new Npc(this, "mascot", 1150, 930, { scale: 0.62, frames: { normal: "happy", talk: "happy", look: "happy", happy: "excited", surprised: "surprised" } }, this.reduced, true);
        this.npcs.set("mascot", m);
        m.setMood("surprised", 0, 0);
        if (!this.reduced) this.tweens.add({ targets: m.sprite, y: { from: 860, to: 930 }, duration: 380, ease: "Bounce.easeOut" });
        await this.wait(400);
        return;
      }
      case "mascotSleep": {
        const m = this.npcs.get("mascot");
        if (m && (this.vars.sleeper as Npc | undefined) !== m) {
          if (this.reduced) m.destroy();
          else this.tweens.add({ targets: m.sprite, alpha: 0, duration: 300, onComplete: () => m.destroy() });
        }
        const sleeper = this.vars.sleeper as Npc | undefined;
        sleeper?.sprite.setVisible(true);
        if (sleeper) this.npcs.set("mascot", sleeper);
        this.refresh();
        return;
      }
      default:
        if (name.startsWith("pause:")) {
          this.sfx("pause", 1);
          this.hud.vhsOn(true, "pause");
          await this.areaActions.get(`freeze:${name.slice(6)}`)?.();
          await this.wait(500);
          return;
        }
        if (name.startsWith("play:")) {
          this.sfx("play", 0.9);
          this.hud.vhsOn(true, "play");
          const thaw = this.areaActions.get(`thaw:${name.slice(5)}`)?.();
          await this.wait(700);
          this.hud.vhsOn(false);
          await thaw;
          return;
        }
        if (name.startsWith("shot:")) {
          const id = name.slice(5);
          const p = this.player;
          const n = this.npcs.get(id as FolkKey);
          if (id === "deco" && p) this.shot = { x: p.x, y: (p.top + p.y) / 2, w: 480 };
          else if (n) this.shot = { x: n.x, y: (n.topY + n.y) / 2, w: 460 };
          await this.wait(this.reduced ? 0 : 450);
          return;
        }
        if (name.startsWith("feed:")) {
          const id = name.slice(5);
          const feeds = (this.vars.feeds as Phaser.GameObjects.Container[] | undefined) ?? [];
          const f = feeds.find((x) => x.getData("id") === id);
          if (f) {
            this.shot = { x: f.x, y: f.y, w: 400 };
            this.sfx("blip", 0.6);
            if (!this.reduced) this.tweens.add({ targets: f, scale: { from: 1.12, to: 1 }, duration: 260, ease: "Back.easeOut" });
          }
          await this.wait(150);
        }
    }
  }

  private collectTall() {
    const canopy: Record<string, [number, number, number, number]> = {
      "tree-a": [0.82, 0.38, -0.34, 0.31],
      "tree-b": [0.84, 0.36, -0.39, 0.34],
      "tree-c": [0.88, 0.4, -0.35, 0.39],
      "tree-d": [0.9, 0.3, -0.29, 0.28],
      palm: [0.98, 0.6, -0.37, 0.47],
      "palm-b": [0.92, 0.55, -0.5, 0.31],
      "ruin-arch": [0.98, 0.55, -0.3, 0.3],
    };
    for (const pr of this.props) {
      const o = pr.opts.occlude;
      const c = o ? [o[0], o[1], -(o[2] ?? 0.42), o[2] ?? 0.42] : canopy[pr.key];
      if (!c) continue;
      const img = pr.img;
      const h = img.displayHeight;
      const w = img.displayWidth;
      const [l, r] = img.flipX ? [-c[3], -c[2]] : [c[2], c[3]];
      this.tall.push({ img, x0: img.x + w * l, x1: img.x + w * r, y0: img.y - h * c[0], y1: img.y - h * c[1], alpha: img.alpha, cover: o ? 0.6 : 0.35 });
    }
  }

  private fadeTall(dt: number) {
    const p = this.player;
    if (!p) return;
    const behind = (a: { x: number; y: number; top: number }, t: (typeof this.tall)[number]) =>
      a.y < t.img.y - 24 && a.x > t.x0 && a.x < t.x1 && Math.min(a.y, t.y1) - Math.max(a.top, t.y0) > (a.y - a.top) * t.cover;
    const actors: { key: object; x: number; y: number; top: number }[] = [{ key: p, x: p.x, y: p.y, top: p.top }];
    for (const n of this.npcs.values()) if (n.sprite.visible) actors.push({ key: n, x: n.x, y: n.y, top: n.topY });
    for (const r of this.residents) if (r.visible) actors.push({ key: r, x: r.x, y: r.depth, top: r.y - r.displayHeight });
    for (const a of actors) {
      if (a.key === p || this.staged.has(a.key)) continue;
      this.staged.set(a.key, new Set(this.tall.filter((t) => t.img.visible && behind(a, t)).map((t) => t.img)));
    }
    for (const t of this.tall) {
      if (!t.img.visible) continue;
      const hidden = actors.some((a) => behind(a, t) && !this.staged.get(a.key)?.has(t.img));
      const goal = hidden ? t.alpha * 0.55 : t.alpha;
      const a = t.img.alpha + (goal - t.img.alpha) * Math.min(1, dt * 8);
      if (Math.abs(a - t.img.alpha) > 0.002) t.img.setAlpha(a);
    }
  }

  private autoWalk(x: number, y: number) {
    return new Promise<void>((resolve) => {
      this.auto = { x, y, done: resolve };
      this.time.delayedCall(4000, () => {
        if (this.auto?.done !== resolve) return;
        this.auto = null;
        resolve();
      });
    });
  }

  private unstick() {
    const p = this.player;
    if (!p || !this.blocked(p.x, p.y)) return;
    for (let r = 20; r < 600; r += 20) {
      for (let a = 0; a < 16; a += 1) {
        const x = p.x + Math.cos((a / 16) * Math.PI * 2) * r;
        const y = p.y + Math.sin((a / 16) * Math.PI * 2) * r;
        if (!this.blocked(x, y)) {
          p.x = x;
          p.y = y;
          p.sync(this.time.now);
          return;
        }
      }
    }
  }

  private buildFeeds(idle = false) {
    const built = this.vars.feeds as Phaser.GameObjects.Container[] | undefined;
    if (built) {
      if (!idle) this.wakeFeeds(built);
      return;
    }
    const feed = this.text.world.feeds;
    const ids: [string, string, number][] = [
      ["marola", feed.marola, HEX.sky],
      ["tilt", feed.tilt, HEX.plum300],
      ["bigodes", feed.bigodes, HEX.tomato],
      ["marisa", feed.marisa, HEX.sunPale],
      ["psiu", feed.psiu, HEX.mint],
      ["deco", this.text.world.here, HEX.sun],
    ];
    const feeds = ids.map(([id, label, color], i) => {
      const c = i % 3;
      const r = Math.floor(i / 3);
      const x = 450 + 54 + c * 350 + 146;
      const y = 45 + 54 + r * 220 + 84;
      const bg = this.add.rectangle(0, 0, 292, 168, color, 0.9);
      const key = id === "deco" ? this.decoKey("deco-idle-f") : `${id}-normal`;
      const src = this.textures.get(key).getSourceImage() as HTMLImageElement;
      const padB = id === "deco" ? 11 : 8 * CHAR_RES;
      const padT = id === "deco" ? 10 : 8 * CHAR_RES;
      const k = Math.min(138 / (src.height - padB - padT), 250 / src.width);
      const face = this.add.image(0, 84, key).setOrigin(0.5, 1 - padB / src.height).setScale(k);
      const tag = this.add.text(-136, -78, label, { fontFamily: this.ctx.fonts.display, fontSize: "20px", color: CSS.ink });
      const offAir = idle && Boolean(this.s.flags.ended) && this.s.ending === "off";
      const [dot, live] = liveTag(this, this.ctx.fonts.display, offAir ? this.text.world.offAir : this.text.world.live, 136, -78);
      if (offAir) dot.setTint(0x8f88a8);
      const scan = this.add.tileSprite(0, 0, 292, 168, "scanlines").setAlpha(0.35);
      const noise = this.add.tileSprite(0, 0, 292, 168, "static").setAlpha(0);
      const cont = this.add.container(x, y, [bg, face, tag, dot, live, scan, noise]).setDepth(2.5);
      cont.setData("id", id);
      cont.setData("live", live);
      cont.setData("dot", dot);
      cont.setData("face", face);
      cont.setData("noise", noise);
      cont.setData("base", k);
      this.feedExtras(id, cont);
      if (!idle) {
        if (!this.reduced) cont.setAlpha(0);
        this.tweens.add({ targets: cont, alpha: 1, duration: 200, delay: i * 120 });
      }
      return cont;
    });
    this.vars.feeds = feeds;
    if (idle) this.idleFeeds(feeds);
  }

  private feedExtras(id: string, cont: Phaser.GameObjects.Container) {
    const face = cont.getData("face") as Phaser.GameObjects.Image;
    const noise = cont.getData("noise") as Phaser.GameObjects.TileSprite;
    const quiet = () => Boolean(this.vars.feedsLive);
    if (id === "marola") {
      const float = this.add.image(-80, 62, this.s.flags.gotWhistle ? "flamingo-empty" : "flamingo");
      float.setScale(86 / float.width);
      cont.addAt(float, cont.getIndex(face));
      if (!this.reduced) this.onUpdate((t) => float.setPosition(Math.sin(t / 2800) * 96, 62 + Math.sin(t / 650) * 2).setFlipX(Math.cos(t / 2800) > 0));
    }
    if (id === "marisa") {
      const sea = this.add.graphics();
      cont.addAt(sea, cont.getIndex(face) + 1);
      let next = 7000;
      let start = -1;
      this.onUpdate((t) => {
        sea.clear();
        if (quiet() || this.reduced) return;
        if (start < 0 && t > next) start = t;
        if (start < 0) return;
        const k = (t - start) / 2600;
        if (k >= 1) {
          start = -1;
          next = t + 15000 + Math.random() * 8000;
          return;
        }
        const top = 84 - Math.sin(k * Math.PI) * 62;
        const crest = Array.from({ length: 26 }, (_, i) => ({ x: -146 + i * 11.7, y: top + Math.sin(i * 0.9 + t / 140) * 4 }));
        sea.fillStyle(HEX.sky, 0.95).fillPoints([{ x: -146, y: 84 }, ...crest, { x: 146, y: 84 }], true);
        sea.lineStyle(6, HEX.white, 0.95).strokePoints(crest);
      });
    }
    if (id !== "psiu") return;
    if (this.s.flags.fallPaused) {
      const osd = this.add.container(-132, 56);
      const bars = this.add.graphics();
      bars.fillStyle(HEX.paper, 1).fillRect(0, -9, 6, 18).fillRect(10, -9, 6, 18);
      bars.lineStyle(3, HEX.ink, 1).strokeRect(0, -9, 6, 18).strokeRect(10, -9, 6, 18);
      const word = this.add.text(24, 0, this.text.hud.pause, { fontFamily: this.ctx.fonts.display, fontSize: "20px", color: CSS.paper, stroke: CSS.ink, strokeThickness: 5 }).setOrigin(0, 0.5);
      osd.add([bars, word]);
      cont.addAt(osd, cont.getIndex(noise));
      this.onUpdate((t) => osd.setAlpha(quiet() ? 0 : this.reduced || Math.floor(t / 700) % 2 ? 1 : 0.4));
    }
    const chi = this.add.image(102, 84, "chiado-look").setOrigin(0.5, 1).setAlpha(0);
    chi.setScale(78 / chi.height);
    cont.addAt(chi, cont.getIndex(face) + 1);
    let peekAt = 9000;
    this.onUpdate((t) => {
      if (quiet() || t < peekAt) return;
      peekAt = t + 14000 + Math.random() * 9000;
      noise.setAlpha(0.6).setTilePosition(Math.random() * 200, Math.random() * 200);
      this.tweens.add({ targets: noise, alpha: 0, duration: this.reduced ? 10 : 220 });
      this.sfx("bars", 0.12, 1.9);
      chi.setTexture("chiado-look").setAlpha(1);
      this.time.delayedCall(1400, () => chi.setTexture("chiado-happy"));
      this.time.delayedCall(2600, () => (this.reduced ? chi.setAlpha(0) : this.tweens.add({ targets: chi, alpha: 0, duration: 260 })));
    });
  }

  private idleFeeds(feeds: Phaser.GameObjects.Container[]) {
    const alts: Record<string, string[]> = { bigodes: ["talk"], marola: ["happy", "look-w"], tilt: ["happy", "look"], marisa: ["happy", "look"], psiu: ["look", "happy"] };
    const next = new Map<Phaser.GameObjects.Container, number>();
    this.onUpdate((t) => {
      if (this.vars.feedsLive) return;
      feeds.forEach((f, i) => {
        const id = f.getData("id") as string;
        const keys = (alts[id] ?? []).map((k) => `${id}-${k}`).filter((k) => this.textures.exists(k));
        if (!keys.length) return;
        const due = next.get(f);
        if (due === undefined) {
          next.set(f, t + 1200 + i * 900 + Math.random() * 1500);
          return;
        }
        if (t < due) return;
        const yawn = id === "bigodes";
        next.set(f, t + (yawn ? 4200 : 3500) + Math.random() * 3500);
        const face = f.getData("face") as Phaser.GameObjects.Image;
        const base = f.getData("base") as number;
        face.setTexture(keys[Math.floor(Math.random() * keys.length)]);
        if (yawn && !this.reduced) this.tweens.add({ targets: face, scaleY: base * 1.08, duration: 450, yoyo: true, hold: 300, ease: "Sine.easeInOut" });
        this.time.delayedCall(yawn ? 1500 : 1000, () => {
          if (!this.vars.feedsLive) face.setTexture(`${id}-normal`);
        });
      });
    });
  }

  private wakeFeeds(feeds: Phaser.GameObjects.Container[]) {
    feeds.forEach((f, i) => {
      this.time.delayedCall(this.reduced ? 0 : i * 120, () => {
        const id = f.getData("id") as string;
        const face = f.getData("face") as Phaser.GameObjects.Image;
        const noise = f.getData("noise") as Phaser.GameObjects.TileSprite;
        this.tweens.killTweensOf(face);
        face.setScale(f.getData("base") as number);
        if (id !== "deco" && this.textures.exists(`${id}-look`)) face.setTexture(`${id}-look`);
        noise.setAlpha(0.85).setTilePosition(Math.random() * 200, Math.random() * 200);
        this.tweens.add({ targets: noise, alpha: 0, duration: this.reduced ? 10 : 260 });
      });
    });
  }

  private word(text: string, x: number, y: number, color: string) {
    popMotion(this, cartoonText(this, x, y, text, { size: 44, color, font: this.ctx.fonts.display, stroke: 0.22 }).setOrigin(0.5).setDepth(5900), this.reduced);
  }

  private wordIcon(key: string, x: number, y: number) {
    popMotion(this, this.add.image(x, y, key).setDepth(5900).setDisplaySize(54, 54), this.reduced);
  }

  private flyGull(x: number, y: number, i: number) {
    if (this.reduced) return;
    const g = this.add.image(x, y, "gull-a").setDepth(5100);
    const dir = i % 2 ? -1 : 1;
    this.tweens.add({ targets: g, x: x + dir * 900, y: y - 500, duration: 2600, ease: "Quad.easeIn", onComplete: () => g.destroy() });
    let k = 0;
    const flap = this.time.addEvent({ delay: 140, repeat: 20, callback: () => g.active && g.setTexture(k++ % 2 ? "gull-a" : "gull-b") });
    void flap;
  }

  private async party() {
    this.hud.hide(true);
    this.add.rectangle(0, 0, this.w, this.h, 0x6a70c4, 1).setOrigin(0, 0).setDepth(4400).setBlendMode(Phaser.BlendModes.MULTIPLY);
    const P = POOL.party;
    this.glow(P.glow[0], P.glow[1], 900, 520, 0x5cd0f5, 0.4, 4401);
    this.glow(1360, 1700, 1700, 360, 0xffd9a0, 0.3, 4401);
    for (const [from, to, sag] of P.garlands) {
      garland(this, from, to, sag);
      for (let k = 1; k < 6; k += 1) this.glow(from[0] + ((to[0] - from[0]) * k) / 6, from[1] + ((to[1] - from[1]) * k) / 6 + sag * Math.sin((k / 6) * Math.PI) + 60, 260, 110, 0xffd36b, 0.22, 4401);
    }
    for (const [x, y] of [
      [750, 406],
      [930, 406],
      [1470, 406],
      [1650, 406],
      [750, 624],
      [930, 624],
      [1470, 624],
      [1650, 624],
      [1200, 338],
    ] as [number, number][])
      this.glow(x, y, 150, 150, 0xffd36b, 0.5, 4401);
    for (const pr of this.props) {
      if (!pr.key.startsWith("umbrella")) continue;
      pr.img.setVisible(false);
      pr.shadow?.setVisible(false);
    }
    const people: [FolkKey, number, number, NpcOpts][] = [
      ["tilt", P.tilt[0], P.tilt[1], { scale: 0.8 }],
      ["clique", P.clique[0], P.clique[1], { scale: 0.82 }],
      ["marisa", P.marisa[0], P.marisa[1], { scale: 0.85 }],
      ["psiu", P.psiu[0], P.psiu[1], { scale: 0.8 }],
      ["placar", P.placar[0], P.placar[1], { scale: 0.74 }],
      ["cavuca", P.cavuca[0], P.cavuca[1], { scale: 0.74 }],
    ];
    const party = { normal: "party", talk: "party", look: "party", happy: "party", surprised: "party", sad: "party" };
    const bigodes = this.npc("bigodes", P.bigodes[0], P.bigodes[1], { scale: 0.8, depth: P.bigodes[1], frames: party, blink: "party-blink" });
    bigodes?.setMood("happy", 999999, 0);
    if (bigodes && !this.reduced) this.tweens.add({ targets: bigodes.sprite, y: P.bigodes[1] - 10, duration: 420, yoyo: true, repeat: -1, ease: "Quad.easeOut" });
    for (const [id, x, y, o] of people) {
      const n = this.npc(id, x, y, o);
      n?.setMood("happy", 999999, 0);
      if (n && !this.reduced) this.tweens.add({ targets: n.sprite, y: y - 18, duration: 260 + Math.random() * 80, yoyo: true, repeat: -1, ease: "Quad.easeOut" });
    }
    const marola = this.npcs.get("marola");
    marola?.setFrames({ normal: "happy", talk: "talk-w", look: "happy", happy: "happy", sad: "happy" });
    const mascot = this.add.image(P.mascot[0], P.mascot[1], "mascot-happy").setOrigin(0.5, 1 - 10 / 324).setScale(0.6).setDepth(P.mascot[1]);
    if (!this.reduced) this.tweens.add({ targets: mascot, angle: { from: -6, to: 6 }, duration: 420, yoyo: true, repeat: -1 });
    if (this.player) {
      this.player.x = P.player[0];
      this.player.y = P.player[1];
      this.player.cheer(true);
    }
    this.vars.panLock = true;
    if (this.upright) {
      this.zoomGoal = this.screen.zoom * 0.8;
      this.cameras.main.zoomTo(this.zoomGoal, this.reduced ? 0 : 900, "Sine.easeInOut");
      this.partyPan(P.player[0]);
    } else this.cameras.main.pan(P.pan[0], P.pan[1], this.reduced ? 0 : 900, "Sine.easeInOut");
    this.vars.fireworks = this.time.addEvent({ delay: 900, loop: true, callback: () => this.firework() });
    this.sfx("win", 1);
    await this.wait(900);
    this.music.play(PARTY_TUNE, MUSIC_LEVEL.party);
    const off = this.s.ending === "off";
    const T = this.text.world;
    await this.say("narrator", off ? T.partyOff : T.partyOn);
    this.partyPan((P.bigodes[0] + P.player[0]) / 2);
    await this.say("bigodes", off ? T.bigodesOff : T.bigodesOn, "happy");
    this.partyPan(P.player[0]);
    this.time.delayedCall(this.reduced ? 0 : 700, () => this.partyPhoto());
    await this.say("deco", off ? T.decoOff : T.decoOn, "happy");
    this.dialog.close();
    this.partyPan(P.player[0], true);
    await this.wait(400);
    this.music.finale(PARTY_END, MUSIC_LEVEL.end);
    this.endCard(this.text.world.cardTitle, off ? this.text.world.cardOff : this.text.world.cardOn);
    this.ctx.onEvent({ type: "achievement", id: "offair-mystery" });
    await this.wait(this.reduced ? 1600 : 2800);
    this.finish();
  }

  private async complete() {
    if (!this.completeDue()) return;
    this.completing = true;
    this.busy = true;
    this.target = null;
    this.auto = null;
    this.player?.stop();
    this.player?.cheer(true);
    this.hud.showPrompt(0, 0, null);
    this.hud.releaseStick();
    this.hud.hide(true);
    const T = this.text.world;
    this.sfx("win", 1);
    this.music.play(PARTY_TUNE, MUSIC_LEVEL.party);
    const sky = OPEN_AIR.includes(this.area);
    this.firework(sky);
    this.vars.fireworks = this.time.addEvent({ delay: 900, loop: true, callback: () => this.firework(sky) });
    await this.wait(700);
    this.sfx("pick", 0.7);
    this.fx.flash(0.85);
    await this.wait(500);
    await this.say("narrator", T.completeSpeaker);
    await this.say("bigodes", T.completeBigodes, "happy");
    this.dialog.close();
    await this.wait(300);
    this.music.finale(PARTY_END, MUSIC_LEVEL.end);
    this.endCard(T.completeTitle, T.completeCard(EXTRAS_TOTAL));
    this.ctx.onEvent({ type: "achievement", id: "offair-complete" });
    await this.wait(this.reduced ? 1600 : 2800);
    this.finish(true);
  }

  private partyPhoto() {
    const c = this.npcs.get("clique");
    if (!c) return;
    c.playSeq(["shoot", "shoot", "shoot", "happy"], 200, this.time.now);
    this.time.delayedCall(this.reduced ? 0 : 420, () => {
      this.sfx("pick", 0.7);
      if (this.reduced) return;
      const fl = this.glow(c.x + 40, c.topY + 50, 180, 180, 0xffffff, 0.95, 5900);
      this.tweens.add({ targets: fl, alpha: 0, scale: 1.6, duration: 380, onComplete: () => fl.destroy() });
    });
  }

  private partyPan(x: number, settle = false) {
    if (!this.upright) return;
    const cam = this.cameras.main;
    const vh = cam.height / this.zoomGoal;
    const y = POOL.party.player[1] + 30 - vh * 0.2;
    cam.pan(x, settle ? Math.min(y, this.h - vh / 2) : y, this.reduced ? 0 : 800, "Sine.easeInOut", true);
  }

  private firework(sky = true) {
    if (this.reduced) return;
    const view = this.cameras.main.worldView;
    const colors = [0xffd36b, 0xff8fc4, 0x8ff0d8, 0x9fd4ff, 0xffffff];
    if (sky) {
      const party = this.mode === "party";
      const x = party ? 700 + Math.random() * 1400 : view.x + view.width * (0.15 + Math.random() * 0.7);
      const y = party ? 120 + Math.random() * 260 : view.y + view.height * (0.1 + Math.random() * 0.22);
      const c = colors[Math.floor(Math.random() * colors.length)];
      this.sfx("firework", 0.3);
      for (let i = 0; i < 14; i += 1) {
        const a = (i / 14) * Math.PI * 2;
        const sp = this.add.image(x, y, "spark").setTint(c).setDepth(4500).setScale(0.8);
        this.tweens.add({ targets: sp, x: x + Math.cos(a) * 140, y: y + Math.sin(a) * 140 + 40, alpha: 0, duration: 1100, ease: "Quad.easeOut", onComplete: () => sp.destroy() });
      }
      const gl = this.glow(x, y, 300, 300, c, 0.5, 4499);
      this.tweens.add({ targets: gl, alpha: 0, duration: 800, onComplete: () => gl.destroy() });
    }
    for (let i = 0; i < 6; i += 1) {
      const cf = this.add.image(view.x + Math.random() * view.width, view.y - 20, "confetti").setTint(colors[i % 5]).setDepth(4600).setAngle(Math.random() * 180);
      this.tweens.add({ targets: cf, y: cf.y + view.height + 40, angle: cf.angle + 400, x: cf.x + (Math.random() - 0.5) * 200, duration: 2600 + Math.random() * 1200, onComplete: () => cf.destroy() });
    }
  }

  private endCard(title: string, line: string) {
    const g = this.add.graphics();
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(-480 + 10, -150 + 12, 960, 300, 36);
    g.fillStyle(HEX.paper, 1);
    g.fillRoundedRect(-480, -150, 960, 300, 36);
    g.lineStyle(8, HEX.ink, 1);
    g.strokeRoundedRect(-480, -150, 960, 300, 36);
    const t1 = cartoonText(this, 0, -40, title, { size: 72, color: CSS.bubblegum, font: this.ctx.fonts.display, stroke: 0.18 }).setOrigin(0.5);
    const t2 = cartoonText(this, 0, 60, line, { size: 46, color: CSS.ink, font: this.ctx.fonts.display, stroke: 0, shadow: false }).setOrigin(0.5);
    const card = this.add.container(W / 2, H / 2 - 80, [g, t1, t2]).setDepth(9700);
    if (this.upright) {
      const f = this.screen;
      card.setPosition(f.width / 2, f.stage.y + f.stage.h * 0.36).setScale(Math.min(1, (f.width - 24 * f.unit) / 980));
    }
    pinUi(card);
    if (!this.reduced) {
      card.setScale(0.4).setAlpha(0);
      this.tweens.add({ targets: card, scale: 1, alpha: 1, duration: 420, ease: "Back.easeOut" });
    }
  }

  private resortRecord(): GameResult {
    const sc = score(this.s);
    const T = this.text.result;
    const rows = [
      { label: T.mystery, value: SCORE.mystery },
      { label: T.posters(sc.posters), value: sc.posters * SCORE.poster },
      { label: T.tokens(sc.tokens), value: sc.tokens * SCORE.token },
      { label: T.secrets(sc.secrets), value: sc.secrets * SCORE.secret },
    ];
    const { score: total, stars } = resortResult(sc);
    const off = this.s.ending === "off";
    const done = Boolean(this.s.flags.complete);
    const achievements = ["offair-mystery"];
    if (sc.posters === ALL_POSTERS.length) achievements.push("offair-posters");
    if (this.s.secrets.includes("room404")) achievements.push("offair-room");
    if (done) achievements.push("offair-complete");
    return {
      won: true,
      score: total,
      stars,
      breakdown: rows.filter((r, i) => i === 0 || r.value > 0),
      stats: {
        posters: sc.posters,
        tokens: sc.tokens,
        secrets: sc.secrets,
        discoveries: this.s.found.length,
        met: this.s.met.length,
        ending: off ? 1 : 0,
        timeMs: Math.round(this.s.time),
      },
      achievements,
      copy: { ...(done ? T.complete : off ? T.off : T.on) },
      summary: T.summary(fmt(this.s.time), sc.posters, sc.tokens, sc.secrets),
      alt: T.alt,
      restartLabel: T.restart,
      featured: this.s.ending ?? "on",
    };
  }

  private finish(complete = false) {
    this.s.ending = this.s.ending ?? "on";
    this.s.flags.resultPending = false;
    if (complete) {
      this.s.flags.complete = true;
      this.save();
    } else {
      this.s.x = POOL.party.player[0];
      this.s.y = POOL.party.player[1];
      this.s.area = "pool";
      saveState(this.s);
    }
    const result = this.resortRecord();
    this.over = true;
    this.ctx.onEvent({ type: "score", score: result.score });
    this.ctx.onEvent({ type: "finished", result });
  }

  update(time: number, delta: number) {
    if (this.pendingFrame) this.trySwap();
    const dt = Math.min(delta, 50) / 1000;
    for (const u of this.updaters) u(time, dt);
    for (const [, n] of this.npcs) n.update(time, this.player?.x ?? 0, this.mode === "play" ? (this.player?.y ?? Infinity) : Infinity);
    this.journal.update(time);
    if (this.ambientSet && this.mode !== "attract" && time > this.ambientAt) {
      const [snd, vol] = this.ambientSet.sounds[Math.floor(Math.random() * this.ambientSet.sounds.length)];
      this.sfx(snd, vol, 0.9 + Math.random() * 0.2);
      this.ambientAt = time + this.ambientSet.min + Math.random() * (this.ambientSet.max - this.ambientSet.min);
    }
    if (this.mode !== "attract" && this.player) this.playBeds(time, this.player.x, this.player.y);
    this.music.update(time, delta, this.player, this.dialog.open || this.journal.open);
    if (this.mode === "attract") {
      const cam = this.cameras.main;
      const k = time / 9000;
      cam.centerOn(POOL.center[0] + Math.sin(k) * 640, POOL.center[1] - 120 + Math.cos(k * 0.7) * 220);
      return;
    }
    const p = this.player;
    if (!p) return;
    if (this.mode === "play") this.s.time += delta;
    let mx = 0;
    let my = 0;
    const free = this.mode === "play" && !this.busy && !this.journal.open && !this.arcade.active && !this.leaving;
    if (this.arcade.active) {
      const k = this.keys;
      const ax = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0) + this.hud.touch.x;
      this.arcade.update(dt, Phaser.Math.Clamp(ax, -1, 1));
    }
    if (free) {
      const k = this.keys;
      mx = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0);
      my = (k.down.isDown || k.s.isDown ? 1 : 0) - (k.up.isDown || k.w.isDown ? 1 : 0);
      if (this.hud.touch.active) {
        mx = this.hud.touch.x;
        my = this.hud.touch.y;
      }
      if (this.seated && (mx || my || this.target)) this.standUp();
      if (mx || my) this.target = null;
      if (this.target) {
        const tg = this.target;
        const sp = tg.spot;
        const reach = sp ? (sp.r ?? INTERACT_R) : 0;
        const arrive = () => {
          this.target = null;
          if (sp) void this.useSpot(sp);
        };
        if (sp && this.spotDistance(sp, p.x, p.y) < reach * 0.7) arrive();
        else {
          while (tg.path.length > 1 && Math.hypot(tg.path[0][0] - p.x, tg.path[0][1] - p.y) < 22) {
            tg.path.shift();
            tg.lastD = Infinity;
            tg.since = time;
          }
          const [wx, wy] = tg.path[0] ?? [tg.x, tg.y];
          const dx = wx - p.x;
          const dy = wy - p.y;
          const d = Math.hypot(dx, dy);
          if (tg.path.length <= 1 && d < 16) {
            if (sp && this.spotDistance(sp, p.x, p.y) < reach * 1.2) arrive();
            else this.target = null;
          } else {
            mx = dx / d;
            my = dy / d;
            if (d < tg.lastD - 2) {
              tg.lastD = d;
              tg.since = time;
            } else if (time - tg.since > 700) {
              if (sp && this.spotDistance(sp, p.x, p.y) < reach * 1.2) arrive();
              else this.target = null;
            }
          }
        }
      }
    }
    if (this.auto) {
      const dx = this.auto.x - p.x;
      const dy = this.auto.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d < 12) {
        const done = this.auto.done;
        this.auto = null;
        p.stop();
        done();
      } else {
        mx = dx / d;
        my = dy / d;
      }
      p.update(time, dt, mx, my, () => false);
    } else {
      const arriving = this.target !== null && Math.hypot(this.target.x - p.x, this.target.y - p.y) < 320;
      p.update(time, dt, mx, my, this.blocked, free && !arriving);
    }
    const st = this.seated;
    if (st && (this.busy || this.dialog.open)) st.at = time;
    else if (st && !st.rested && time - st.at > 3000) {
      st.rested = true;
      st.def.rest?.();
    }
    for (const kb of this.kicks) this.updateKick(kb, p, time, dt);
    this.updateCamera(dt);
    if (this.hud instanceof ResortHud) {
      const cam = this.cameras.main;
      this.hud.fadeGoal(p.x - cam.scrollX, p.top - cam.scrollY, p.y - cam.scrollY, dt);
    }
    this.fadeTall(dt);
    this.updateArrows(dt);
    this.updateGreets(time);
    this.updateNear(time);
    this.updateThought(time);
    this.updateReactive(time);
    let best: SpotDef | null = null;
    let bestD = Infinity;
    for (const sp of this.spots) {
      if (!this.visible(sp)) {
        this.hintMarks.get(sp.id)?.setVisible(false);
        continue;
      }
      const [sx, sy] = sp.at ? sp.at() : [sp.x, sp.y];
      const d = Math.hypot(sx - p.x, (sy - p.y) * 1.25);
      const rank = sp.priority ? d - 10000 : d;
      if (d < (sp.r ?? INTERACT_R) && rank < bestD) {
        bestD = rank;
        best = sp;
      }
      if (sp.hint) this.updateHint(sp, sx, sy, d, time);
    }
    if (this.seated && !best?.priority) best = this.standPrompt(p);
    this.nearest = free ? best : null;
    if (this.nearest) {
      const sp = this.nearest;
      const verb = typeof sp.verb === "function" ? sp.verb(this.s) : sp.verb;
      const [sx, sy] = sp.at ? sp.at() : [sp.x, sp.y];
      const npc = this.npcs.get(sp.id as FolkKey);
      const label = this.labelOf(sp);
      const text = label && !verb.toLowerCase().includes(label.toLowerCase()) ? `${verb} · ${label}` : verb;
      if (npc) this.hud.showPrompt(npc.x, npc.topY - 64 - npc.barkHeight, text);
      else {
        const above = p.top - 44;
        let covers = false;
        for (const [, n] of this.npcs) {
          if (!n.sprite.visible || n.sprite.alpha < 0.5) continue;
          if (Math.abs(n.x - p.x) < 230 && above > n.topY - 30 && above < n.y) covers = true;
        }
        this.hud.showPrompt(p.x, covers || this.thought || this.seated ? p.y + 52 : above, text);
      }
      const fx = npc ? npc.x : sx;
      const fy = npc ? npc.y + 4 : sy;
      const k = this.reduced ? 0.5 : 0.5 + Math.sin(time / 260) * 0.5;
      const f = this.focus;
      if (f) {
        f.clear();
        const w = npc ? 170 : 150;
        f.fillStyle(0xfff1c0, 0.14 + k * 0.08);
        f.fillEllipse(fx, fy, w, w * 0.3);
        f.lineStyle(4, HEX.white, 0.55 + k * 0.3);
        f.strokeEllipse(fx, fy, w + k * 10, (w + k * 10) * 0.3);
        f.setVisible(sp !== this.standSpot);
      }
    } else {
      this.hud.showPrompt(0, 0, null);
      this.focus?.setVisible(false);
    }
    this.hud.setTouchVisible(free);
    if (free && !this.leaving) {
      for (const e of this.exits) {
        if (!this.visible(e)) continue;
        if (p.x > e.x && p.x < e.x + e.w && p.y > e.y && p.y < e.y + e.h) {
          this.transition(e.to, e.spawn);
          break;
        }
      }
    }
    if (time > this.saveAt) {
      this.saveAt = time + 8000;
      this.save();
    }
  }

  private updateHint(sp: SpotDef, sx: number, sy: number, d: number, time: number) {
    const range = sp.hint === "secret" ? 240 : HINT_R;
    let mark = this.hintMarks.get(sp.id);
    if (!mark) {
      mark = this.add.image(sx, sy - 140, "spark").setDepth(5700).setTint(sp.hint === "secret" ? HEX.sunPale : 0xffffff).setScale(0.9);
      this.hintMarks.set(sp.id, mark);
    }
    const show = d < range && this.nearest !== sp;
    mark.setVisible(show);
    if (show) {
      const k = 1 - d / range;
      const [mx, my] = sp.mark ? sp.mark() : [sx, sy - 150];
      mark.setPosition(mx, my + (this.reduced ? 0 : Math.sin(time / 300) * 8)).setAlpha(0.35 + k * 0.55).setAngle(this.reduced ? 0 : time / 12);
    }
  }

  private viewSize(zoom = this.cameras.main.zoom): [number, number] {
    if (!this.upright) return [W, H];
    const cam = this.cameras.main;
    return [cam.width / zoom, cam.height / zoom];
  }

  private cameraTarget(p: Player) {
    if (this.upright) return this.tallTarget(p);
    let tx = Phaser.Math.Clamp(p.x + p.vx * 0.25 - W / 2, 0, Math.max(0, this.w - W));
    let ty = Phaser.Math.Clamp(p.y - 130 + p.vy * 0.15 - H / 2, 0, Math.max(0, this.h - H));
    for (const f of this.frames) {
      const [zx, zy, zw, zh] = f.zone;
      if (p.x < zx || p.x > zx + zw || p.y < zy || p.y > zy + zh) continue;
      const [rx, ry, rw, rh] = f.rect;
      const fit = (v: number, lo: number, hi: number, plo: number, phi: number) => {
        const a = Math.max(lo, plo);
        const b = Math.min(hi, phi);
        return a <= b ? Phaser.Math.Clamp(v, a, b) : v;
      };
      if (rw <= W) tx = fit(tx, rx + rw - W, rx, p.x - W + 300, p.x - 300);
      if (rh <= H) ty = fit(ty, ry + rh - H, ry, p.y - H + 190, p.y - 300);
      tx = Phaser.Math.Clamp(tx, 0, Math.max(0, this.w - W));
      ty = Phaser.Math.Clamp(ty, 0, Math.max(0, this.h - H));
      break;
    }
    return [tx, ty];
  }

  private tallTarget(p: Player): [number, number] {
    const base = this.screen.zoom;
    let zoom = base;
    let fx = p.x + p.vx * 0.42;
    let fy = p.y - 175 + p.vy * 0.36;
    const npc = this.talkFocus;
    const look = this.lookAt ? this.npcs.get(this.lookAt) : undefined;
    if (look && look.sprite.visible) {
      fx = look.x;
      fy = (look.topY - 70 + look.y) / 2;
    } else if (npc && this.dialog.open && npc.sprite.visible) {
      const [vw0] = this.viewSize(base);
      if (Math.abs(npc.x - p.x) < vw0 * 0.75 && Math.abs(npc.y - p.y) < 500) {
        fx = (p.x + npc.x) / 2;
        fy = (p.y + npc.y) / 2 - 150;
      }
    }
    const shot = this.shot;
    if (shot) {
      zoom = Phaser.Math.Clamp(this.cameras.main.width / shot.w, base * 0.6, base * 2.5);
      fx = shot.x;
      fy = shot.y;
    }
    let frame: (typeof this.frames)[number] | null = null;
    for (const f of shot ? [] : this.frames) {
      const [zx, zy, zw, zh] = f.zone;
      if (p.x >= zx && p.x <= zx + zw && p.y >= zy && p.y <= zy + zh) {
        frame = f;
        break;
      }
    }
    const coverPx = this.dialog.open ? Math.max(0, this.screen.stage.y + this.screen.stage.h - this.dialog.top) : 0;
    if (frame?.fit) {
      const [rx, ry, rw, rh] = frame.rect;
      const top = Math.min(ry, p.top - 40);
      const bottom = Math.max(ry + rh, p.y + 50);
      const cam = this.cameras.main;
      zoom = Phaser.Math.Clamp((cam.height - coverPx) / (bottom - top), base * 0.82, base);
      fy = (top + bottom) / 2;
      const half = cam.width / zoom / 2;
      fx = Phaser.Math.Clamp(rx + rw / 2, p.x - half + 120, p.x + half - 120);
    }
    this.zoomGoal = zoom;
    const [vw, vh] = this.viewSize(zoom);
    const cover = coverPx / zoom;
    const span = (lo: number, size: number, area: number, extra = 0) => (area <= size ? (area - size) / 2 : Phaser.Math.Clamp(lo, 0, area - size + extra));
    let tx = fx - vw / 2;
    let ty = fy - vh / 2 + cover / 2;
    const near = this.nearest;
    if (near && !shot && !this.dialog.open) {
      const npc = this.npcs.get(near.id as FolkKey);
      const [, sy] = near.at ? near.at() : [near.x, near.y];
      const top = npc ? npc.topY - 64 - npc.barkHeight - 60 : sy - 230;
      if (top < ty) ty = Math.max(top, p.y + 60 - vh);
    }
    if (frame && !frame.fit) {
      const [rx, ry, rw, rh] = frame.rect;
      const fit = (v: number, lo: number, hi: number, plo: number, phi: number) => {
        const a = Math.max(lo, plo);
        const b = Math.min(hi, phi);
        return a <= b ? Phaser.Math.Clamp(v, a, b) : v;
      };
      const mx = Math.min(300, vw * 0.3);
      if (rw <= vw) tx = fit(tx, rx + rw - vw, rx, p.x - vw + mx, p.x - mx);
      if (rh <= vh - cover) ty = fit(ty, ry + rh - vh + cover, ry, p.y - vh + cover + 190, p.y - 300);
    }
    return [span(tx, vw, this.w), span(ty, vh, this.h, cover)];
  }

  private updateGreets(time: number) {
    const p = this.player;
    if (!p || this.mode !== "play") return;
    const quiet = this.busy || this.dialog.open || this.journal.open || this.arcade.active;
    for (const g of this.greets) {
      const n = this.npcs.get(g.who);
      if (!n || !n.sprite.visible) continue;
      const d = Math.hypot(n.x - p.x, (n.y - p.y) * 1.2);
      const inside = d < g.r;
      if (inside && !g.inside && !quiet && time > g.next) {
        g.next = time + 22000;
        const lines = typeof g.lines === "function" ? g.lines() : g.lines;
        g.i = (g.i + 1) % lines.length;
        n.setMood("look", 1200, time);
        this.bark(g.who, lines[g.i]);
      }
      g.inside = inside;
    }
  }

  private updateNear(time: number) {
    const h = this.hero();
    for (const n of this.nears) {
      let inside = false;
      if (h) {
        const [nx, ny] = n.at ? n.at() : [n.x, n.y];
        inside = n.zone ? n.zone(h.x, h.y) : Math.hypot(h.x - nx, (h.y - ny) * 1.25) < (n.inside ? n.r * 1.15 : n.r);
      }
      if (inside && !n.inside) {
        if (h && !h.busy && time >= n.next && h.speed >= (n.minSpeed ?? 0)) {
          n.inside = true;
          n.next = time + (n.cooldown ?? 0);
          n.enter?.(time);
        }
      } else if (!inside && n.inside) {
        n.inside = false;
        n.leave?.(time);
      }
      if (n.inside && n.stay) n.stay(time);
    }
  }

  private updateReactive(time: number) {
    const p = this.player;
    if (!p || this.mode !== "play") return;
    const moving = p.moving;
    for (const r of this.reactive) {
      if (!r.img.visible) continue;
      const dx = Math.abs(p.x - r.img.x);
      const inside = dx < r.r && p.y > r.band[0] && p.y < r.band[1];
      if (inside && !r.inside && moving && time >= r.next) {
        r.next = time + 1400;
        this.react(r, p.x < r.img.x ? 1 : -1);
      }
      r.inside = inside;
    }
  }

  private react(r: Reactive, side: number) {
    const img = r.img;
    const sound: Record<React, ResortSfx> = { wobble: "wobble", rustle: "rustle", spin: "creak", jingle: "jingle", bounce: "kick" };
    this.sfx(sound[r.kind], r.kind === "bounce" ? 0.35 : 0.6, 0.9 + Math.random() * 0.25);
    if (this.reduced) return;
    if (r.kind === "rustle") {
      this.tweens.add({ targets: img, scaleX: r.sx * 0.94, scaleY: r.sy * 1.05, duration: 90, yoyo: true, repeat: 1, ease: "Sine.easeInOut", onComplete: () => img.setScale(r.sx, r.sy) });
      for (let i = 0; i < 2; i += 1) {
        const leaf = this.add.image(img.x + (Math.random() - 0.5) * img.displayWidth * 0.6, img.y - img.displayHeight * (0.4 + Math.random() * 0.4), "leaf").setDepth(img.depth + 1).setAngle(Math.random() * 180);
        this.tweens.add({ targets: leaf, y: img.y - 10, x: leaf.x + side * 40 * Math.random(), angle: leaf.angle + 200, alpha: 0, duration: 1100, ease: "Sine.easeIn", onComplete: () => leaf.destroy() });
      }
    } else if (r.kind === "wobble" || r.kind === "jingle") {
      const amp = r.kind === "jingle" ? 3 : 5;
      this.tweens.add({ targets: img, angle: { from: r.angle - side * amp, to: r.angle + side * amp }, duration: r.kind === "jingle" ? 60 : 110, yoyo: true, repeat: r.kind === "jingle" ? 4 : 2, ease: "Sine.easeInOut", onComplete: () => img.setAngle(r.angle) });
    } else if (r.kind === "spin") {
      this.tweens.add({ targets: img, angle: r.angle - side * 360, duration: 700, ease: "Cubic.easeOut", onComplete: () => img.setAngle(r.angle) });
    } else if (r.kind === "bounce") {
      this.tweens.add({ targets: img, scaleY: r.sy * 0.9, scaleX: r.sx * 1.06, duration: 80, yoyo: true, ease: "Quad.easeOut", onComplete: () => img.setScale(r.sx, r.sy) });
    }
  }

  private onStep() {
    const p = this.player;
    if (!p) return;
    this.stepSide = -this.stepSide;
    let surf: Surface | null = null;
    for (const f of this.surfaces) {
      surf = f(p.x, p.y);
      if (surf) break;
    }
    const kind = surf?.kind ?? (this.area === "beach" ? "sand" : this.area === "station" || this.area === "lobby" || this.area === "room404" || this.area === "arcade" ? "wood" : "grass");
    const wet = kind !== "sand" && kind !== "water" && this.time.now < Number(this.vars.wetUntil ?? 0);
    if (wet) {
      if (p.riding) tread(this, p.x, p.y, p.dir, undefined, WET_MARK);
      else footprint(this, p.x, p.y, p.facing, p.dir, this.stepSide, undefined, WET_MARK);
    }
    if (p.riding) {
      this.roll(p, kind, surf);
      return;
    }
    const sound: Record<Surface["kind"], ResortSfx> = { sand: "stepSand", wood: "stepWood", grass: "step", dirt: "step", water: "ripple", tile: "step" };
    this.sfx(sound[kind], kind === "water" ? 0.35 : 0.5, kind === "dirt" ? 0.8 : 1);
    if (kind === "sand") footprint(this, p.x, p.y, p.facing, p.dir, this.stepSide, surf?.gone);
    else if (kind === "dirt" && this.stepSide > 0) dustAt(this, p.x, p.y, surf?.color);
    if (surf?.splash) {
      const [sx, sy] = surf.splash;
      splashAt(this, sx, sy, 0.55);
    }
  }

  private roll(p: Player, kind: Surface["kind"], surf: Surface | null) {
    const loud = this.stepSide > 0;
    if (kind === "sand") {
      tread(this, p.x, p.y, p.dir, surf?.gone);
      if (loud) this.sfx("stepSand", 0.35, 0.8);
    } else if (kind === "dirt" && loud) dustAt(this, p.x, p.y, surf?.color);
    else if (kind === "wood" && loud) this.sfx("stepWood", 0.3, 1.2);
    else if (kind === "water") this.sfx("ripple", 0.3);
    if (surf?.splash) {
      const [sx, sy] = surf.splash;
      splashAt(this, sx, sy, 0.55);
    }
  }

  private updateKick(kb: Kick, p: Player, time: number, dt: number) {
    const img = kb.img;
    if (kb.floating) {
      img.setY(img.y + Math.sin(time / 300) * 0.4).setAngle(img.angle + dt * 20);
      img.x += kb.vx * dt;
      kb.vx *= Math.exp(-dt * 0.6);
      if (time > kb.floating) {
        kb.floating = 0;
        kb.vx = 0;
        kb.vy = 0;
        if (kb.hop && !this.reduced) {
          kb.hop = false;
          kb.next = time + 900;
          const [sx, sy] = [img.x, img.y];
          const [hx, hy] = kb.home;
          splashAt(this, sx, sy, 0.6);
          this.sfx("kick", 0.4, 1.3);
          img.setDepth(hy);
          this.tweens.addCounter({
            from: 0,
            to: 1,
            duration: 760,
            ease: "Sine.easeInOut",
            onUpdate: (tw) => {
              const k = tw.getValue() ?? 0;
              img.setPosition(sx + (hx - sx) * k, sy + (hy - sy) * k - Math.sin(k * Math.PI) * 170).setAngle(img.angle + 9);
            },
            onComplete: () => this.sfx("kick", 0.3, 1.5),
          });
          return;
        }
        kb.hop = false;
        img.setAlpha(0).setPosition(kb.home[0], kb.home[1]).setDepth(kb.home[1]);
        this.tweens.add({ targets: img, alpha: 1, duration: this.reduced ? 10 : 400 });
      }
      return;
    }
    const dx = img.x - p.x;
    const dy = (img.y - p.y) * 1.6;
    const d = Math.hypot(dx, dy);
    if (d < 60 && p.moving && time >= kb.next) {
      kb.next = time + 320;
      kb.vx += (dx / (d || 1)) * 380 + p.vx * 0.6;
      kb.vy += (dy / (d || 1)) * 200 + p.vy * 0.5;
      const sp = Math.hypot(kb.vx, kb.vy);
      if (sp > 720) {
        kb.vx *= 720 / sp;
        kb.vy *= 720 / sp;
      }
      this.sfx("kick", 0.5);
    }
    if (Math.abs(kb.vx) + Math.abs(kb.vy) > 4) {
      const nx = img.x + kb.vx * dt;
      const ny = img.y + kb.vy * dt;
      if (kb.water?.(nx, ny) && Math.hypot(kb.vx, kb.vy) > 120) {
        img.setPosition(nx + kb.vx * 0.12, ny + kb.vy * 0.12).setDepth(1.6);
        kb.floating = time + 25000;
        kb.vx *= 0.3;
        kb.vy = 0;
        splashAt(this, nx, ny, 1);
        this.sfx("splash", 0.6);
        this.word(this.text.world.splash, nx, ny - 80, "#9fd4ff");
        kb.onWater?.((ms) => {
          if (!kb.floating) return;
          kb.floating = Math.min(kb.floating, this.time.now + ms);
          kb.hop = true;
        });
        return;
      }
      if (this.blocked(nx, ny)) {
        kb.vx *= -0.6;
        kb.vy *= -0.6;
      } else img.setPosition(nx, ny);
      const f = Math.exp(-dt * 1.5);
      kb.vx *= f;
      kb.vy *= f;
      img.angle += kb.vx * dt * 1.2;
      img.setDepth(img.y);
    }
  }

  private updateArrows(dt: number) {
    const p = this.player;
    if (!p) return;
    for (const a of this.arrows) {
      const d = Math.hypot(a.x - p.x, a.y - p.y);
      const goal = this.busy ? 0 : Phaser.Math.Clamp(1 - (d - 160) / 420, 0, 0.85);
      a.img.setAlpha(a.img.alpha + (goal - a.img.alpha) * Math.min(1, dt * 6));
      if (!this.reduced) {
        const k = Math.sin(this.time.now / 260) * 8;
        const r = Phaser.Math.DegToRad(a.angle);
        a.img.setPosition(a.x + Math.cos(r) * k, a.y + Math.sin(r) * k);
      }
    }
  }

  private snapCamera() {
    const p = this.player;
    if (!p) return;
    const [x, y] = this.cameraTarget(p);
    const cam = this.cameras.main;
    if (!this.upright) {
      this.cam = { x, y };
      cam.setScroll(this.cam.x, this.cam.y);
      return;
    }
    const [vw, vh] = this.viewSize(this.zoomGoal);
    this.cam = { x: x + vw / 2, y: y + vh / 2 };
    cam.setZoom(this.zoomGoal);
    this.applyTallScroll(this.zoomGoal);
  }

  private applyTallScroll(z: number) {
    const cam = this.cameras.main;
    const [vw, vh] = this.viewSize(z);
    const left = Math.round((this.cam.x - vw / 2) * z) / z;
    const top = Math.round((this.cam.y - vh / 2) * z) / z;
    cam.setScroll(left - (cam.width - vw) / 2, top - (cam.height - vh) / 2);
  }

  private updateCamera(dt: number) {
    const p = this.player!;
    const cam = this.cameras.main;
    const [tx, target] = this.cameraTarget(p);
    const holding = this.openHighUntil > 0 && this.time.now < this.openHighUntil && Math.hypot(p.vx, p.vy) < 5 && !this.busy;
    if (!holding) this.openHighUntil = 0;
    const ty = holding ? 0 : target;
    const k = this.reduced ? 1 : 1 - Math.exp(-dt * 5);
    if (!this.upright) {
      this.cam.x += (tx - this.cam.x) * k;
      this.cam.y += (ty - this.cam.y) * k;
      if (!this.vars.panLock) cam.setScroll(Math.round(this.cam.x), Math.round(this.cam.y));
      return;
    }
    if (this.vars.panLock) return;
    const [gw, gh] = this.viewSize(this.zoomGoal);
    this.cam.x += (tx + gw / 2 - this.cam.x) * k;
    this.cam.y += (ty + gh / 2 - this.cam.y) * k;
    const z = this.reduced ? this.zoomGoal : cam.zoom + (this.zoomGoal - cam.zoom) * (1 - Math.exp(-dt * 3));
    if (Math.abs(z - cam.zoom) > 1e-5) cam.setZoom(z);
    this.applyTallScroll(cam.zoom);
  }
}

function garland(scene: WorldScene, from: [number, number], to: [number, number], sag: number) {
  const g = scene.add.graphics().setDepth(4450);
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    pts.push({ x: from[0] + (to[0] - from[0]) * t, y: from[1] + (to[1] - from[1]) * t + Math.sin(t * Math.PI) * sag });
  }
  g.lineStyle(4, HEX.ink, 1);
  g.beginPath();
  g.moveTo(pts[0].x, pts[0].y);
  for (const p of pts) g.lineTo(p.x, p.y);
  g.strokePath();
  const colors = [0xffd36b, 0xff8fc4, 0x8ff0d8, 0x9fd4ff];
  pts.forEach((p, i) => {
    if (i % 2 || i === 0 || i === 24) return;
    const c = colors[(i / 2) % 4];
    scene.glow(p.x, p.y + 12, 80, 80, c, 0.5, 4449);
    g.fillStyle(HEX.ink, 1);
    g.fillCircle(p.x, p.y + 12, 11);
    g.fillStyle(c, 1);
    g.fillCircle(p.x, p.y + 12, 8);
  });
}
