import * as Phaser from "phaser";
import { reportFailedLoads } from "../../kit/load";
import { coarsePointer, isTouchPointer } from "../../kit/touch";
import { PAD_FACE } from "../../kit/gamepad";
import { currentDevice } from "@/lib/input-device";
import type { GameHostContext, ResultTelemetry } from "@/games/types";
import { getAudio } from "@/lib/audio/engine";
import type { SoundRecipe } from "@/lib/audio/types";
import type { Locale } from "@/i18n/locales";
import { RACE_COPY, type FinaleCourse, type RaceCopy } from "../copy";
import type { CameraTuning, InputState } from "../input";
import type { FeatId, TrackRecord } from "../save";
import { RIVAL_PARAMS, cloneParams, type Params } from "../sim/params";
import { CAMPAIGN_COURSES, placeOf, RACE_SLOTS, slotDef } from "../sim/score";
import { FORM_RUNS, firstTargets, formPace, NEW_CART_PACE, NEW_TRACK_PACE, paceTargets, pickFitas, RECORD_PACE, rivalLimits, skillPace, type PaceSource } from "../sim/pick";
import { FRAME_AIR, FRAME_CRASH, FRAME_CROUCH, FRAME_PADDLE, InputRecorder, simulateLog, timeAtX, type RunFrames } from "../sim/replay";
import { RaceWorld, type WorldEvent } from "../sim/race";
import { RIVAL_RULES, type CartId } from "../sim/carts";
import { decodeTape, encodeTape, type RivalDef, type RivalSlot } from "../sim/tapes";
import { DownhillSim, DT, IDLE, STEP_HZ, type SimEvent, type SimStats } from "../sim/sim";
import type { Course, CourseId } from "../sim/course";
import { buildCourse } from "../sim/courses";
import { covers, heightAt } from "../sim/track";
import { EngineHum } from "../engineHum";
import { RaceMusic } from "../music";
import { boing, DOWNHILL_SFX, PADDLE, poseSound, rollGrain, windGrain } from "../sounds";
import { CartView } from "./cart";
import { featsIn } from "../goals";
import { ChallengeCues } from "./challenges";
import { CoachPlan, CoachView, coachButton, type CoachBeat } from "./coach";
import { WorldFx } from "./fx";
import { LeanSweep, leanGraphics, leanTree } from "./leanGraphics";
import { formatNumber } from "@/i18n/format";
import { H, Hud, STANDINGS_PANEL, W, formatSeconds, type EdgeTag, type HudButton, type Marker, type Pin, type RaceHud, type StandingRow, type TouchButton } from "./hud";
import { FULL_FRAME, type Frame, hudFrame } from "../layout";
import { DECK_THEME, PhoneDeck, type DeckState } from "./deck";
import { currentFrame, watchFrame } from "./frame";
import { ParallaxStrip } from "./parallax";
import { PhoneHud } from "./phoneHud";
import { portraitClamp, portraitSnap, portraitTarget, type PortraitHost } from "./portrait";
import { Ambient } from "./ambient";
import { ANTENA_FILES } from "./antena";
import { ARRAIA_FILES, NIGHT } from "./arraia";
import { CHRISTMAS_FILES, PLAZA_TREE, XMAS_BG } from "./christmas";
import { BACKDROP } from "./campinho";
import { paintSky, paintSun, SKIES } from "./sky";
import { FEIRA_FILES } from "./feira";
import { dressGaps } from "./props";
import { ARLINDO_FILES, SAMPLE_RES, sampleFiles } from "./sample";
import { LANE_OFFSETS, LANES, buildTerrain, zonesOf, type Chunk, type LipView, type ObstacleView, type SignView } from "./terrain";
import { RivalVoice } from "./voice";
import { CSS, HEX } from "@/games/kit/colors";
import { BALLOON_FONT, cartoonText, speechBalloon } from "../../kit/ui";
import { FIREWORK_COLORS, Fireworks } from "./fireworks";
import { TreeLights } from "./treeLights";

export type Ghost = { frames: RunFrames; time: number };

export type RaceForm = { best: number; recent: number[]; runs: number; ghost: Ghost | null; coach: number };

export type RaceFinish = {
  course: CourseId;
  cart: CartId;
  time: number;
  place: number;
  standings: { who: CartId; time: number; you: boolean }[];
  stats: SimStats;
  tape: string;
  picks: number[];
  previous: TrackRecord | null;
  insight: ResultTelemetry;
};

export type SceneBridge = {
  locale: Locale;
  fonts: { display: string; body: string };
  reducedMotion: boolean;
  params: Params;
  camera: CameraTuning;
  input: InputState;
  course: CourseId;
  cart: CartId;
  ghost: boolean;
  rivalDefs: readonly RivalDef[];
  form: RaceForm;
  skill: number | null;
  pennant: boolean;
  records: { load: (course: CourseId) => TrackRecord | null; save: (course: CourseId, record: TrackRecord) => void; win: (course: CourseId, cart: CartId) => void; won: (course: CourseId, cart: CartId) => boolean };
  onBeat: (course: CourseId, rival: CartId) => void;
  challenges: { open: (course: CourseId) => FeatId[]; earn: (course: CourseId, feat: FeatId) => void };
  onShow: (points: number) => void;
  onFinish: (finish: RaceFinish) => void;
  announce: (message: string) => void;
};

export const COURSE_FILES: Record<CourseId, [string, string, number?][]> = {
  arlindo: [...ARLINDO_FILES.map(([key, file]): [string, string] => [key, `arlindo/${file}`]), ...sampleFiles("arlindo")],
  feira: [...FEIRA_FILES.map(([key, file, scale]): [string, string, number?] => [key, `feira/${file}`, scale]), ...sampleFiles("feira")],
  antena: [...ANTENA_FILES.map(([key, file, scale]): [string, string, number?] => [key, `antena/${file}`, scale]), ...sampleFiles("antena")],
  arraia: ARRAIA_FILES.map(([key, file, scale]): [string, string, number?] => [key, `arraia/${file}`, scale]),
  christmas: CHRISTMAS_FILES.map(([key, file, scale]): [string, string, number?] => [key, `christmas/${file}`, scale]),
};

type Slot = RivalSlot;

type Rival = { id: CartId; slot: Slot; laneIndex: number; def: RivalDef; fita: number; name: string; frames: RunFrames; view: CartView; label: Phaser.GameObjects.Text; color: number; letter: string; alpha: number; ahead: boolean; pending: number; flash: number; prev: { x: number; y: number; angle: number }; crashStart: number; lane: number };


const RIVAL_COLORS: Record<CartId, number> = { deco: HEX.sun, lina: 0xf27aa8, bruno: 0x56c7a0, mila: 0xa98bef };
const SLOTS: readonly Slot[] = ["lina", "bruno", "mila"];
const SLOT_DEPTHS: Record<Slot, number> = { lina: 6, bruno: 5, mila: 4.15 };
const PLAYER_COLOR = 0xff7a1a;
const TIER_LIMITS = [800, 1400, 2000];
const TRAIL = 30;
const ZOOM_MIN_GROUND = 0.92;
const ZOOM_MIN_RIVAL = 1;
const ZOOM_MIN_AIR = 0.55;
const BIG_AIR = 1;
const PERFECT_HOLD = 0.5;
const EDGE_GAP = 64;
const FINISH_PULL = 0.92;
const FINISH_HOLD: Record<CourseId, number> = { arlindo: 2, feira: 2, antena: 2.4, arraia: 2.2, christmas: 2.4 };
const FINALE_COURSE = CAMPAIGN_COURSES[CAMPAIGN_COURSES.length - 1];
const isFinale = (id: CourseId): id is FinaleCourse => id === FINALE_COURSE || id === "christmas";
const XMAS_FINALE = { wide: 700, wideMs: 1200, tree: 1500, closeUp: 3000, host: 4300, line: 5600, result: 7500 };
const FINALE = { rockets: [900, 1250, 1600], closeUp: 2000, closeMs: 1400, host: 3400, hostHold: 1250, line: 4700, lineHold: 1800, result: 6600, skip: 1000 };
const CLOSE = { top: 150, maxZoom: 2.3, tallView: 700, room: 190, head: 250, side: 300, gap: 34, back: 265, host: 170, hostByPanel: 250 };
const LINE_FONT = { full: 40, tall: 14 };
const ROCKETS = [{ x: 0.2, y: 0.34 }, { x: 0.75, y: 0.12 }, { x: 0.5, y: 0.46 }];
const QUALITY = { tiers: 2, window: 2000, warmup: 1, minFps: 45, busyMs: 9, hitch: 250, sweep: 90 };
const CLOCK_STEPS = [4, 6, 6];
const TRAIL_BY_TIER = [TRAIL, 16, 0];
let sessionQuality = 0;

function tierOf(speed: number) {
  let t = 0;
  for (const limit of TIER_LIMITS) if (speed >= limit) t += 1;
  return t;
}

function stackEdges(edges: EdgeTag[], anchorY: number) {
  for (const side of ["left", "right"] as const) {
    const list = edges.filter((e) => e.side === side).sort((a, b) => a.y - b.y);
    if (list.length === 0) continue;
    const top = side === "left" ? 250 : 330;
    const bottom = Math.max(top + EDGE_GAP * (list.length - 1), side === "left" ? Math.min(860, anchorY - 40) : 860);
    for (let i = 1; i < list.length; i += 1) list[i].y = Math.max(list[i].y, list[i - 1].y + EDGE_GAP);
    const over = list[list.length - 1].y - bottom;
    if (over > 0) for (const e of list) e.y -= over;
    const under = top - list[0].y;
    if (under > 0) for (const e of list) e.y += under;
  }
}

function wrap(a: number) {
  let d = a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function lerpAngle(a: number, b: number, t: number) {
  return a + wrap(b - a) * t;
}

function damp(rate: number, dt: number) {
  return 1 - Math.exp(-rate * dt);
}

export class RaceScene extends Phaser.Scene {
  private bridge!: SceneBridge;
  private copy!: RaceCopy;
  private track!: Course;
  private sim!: DownhillSim;
  private recorder = new InputRecorder();
  private liveFrames: { x: number[]; y: number[]; angle: number[]; speed: number[]; flags: number[] } = { x: [], y: [], angle: [], speed: [], flags: [] };
  private worldLayer!: Phaser.GameObjects.Layer;
  private hudLayer!: Phaser.GameObjects.Layer;
  private fgLayer!: Phaser.GameObjects.Layer;
  private bgLayer!: Phaser.GameObjects.Layer;
  private worldCam!: Phaser.Cameras.Scene2D.Camera;
  private parallax: { strip: ParallaxStrip; factor: number; y: number; drift: number; fade: number }[] = [];
  private sampleFadeX = -Infinity;
  private landmarks: { img: Phaser.GameObjects.Image; base: number; factor: number; y: number; drift: number; light?: Phaser.GameObjects.Graphics }[] = [];
  private sun!: Phaser.GameObjects.Graphics;
  private fg: { sprite: Phaser.GameObjects.TileSprite; factor: number }[] = [];
  private chunks: Chunk[] = [];
  private visibleChunks = "";
  private obstacles: ObstacleView[] = [];
  private lipViews: LipView[] = [];
  private signs: SignView[] = [];
  private signsScaled = false;
  private cart!: CartView;
  private player: CartId = "deco";
  private gridSpan = { min: 0, max: 0 };
  private jumpLineTip = false;
  private ghostView!: CartView;
  private rivals: Rival[] = [];
  private fx!: WorldFx;
  private hud!: RaceHud;
  private phoneHud: PhoneHud | null = null;
  private deck: PhoneDeck | null = null;
  private frame: Frame = FULL_FRAME;
  private vw = W;
  private vh = H;
  private bgZoom = 1;
  private bgCam!: Phaser.Cameras.Scene2D.Camera;
  private uiCam!: Phaser.Cameras.Scene2D.Camera;
  private fgTint: Phaser.GameObjects.Rectangle | null = null;
  private latched = new Set<number>();
  private camOff = 0;
  private camCarry = 0;
  private overlay!: Phaser.GameObjects.Graphics;
  private trailG!: Phaser.GameObjects.Graphics;
  private trail: { x: number; y: number; a: number }[] = [];
  private phase: "countdown" | "race" | "done" = "countdown";
  private countdownT = 0;
  private countdownShown = -1;
  private goT = 0;
  private finishT = -1;
  private finishZoom = Infinity;
  private readonly edged = new Set<CartId>();
  private finished: RaceFinish | null = null;
  private finaleT = -1;
  private finaleBeat = 0;
  private finaleBeats: { at: number; run: () => void }[] = [];
  private finaleBoxes: Phaser.GameObjects.Container[] = [];
  private closeFrom: { x: number; y: number; zoom: number } | null = null;
  private closeTo = { x: 0, y: 0, zoom: 1 };
  private closeAt = { x: 0, y: 0 };
  private closeK = 0;
  private wide = false;
  private fireworks!: Fireworks;
  private treeLights!: TreeLights;
  private music!: RaceMusic;
  private shownShow = 0;
  private freeze = 0;
  private camRush = 0;
  private acc = 0;
  private prev = { x: 0, y: 0, angle: 0 };
  private dist = 0;
  private elapsed = 0;
  private raceTime = 0;
  private cam = { x: 0, y: 0, zoom: 1, shake: 0, dip: 0, dipVel: 0 };
  private trend = 0;
  private lastSpeed = 0;
  private lastTier = 0;
  private hum!: EngineHum;
  private rollT = 0;
  private windT = 0;
  private paddleT = 0;
  private spinT = 0;
  private charged = false;
  private touchActive = false;
  private pointerButtons = new Map<number, HudButton>();
  private pressed = new Set<TouchButton>();
  private jumpedThisRun = false;
  private spunThisFlight = false;
  private alignLessons = 0;
  private spinKey!: Phaser.GameObjects.Container;
  private spinKeyIcon!: Phaser.GameObjects.Image;
  private chargeKey!: Phaser.GameObjects.Container;
  private chargeCap!: Phaser.GameObjects.Container;
  private capText!: Phaser.GameObjects.Text;
  private capG!: Phaser.GameObjects.Graphics;
  private capLabel: "keys" | "pad" | "" = "";
  private chargeButton!: Phaser.GameObjects.Container;
  private ghostLabel!: Phaser.GameObjects.Text;
  private flightTip = false;
  private chargedFor = 0;
  private hitTips = 0;
  private record: TrackRecord | null = null;
  private sectionMarks: number[] = [];
  private nextSection = 0;
  private takeoffSpeed = 0;
  private playerFlash = 0;
  private predictedAir = 0;
  private rivalCache = new Map<string, RunFrames>();
  private camSpeed = 0;
  private world!: RaceWorld;
  private ambient!: Ambient;
  private voice!: RivalVoice;
  private rollCycle = new Map<ObstacleView, number>();
  private helmetOn = false;
  private surfaceTips = new Set<string>();
  private awningTips = 0;
  private bounceMissPending = false;
  private dustyOn = false;
  private wet = 0;
  private perfectShouts = 0;
  private perfectAt = -Infinity;
  private hitInStep = false;
  private cues!: ChallengeCues;
  private coachPlan: CoachPlan | null = null;
  private coachView!: CoachView;
  private lastCrash: string | null = null;
  private mishap: { kind: string; step: number } | null = null;
  private presses = 0;
  private crouchSteps = 0;
  private raceSteps = 0;
  private lastInput = IDLE;
  private quality = 0;
  private paceSource: PaceSource = "first";
  private fpsFrames = 0;
  private fpsMs = 0;
  private tierFrames = 0;
  private tierMs = 0;
  private tierBusy = 0;
  private stepAt = 0;
  private busy = 0;
  private frameCount = 0;
  private readonly leanSweep = new LeanSweep();

  get qualityTier() {
    return this.quality;
  }

  fpsAverage() {
    return this.fpsMs > 0 ? (this.fpsFrames * 1000) / this.fpsMs : 0;
  }

  constructor() {
    super("race");
  }

  preload() {
    const bridge = this.registry.get("bridge") as SceneBridge;
    for (const [key, file, scale] of COURSE_FILES[bridge.course]) this.load.svg(key, `/assets/downhill-derby/${file}.svg`, { scale: scale ?? SAMPLE_RES });
    reportFailedLoads(this, (this.registry.get("ctx") as GameHostContext).onError);
  }

  create() {
    this.bridge = this.registry.get("bridge") as SceneBridge;
    this.copy = RACE_COPY[this.bridge.locale];
    this.track = buildCourse(this.bridge.course);
    this.bgLayer = this.add.layer();
    this.worldLayer = this.add.layer();
    this.fgLayer = this.add.layer();
    this.hudLayer = this.add.layer();
    const bgCam = this.cameras.main;
    this.bgCam = bgCam;
    bgCam.setBackgroundColor("#8fd4f7");
    this.worldCam = this.cameras.add(0, 0, W, H);
    const uiCam = this.cameras.add(0, 0, W, H);
    this.uiCam = uiCam;
    bgCam.ignore([this.worldLayer, this.fgLayer, this.hudLayer]);
    this.worldCam.ignore([this.bgLayer, this.fgLayer, this.hudLayer]);
    uiCam.ignore([this.bgLayer, this.worldLayer]);
    this.frame = currentFrame(this);
    this.buildBackground();
    this.buildForeground();
    const terrain = buildTerrain(this, this.worldLayer, this.track, this.copy, this.bridge.fonts, true);
    this.chunks = terrain.chunks;
    this.obstacles = terrain.obstacles;
    const rolling = new Set<Phaser.GameObjects.GameObject>(this.obstacles.filter((o) => o.obstacle.roll).map((o) => o.view));
    for (const c of this.chunks) c.objects = c.objects.filter((obj) => !rolling.has(obj));
    this.lipViews = terrain.lips;
    this.signs = terrain.signs;
    this.ambient = new Ambient(terrain.builder, this.worldLayer, this.track, terrain.zones, this.copy);
    this.cues = new ChallengeCues(terrain.builder, this.worldLayer, this.track, this.copy, {
      shout: (text, color) => this.shout("challenge", text, { priority: 2, color, size: 48, life: 1.6 }),
      tag: (key, text, color) => this.hud.tag(key, text, color),
    });
    if (this.cues.sign) this.signs.push(this.cues.sign);
    this.voice = new RivalVoice(this, this.worldLayer, this.bridge.fonts.display);
    this.ambient.waiting(dressGaps(terrain.builder, terrain.zones, this.track));
    this.trailG = this.add.graphics();
    this.trailG.setDepth(8.5);
    this.worldLayer.add(this.trailG);
    this.player = this.bridge.cart;
    this.gridSpan = { min: this.track.start, max: this.track.start };
    SLOTS.forEach((slot, i) => {
      const def = slotDef(this.bridge.rivalDefs, slot, this.player);
      if (!def || def.fitas.length === 0) return;
      const id = def.id;
      const frames = this.framesFor(def, 0);
      const view = new CartView(this, this.worldLayer, id, { alpha: 1 });
      view.setDepth(SLOT_DEPTHS[slot]);
      const lane = LANES[slot];
      view.setFloor((x, near) => this.floorNear(x, near - lane) + lane);
      const name = this.copy.rivalNames[id];
      const label = this.add.text(0, 0, name.toUpperCase(), { fontFamily: this.bridge.fonts.display, fontSize: "30px", color: CSS.paper, stroke: CSS.ink, strokeThickness: 8 });
      label.setOrigin(0.5, 1).setDepth(8);
      this.worldLayer.add(label);
      view.label = label;
      this.gridSpan.min = Math.min(this.gridSpan.min, def.start);
      this.gridSpan.max = Math.max(this.gridSpan.max, def.start);
      this.rivals.push({ id, slot, laneIndex: i + 1, def, fita: 0, name, frames, view, label, color: RIVAL_COLORS[id], letter: name.charAt(0).toUpperCase(), alpha: 1, ahead: false, pending: 0, flash: 0, prev: { x: 0, y: 0, angle: 0 }, crashStart: -1, lane: LANES[slot] });
    });
    this.ghostView = new CartView(this, this.worldLayer, this.player, { ghost: true, alpha: 0.28 });
    this.ghostView.setDepth(3.6);
    this.ghostView.setVisible(false);
    this.ghostLabel = this.add.text(0, 0, this.copy.ghost.toUpperCase(), { fontFamily: this.bridge.fonts.display, fontSize: "24px", color: CSS.paper, stroke: CSS.ink, strokeThickness: 6 });
    this.ghostLabel.setOrigin(0.5, 1).setDepth(8).setAlpha(0.75).setVisible(false);
    this.worldLayer.add(this.ghostLabel);
    this.cart = new CartView(this, this.worldLayer, this.player);
    this.cart.setDepth(10);
    this.cart.setFloor((x, near) => this.floorNear(x, near));
    this.cart.setPennant(this.bridge.pennant);
    this.overlay = this.add.graphics();
    this.overlay.setDepth(9);
    this.worldLayer.add(this.overlay);
    this.capText = this.add.text(0, 2, "", { fontFamily: this.bridge.fonts.display, fontSize: "22px", color: CSS.ink }).setOrigin(0.5);
    this.capG = this.add.graphics();
    this.chargeCap = this.add.container(0, 0, [this.capG, this.capText]);
    this.drawCap("keys");
    const buttonG = this.add.graphics();
    buttonG.fillStyle(HEX.sun, 1).fillCircle(0, 0, 16);
    buttonG.lineStyle(3, HEX.ink, 1).strokeCircle(0, 0, 16);
    this.chargeButton = this.add.container(0, 0, [buttonG, this.add.image(0, 0, "dd-ico-jump").setDisplaySize(22, 22)]);
    this.chargeKey = this.add.container(0, 0, [this.chargeCap, this.chargeButton]).setDepth(9.05).setVisible(false);
    this.worldLayer.add(this.chargeKey);
    this.spinKeyIcon = this.add.image(0, 0, "dd-ico-key-right").setDisplaySize(42, 42);
    this.spinKey = this.add.container(0, 0, [this.add.rectangle(0, 0, 70, 48, HEX.paper), this.spinKeyIcon]);
    this.spinKey.setDepth(9.1).setVisible(false);
    this.worldLayer.add(this.spinKey);
    this.fx = new WorldFx(this, this.worldLayer);
    this.fireworks = new Fireworks(this, this.worldLayer, -7.5, () => this.sfx(DOWNHILL_SFX.burst, 0.9));
    this.treeLights = new TreeLights(this, this.worldLayer, -6.5, () => this.sfx(DOWNHILL_SFX.star, 0.9));
    this.coachView = new CoachView(this, this.hudLayer, this.copy.coach, this.bridge.fonts);
    this.touchActive = coarsePointer();
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => this.pointerDown(p));
    this.input.on("pointermove", (p: Phaser.Input.Pointer) => this.pointerMove(p));
    this.input.on("pointerup", (p: Phaser.Input.Pointer) => this.pointerUp(p));
    this.input.on("pointerupoutside", (p: Phaser.Input.Pointer) => this.pointerUp(p));
    this.music = new RaceMusic();
    this.hum = new EngineHum();
    const preStep = () => {
      this.stepAt = performance.now();
    };
    const postRender = () => {
      this.busy = performance.now() - this.stepAt;
    };
    const unhook = () => {
      this.game.events.off(Phaser.Core.Events.PRE_STEP, preStep);
      this.game.events.off(Phaser.Core.Events.POST_RENDER, postRender);
    };
    this.game.events.on(Phaser.Core.Events.PRE_STEP, preStep);
    this.game.events.on(Phaser.Core.Events.POST_RENDER, postRender);
    this.events.on(Phaser.Scenes.Events.SHUTDOWN, () => {
      unhook();
      this.input.removeAllListeners();
      this.fireworks.destroy();
      this.treeLights.destroy();
      this.music.destroy();
      this.hum.destroy();
    });
    this.events.on(Phaser.Scenes.Events.DESTROY, () => {
      unhook();
      this.music.destroy();
      this.hum.destroy();
    });
    this.events.on(Phaser.Scenes.Events.PAUSE, () => {
      this.hum.silence();
      this.music.hold();
    });
    this.events.on(Phaser.Scenes.Events.RESUME, () => {
      this.releaseInput();
      this.music.release();
    });
    watchFrame(this, (frame) => this.applyFrame(frame));
    leanTree(this.children.list);
    this.restartRace();
  }

  private setQuality(tier: number) {
    this.quality = Math.min(QUALITY.tiers, tier);
    sessionQuality = Math.max(sessionQuality, this.quality);
    this.fx.setTier(this.quality);
    if (this.trail.length > TRAIL_BY_TIER[this.quality]) this.trail.splice(0, this.trail.length - TRAIL_BY_TIER[this.quality]);
  }

  private watchQuality(deltaMs: number) {
    if (this.phase !== "race" || deltaMs <= 0 || deltaMs >= QUALITY.hitch) return;
    this.fpsFrames += 1;
    this.fpsMs += deltaMs;
    if (this.quality >= QUALITY.tiers || this.raceTime < QUALITY.warmup || this.sim.finished || this.finaleT >= 0 || this.closeFrom) return;
    this.tierFrames += 1;
    this.tierMs += deltaMs;
    this.tierBusy += this.busy;
    if (this.tierMs < QUALITY.window) return;
    const fps = (this.tierFrames * 1000) / this.tierMs;
    const busy = this.tierBusy / this.tierFrames;
    this.tierFrames = 0;
    this.tierMs = 0;
    this.tierBusy = 0;
    if (fps < QUALITY.minFps && busy > QUALITY.busyMs) this.setQuality(this.quality + 1);
  }

  private tipFor(key: "align" | "awnings" | "loop" | "jumpLine" | "flip") {
    const tips = this.copy.tips;
    if (this.touchActive) return tips[`${key}Touch`];
    return currentDevice() === "pad" ? tips[`${key}Pad`] : tips[key];
  }

  private drawCap(mode: "keys" | "pad") {
    this.capLabel = mode;
    const capG = this.capG.clear();
    if (mode === "pad") {
      const face = PAD_FACE.south;
      this.capText.setText(face.label);
      capG.fillStyle(HEX.ink, 1).fillCircle(3, 5, 21);
      capG.fillStyle(face.fill, 1).fillCircle(0, 0, 21);
      capG.fillStyle(0xffffff, 0.4).fillEllipse(-3, -10, 20, 7);
      capG.lineStyle(4, HEX.ink, 1).strokeCircle(0, 0, 21);
      this.chargeCap.setX(30 + 12 + 21);
      return;
    }
    this.capText.setText(this.copy.coach.space);
    const capW = Math.max(42, Math.ceil(this.capText.width) + 30);
    const capH = 42;
    capG.fillStyle(HEX.ink, 1).fillRoundedRect(-capW / 2 + 3, -capH / 2 + 5, capW, capH, 11);
    capG.fillStyle(HEX.paper, 1).fillRoundedRect(-capW / 2, -capH / 2, capW, capH, 11);
    capG.fillStyle(0xffffff, 0.5).fillRoundedRect(-capW / 2 + 7, -capH / 2 + 5, capW - 14, 4, 2);
    capG.lineStyle(4, HEX.ink, 1).strokeRoundedRect(-capW / 2, -capH / 2, capW, capH, 11);
    this.chargeCap.setX(30 + 12 + capW / 2);
  }

  private buildHud() {
    this.hud?.destroy();
    this.deck?.destroy();
    this.phoneHud = null;
    this.deck = null;
    this.pressed.clear();
    this.pointerButtons.clear();
    this.latched.clear();
    const input = this.bridge.input;
    input.releaseSource("touch");
    if (this.phone) {
      const c = this.copy;
      this.deck = new PhoneDeck(this, this.hudLayer, this.frame, { spin: c.touch.spin, crouch: c.touch.crouch, jump: c.touch.jump, kmh: c.kmh, tiers: c.tiers }, this.bridge.fonts, this.bridge.locale, DECK_THEME[this.track.id], (s: DeckState) => {
        input.setLeft(s.left, "touch");
        input.setRight(s.right, "touch");
        input.setDown(s.crouch, "touch");
        input.setSpace(s.jump, "touch");
      }, () => input.tapSpace("touch"));
      this.phoneHud = new PhoneHud(this, this.hudLayer, this.copy, this.bridge.locale, this.bridge.fonts, hudFrame(this.frame), this.deck);
      this.hud = this.phoneHud;
    } else this.hud = new Hud(this, this.hudLayer, this.copy, this.bridge.locale, this.bridge.fonts);
    this.hud.setTouch(this.touchActive);
  }

  private get phone() {
    return this.frame.kind !== "full";
  }

  private applyFrame(frame: Frame) {
    const kind = this.hud ? this.frame.kind : null;
    this.frame = frame;
    this.vw = frame.view.w;
    this.vh = frame.view.h;
    const tall = frame.kind === "tall";
    this.bgZoom = tall ? this.vh / H : 1;
    const { x: ox, y: oy } = frame.view;
    this.bgCam.setViewport(ox, oy, this.vw, this.vh).setZoom(this.bgZoom).centerOn(W / 2, H / 2);
    this.worldCam.setViewport(ox, oy, this.vw, this.vh);
    this.uiCam.setViewport(0, 0, frame.width, frame.height).setScroll(-ox, -oy);
    const zb = this.bgZoom;
    const [posts, grass] = this.fg;
    posts.sprite.setScale(zb).setSize(this.vw / zb, 300).setPosition(0, this.vh - 300 * zb);
    grass.sprite.setScale(zb).setSize(this.vw / zb, 110).setPosition(0, this.vh - 96 * zb);
    this.fgTint?.setSize(this.vw, this.vh);
    if (kind !== frame.kind || !this.hud) {
      const lineup = this.phase === "countdown" && !!this.hud;
      this.buildHud();
      if (lineup) this.showLineup();
      if (this.phase === "countdown" && this.countdownShown > 0) this.hud.countdown(String(this.countdownShown));
    } else {
      this.deck?.layout(frame);
      this.phoneHud?.layout(hudFrame(frame));
    }
    if (this.sim) {
      if (this.phase === "countdown") this.snapCamera();
      else this.applyCamera();
    }
  }

  private framesFor(def: RivalDef, index: number) {
    const key = `${def.id}:${def.slot ?? ""}:${index}`;
    let frames = this.rivalCache.get(key);
    if (!frames) {
      frames = simulateLog(this.track, cloneParams(RIVAL_PARAMS), decodeTape(def.fitas[index].tape), STEP_HZ * 2, STEP_HZ * 240, def.start, def.id, RIVAL_RULES[def.id]);
      this.rivalCache.set(key, frames);
    }
    return frames;
  }

  private pickRivals() {
    const id = this.track.id;
    const form = this.bridge.form;
    const record = form.recent.length > 0 ? null : this.bridge.records.load(this.track.id);
    const skill = this.bridge.skill;
    this.paceSource = form.recent.length > 0 ? "form" : record ? "record" : skill !== null ? "skill" : "first";
    const pace = form.recent.length > 0 ? formPace(form.recent) : record ? record.time * (this.bridge.records.won(id, this.player) ? RECORD_PACE : NEW_CART_PACE) : skill !== null ? skillPace(skill, id, this.player) * NEW_TRACK_PACE : null;
    const lina = this.rivals.find((r) => r.slot === "lina");
    const bruno = this.rivals.find((r) => r.slot === "bruno");
    const mila = this.rivals.find((r) => r.slot === "mila");
    if (!lina || !bruno || !mila) return;
    const targets = pace === null ? firstTargets(id, this.player) : paceTargets(pace, id, this.player);
    const picks = pickFitas(id, this.player, { lina: lina.def.fitas, bruno: bruno.def.fitas, mila: mila.def.fitas }, targets, rivalLimits(id, this.player));
    for (const r of this.rivals) {
      const index = picks[r.slot];
      if (index !== r.fita) {
        r.fita = index;
        r.frames = this.framesFor(r.def, index);
      }
    }
  }

  private texture(key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) {
    const g = this.add.graphics();
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  }

  private buildBackground() {
    this.texture("dd-clouds", 1400, 260, (g) => {
      g.fillStyle(0xffffff, 0.9);
      for (const [x, y, s] of [
        [120, 120, 1],
        [620, 70, 0.8],
        [1060, 150, 1.2],
      ]) {
        g.fillCircle(x, y, 46 * s);
        g.fillCircle(x + 55 * s, y - 18 * s, 56 * s);
        g.fillCircle(x + 120 * s, y, 44 * s);
        g.fillRoundedRect(x - 30 * s, y, 180 * s, 40 * s, 20 * s);
      }
    });
    this.texture("dd-far", 1024, 420, (g) => {
      g.fillStyle(0xb5e2c6, 1);
      g.beginPath();
      g.moveTo(0, 420);
      for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 170 + Math.sin((x / 1024) * Math.PI * 4) * 46 + Math.sin((x / 1024) * Math.PI * 2) * 30);
      g.lineTo(1024, 420);
      g.closePath();
      g.fillPath();
      g.fillStyle(0x92cfae, 1);
      g.fillRect(700, 60, 14, 140);
      g.fillRect(780, 60, 14, 140);
      g.fillRoundedRect(680, 20, 134, 66, 18);
      g.fillRect(744, -40, 8, 70);
    });
    this.texture("dd-mid", 1062, 360, (g) => {
      const tones = [0xcdbff0, 0xbcaee6, 0xd8cdf4];
      for (let i = 0; i < 9; i += 1) {
        const x = i * 118;
        const h = 120 + ((i * 53) % 90);
        g.fillStyle(tones[i % 3], 1);
        g.fillRect(x, 360 - h, 104, h);
        g.fillTriangle(x - 10, 360 - h, x + 114, 360 - h, x + 52, 360 - h - 56);
        g.fillStyle(0xeee8fb, 1);
        g.fillRect(x + 20, 360 - h + 30, 24, 24);
        g.fillRect(x + 60, 360 - h + 30, 24, 24);
      }
    });
    this.texture("dd-near", 1600, 300, (g) => {
      const tones = [0xa594d8, 0x9583cc, 0xb2a3e0];
      for (let i = 0; i < 8; i += 1) {
        const x = i * 200 + (i % 2) * 30;
        const h = 150 + ((i * 71) % 110);
        g.fillStyle(tones[i % 3], 1);
        g.fillRect(x, 300 - h, 150, h);
        g.fillTriangle(x - 14, 300 - h, x + 164, 300 - h, x + 75, 300 - h - 70);
        g.fillStyle(0xd9d0f5, 1);
        g.fillRect(x + 26, 300 - h + 40, 34, 34);
        g.fillRect(x + 90, 300 - h + 40, 34, 34);
      }
      g.fillStyle(0x7d6bb8, 1);
      for (let x = 0; x < 1600; x += 400) g.fillCircle(x + 330, 210, 70);
    });
    const sky = SKIES[this.track.id];
    const backdrop = paintSky(this, sky);
    if (backdrop) this.bgLayer.add(backdrop);
    this.sun = paintSun(this, sky.sun);
    this.bgLayer.add(this.sun);
    const sample = true;
    this.sampleFadeX = Infinity;
    const hill = this.track.id === "antena";
    const town = this.track.id === "feira";
    const home = this.track.id === "arlindo";
    const night = this.track.id === "arraia";
    const xmas = this.track.id === "christmas";
    const lit = (key: string, factor: number, y: number, h: number, drift: number): [string, number, number, number, number, number][] => [[key, factor, y, h, drift, 3]];
    const layers: [string, number, number, number, number, number][] = [
      ["dd-clouds", 0.015, 40, 260, 0.15, 0],
      ["dd-far", 0.05, 250, 420, 0.4, sample ? -1 : 0],
      [hill ? BACKDROP.city : home ? "r-bg-bairro" : night ? NIGHT.far : xmas ? XMAS_BG.far : "s-bg-morro", 0.06, 200, 420, 0.42, 1],
      ...(hill ? [[BACKDROP.cityLights, 0.06, 200, 420, 0.42, 2] as [string, number, number, number, number, number]] : []),
      ...(night ? lit(NIGHT.farLights, 0.06, 200, 420, 0.42) : []),
      ...(xmas ? lit(XMAS_BG.farLights, 0.06, 200, 420, 0.42) : []),
      ["dd-mid", 0.14, 330, 380, 0.6, sample ? -1 : 0],
      [hill ? BACKDROP.hill : town ? "f-bg-centro" : home ? "r-bg-quintais" : night ? NIGHT.mid : xmas ? XMAS_BG.mid : "s-bg-telhados", 0.22, 400, 360, 0.7, 1],
      ...(hill ? [[BACKDROP.hillLights, 0.22, 400, 360, 0.7, 2] as [string, number, number, number, number, number]] : []),
      ...(night ? lit(NIGHT.midLights, 0.22, 400, 360, 0.7) : []),
      ...(xmas ? lit(XMAS_BG.midLights, 0.22, 400, 360, 0.7) : []),
      ["dd-near", 0.32, 420, 300, 0.8, sample ? -1 : 0],
    ];
    for (const [key, factor, y, , drift, fade] of layers) {
      if (fade >= 1 && !sample) continue;
      const strip = new ParallaxStrip(this, this.bgLayer, key, W, y, /^[safrjx]-/.test(key) ? 1 / SAMPLE_RES : 1);
      const tint = fade >= 2 ? undefined : key === "dd-clouds" ? sky.clouds : sky.layers;
      if (tint !== undefined) strip.setTint(tint);
      this.parallax.push({ strip, factor, y, drift, fade });
      if (key === "dd-mid") this.buildLandmarks();
    }
  }

  private buildLandmarks() {
    const wall = 0xa898dc;
    const dark = 0x8f7fc8;
    const glow = 0xeee8fb;
    this.texture("dd-lm-church", 300, 470, (g) => {
      g.fillStyle(wall, 1);
      g.fillRect(20, 250, 260, 220);
      g.fillTriangle(0, 252, 300, 252, 150, 170);
      g.fillRect(105, 70, 90, 190);
      g.fillTriangle(95, 72, 205, 72, 150, 0);
      g.fillStyle(dark, 1);
      g.fillRect(146, 6, 8, 40);
      g.fillRect(134, 18, 32, 8);
      g.fillStyle(glow, 1);
      g.fillCircle(150, 120, 22);
      g.fillStyle(dark, 1);
      g.fillRect(148, 104, 4, 18);
      g.fillRect(150, 118, 12, 4);
      g.fillStyle(glow, 1);
      g.fillRoundedRect(128, 390, 44, 80, { tl: 22, tr: 22, bl: 0, br: 0 });
      for (const x of [56, 214]) g.fillRoundedRect(x, 300, 30, 54, { tl: 15, tr: 15, bl: 0, br: 0 });
    });
    this.texture("dd-lm-crane", 520, 470, (g) => {
      g.fillStyle(dark, 1);
      g.fillRect(150, 70, 34, 400);
      g.fillRect(0, 60, 520, 22);
      g.fillRect(150, 30, 34, 40);
      g.fillRect(40, 82, 70, 46);
      g.lineStyle(4, dark, 1);
      for (let y = 90; y < 470; y += 40) {
        g.beginPath();
        g.moveTo(150, y);
        g.lineTo(184, y + 40);
        g.strokePath();
      }
      g.beginPath();
      g.moveTo(167, 30);
      g.lineTo(470, 64);
      g.strokePath();
      g.beginPath();
      g.moveTo(420, 82);
      g.lineTo(420, 250);
      g.strokePath();
      g.fillRect(396, 250, 48, 30);
    });
    this.texture("dd-lm-tower", 260, 560, (g) => {
      g.fillStyle(dark, 1);
      g.fillTriangle(30, 560, 230, 560, 130, 60);
      g.fillStyle(0xb9acec, 1);
      g.fillTriangle(70, 540, 190, 540, 130, 160);
      g.lineStyle(5, dark, 1);
      for (let y = 200; y < 540; y += 60) {
        const half = ((y - 60) / 500) * 100;
        g.beginPath();
        g.moveTo(130 - half, y);
        g.lineTo(130 + half * 0.7, y + 60);
        g.strokePath();
      }
      g.fillStyle(dark, 1);
      g.fillRect(126, 0, 8, 70);
      g.fillRoundedRect(70, 250, 120, 60, 14);
      g.fillStyle(glow, 1);
      g.fillRoundedRect(78, 258, 104, 44, 10);
      g.fillStyle(dark, 1);
      for (const [dx, w] of [[92, 14], [114, 30], [150, 14]]) g.fillRect(dx, 266, w, 28);
    });
    if (this.track.id === "christmas") {
      const bulbs = [0xff5a4e, 0xffd23f, 0x4fd18b, 0x5fb4ff, 0xff8fd0, 0xfff6d8];
      this.texture("dd-lm-xtree", 440, 640, (g) => {
        g.fillStyle(0x6f6aa8, 1);
        g.fillTriangle(30, 600, 410, 600, 220, 90);
        g.fillStyle(0x8f7fc8, 1);
        g.fillRect(205, 600, 30, 40);
        let n = 0;
        for (let row = 0; row < 16; row += 1) {
          const t = (row + 1) / 16;
          const y = 90 + t * 510;
          const half = t * 190;
          const count = Math.max(2, Math.round(half / 16));
          for (let k = 0; k <= count; k += 1) {
            const x = 220 - half + (2 * half * k) / count;
            const c = bulbs[(n + row) % bulbs.length];
            g.fillStyle(c, 0.35);
            g.fillCircle(x, y, 9);
            g.fillStyle(c, 1);
            g.fillCircle(x, y, 4.5);
            n += 1;
          }
        }
        g.fillStyle(0xfff2b0, 0.35);
        g.fillCircle(220, 70, 52);
        const star: Phaser.Math.Vector2[] = [];
        for (let i = 0; i < 10; i += 1) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const r = i % 2 === 0 ? 46 : 20;
          star.push(new Phaser.Math.Vector2(220 + Math.cos(a) * r, 70 + Math.sin(a) * r));
        }
        g.fillStyle(0xffd23f, 1);
        g.fillPoints(star, true);
      });
      this.texture("dd-lm-xtower", 260, 640, (g) => {
        g.fillStyle(dark, 1);
        g.fillTriangle(30, 640, 230, 640, 130, 140);
        g.fillStyle(0xb9acec, 1);
        g.fillTriangle(70, 620, 190, 620, 130, 240);
        g.lineStyle(5, dark, 1);
        for (let y = 280; y < 620; y += 60) {
          const half = ((y - 140) / 500) * 100;
          g.beginPath();
          g.moveTo(130 - half, y);
          g.lineTo(130 + half * 0.7, y + 60);
          g.strokePath();
        }
        g.fillStyle(dark, 1);
        g.fillRect(126, 80, 8, 70);
        g.fillRoundedRect(70, 330, 120, 60, 14);
        g.fillStyle(glow, 1);
        g.fillRoundedRect(78, 338, 104, 44, 10);
        g.fillStyle(dark, 1);
        for (const [dx, w] of [[92, 14], [114, 30], [150, 14]]) g.fillRect(dx, 346, w, 28);
        let n = 0;
        for (const side of [-1, 1]) {
          for (let k = 0; k < 14; k += 1) {
            const t = k / 13;
            const x = 130 + side * (6 + t * 108);
            const y = 150 + t * 486;
            const c = bulbs[(n += 1) % bulbs.length];
            g.fillStyle(c, 0.35);
            g.fillCircle(x, y, 9);
            g.fillStyle(c, 1);
            g.fillCircle(x, y, 4.5);
          }
        }
        g.fillStyle(0xfff2b0, 0.35);
        g.fillCircle(130, 62, 46);
        const star: Phaser.Math.Vector2[] = [];
        for (let i = 0; i < 10; i += 1) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const r = i % 2 === 0 ? 40 : 17;
          star.push(new Phaser.Math.Vector2(130 + Math.cos(a) * r, 62 + Math.sin(a) * r));
        }
        g.fillStyle(0xffd23f, 1);
        g.fillPoints(star, true);
      });
    }
    const zones = zonesOf(this.track);
    const at = (key: string) => {
      const z = zones.find((q) => q.key === key);
      return z ? (z.x0 + z.x1) / 2 : null;
    };
    const factor = 0.14;
    const items: [string, number, number][] =
      this.track.set?.kind === "antena"
        ? [["dd-lm-crane", this.track.set.works.x0 + 2500, 0.9]]
        : this.track.set?.kind === "feira"
        ? [["dd-lm-tower", this.track.start + 14000, 1.05]]
        : this.track.id === "arlindo"
        ? [["dd-lm-tower", this.track.finish - 4000, 0.62]]
        : this.track.set?.kind === "arraia"
        ? [["dd-lm-tower", this.track.start + 30000, 0.52]]
        : this.track.set?.kind === "christmas"
        ? [["dd-lm-xtower", this.track.start + 9000, 0.6], ["dd-lm-xtree", this.track.finish - 7000, 0.8]]
        : [
            ["dd-lm-church", (at("street") ?? 0) + 1500, 0.95],
            ["dd-lm-crane", at("works") ?? 0, 1],
            ["dd-lm-tower", (at("final") ?? 0) + 2000, 1.05],
          ];
    for (const [key, x, scale] of items) {
      const img = this.add.image(0, 0, key).setOrigin(0.5, 1).setScale(scale);
      this.bgLayer.add(img);
      const entry: (typeof this.landmarks)[number] = { img, base: W / 2 + x * factor, factor, y: 640, drift: 0.6 };
      if (key === "dd-lm-tower") {
        const light = this.add.graphics();
        light.fillStyle(HEX.tomato, 1);
        light.fillCircle(0, 0, 12);
        this.bgLayer.add(light);
        entry.light = light;
      }
      this.landmarks.push(entry);
    }
  }

  private buildForeground() {
    this.texture("dd-fg-grass", 1400, 110, (g) => {
      g.fillStyle(0x3f8f4a, 1);
      g.fillRect(0, 70, 1400, 40);
      for (let x = 0; x < 1400; x += 34) {
        const h = 26 + ((x * 7) % 30);
        g.fillTriangle(x, 72, x + 22, 72, x + 10, 72 - h);
      }
      g.fillStyle(0x2f6f3a, 1);
      for (let x = 60; x < 1400; x += 460) {
        g.fillCircle(x, 70, 52);
        g.fillCircle(x + 54, 78, 40);
        g.fillCircle(x - 46, 82, 36);
      }
    });
    this.texture("dd-fg-posts", 1900, 300, (g) => {
      g.fillStyle(HEX.ink, 1);
      for (const x of [300, 1300]) {
        g.fillRoundedRect(x, 0, 30, 300, 8);
        g.fillCircle(x + 15, 6, 22);
      }
    });
    const posts = this.add.tileSprite(0, H - 300, W, 300, "dd-fg-posts").setOrigin(0, 0).setAlpha(0.3);
    const grass = this.add.tileSprite(0, H - 96, W, 110, "dd-fg-grass").setOrigin(0, 0);
    this.fgLayer.add([posts, grass]);
    const sky = SKIES[this.track.id];
    if (sky.grass !== undefined) grass.setTint(sky.grass);
    if (sky.wash) {
      this.fgTint = this.add.rectangle(0, 0, W, H, sky.wash.color, sky.wash.alpha).setOrigin(0, 0);
      this.fgLayer.add(this.fgTint);
    }
    this.fg.push({ sprite: posts, factor: 1.9 }, { sprite: grass, factor: 1.45 });
  }

  restartRace() {
    this.bounceMissPending = false;
    this.fpsFrames = 0;
    this.fpsMs = 0;
    this.tierFrames = 0;
    this.tierMs = 0;
    this.tierBusy = 0;
    this.setQuality(sessionQuality);
    this.music.stop();
    this.hum.start();
    this.pickRivals();
    this.world = new RaceWorld(this.track, this.bridge.params, this.rivals.map((r) => r.frames), this.player);
    this.sim = this.world.player;
    for (const r of this.rivals) {
      r.prev = { x: r.frames.x[0], y: r.frames.y[0], angle: r.frames.angle[0] };
      r.crashStart = -1;
      r.view.setHold(null);
    }
    this.cart.setHold(null);
    this.cart.setPose(0);
    this.cart.setPennant(this.bridge.pennant);
    this.cart.setHelmet(false);
    this.cart.setDusty(false);
    this.helmetOn = false;
    this.dustyOn = false;
    this.wet = 0;
    this.perfectShouts = 0;
    this.perfectAt = -Infinity;
    this.rollCycle.clear();
    this.ambient.reset();
    this.voice.clear();
    this.showLineup();
    this.recorder = new InputRecorder();
    this.record = this.bridge.records.load(this.track.id);
    const form = this.bridge.form;
    if (form.coach < 0) form.coach = this.record ? 0 : this.track.id === "arlindo" ? 2 : 1;
    this.cues.begin(this.bridge.challenges.open(this.track.id), form.runs);
    this.coachPlan = form.coach > 0 ? new CoachPlan(this.track, form.coach === 2 && this.track.id === "arlindo") : null;
    this.sectionMarks = [];
    this.nextSection = 0;
    while (this.nextSection < this.track.sections.length && this.track.sections[this.nextSection].x <= this.track.start) {
      this.sectionMarks.push(0);
      this.nextSection += 1;
    }
    this.liveFrames = { x: [], y: [], angle: [], speed: [], flags: [] };
    this.pushLiveFrame();
    this.prev = { x: this.sim.x, y: this.sim.y, angle: this.sim.angle };
    this.phase = "countdown";
    this.countdownT = 1.25;
    this.countdownShown = -1;
    this.goT = 0;
    this.finishT = -1;
    this.finishZoom = Infinity;
    this.finished = null;
    this.stopFinale();
    this.shownShow = 0;
    this.bridge.onShow(0);
    this.acc = 0;
    this.dist = 0;
    this.raceTime = 0;
    this.trend = 0;
    this.lastSpeed = 0;
    this.lastTier = 0;
    this.jumpedThisRun = false;
    this.spunThisFlight = false;
    this.lastCrash = null;
    this.mishap = null;
    this.presses = 0;
    this.crouchSteps = 0;
    this.raceSteps = 0;
    this.lastInput = IDLE;
    this.freeze = 0;
    this.camRush = 0;
    this.charged = false;
    this.trail = [];
    for (const r of this.rivals) {
      r.ahead = false;
      r.pending = 0;
      r.flash = 0;
    }
    this.input.setDefaultCursor("default");
    this.hud.clearPopups();
    this.hud.countdown(null);
    this.hud.resetHint();
    this.fx.clear();
    this.bridge.input.discardEdges();
    for (const o of this.obstacles) {
      o.hit = false;
      o.view.setPosition(o.obstacle.x, heightAt(this.track.surfaces[o.obstacle.surface], o.obstacle.x) + LANE_OFFSETS[o.lane]);
      o.view.setRotation(0);
      o.view.setAlpha(1);
      o.view.setScale(o.lane > 0 ? 0.96 : 1);
      o.view.setVisible(true);
    }
    this.snapCamera();
  }

  private showLineup() {
    const lineup = [{ who: this.player as string, name: this.copy.youAre(this.copy.rivalNames[this.player]), cart: this.copy.carts[this.player], color: PLAYER_COLOR }];
    for (const r of this.rivals) lineup.push({ who: r.id, name: this.copy.rivalNames[r.id], cart: this.copy.carts[r.id], color: r.color });
    this.hud.showLineup(lineup);
  }

  matches(course: CourseId, cart: CartId) {
    return this.track?.id === course && this.player === cart;
  }

  settleFinish() {
    if (this.finishT <= 0 || !this.finished) return;
    this.finishT = -1;
    this.bridge.onFinish(this.finished);
  }

  releaseInput() {
    this.bridge.input.releaseAll();
    this.pressed.clear();
    this.pointerButtons.clear();
    this.latched.clear();
    this.hud.setPressed(this.pressed);
    this.deck?.release();
  }

  private pointerDown(p: Phaser.Input.Pointer) {
    if (this.finaleT >= FINALE.skip) {
      this.skipFinale();
      return;
    }
    if (isTouchPointer(p) && !this.touchActive) {
      this.touchActive = true;
      this.hud.setTouch(true);
    }
    const id = this.hud.hitTest(p.x, p.y);
    if (!id) return;
    this.pressButton(id, true, p.id);
  }

  private pointerMove(p: Phaser.Input.Pointer) {
    const id = this.pointerButtons.get(p.id);
    if (!id || !p.isDown) return;
    const over = this.hud.hitTest(p.x, p.y, 1);
    if (!over || over === id) return;
    if ((id === "jump" || over === "jump") && id !== "crouch" && over !== "crouch") return;
    if (over === "crouch") this.latched.add(p.id);
    this.pointerButtons.set(p.id, over);
    this.syncPointers();
  }

  private pointerUp(p: Phaser.Input.Pointer) {
    const id = this.pointerButtons.get(p.id);
    if (!id) return;
    this.pointerButtons.delete(p.id);
    this.latched.delete(p.id);
    this.pressButton(id, false, p.id);
  }

  private syncPointers() {
    const input = this.bridge.input;
    const held = new Set<HudButton>(this.pointerButtons.values());
    const crouch = held.has("crouch") || this.latched.size > 0;
    this.pressed = new Set([...held].filter((b) => b !== "crouch"));
    if (crouch) this.pressed.add("crouch");
    this.hud.setPressed(this.pressed);
    input.setLeft(held.has("left"), "touch");
    input.setRight(held.has("right"), "touch");
    input.setDown(crouch, "touch");
    input.setSpace(held.has("jump"), "touch");
  }

  private pressButton(id: HudButton, on: boolean, pointer: number) {
    const again = on && id === "jump" && [...this.pointerButtons.values()].includes("jump");
    if (on) this.pointerButtons.set(pointer, id);
    if (on && id === "crouch") this.latched.add(pointer);
    this.syncPointers();
    if (again) this.bridge.input.tapSpace("touch");
  }


  private portraitHost(land: ReturnType<DownhillSim["predictLanding"]> = null): PortraitHost {
    return {
      frame: this.frame,
      hudBottom: this.phoneHud?.hudBottom ?? 0,
      bottomInset: this.phoneHud?.bottomInset ?? 0,
      phase: this.phase,
      sim: this.sim,
      gravity: this.bridge.params.gravity,
      camSpeed: this.camSpeed,
      predictedAir: this.predictedAir,
      grid: this.gridSpan,
      awning: !!land && this.track.surfaces[land.surface].kind === "awning",
      rivals: this.phase === "race" ? this.world.rivals.map((t) => this.world.sample(t, "x")) : [],
      groundBelow: (x) => this.groundBelow(x),
      signBottom: (x0, x1) => this.signBottom(x0, x1),
      interest: (x, reach) => this.nextInterest(x, reach),
    };
  }

  private snapCamera() {
    if (this.frame.kind === "tall") {
      this.camSpeed = 0;
      const t = portraitSnap(this.portraitHost(), this.sim.x, this.sim.y);
      this.cam.x = t.x;
      this.camOff = t.x - this.sim.x;
      this.camCarry = this.sim.y;
      this.cam.y = t.y;
      this.cam.zoom = t.zoom;
      this.cam.dip = 0;
      this.cam.dipVel = 0;
      this.applyCamera();
      return;
    }
    this.camSpeed = 0;
    this.cam.zoom = Math.min(this.bridge.camera.zoomSlow, W / (this.gridSpan.max - this.gridSpan.min + 680));
    this.cam.x = (this.gridSpan.max + 260 + this.gridSpan.min - 220) / 2;
    this.cam.y = this.sim.y - (this.bridge.camera.roadLine - 0.5) * (H / this.cam.zoom) - 30;
    this.cam.dip = 0;
    this.cam.dipVel = 0;
    this.applyCamera();
  }

  private pushLiveFrame() {
    const s = this.sim;
    this.liveFrames.x.push(s.x);
    this.liveFrames.y.push(s.y);
    this.liveFrames.angle.push(s.angle);
    this.liveFrames.speed.push(s.speed);
    this.liveFrames.flags.push((s.mode === "air" ? FRAME_AIR : 0) | (s.mode === "crash" || s.tumbling ? FRAME_CRASH : 0) | (s.crouch ? FRAME_CROUCH : 0) | (s.paddling ? FRAME_PADDLE : 0));
  }

  update(_time: number, deltaMs: number) {
    const dt = Math.min(deltaMs, 100) / 1000;
    this.elapsed += dt;
    this.watchQuality(deltaMs);
    this.frameCount += 1;
    if (this.frameCount % QUALITY.sweep === 0) this.leanSweep.sweep(this.children.list);
    if (this.phase === "countdown") this.tickCountdown(dt);
    else {
      if (this.freeze > 0) this.freeze -= dt;
      else {
        const scale = this.coachPlan?.scale ?? 1;
        this.raceTime += dt * scale;
        this.acc += dt * scale;
      }
      let n = 0;
      while (this.acc >= DT && n < 14) {
        this.stepOnce();
        this.acc -= DT;
        n += 1;
      }
      if (n === 14) this.acc = 0;
    }
    if (this.phase === "race") this.hud.fadeLineup(dt);
    if (this.goT > 0) {
      this.goT -= dt;
      if (this.goT <= 0) this.hud.countdown(null);
    }
    if (this.finaleT >= 0) this.tickFinale(dt);
    if (this.finishT > 0) {
      this.finishT -= dt;
      if (this.finishT <= 0 && this.finished) this.bridge.onFinish(this.finished);
    }
    this.renderFrame(dt, this.phase === "countdown" ? 1 : this.acc / DT);
    const sim = this.sim;
    this.hum.update({ speed: this.phase === "countdown" ? 0 : sim.speed, accel: this.trend, crouch: sim.crouch && sim.mode === "ground", air: sim.mode === "air", crash: sim.mode === "crash" || sim.tumbling });
  }

  private tickCountdown(dt: number) {
    this.countdownT -= dt;
    this.bridge.input.discardEdges();
    const n = Math.ceil(this.countdownT / 0.4);
    if (n !== this.countdownShown && n > 0 && n <= 3) {
      this.countdownShown = n;
      this.ambient.setLights(4 - n);
      this.hud.countdown(String(n));
      this.sfx(DOWNHILL_SFX.beep);
    }
    if (this.countdownT <= 0) {
      this.phase = "race";
      this.hud.countdown(this.copy.go);
      this.ambient.setLights(4);
      this.cart.react("go");
      for (const r of this.rivals) r.view.react("go");
      this.goT = 0.5;
      this.music.race(this.track.id);
      this.sfx(DOWNHILL_SFX.go);
      this.sfx(DOWNHILL_SFX.vroom);
      this.acc = 0;
    }
  }

  private stepOnce() {
    const sim = this.sim;
    const input = sim.finished ? IDLE : this.bridge.input.sample();
    if (!sim.finished) {
      this.recorder.record(sim.step + 1, input);
      this.countInput(input);
    }
    if (input.jump && sim.mode !== "crash") this.jumpedThisRun = true;
    if (input.spin !== 0 && sim.mode === "air") this.spunThisFlight = true;
    this.prev.x = sim.x;
    this.prev.y = sim.y;
    this.prev.angle = sim.angle;
    sim.params = this.bridge.params;
    const wasFinished = sim.finished;
    const speedBefore = sim.speed;
    this.world.rivals.forEach((t, i) => {
      const r = this.rivals[i];
      r.prev.x = this.world.sample(t, "x");
      r.prev.y = this.world.sample(t, "y");
      r.prev.angle = this.world.sample(t, "angle");
    });
    this.world.step(input);
    this.checkSections();
    if (!wasFinished) this.pushLiveFrame();
    this.dist += sim.speed * DT;
    const events = sim.drain();
    this.hitInStep = events.some((e) => e.type === "hit" && e.penalized && !e.bounced);
    for (const e of events) this.handleEvent(e, speedBefore);
    const passed = this.cues.step(sim);
    if (passed) this.meet(passed, this.copy.challenge.allStands);
    if (this.bounceMissPending && sim.bounceGrace === 0) {
      this.bounceMissPending = false;
      this.bounceMiss(this.copy.bounceMiss);
    }
    for (const e of this.world.drain()) this.handleWorld(e);
    if (sim.stats.show !== this.shownShow) {
      this.shownShow = sim.stats.show;
      this.bridge.onShow(this.shownShow);
    }
  }

  private countInput(input: typeof IDLE) {
    const last = this.lastInput;
    if (input.jump) this.presses += 1;
    if (input.crouch && !last.crouch) this.presses += 1;
    if (input.spin !== 0 && input.spin !== last.spin) this.presses += 1;
    if (input.crouch) this.crouchSteps += 1;
    this.raceSteps += 1;
    this.lastInput = input;
  }

  insight(): ResultTelemetry {
    const sim = this.sim;
    const done = this.phase === "done";
    const length = this.track.finish - this.track.start;
    const reach = done ? 100 : Math.round(Phaser.Math.Clamp(((sim?.x ?? this.track.start) - this.track.start) / length, 0, 1) * 100);
    const minutes = this.raceSteps / STEP_HZ / 60;
    return {
      phase: done ? "finish" : this.phase,
      variant: this.player,
      race: this.bridge.form.runs + (done ? 0 : 1),
      reach,
      raceSeconds: this.raceSteps / STEP_HZ,
      falls: sim?.stats.crashes ?? 0,
      cause: this.lastCrash ?? "none",
      hits: sim?.stats.hits ?? 0,
      jumps: sim?.stats.pops ?? 0,
      tricks: sim?.stats.tricks ?? 0,
      inputs: minutes > 0 ? this.presses / minutes : 0,
      crouch: this.raceSteps > 0 ? (this.crouchSteps * 100) / this.raceSteps : 0,
      fps: this.fpsAverage(),
      quality: this.quality,
      rivals: this.paceSource,
      ...(done ? {} : { section: this.sectionAt(sim?.x ?? this.track.start) }),
      ...(!done && this.mishap ? { mishap: this.mishap.kind, mishapSeconds: Math.round((this.raceSteps - this.mishap.step) / STEP_HZ) } : {}),
      ...(done ? { feats: featsIn(this.track.id, sim.stats) } : {}),
      ...(done && this.rivals.length > 0 ? { gapTenths: Math.round((this.sim.finishTime - Math.min(...this.rivals.map((r) => this.rivalTime(r)))) * 10) } : {}),
    };
  }

  private sectionAt(x: number) {
    let key = this.track.sections[0]?.key ?? "start";
    for (const s of this.track.sections) if (s.x <= x) key = s.key;
    return key;
  }

  private meet(feat: FeatId, text: string) {
    this.cues.close(feat);
    this.bridge.challenges.earn(this.track.id, feat);
    this.hud.shout("challenge", text, { priority: 5, color: CSS.sun, size: 62, sub: this.copy.challenge.done, life: 1.7 });
    this.sfx(DOWNHILL_SFX.shortcut);
    this.fx.confetti(this.sim.x, this.sim.y - 200, 30);
    this.bridge.announce(this.copy.challenge.done);
  }

  private bounceMiss(text: string) {
    this.hud.tag("bounce", text, "#ffb08a");
    if (this.awningTips < 2) {
      this.awningTips += 1;
      this.hud.tip(this.tipFor("awnings"));
    }
  }

  private rivalAt(index: number) {
    return this.rivals[index - 1];
  }

  private handleWorld(e: WorldEvent) {
    const r = this.rivalAt(e.racer);
    const ev = e.event;
    if (ev.type === "land" && ev.quality !== "touch") r.view.react(ev.quality === "perfect" ? "perfect" : "ok");
    if (ev.type === "land" && ev.quality !== "touch") r.view.land(Math.min(1, ev.air / 1.2 + 0.2));
    if (ev.type === "takeoff") r.view.takeoff(ev.popped ? 0.8 : 0.2);
    if (ev.type === "manhole" && r.id === "mila") this.voice.say(r.id, this.copy.mila, true);
    if (ev.type === "hit" && ev.penalized) {
      r.view.react("hit");
      const o = this.obstacles.find((q) => q.index === ev.index && q.lane === r.laneIndex);
      if (o && !o.hit) {
        o.hit = true;
        o.vx = Math.max(400, this.world.sample(this.world.rivals[e.racer - 1], "speed") * 0.7);
        o.vy = -520;
        o.spin = ev.kind === "crate" ? 5 : 11;
      }
    }
  }

  private shout(key: string, text: string, opts: { priority: number; color: string; size?: number; sub?: string; life?: number }) {
    if (opts.priority < 4 && this.sim.x > this.track.finish - 1900) this.hud.tag(key, text, opts.color);
    else this.hud.shout(key, text, opts);
  }

  private tease() {
    let best: Rival | null = null;
    let gap = 1100;
    for (let i = 0; i < this.world.rivals.length; i += 1) {
      const t = this.world.rivals[i];
      const d = Math.abs(this.world.sample(t, "x") - this.sim.x);
      if (d < gap && !t.finished) {
        gap = d;
        best = this.rivals[i];
      }
    }
    if (best) this.voice.say(best.id, this.copy.voices[best.id].tease);
  }

  private hitStop(seconds: number) {
    if (!this.bridge.reducedMotion) this.freeze = Math.max(this.freeze, seconds);
  }

  private celebrate() {
    if (this.sim.show.mult !== 5 || this.sim.show.tricks < 2) return;
    this.fx.confetti(this.sim.x, this.sim.y - 170, 16);
    this.cart.react("perfect");
    this.sfx(DOWNHILL_SFX.shortcut, 0.5, 1.2);
  }

  private alignTip() {
    this.hud.tip(this.tipFor("align"));
  }

  private toScreen(x: number, y: number) {
    return { x: (x - this.cam.x) * this.cam.zoom + this.vw / 2, y: (y - this.cam.y - this.cam.dip) * this.cam.zoom + this.vh / 2 };
  }

  private sfx(recipe: SoundRecipe, volume = 1, pitch = 1) {
    getAudio().play(recipe, { volume, pitch });
  }

  private handleEvent(e: SimEvent, speedBefore: number) {
    const c = this.copy;
    const s = this.sim;
    const met = this.cues.event(e, s);
    switch (e.type) {
      case "takeoff":
        if (e.popped) this.coachPlan?.jumped();
        this.takeoffSpeed = speedBefore;
        this.spunThisFlight = false;
        this.flightTip = false;
        this.cart.takeoff(e.popped ? 0.6 + e.power * 0.6 : 0.2);
        if (e.popped) {
          this.sfx(DOWNHILL_SFX.pop, 0.7 + e.power * 0.6, 0.9 + e.power * 0.25);
          this.fx.impact(s.x, s.y, 0.25 + e.power * 0.3);
        }
        if (e.popped && e.lip) {
          this.sfx(DOWNHILL_SFX.lip);
          this.hud.tag("lip", c.lip, CSS.mint);
        }
        break;
      case "pop":
        this.coachPlan?.jumped();
        this.cart.takeoff(0.6 + e.power * 0.6);
        this.sfx(DOWNHILL_SFX.pop, 0.7 + e.power * 0.6, 0.9 + e.power * 0.25);
        if (e.lip) {
          this.sfx(DOWNHILL_SFX.lip);
          this.hud.tag("lip", c.lip, CSS.mint);
        }
        break;
      case "land": {
        const strength = Math.min(1, e.air / 1.2 + 0.2);
        if (e.quality === "touch" && e.tilt) {
          this.cart.rough(strength);
          this.fx.impact(s.x, s.y, strength, 0xc9a77c);
          this.sfx(DOWNHILL_SFX.landOk, 0.9 + strength * 0.4);
          this.hud.tag("ok", c.ok, "#ffb08a");
          this.hud.flashSpeed(e.after - e.before);
          if (this.alignLessons < 3) this.alignTip();
          break;
        }
        if (e.quality === "touch") {
          if (e.rise < 12) break;
          this.cart.land(0.25);
          this.fx.dust(s.x, s.y, s.speed, 0xe9dcc0, 3);
          this.sfx(DOWNHILL_SFX.touch, 0.6);
          break;
        }
        this.cam.dipVel += 160 * strength;
        const delta = e.after - this.takeoffSpeed;
        if (e.quality === "perfect") {
          this.cart.land(strength);
          this.cart.react("perfect");
          this.fx.impact(s.x, s.y, strength * 0.7);
          this.sfx(DOWNHILL_SFX.landPerfect, 0.8 + strength * 0.4);
          this.fx.sparkle(s.x, s.y);
          if (met) {
            this.meet(met, c.flip(e.flips));
            this.hitStop(0.08);
          } else if (e.flips > 0) {
            this.shout("land", c.flip(e.flips), { priority: 3, color: "#f27aa8", size: 64, sub: c.perfect });
            this.hitStop(0.06 + Math.min(e.flips, 3) * 0.02);
          }
          else if (!this.hitInStep && (this.perfectShouts === 0 || e.air >= BIG_AIR)) {
            this.perfectShouts += 1;
            this.perfectAt = this.elapsed;
            this.shout("land", c.perfect, { priority: 2, color: CSS.sun, size: 56 });
          }
          if (this.spunThisFlight) this.alignLessons += 1;
        } else {
          this.cart.rough(strength);
          this.cart.react("ok");
          this.fx.impact(s.x, s.y, strength + 0.3, 0xc9a77c);
          this.sfx(DOWNHILL_SFX.landOk, 0.9 + strength * 0.4);
          this.hud.tag("ok", e.posed ? c.poseDrop : e.delta > this.bridge.params.okTol * 0.8 ? c.nearMiss : c.ok, "#ffb08a");
          if (met) this.meet(met, c.flip(e.flips));
          else if (e.flips > 0) this.hud.tag("flip", c.flip(e.flips), "#f27aa8");
          if (this.alignLessons < 3) this.alignTip();
        }
        if (e.quality === "ok" || delta > 0) this.hud.flashSpeed(delta);
        this.ambient.cheer(s.x, e.quality === "perfect" ? 1 + e.flips : 0.4);
        break;
      }
      case "crash":
        this.lastCrash = e.reason;
        this.mishap = { kind: e.reason, step: this.raceSteps };
        this.sfx(DOWNHILL_SFX.crash);
        this.fx.debris(s.x, s.y, s.speed, [0xd9954f, 0xe8433a, 0x2c2640]);
        this.fx.impact(s.x, s.y, 1, 0xc9a77c);
        this.shout("crash", c.crash, { priority: 4, color: "#ff7a4a", size: 66, sub: c.crashReason[e.reason], life: 1.7 });
        this.tease();
        if (e.reason === "barrier") this.hud.tip(c.tips.barrier);
        else if (e.reason === "loop") this.hud.tip(this.tipFor("loop"));
        else this.alignTip();
        this.hud.flashSpeed(Math.min(-1, s.crashFrom * (1 - (1 - this.bridge.params.crashKeep) * s.rules.crashLoss) - speedBefore));
        if (!this.bridge.reducedMotion) this.cam.shake = 0.22;
        this.hitStop(0.09);
        break;
      case "recover":
        this.sfx(DOWNHILL_SFX.recover);
        this.cart.react("recover");
        this.fx.impact(s.x, s.y, 0.4);
        if (s.rules.crashLoss < 1) this.hud.tag("saved", c.crashSaved, CSS.mint);
        break;
      case "puddle":
        if (e.on) {
          this.fx.impact(s.x, s.y, 0.7, 0x8fd4f7);
          this.sfx(DOWNHILL_SFX.splat, 0.6);
          const puddle = this.track.set?.kind === "christmas" ? c.christmas.puddle : c.puddle;
          if (e.boost) this.hud.tag("puddle", puddle.boost, CSS.mint);
          else this.hud.tag("puddle", puddle.slow, "#ffb08a");
        }
        break;
      case "hit": {
        if (e.penalized) this.mishap = { kind: e.kind, step: this.raceSteps };
        const o = this.obstacles.find((q) => q.index === e.index && q.lane === 0);
        if (o && !o.hit && o.obstacle.kind !== "pothole") {
          o.hit = true;
          o.vx = Math.max(400, s.speed * 0.7);
          o.vy = o.obstacle.kind === "line" ? 0 : -520;
          o.spin = o.obstacle.kind === "crate" ? 5 : 11;
        }
        const kind = e.kind;
        this.sfx(kind === "cone" ? DOWNHILL_SFX.cone : kind === "line" || kind === "hose" ? DOWNHILL_SFX.line : DOWNHILL_SFX.crate);
        const arraia = this.track.set?.kind === "arraia";
        if (kind === "hose" && !arraia && this.track.set?.kind !== "christmas") {
          this.fx.impact(s.x, s.y - 40, 0.8, 0x8fd4f7);
          if (e.penalized) this.wet = 3;
        }
        if (e.penalized) this.cart.react("hit");
        const heavy = kind === "barrier" || kind === "truck" || kind === "fence";
        if (e.grazed) {
          this.hud.tag("hit", c.grazed[kind as keyof RaceCopy["grazed"]] ?? c.grazed.barrier, "#ffb08a");
          this.hud.flashSpeed(-speedBefore * e.loss);
          this.cart.rough(0.5);
          if (!this.bridge.reducedMotion) this.cam.shake = 0.1;
        } else if (e.bounced) {
          this.hud.tag("hit", c.potholeBounce, "#ff9f80");
          this.hud.flashSpeed(-speedBefore * e.loss);
        } else if (e.penalized && !heavy) {
          this.hud.untag("near");
          if (this.elapsed - this.perfectAt < PERFECT_HOLD) {
            this.hud.unshout("land");
            this.perfectShouts = Math.max(0, this.perfectShouts - 1);
            this.perfectAt = -Infinity;
          }
          const text = { cone: c.hitCone, line: c.hitLine, crate: c.hitCrate, pothole: c.hitPothole, bin: c.hitBin, gnome: c.hitGnome, hose: c.hitHose, melon: c.hitMelon, orange: c.hitOrange, stand: c.hitStand, bag: c.hitBag }[kind as "cone"] ?? c.hitCrate;
          const christmas = this.track.set?.kind === "christmas";
          const setHit = arraia ? c.arraia.hits[kind as keyof typeof c.arraia.hits] : christmas ? c.christmas.hits[kind as keyof typeof c.christmas.hits] : undefined;
          this.hud.tag("hit", setHit ?? text, "#ff9f80");
          if (kind === "line") this.hud.tip(arraia ? c.arraia.duck : christmas ? c.christmas.duck : c.tips.duck);
          else if (this.hitTips < 2) {
            this.hitTips += 1;
            this.hud.tip(c.tips.hit);
          }
          this.hud.flashSpeed(-speedBefore * e.loss);
          this.cart.rough(0.3);
          if (kind === "bag" && !this.dustyOn) {
            this.dustyOn = true;
            this.cart.setDusty(true);
            this.fx.impact(s.x, s.y - 120, 1, 0xe9e4da);
            this.hud.tag("dusty", c.dusty, "#ffb08a");
          }
          if ((kind === "melon" || kind === "stand") && !this.helmetOn) {
            this.helmetOn = true;
            this.cart.setHelmet(true);
            this.sfx(DOWNHILL_SFX.splat);
            this.hud.tag("helmet", c.helmet, CSS.mint);
          }
        }
        break;
      }
      case "bounce":
        if (e.rhythm) {
          this.bounceMissPending = false;
          this.sfx(boing(e.combo));
          this.cart.land(0.55);
          this.fx.impact(s.x, s.y, 0.3, 0xfff1a8);
          const count = this.cues.bounceText(s);
          if (met) this.meet(met, c.challenge.allAwnings);
          else if (count) this.shout("bounce", count, { priority: 3, color: CSS.mint, size: 52 });
          else if (e.combo >= 2) this.shout("bounce", c.bounce(e.combo), { priority: 2, color: CSS.mint, size: 48 + Math.min(e.combo, 8) * 3 });
          else this.hud.tag("bounce", c.bounce(1), CSS.mint);
          this.ambient.cheer(s.x, 0.2 + Math.min(e.combo, 8) * 0.1);
        } else {
          this.sfx(DOWNHILL_SFX.bounce);
          this.cart.land(0.35);
          if (e.delta > this.bridge.params.okTol) this.bounceMiss(c.bounceFlop);
          else this.bounceMissPending = true;
        }
        break;
      case "loop":
        if (e.done) {
          this.shout("loop", c.loopDone, { priority: 3, color: CSS.mint, size: 64 });
          this.sfx(DOWNHILL_SFX.shortcut);
          this.hud.flashSpeed(160);
          this.ambient.cheer(s.x, 1.2);
        } else this.sfx(DOWNHILL_SFX.spin, 1, 0.8);
        break;
      case "manhole":
        this.sfx(DOWNHILL_SFX.splat);
        this.hud.tag("manhole", c.manhole, CSS.mint);
        if (this.cues.guides("jetFlip")) this.hud.tip(this.tipFor("flip"), 3.2);
        break;
      case "jet":
        this.ambient.jetBurst();
        this.camRush = 0.7;
        this.sfx(DOWNHILL_SFX.lip);
        this.sfx(DOWNHILL_SFX.flutter);
        this.fx.impact(s.x, s.y, 1, 0x8fd4f7);
        if (this.cues.guides("jetFlip")) this.hud.untag("lip");
        else this.shout("jet", c.jet, { priority: 3, color: "#8fd4f7", size: 62 });
        break;
      case "flock":
        this.ambient.flock(e.clean);
        this.sfx(DOWNHILL_SFX.flutter);
        if (e.clean) {
          if (met) this.meet(met, c.flock.clean);
          else this.shout("flock", c.flock.clean, { priority: 3, color: CSS.mint, size: 54 });
          this.sfx(DOWNHILL_SFX.shortcut);
          this.hud.flashSpeed(120);
        } else this.hud.tag("flock", c.flock.scared, "#ffb08a");
        break;
      case "surface":
        if (e.cobbles) {
          const stairs = this.track.cobbles.some((q) => q.stairs && s.x >= q.x0 - 40 && s.x <= q.x1);
          const key = stairs ? "stairs" : "cobbles";
          if (!this.surfaceTips.has(key)) {
            this.surfaceTips.add(key);
            this.hud.tip(stairs ? c.stairs : c.cobbles, this.cues.guides("pigeons") ? 1.1 : 2.4);
          }
        }
        break;
      case "secret": {
        const gold = this.obstacles.find((q) => q.obstacle.kind === "gold");
        if (gold) {
          gold.hit = true;
          gold.view.setVisible(false);
        }
        this.sfx(DOWNHILL_SFX.shortcut);
        this.fx.sparkle(s.x, s.y);
        this.fx.confetti(s.x, s.y - 200, 30);
        if (met) this.meet(met, c.secret);
        else this.shout("secret", c.secret, { priority: 4, color: CSS.sun, size: 64 });
        break;
      }
      case "shortcut":
        this.sfx(DOWNHILL_SFX.shortcut);
        if (this.track.surfaces[s.surface]?.kind !== "awning") this.shout("shortcut", c.shortcut, { priority: 3, color: CSS.mint, size: 60 });
        break;
      case "trick": {
        const flips = e.points === 300 ? 1 : e.points === 800 ? 2 : 3 + Math.round((e.points - 1500) / 800);
        const label = e.kind === "flip" ? c.flip(flips) : e.kind === "pose" ? c.show.poses[2] : e.kind === "crate" && this.track.set?.kind === "arraia" ? c.arraia.bale : e.kind === "crate" && this.track.set?.kind === "christmas" ? c.christmas.gift : c.show.tricks[e.kind];
        if (e.kind !== "rail" || e.points > 0) this.hud.showTrickText(`${e.kind === "pose" ? c.show.label : label} +${formatNumber(e.points, this.bridge.locale)}${e.mult > 1 ? `  ×${e.mult}` : ""}`, e.mult >= 4 ? CSS.sun : CSS.paper);
        if (e.kind === "nearMiss" && !this.hud.hasTag("hit")) this.hud.tag("near", c.show.tricks.nearMiss, CSS.mint);
        if (e.mult === 5 && e.kind !== "rail") this.celebrate();
        break;
      }
      case "bank":
        this.hud.showBank(e.points, c.show.bank(String(e.mult)));
        if (e.mult >= 3) this.sfx(DOWNHILL_SFX.shortcut, 0.6);
        break;
      case "drop":
        this.hud.showDrop(c.show.drop);
        break;
      case "pose":
        if (e.level > 0) {
          this.hud.tag("pose", c.show.poses[e.level - 1], e.level >= 3 ? CSS.sun : CSS.mint);
          this.sfx(poseSound(e.level));
        }
        this.cart.setPose(e.level);
        break;
      case "wheelie":
        this.sfx(e.on ? DOWNHILL_SFX.wheelie : DOWNHILL_SFX.touch, e.on ? 1 : 0.7);
        if (e.tipped) {
          this.cart.rough(0.4);
          this.hud.tag("ok", c.wheelieDrop, "#ffb08a");
        }
        break;
      case "finish":
        this.finishRace();
        break;
    }
  }

  private checkSections() {
    const sim = this.sim;
    const secs = this.track.sections;
    while (this.nextSection < secs.length && sim.x >= secs[this.nextSection].x && !sim.finished) {
      const bx = secs[this.nextSection].x;
      const u = sim.x > this.prev.x ? Math.max(0, Math.min(1, (bx - this.prev.x) / (sim.x - this.prev.x))) : 1;
      this.sectionMarks.push((sim.step - 1 + u) * DT);
      this.nextSection += 1;
      this.announceSplit(this.nextSection - 2);
    }
  }

  private announceSplit(index: number) {
    if (index < 0 || index >= this.sectionMarks.length - 1) return;
    const dur = this.sectionMarks[index + 1] - this.sectionMarks[index];
    const key = this.track.sections[index].key;
    if (key === "start") return;
    const name = this.copy.sections[this.track.id][key] ?? key;
    const short = this.copy.sectionsShort[this.track.id][key];
    const best = this.record?.splits[index];
    const locale = this.bridge.locale;
    if (best === undefined || !Number.isFinite(best)) {
      this.hud.split(name, `${formatSeconds(dur, locale)} s`, CSS.paper, short);
      return;
    }
    const d = dur - best;
    const text = `${d < 0 ? "−" : "+"}${formatSeconds(Math.abs(d), locale)} s`;
    this.hud.split(name, text, d < 0 ? CSS.mint : d > 0.05 ? "#ff9a72" : CSS.sun, short);
  }

  private sectionDurations() {
    return this.track.sections.map((_, i) => this.sectionMarks[i + 1] - this.sectionMarks[i]);
  }

  private rivalTime(r: Rival) {
    return r.def.fitas[r.fita].time;
  }

  private standings() {
    const list: { who: CartId; time: number; you: boolean }[] = [{ who: this.player, time: this.sim.finishTime, you: true }, ...this.rivals.map((r) => ({ who: r.id, time: this.rivalTime(r), you: false }))];
    list.sort((a, b) => a.time - b.time);
    return list;
  }

  private finishRace() {
    this.phase = "done";
    this.finishZoom = this.cam.zoom;
    while (this.sectionMarks.length < this.track.sections.length) this.sectionMarks.push(this.sim.finishTime);
    this.sectionMarks.push(this.sim.finishTime);
    this.announceSplit(this.track.sections.length - 1);
    const form = this.bridge.form;
    const time = this.sim.finishTime;
    form.runs += 1;
    if (form.coach > 0) form.coach -= 1;
    form.recent.push(time);
    if (form.recent.length > FORM_RUNS) form.recent.shift();
    if (time < form.best) {
      form.best = time;
      const f = this.liveFrames;
      const n = f.x.length;
      form.ghost = {
        time,
        frames: { x: Float32Array.from(f.x), y: Float32Array.from(f.y), angle: Float32Array.from(f.angle), speed: Float32Array.from(f.speed), flags: Uint8Array.from(f.flags), length: n, finishTime: time, finishStep: this.sim.step, stats: { ...this.sim.stats }, marks: [] },
      };
    }
    const place = placeOf(time, this.rivals.map((r) => this.rivalTime(r)));
    this.ambient.finishLine(this.copy.finishCalls[this.track.id][place === 1 ? "win" : "lose"], place === 1);
    const finale = place === 1 && isFinale(this.track.id) ? this.track.id : null;
    this.music.finale(place, finale);
    this.hum.stop();
    if (place === 1) this.bridge.records.win(this.track.id, this.player);
    const list = this.standings();
    this.cart.react(place === 1 ? "win" : "lose");
    if (place === 1) this.fx.confetti(this.sim.x, this.sim.y - 300, 60);
    list.forEach((entry, i) => {
      if (entry.you) return;
      const r = this.rivals.find((q) => q.id === entry.who);
      r?.view.react(i === 0 ? "win" : "lose");
      if (r && i > place - 1) this.bridge.onBeat(this.track.id, r.id);
    });
    const st = this.sim.stats;
    const splits = this.sectionDurations();
    const stored = this.bridge.records.load(this.track.id);
    const better = !stored || time < stored.time;
    this.bridge.records.save(this.track.id, { time: better ? time : stored.time, show: Math.max(st.show, stored?.show ?? 0), splits: better ? splits : stored.splits });
    this.finished = {
      course: this.track.id,
      cart: this.player,
      time,
      place,
      standings: list,
      stats: { ...st },
      tape: encodeTape(this.recorder.log),
      picks: RACE_SLOTS.map((slot) => this.rivals.find((r) => r.slot === slot)?.fita ?? -1),
      previous: stored,
      insight: this.insight(),
    };
    this.finishT = finale ? (finale === "christmas" ? XMAS_FINALE.result : FINALE.result) / 1000 : FINISH_HOLD[this.track.id];
    if (finale) this.startFinale(finale, list);
  }

  private finaleReply(course: FinaleCourse, list: { who: CartId; time: number; you: boolean }[]) {
    const c = this.copy.finale[course];
    const st = this.sim.stats;
    if (st.crashes === 0 && st.hits === 0) return c.flawless;
    const second = list[1];
    if (second && second.time - this.sim.finishTime < 0.5) return c.close;
    return c.kid[this.player];
  }

  private startFinale(course: FinaleCourse, list: { who: CartId; time: number; you: boolean }[]) {
    const reply = this.finaleReply(course, list);
    const host = this.copy.finale[course].host[this.player];
    this.bridge.input.discardEdges();
    this.finaleT = 0;
    this.finaleBeat = 0;
    const shot = (wide: boolean) => () => {
      this.closeFrom = { x: this.cam.x, y: this.cam.y, zoom: this.cam.zoom };
      this.closeK = 0;
      this.wide = wide;
    };
    const xmas = course === "christmas";
    const t = xmas ? XMAS_FINALE : FINALE;
    this.finaleBeats = [
      { at: t.closeUp, run: shot(false) },
      ...(xmas ? [{ at: XMAS_FINALE.wide, run: shot(true) }, { at: XMAS_FINALE.tree, run: () => this.lightTree() }] : FINALE.rockets.map((at, i) => ({ at, run: () => this.launchRocket(i) }))),
      { at: t.host, run: () => this.hostLine(host) },
      { at: t.line, run: () => this.kidLine(reply) },
    ].sort((a, b) => a.at - b.at);
  }

  private tickFinale(dt: number) {
    this.finaleT += dt * 1000;
    while (this.finaleBeat < this.finaleBeats.length && this.finaleT >= this.finaleBeats[this.finaleBeat].at) {
      this.finaleBeats[this.finaleBeat].run();
      this.finaleBeat += 1;
    }
    if (this.finaleT >= FINALE.skip && this.bridge.input.sample().jump) this.skipFinale();
  }

  private skipFinale() {
    this.finaleT = -1;
    this.finaleBeats = [];
    if (this.finishT > 0) this.finishT = 0.001;
  }

  private stopFinale() {
    this.finaleT = -1;
    this.finaleBeats = [];
    this.closeFrom = null;
    this.closeK = 0;
    this.wide = false;
    for (const box of this.finaleBoxes) box.destroy();
    this.finaleBoxes = [];
    this.fireworks?.clear();
    this.treeLights?.clear();
  }

  private get closeTop() {
    return this.phoneHud?.hudBottom ?? CLOSE.top;
  }

  private closeTarget(x: number, y: number) {
    const tall = this.frame.kind === "tall";
    const host = this.ambient.stageHost;
    const top = this.closeTop;
    const pad = tall ? 20 * this.frame.unit : 60;
    const max = tall ? this.vw / CLOSE.tallView : CLOSE.maxZoom;
    const low = y + 80;
    const fit = (left: number, right: number, high: number) => {
      const zoom = Math.min(max, (this.vw - pad * 2) / (right - left), (this.vh - top - pad) / (low - high));
      return { x: (left + right) / 2, y: low + pad / zoom - this.vh / (2 * zoom), zoom };
    };
    const tree = this.track.id === "christmas" ? PLAZA_TREE.get(this) : undefined;
    const side = tall || tree ? 0 : CLOSE.side;
    const kidTop = y - CLOSE.head - (tall ? CLOSE.room : 50);
    const hostLeft = host ? host.x - (tree && !tall ? CLOSE.hostByPanel : CLOSE.host) : Infinity;
    const clear = (shot: { x: number; y: number; zoom: number }) => (tree ? { ...shot, x: Math.max(shot.x, Math.min(x - CLOSE.back, hostLeft - pad / shot.zoom) + this.vw / (2 * shot.zoom)) } : shot);
    const solo = fit(x - 260, Math.max(x + 260, x + 40 + side), kidTop);
    if (!host) return clear(solo);
    if (tree && this.wide) return fit(Math.min(x - 260, host.x - CLOSE.host), tree.star.x + 220, Math.min(kidTop, tree.star.y - 120));
    const pair = fit(Math.min(x - 230, hostLeft), Math.max(x + 230, x + 40 + side, host.x + CLOSE.host), Math.min(kidTop, host.top - (tall ? CLOSE.room : 50)));
    return clear(pair.zoom >= solo.zoom * 0.6 ? pair : solo);
  }

  private closeCamera(dt: number, x: number, y: number) {
    const from = this.closeFrom!;
    this.closeK = this.bridge.reducedMotion ? 1 : Math.min(1, this.closeK + dt / ((this.wide ? XMAS_FINALE.wideMs : FINALE.closeMs) / 1000));
    const e = 0.5 - 0.5 * Math.cos(Math.PI * this.closeK);
    const to = this.closeTarget(x, y);
    this.closeTo = to;
    this.closeAt = { x, y };
    this.cam.x = from.x + (to.x - from.x) * e;
    this.cam.y = from.y + (to.y - from.y) * e;
    this.cam.zoom = from.zoom + (to.zoom - from.zoom) * e;
    this.cam.shake = 0;
    if (dt > 0) {
      this.cam.dipVel += (-this.cam.dip * 120 - this.cam.dipVel * 13) * dt;
      this.cam.dip += this.cam.dipVel * dt;
    }
    this.applyCamera();
  }

  private closeView() {
    const to = this.closeFrom ? this.closeTo : this.closeTarget(this.sim.x, this.sim.y);
    const top = this.closeTop;
    const w = this.vw / to.zoom;
    const h = this.vh / to.zoom;
    return { left: to.x - w / 2, right: to.x + w / 2, top: to.y - h / 2 + top / to.zoom, bottom: to.y + h / 2, zoom: to.zoom, w };
  }

  private liveView() {
    const z = this.cam.zoom;
    const top = this.closeTop;
    const w = this.vw / z;
    const h = this.vh / z;
    return { left: this.cam.x - w / 2, right: this.cam.x + w / 2, top: this.cam.y - h / 2 + top / z, bottom: this.cam.y + h / 2, zoom: z, w };
  }

  private lightTree() {
    const spot = PLAZA_TREE.get(this);
    if (spot) this.treeLights.light(spot, this.bridge.reducedMotion);
  }

  private launchRocket(i: number) {
    const view = this.liveView();
    const spot = ROCKETS[i % ROCKETS.length];
    const host = this.ambient.stageHost;
    const radius = Math.min(220, view.w * 0.14);
    const left = Math.max(view.left + radius, host ? host.right + radius * 0.8 : view.left + radius);
    const right = Math.max(left, view.right - radius);
    const tx = left + (right - left) * spot.x;
    const ty = view.top + radius * 0.5 + (view.bottom - view.top) * 0.25 * spot.y;
    const from = { x: tx - 60 + i * 50, y: host ? host.base + 120 : this.sim.y - 120 };
    this.fireworks.launch(from.x, from.y, tx, ty, FIREWORK_COLORS[i % FIREWORK_COLORS.length], radius, this.bridge.reducedMotion);
    if (!this.bridge.reducedMotion) this.sfx(DOWNHILL_SFX.rocket, 0.7);
  }

  private hostLine(line: string) {
    const host = this.ambient.stageHost;
    this.ambient.hostHop();
    this.bridge.announce(`404: ${line.replace(/\n/g, " ")}`);
    const view = this.closeView();
    const at = host ? { x: host.x + 30, y: host.top + 30 } : { x: view.left + view.w * 0.25, y: view.top };
    this.finaleBalloon(line, at.x, at.y, FINALE.hostHold);
  }

  private kidLine(line: string) {
    this.bridge.announce(line.replace(/\n/g, " "));
    const at = this.closeFrom ? this.closeAt : { x: this.sim.x, y: this.sim.y };
    this.finaleBalloon(line, at.x + 40, at.y - CLOSE.head + 40, FINALE.lineHold, this.track.id !== "christmas");
  }

  private finaleBalloon(line: string, ax: number, ay: number, hold: number, beside = true) {
    const view = this.closeView();
    const tall = this.frame.kind === "tall";
    const k = (tall ? LINE_FONT.tall * this.frame.unit : LINE_FONT.full) / BALLOON_FONT / view.zoom;
    const label = cartoonText(this, 0, 0, line, { size: BALLOON_FONT, color: CSS.ink, font: this.bridge.fonts.display, stroke: 0, shadow: false, align: "center" }).setOrigin(0.5);
    const bw = label.width + 44;
    const bh = label.height + 24;
    const tail = 30;
    const pad = 16 / view.zoom;
    const left = view.left + (this.phoneHud ? 0 : (STANDINGS_PANEL.x + STANDINGS_PANEL.w) / view.zoom) + pad;
    const besideX = ax + (CLOSE.gap / view.zoom + (bw / 2 + tail) * k);
    const fits = beside && besideX - (bw / 2) * k >= left && besideX + (bw / 2) * k <= view.right - pad;
    const cx = fits ? besideX : Phaser.Math.Clamp(ax, left + (bw / 2) * k, view.right - pad - (bw / 2) * k);
    const cy = fits ? Math.max(view.top + pad + (bh / 2) * k, ay - (bh / 2) * k) : Math.max(view.top + pad + (bh / 2) * k, ay - 10 - (bh / 2 + tail) * k);
    const g = this.add.graphics();
    speechBalloon(g, -bw / 2, -bh / 2, bw, bh, { x: (ax - cx) / k, y: (ay - cy) / k });
    const box = this.add.container(cx, cy, [g, label]).setDepth(20);
    this.worldLayer.add(box);
    this.finaleBoxes.push(box);
    if (this.bridge.reducedMotion) {
      box.setScale(k);
      this.tweens.add({ targets: box, alpha: 0, delay: hold, duration: 220, onComplete: () => box.destroy() });
      return;
    }
    box.setScale(k * 0.5).setAlpha(0);
    this.tweens.add({ targets: box, scale: k, alpha: 1, duration: 200, ease: "Back.easeOut" });
    this.tweens.add({ targets: box, alpha: 0, y: cy - 12 / view.zoom, delay: hold, duration: 240, onComplete: () => box.destroy() });
  }

  private frameAt(frames: RunFrames, step: number, alpha: number) {
    const i = Math.min(step, frames.length - 1);
    const j = Math.max(0, Math.min(step - 1, frames.length - 1));
    const t = step >= frames.length ? 1 : alpha;
    return {
      x: frames.x[j] + (frames.x[i] - frames.x[j]) * t,
      y: frames.y[j] + (frames.y[i] - frames.y[j]) * t,
      angle: lerpAngle(frames.angle[j], frames.angle[i], t),
      speed: frames.speed[i],
      flags: frames.flags[i],
    };
  }

  private renderFrame(dt: number, alpha: number) {
    const sim = this.sim;
    const a = this.phase === "countdown" ? 1 : alpha;
    const x = this.prev.x + (sim.x - this.prev.x) * a;
    const y = this.prev.y + (sim.y - this.prev.y) * a;
    const angle = lerpAngle(this.prev.angle, sim.angle, a);
    const crash = sim.mode === "crash" ? 1 - sim.crashLeft / sim.crashTotal : sim.tumbling ? 0.35 : 0;
    const speed = this.phase === "countdown" ? 0 : sim.speed;
    if (dt > 0) {
      const accel = (speed - this.lastSpeed) / dt;
      this.trend += (accel / 1500 - this.trend) * damp(5, dt);
      this.lastSpeed = speed;
    }
    const land = sim.mode === "air" && !sim.tumbling ? sim.predictLanding() : null;
    this.predictedAir = land ? sim.airSteps * DT + land.steps * DT : 0;
    const jitter = sim.onCobbles && sim.mode === "ground" && !this.bridge.reducedMotion ? Math.sin(this.elapsed * 90) * (sim.crouch ? 1.2 : 3.5) * Math.min(1, speed / 800) : 0;
    if (sim.mode === "ground" && sim.crouch && sim.chargeRatio >= 1 && !this.charged && this.phase === "race") {
      this.charged = true;
      this.sfx(DOWNHILL_SFX.charged);
    }
    if (!sim.crouch || sim.mode !== "ground") this.charged = false;
    this.cart.update(
      {
        x,
        y: y + jitter,
        angle,
        speed,
        crouch: sim.crouch && sim.mode !== "crash",
        charge: sim.chargeRatio,
        air: sim.mode === "air",
        spin: sim.spin,
        accel: this.trend,
        bigAir: this.predictedAir > 0.9,
        brace: !!land && land.steps < 16,
        paddling: sim.paddling,
        distance: this.dist,
        crash,
        time: this.elapsed,
        countdown: this.phase === "countdown",
        pitch: sim.mode === "ground" ? sim.wheelie : 0,
      },
      dt,
    );
    const step = this.phase === "countdown" ? 0 : sim.step;
    const showRivals = true;
    const labels: { r: Rival; x: number; y: number }[] = [];
    this.world.rivals.forEach((t, i) => {
      const r = this.rivals[i];
      r.view.setVisible(showRivals);
      if (!showRivals) return;
      const cx = this.world.sample(t, "x");
      const cy = this.world.sample(t, "y");
      const fx = r.prev.x + (cx - r.prev.x) * a;
      const fy = r.prev.y + (cy - r.prev.y) * a;
      const fa = lerpAngle(r.prev.angle, this.world.sample(t, "angle"), a);
      const flags = this.world.flags(t);
      const crashing = (flags & FRAME_CRASH) !== 0;
      if (crashing && r.crashStart < 0) {
        r.crashStart = t.head;
        r.view.react("crash");
        if (this.phase === "race") this.voice.say(r.id, this.copy.voices[r.id].crash, true);
      }
      if (!crashing && r.crashStart >= 0) {
        r.crashStart = -1;
        r.view.react("recover");
      }
      const crashU = crashing ? Math.min(0.99, Math.max(0.01, (t.head - r.crashStart) / (RIVAL_PARAMS.crashTime * RIVAL_RULES[r.id].crashTime * STEP_HZ))) : 0;
      const near = Math.abs(fx - x) < 1500;
      const crowded = Math.abs(fx - x) < 240 && Math.abs(fy + r.lane - y) < 220;
      const closing = this.closeFrom !== null;
      r.alpha += ((closing ? 0 : crowded ? 0.7 : near ? 1 : 0.55) - r.alpha) * damp(closing ? 6 : 4, dt);
      r.view.setAlpha(r.alpha);
      r.view.setVisible(r.alpha > 0.02);
      r.view.update(
        { x: fx, y: fy + r.lane, angle: fa, speed: this.world.sample(t, "speed"), crouch: (flags & FRAME_CROUCH) !== 0, charge: 0, air: (flags & FRAME_AIR) !== 0, spin: 0, accel: 0, bigAir: false, brace: false, paddling: (flags & FRAME_PADDLE) !== 0, distance: fx, crash: crashU, time: this.elapsed, countdown: this.phase === "countdown" },
        dt,
      );
      if (near && !closing) labels.push({ r, x: fx, y: fy + r.lane - 205 });
      else r.label.setAlpha(0);
    });
    labels.sort((p, q) => p.x - q.x);
    const ls = this.phone ? Math.max(1, (12.5 * this.frame.unit) / (30 * this.cam.zoom)) : 1;
    const labelTop = this.phoneHud ? this.toWorld(0, this.phoneHud.hudBottom + 4 * this.frame.unit).y : -Infinity;
    for (let i = 0; i < labels.length; i += 1) {
      const l = labels[i];
      let ly = l.y;
      for (let j = 0; j < i; j += 1) {
        const o = labels[j];
        if (Math.abs(o.x - l.x) < 190 * ls && Math.abs(o.y - ly) < 46 * ls) ly = o.y - 48 * ls;
        labels[j] = o;
      }
      ly = Math.max(ly, labelTop + l.r.label.height * ls);
      l.y = ly;
      const lx = this.labelX(l.x, l.r.label, ls);
      l.r.label.setPosition(lx ?? l.x, ly).setScale(ls);
      const covered = lx !== null && this.underCallout(lx, ly, l.r.label, ls);
      l.r.label.setAlpha(this.phase === "countdown" || lx === null || this.edged.has(l.r.id) ? 0 : covered ? 0.2 : Math.abs(l.x - x) > 120 ? 1 : 0.85);
    }
    const spots = new Map<CartId, { x: number; y: number }>();
    for (const l of labels) if (this.phase === "race" && l.r.label.alpha > 0) spots.set(l.r.id, { x: l.r.label.x, y: l.r.label.y });
    const vz = this.cam.zoom;
    const inset = (this.frame.kind === "tall" ? 8 * this.frame.unit : 16) / vz + this.camSpeed * dt;
    this.voice.update(dt, spots, ls, { left: this.cam.x - this.vw / (2 * vz) + inset, right: this.cam.x + this.vw / (2 * vz) - inset }, this.ambient.avoid);
    for (const l of labels) if (this.voice.speaking(l.r.id)) l.r.label.setAlpha(0);
    const ghost = this.bridge.form.ghost;
    const showGhost = !!ghost && this.bridge.ghost;
    this.ghostView.setVisible(showGhost);
    this.ghostLabel.setVisible(showGhost && this.phase === "race");
    if (ghost && showGhost) {
      const f = this.frameAt(ghost.frames, step, a);
      this.ghostLabel.setPosition(f.x, f.y - 210).setScale(this.phone ? Math.max(1, (11 * this.frame.unit) / (24 * this.cam.zoom)) : 1);
      this.ghostView.update({ x: f.x, y: f.y, angle: f.angle, speed: f.speed, crouch: (f.flags & FRAME_CROUCH) !== 0, charge: 0, air: (f.flags & FRAME_AIR) !== 0, spin: 0, accel: 0, bigAir: false, brace: false, paddling: false, distance: f.x, crash: f.flags & FRAME_CRASH ? 0.5 : 0, time: this.elapsed }, dt);
    }
    if (dt > 0 && sim.mode === "ground" && this.track.surfaces[sim.surface]?.kind === "rail" && speed > 200) for (let i = 0; i < 3; i += 1) this.fx.sparks(x - 30 + i * 30, y, speed);
    this.updateRolling(a);
    if (dt > 0 && sim.mode !== "air" && speed > 200 && this.phase !== "countdown") {
      const rate = (speed / 700) * (this.bridge.reducedMotion ? 0.4 : 1) * (sim.onCobbles ? 1.6 : 1);
      const count = Math.floor(rate * dt * 30 + Math.random());
      for (let i = 0; i < count; i += 1) {
        const back = Math.random() < 0.5 ? 50 : -50;
        this.fx.dust(x - Math.cos(angle) * back, y - Math.sin(angle) * back, speed, sim.onCobbles ? 0xc9c3dc : 0xe9dcc0, 1);
      }
    }
    for (const o of this.obstacles) {
      if (!o.hit || dt === 0) continue;
      if (o.obstacle.kind === "line") {
        o.view.setScale(1, 1 + Math.sin(this.elapsed * 30) * 0.06);
        continue;
      }
      o.vy += 2200 * dt;
      o.view.x += o.vx * dt;
      o.view.y += o.vy * dt;
      o.view.rotation += o.spin * dt;
      o.view.alpha = Math.max(0, o.view.alpha - dt * 0.6);
    }
    this.fx.update(dt);
    this.fireworks.update(dt, this.elapsed);
    this.treeLights.update(dt, this.elapsed);
    this.cues.update(this.elapsed, this.bridge.reducedMotion);
    this.ambient.step = this.sim.step;
    this.ambient.lead = this.phase !== "countdown" ? Math.max(...this.world.rivals.map((t) => this.world.sample(t, "x"))) : -Infinity;
    this.ambient.racers = [x, ...this.world.rivals.map((t) => this.world.sample(t, "x"))];
    this.ambient.bubbleMin = this.phone ? (11.5 * this.frame.unit) / this.cam.zoom : 0;
    this.shieldBubbles();
    this.ambient.update(dt, this.elapsed, x, speed, this.cam.x, this.vw / (2 * this.cam.zoom));
    this.updateSigns(x);
    this.drawTrail(dt, x, y, angle, speed);
    if (this.wet > 0 && dt > 0) {
      this.wet = Math.max(0, this.wet - dt);
      if (Math.random() < dt * 34 * Math.min(1, this.wet)) this.fx.drip(x - Math.cos(angle) * 20, y - 60, speed);
    }
    this.drawLips(x, speed);
    this.drawOverlay(x, y, land);
    leanGraphics(this.overlay, false);
    if (sim.mode === "crash" && dt > 0 && crash > 0.55 && Math.random() < dt * 6) this.fx.stars(x + 20, y - 150);
    this.updateCamera(dt, x, y, land);
    this.updateHud(dt, x, y);
    this.updateCoach(dt, x, y, land);
    this.updateSound(dt);
  }

  private toWorld(sx: number, sy: number) {
    const z = this.cam.zoom;
    return { x: this.cam.x + (sx - this.vw / 2) / z, y: this.cam.y + this.cam.dip + (sy - this.vh / 2) / z };
  }

  private shieldBubbles() {
    const hud = this.phoneHud;
    this.ambient.callY = this.toWorld(0, hud ? hud.hudBottom + this.vh * 0.14 : this.vh * 0.31).y;
    this.ambient.bubbleTop = hud ? this.toWorld(0, hud.hudBottom + 4 * this.frame.unit).y : -Infinity;
    this.ambient.avoid = this.hud.calloutBoxes.map((box) => {
      const a = this.toWorld(box.x, box.y);
      const b = this.toWorld(box.right, box.bottom);
      return new Phaser.Geom.Rectangle(a.x, a.y, b.x - a.x, b.y - a.y);
    });
  }

  private underCallout(x: number, y: number, label: Phaser.GameObjects.Text, scale: number) {
    const boxes = this.phoneHud?.calloutBoxes;
    if (!boxes?.length) return false;
    const p = this.toScreen(x, y);
    const z = this.cam.zoom;
    const w = label.width * scale * z;
    const h = label.height * scale * z;
    return boxes.some((box) => p.x + w / 2 > box.x && p.x - w / 2 < box.right && p.y > box.y && p.y - h < box.bottom);
  }

  private signBottom(x0: number, x1: number) {
    let low: number | null = null;
    for (const s of this.signs) {
      if (s.hidden || s.x < x0 || s.x > x1) continue;
      const bottom = s.y + (s.label.height / 2 + 17) * s.label.scaleY;
      if (low === null || bottom > low) low = bottom;
    }
    return low;
  }

  private labelX(x: number, label: Phaser.GameObjects.Text, scale: number): number | null {
    if (!this.phone) return x;
    const z = this.cam.zoom;
    const half = (label.width * scale) / 2 + (8 * this.frame.unit) / z;
    const left = this.cam.x - this.vw / (2 * z);
    const right = this.cam.x + this.vw / (2 * z);
    if (x < left - 60 || x > right + 60) return null;
    return Phaser.Math.Clamp(x, left + half, right - half);
  }

  private updateSigns(x: number) {
    if (!this.phone) {
      if (!this.signsScaled) return;
      this.signsScaled = false;
      for (const s of this.signs) {
        const a = s.hidden ? 0 : 1;
        s.label.setScale(1).setAlpha(a);
        s.board.setScale(1).setPosition(0, 0).setAlpha(a);
      }
      return;
    }
    this.signsScaled = true;
    const z = this.cam.zoom;
    const scale = Math.min(1.8, Math.max(1, (10.5 * this.frame.unit) / (26 * z)));
    const reach = this.vw / (2 * z) + 700;
    for (const s of this.signs) {
      if (s.hidden || Math.abs(s.x - this.cam.x) > reach) continue;
      const a = Math.max(0, Math.min(1, (s.x - (x - 160)) / 220));
      s.label.setScale(scale).setAlpha(a);
      s.board.setScale(scale).setPosition(s.x - s.x * scale, s.y - s.y * scale).setAlpha(a);
    }
  }

  private updateRolling(alpha: number) {
    const road = this.track.surfaces[0];
    const fs = this.phase === "countdown" ? 0 : this.sim.step - 1 + alpha;
    const halfW = this.vw / (2 * this.cam.zoom) + 400;
    for (const o of this.obstacles) {
      const roll = o.obstacle.roll;
      if (!roll) continue;
      const cycle = Math.floor((Math.floor(fs) + roll.phase) / roll.period);
      if (this.rollCycle.get(o) !== cycle) {
        this.rollCycle.set(o, cycle);
        o.hit = false;
        o.view.setAlpha(1).setRotation(0);
      }
      if (o.hit) continue;
      const u = ((((fs + roll.phase) % roll.period) + roll.period) % roll.period) / roll.period;
      const x = o.obstacle.x + roll.length * u;
      o.view.setPosition(x, heightAt(road, x) + LANE_OFFSETS[o.lane]);
      o.view.setVisible(Math.abs(x - this.cam.x) < halfW);
      o.view.setAlpha(Math.max(0, Math.min(1, u * 14, (1 - u) * 14)));
      const child = o.view.list[0] as Phaser.GameObjects.Image | undefined;
      child?.setRotation((roll.length * u) / (o.obstacle.kind === "melon" ? 31 : 17));
    }
  }

  private drawTrail(dt: number, x: number, y: number, angle: number, speed: number) {
    const g = this.trailG;
    g.clear();
    const keep = TRAIL_BY_TIER[this.quality];
    if (dt > 0 && this.phase === "race" && keep > 0) {
      this.trail.push({ x: x - Math.cos(angle) * 70 + Math.sin(angle) * 30, y: y - Math.sin(angle) * 70 - Math.cos(angle) * 30, a: Math.min(1, Math.max(0, (speed - 900) / 900)) });
      if (this.trail.length > keep) this.trail.shift();
    }
    if (keep === 0) this.trail.length = 0;
    if (this.trail.length < 2 || this.bridge.reducedMotion) return;
    const mult = this.sim.show.tricks > 0 ? this.sim.show.mult : 1;
    const color = mult >= 5 ? HEX.sun : mult >= 3 ? HEX.mint : 0xffffff;
    for (let i = 1; i < this.trail.length; i += 1) {
      const p = this.trail[i - 1];
      const q = this.trail[i];
      const k = i / this.trail.length;
      const alpha = k * k * 0.5 * q.a;
      if (alpha < 0.02) continue;
      g.lineStyle(4 + k * 10, color, alpha);
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(q.x, q.y);
      g.strokePath();
      if (this.quality > 0) continue;
      g.lineStyle(2 + k * 4, color, alpha * 0.8);
      g.beginPath();
      g.moveTo(p.x, p.y - 46);
      g.lineTo(q.x, q.y - 46);
      g.strokePath();
    }
  }

  private drawLips(x: number, speed: number) {
    const sim = this.sim;
    for (const lip of this.lipViews) {
      const d = lip.x - x;
      let alpha = 0;
      if (this.phase === "race" && sim.mode === "ground" && lip.surface === sim.surface && d > -20 && d < Math.max(400, speed * 1.0)) {
        const inside = d <= 80 + speed * 0.02;
        alpha = inside ? 0.95 : 0.35 + 0.25 * Math.sin(this.elapsed * 14);
      }
      lip.glow.setAlpha(alpha);
    }
  }

  private drawOverlay(x: number, y: number, land: ReturnType<DownhillSim["predictLanding"]>) {
    const g = this.overlay;
    g.clear();
    this.spinKey.setVisible(false);
    this.chargeKey.setVisible(false);
    const sim = this.sim;
    const p = this.bridge.params;
    if (sim.mode === "ground" && sim.crouch && sim.chargeRatio >= 1) this.chargedFor += this.game.loop.delta / 1000;
    else this.chargedFor = 0;
    if (sim.mode === "ground" && sim.crouch && !sim.finished && this.phase === "race" && this.chargedFor < 0.6) {
      const r = sim.chargeRatio;
      const cx = x - 10;
      const cy = y - 215;
      g.fillStyle(HEX.ink, 0.55);
      g.fillCircle(cx, cy, 30);
      g.lineStyle(9, 0x3a3358, 1);
      g.strokeCircle(cx, cy, 22);
      g.lineStyle(9, r >= 1 ? 0xff7a1a : HEX.sun, 1);
      g.beginPath();
      g.arc(cx, cy, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, r), false);
      g.strokePath();
      if (r >= 1) {
        const label = currentDevice() === "pad" ? "pad" : "keys";
        if (label !== this.capLabel) this.drawCap(label);
        this.chargeCap.setVisible(!this.touchActive);
        this.chargeButton.setVisible(this.touchActive);
        this.chargeKey.setPosition(cx, cy).setVisible(true);
      }
    }
    if (sim.rules.jumpLine && sim.mode === "ground" && sim.crouch && !sim.finished && this.phase === "race") {
      if (!this.jumpLineTip) {
        this.jumpLineTip = true;
        this.hud.tip(this.tipFor("jumpLine"), 3.4);
      }
      const path: number[] = [];
      const hit = sim.predictPop(300, path, 6);
      const n = path.length / 2;
      for (let i = 0; i < n; i += 1) {
        const k = i / Math.max(1, n - 1);
        g.fillStyle(HEX.ink, 0.35 + k * 0.3);
        g.fillCircle(path[i * 2], path[i * 2 + 1] - 30, 10);
        g.fillStyle(sim.chargeRatio >= 1 ? HEX.sun : HEX.white, 0.55 + k * 0.4);
        g.fillCircle(path[i * 2], path[i * 2 + 1] - 30, 6.5);
      }
      if (hit) {
        g.lineStyle(6, HEX.ink, 0.7);
        g.strokeCircle(hit.x, hit.y - 6, 16);
        g.lineStyle(4, HEX.white, 0.95);
        g.strokeCircle(hit.x, hit.y - 6, 16);
      }
    }
    if (this.track.surfaces[sim.surface]?.kind === "sewer" && y > heightAt(this.track.surfaces[0], x) + 60) {
      const ca = Math.cos(sim.angle);
      const sa = Math.sin(sim.angle);
      const hx = x + ca * 70 - sa * -40;
      const hy = y + sa * 70 + ca * -40;
      g.fillStyle(0xfff1a8, 0.22);
      g.fillTriangle(hx, hy, hx + ca * 520 - sa * 120, hy + sa * 520 + ca * 120, hx + ca * 520 + sa * 120, hy + sa * 520 - ca * 120);
      g.fillStyle(0xfff1a8, 0.9);
      g.fillCircle(hx, hy, 9);
    }
    const awning = !!land && this.track.surfaces[land.surface].kind === "awning";
    const guided = this.cues.awningBeat(sim, land) !== null;
    if (land && awning && !guided && this.phase === "race") {
      const ready = land.steps <= p.rhythmPre;
      const r = 24 + Math.min(1, land.steps / 45) * 80;
      g.lineStyle(10, HEX.ink, 0.45);
      g.strokeCircle(land.x, land.y - 8, r);
      g.lineStyle(6, ready ? HEX.mint : HEX.white, 0.95);
      g.strokeCircle(land.x, land.y - 8, r);
      g.fillStyle(ready ? HEX.mint : HEX.white, 0.95);
      g.fillCircle(land.x, land.y - 8, 9);
    }
    const flip = this.cues.flip(sim, land);
    if (flip && this.quality < QUALITY.tiers) this.drawFlip(g, x + Math.sin(sim.angle) * 80, y - Math.cos(sim.angle) * 80, flip.turn, flip.dir);
    if (!land || guided || flip || this.predictedAir < 0.6) return;
    const perfectTol = p.perfectTol + sim.rules.perfectTol;
    if (awning && Math.abs(wrap(sim.angle - land.slope)) * (180 / Math.PI) <= perfectTol) return;
    if (!this.flightTip && this.alignLessons < 3) {
      this.flightTip = true;
      this.alignTip();
    }
    const diff = wrap(sim.angle - land.slope);
    const deg = Math.abs(diff) * (180 / Math.PI);
    const quality = deg <= perfectTol ? 0 : deg <= p.okTol ? 1 : 2;
    const color = [HEX.mint, HEX.sun, 0xff5a4a][quality];
    const lx = land.x;
    const ly = land.y;
    const path: number[] = [];
    sim.predictLanding(land.steps, path, 7);
    for (let i = 0; i + 1 < path.length; i += 2) {
      const k = i / path.length;
      g.fillStyle(0xffffff, 0.18 + k * 0.35);
      g.fillCircle(path[i], path[i + 1] - 30, 5);
    }
    const perfect = (perfectTol * Math.PI) / 180;
    const ok = (p.okTol * Math.PI) / 180;
    const R = 150;
    const fan = (from: number, to: number, fill: number, alpha: number) => {
      g.fillStyle(fill, alpha);
      g.beginPath();
      g.moveTo(lx, ly);
      g.arc(lx, ly, R, from, to, false);
      g.closePath();
      g.fillPath();
    };
    fan(land.slope - ok, land.slope + ok, HEX.sun, 0.24);
    fan(land.slope - perfect, land.slope + perfect, HEX.mint, 0.5);
    const tc = Math.cos(land.slope);
    const ts = Math.sin(land.slope);
    g.lineStyle(5, 0xffffff, 0.85);
    g.beginPath();
    g.moveTo(lx - tc * 90, ly - ts * 90);
    g.lineTo(lx + tc * R, ly + ts * R);
    g.strokePath();
    const ca = Math.cos(sim.angle);
    const sa = Math.sin(sim.angle);
    const at = (u: number, v: number) => ({ x: lx + u * ca - v * sa, y: ly + u * sa + v * ca });
    const outline = [at(-80, -24), at(80, -24), at(80, -74), at(-80, -74)];
    g.fillStyle(color, 0.22);
    g.fillPoints(outline.map((q) => new Phaser.Math.Vector2(q.x, q.y)), true);
    g.lineStyle(5, color, 0.95);
    g.beginPath();
    g.moveTo(outline[0].x, outline[0].y);
    for (let i = 1; i < 4; i += 1) g.lineTo(outline[i].x, outline[i].y);
    g.closePath();
    g.strokePath();
    const w1 = at(-50, -12);
    const w2 = at(50, -12);
    g.strokeCircle(w1.x, w1.y, 12);
    g.strokeCircle(w2.x, w2.y, 12);
    g.lineStyle(4, color, 0.95);
    g.beginPath();
    g.moveTo(lx, ly);
    g.lineTo(lx + ca * R, ly + sa * R);
    g.strokePath();
    g.fillStyle(HEX.ink, 1);
    g.fillCircle(lx, ly, 10);
    g.fillStyle(color, 1);
    g.fillCircle(lx, ly, 6);
    const guideA = land.slope;
    const gc = Math.cos(guideA);
    const gs = Math.sin(guideA);
    g.lineStyle(4, color, 0.7);
    for (let u = -120; u < 120; u += 30) {
      g.beginPath();
      g.moveTo(x + gc * u - gs * -6, y + gs * u + gc * -6);
      g.lineTo(x + gc * (u + 16) - gs * -6, y + gs * (u + 16) + gc * -6);
      g.strokePath();
    }
    if (quality !== 0) {
      const dir = diff > 0 ? -1 : 1;
      const cx = x;
      const cy = y - 70;
      const rr = 135;
      const base = sim.angle - Math.PI / 2;
      const a0 = base - dir * 0.5;
      const a1 = base + dir * 0.55;
      g.lineStyle(9, HEX.ink, 0.7);
      g.beginPath();
      g.arc(cx, cy, rr, a0, a1, dir < 0);
      g.strokePath();
      g.lineStyle(6, color, 1);
      g.beginPath();
      g.arc(cx, cy, rr, a0, a1, dir < 0);
      g.strokePath();
      const ex = cx + Math.cos(a1) * rr;
      const ey = cy + Math.sin(a1) * rr;
      const tx = -Math.sin(a1) * dir;
      const ty = Math.cos(a1) * dir;
      g.fillStyle(color, 1);
      g.fillTriangle(ex + tx * 26, ey + ty * 26, ex - ty * 15, ey + tx * 15, ex + ty * 15, ey - tx * 15);
      if ((this.alignLessons < 3 || this.coachPlan) && !this.touchActive) {
        const z = this.cam.zoom;
        const tall = this.phone;
        const sx = (ex + tx * 70 / z - this.cam.x) * z + this.vw / 2;
        const sy = (ey + ty * 70 / z - this.cam.y - this.cam.dip) * z + this.vh / 2;
        const kx = tall ? Math.max(40 * this.frame.unit, Math.min(this.vw - 40 * this.frame.unit, sx)) : Math.max(440, Math.min(W - 300, sx));
        const ky = tall ? Math.max((this.phoneHud?.hudBottom ?? 0) + 30 * this.frame.unit, Math.min(this.vh - 30 * this.frame.unit, sy)) : Math.max(130, Math.min(H - 140, sy));
        this.spinKeyIcon.setTexture(dir < 0 ? "dd-ico-key-left" : "dd-ico-key-right");
        this.spinKey.setVisible(true).setScale((tall ? this.frame.unit * 0.55 : 1) / z);
        this.spinKey.setPosition(this.cam.x + (kx - this.vw / 2) / z, this.cam.y + this.cam.dip + (ky - this.vh / 2) / z);
      }
    }
  }

  private drawFlip(g: Phaser.GameObjects.Graphics, x: number, y: number, turn: number, dir: -1 | 1) {
    g.lineStyle(20, HEX.ink, 0.45);
    g.strokeCircle(x, y, 150);
    if (turn <= 0) return;
    const from = -Math.PI / 2;
    g.lineStyle(13, HEX.mint, 1);
    g.beginPath();
    g.arc(x, y, 150, from, from + dir * Math.min(1, turn) * Math.PI * 2, dir < 0);
    g.strokePath();
  }

  private challengeBeat(land: ReturnType<DownhillSim["predictLanding"]>): CoachBeat | null {
    const sim = this.sim;
    const { leftHeld, rightHeld } = this.bridge.input;
    return this.cues.flipBeat(sim, land, leftHeld || rightHeld) ?? this.cues.awningBeat(sim, land) ?? this.cues.pigeonBeat(sim) ?? this.cues.floatBeat(sim);
  }

  private updateCoach(dt: number, x: number, y: number, land: ReturnType<DownhillSim["predictLanding"]>) {
    const plan = this.coachPlan;
    const sim = this.sim;
    const racing = this.phase === "race" && !sim.finished;
    const live = !!plan && racing;
    const cue = racing ? this.challengeBeat(land) : null;
    const lesson = live && plan ? plan.tick(dt * plan.scale, dt, { mode: sim.tumbling ? "crash" : sim.mode, surface: sim.surface, x: sim.x, speed: sim.speed, crouch: sim.crouch, angle: sim.angle, land, air: this.predictedAir, perfectTol: this.bridge.params.perfectTol + sim.rules.perfectTol }) : null;
    if (plan && !live) plan.scale = 1;
    const beat = cue ?? lesson;
    const touch = this.touchActive;
    this.hud.coach(touch ? coachButton(beat) : null, dt);
    const tall = this.phone;
    const s = tall ? this.frame.unit * 0.55 : 1;
    const shown = beat && (touch || cue || beat.kind !== "spin") ? beat : null;
    const onAwning = cue?.kind === "jump" && land !== null;
    const p = onAwning ? this.toScreen(land.x, land.y) : this.toScreen(x, y);
    const top = tall ? (this.phoneHud?.hudBottom ?? 0) + 150 * s : 260;
    const z = this.cam.zoom;
    const want = onAwning ? p.y - 8 * z : p.y - 280 * z - 70 * s;
    const sy = Phaser.Math.Clamp(want, top, this.vh - 120 * s);
    const aside = cue && !onAwning && sy - want > 50 * s ? 190 * z + 70 * s : 0;
    const sx = Phaser.Math.Clamp(p.x - 10 * z + aside, 170 * s, this.vw - 170 * s);
    this.coachView.update(dt, shown, sx, sy, s, touch ? "touch" : currentDevice() === "pad" ? "pad" : "keys");
  }

  private floorNear(x: number, near: number) {
    let best = Infinity;
    for (const s of this.track.surfaces) {
      if (!covers(s, x)) continue;
      const h = heightAt(s, x);
      if (h >= near - 60 && h < best) best = h;
    }
    const road = this.track.surfaces[0];
    return Number.isFinite(best) ? best : heightAt(road, Math.max(road.x0, Math.min(x, road.x1)));
  }

  private groundBelow(x: number) {
    const upper = this.track.surfaces[this.sim.surface];
    if (this.sim.surface !== 0 && upper && covers(upper, x)) return heightAt(upper, x);
    return heightAt(this.track.surfaces[0], Math.min(x, this.track.surfaces[0].x1));
  }

  private nextInterest(x: number, reach: number) {
    let best = Infinity;
    for (const lip of this.track.lips) if (lip.surface === this.sim.surface && lip.x > x + 80 && lip.x < x + reach && lip.x < best) best = lip.x;
    for (const o of this.track.obstacles) if (o.x > x + 80 && o.x < x + reach && o.x < best) best = o.x;
    return Number.isFinite(best) ? best : null;
  }

  private updateCamera(dt: number, x: number, y: number, land: ReturnType<DownhillSim["predictLanding"]>) {
    const sim = this.sim;
    const tune = this.bridge.camera;
    const air = sim.mode === "air";
    if (dt > 0) this.camSpeed += (sim.speed - this.camSpeed) * damp(air ? 0.6 : 1.4, dt);
    if (this.closeFrom) {
      this.closeCamera(dt, x, y);
      return;
    }
    if (this.frame.kind === "tall") {
      this.updatePortraitCamera(dt, x, y, land);
      return;
    }
    const forward = Math.max(0, air ? sim.vx : sim.v * Math.cos(sim.angle));
    const k = Math.max(0, Math.min(1, (this.camSpeed - 600) / 1600));
    let zoom = tune.zoomSlow + (tune.zoomFast - tune.zoomSlow) * k * k * (3 - 2 * k);
    const lead = Math.min(forward * tune.lead, (0.5 - 0.24) * (W / zoom));
    let fx = x + lead;
    const interest = this.phase === "race" ? this.nextInterest(x, Math.max(700, forward * 1.15)) : null;
    if (interest !== null) zoom = Math.min(zoom, Math.max(ZOOM_MIN_GROUND, W / (2 * (interest - fx + 280))));
    if (this.phase === "race") {
      for (const t of this.world.rivals) {
        const d = this.world.sample(t, "x") - x;
        if (d < -760 || d > 900) continue;
        const need = d < 0 ? W / (2 * (fx - (x + d) + 260)) : W / (2 * (x + d - fx + 340));
        zoom = Math.min(zoom, Math.max(ZOOM_MIN_RIVAL, need));
      }
    }
    const view = H / zoom;
    const roadLine = Math.min(0.74, Math.max(tune.roadLine, (0.9 * H - 190 * zoom) / H));
    let fy = y - (roadLine - 0.5) * view;
    if (this.track.surfaces[sim.surface]?.kind === "sewer") fy = Math.min(fy, heightAt(this.track.surfaces[0], x) - (roadLine - 0.5) * view + 120);
    const aheadY = this.groundBelow(x + lead + (W / (2 * zoom)) * 0.6);
    const lowest = fy + 0.42 * view;
    if (aheadY + 30 > lowest) fy += aheadY + 30 - lowest;
    const behindY = this.groundBelow(fx - W / (2 * zoom));
    const highest = fy - 0.06 * view;
    if (behindY < highest) {
      const slack = Math.max(0, fy + 0.42 * view - (aheadY + 30));
      const cartRoom = Math.max(0, fy - (y - 0.28 * view));
      fy -= Math.min(highest - behindY, slack, cartRoom);
    }
    const awningLand = !!land && this.track.surfaces[land.surface].kind === "awning";
    if (awningLand && land) {
      const view2 = H / zoom;
      fy = land.y + 60 - (roadLine - 0.5) * view2;
    } else if (land && this.predictedAir > 0.55) {
      const g = this.bridge.params.gravity;
      const apex = sim.vy < 0 ? y - (sim.vy * sim.vy) / (2 * g) : y;
      const minX = Math.min(x, land.x) - 220;
      const maxX = Math.max(x, land.x) + 300;
      const top = Math.min(apex, y) - 220;
      const bottom = Math.max(land.y, y) + 110 + 120 / Math.max(this.cam.zoom, ZOOM_MIN_AIR);
      const fit = Math.min(W / (maxX - minX), H / (bottom - top));
      zoom = Math.max(ZOOM_MIN_AIR, Math.min(zoom, fit));
      fx = Math.max(fx, (minX + maxX) / 2);
      fy = (top + bottom) / 2;
    }
    if (this.phase === "countdown") {
      const g = this.gridSpan;
      const span = Math.max(g.max + 260, x + 300) - Math.min(g.min - 220, x - 300);
      zoom = Math.min(tune.zoomSlow, W / (span + 200));
      fx = (Math.max(g.max + 260, x + 300) + Math.min(g.min - 220, x - 300)) / 2;
      fy = y - (tune.roadLine - 0.5) * (H / zoom) - 30;
    }
    if (this.phase === "done") zoom = Math.min(zoom, this.finishZoom * FINISH_PULL);
    const bigAir = air && this.predictedAir > 0.9;
    if (dt > 0) {
      this.camRush = Math.max(0, this.camRush - dt);
      this.cam.x += (fx - this.cam.x) * damp(6, dt);
      this.cam.y += (fy - this.cam.y) * damp(this.camRush > 0 ? 9 : bigAir ? 3.4 : air ? 2.6 : 3.4, dt);
      this.cam.zoom += (zoom - this.cam.zoom) * damp(zoom < this.cam.zoom ? (bigAir ? 3.2 : 1.9) : 0.9, dt);
      this.cam.shake = Math.max(0, this.cam.shake - dt);
      this.cam.dipVel += (-this.cam.dip * 120 - this.cam.dipVel * 13) * dt;
      this.cam.dip += this.cam.dipVel * dt;
    }
    const z = this.cam.zoom;
    const halfW = W / (2 * z);
    const halfH = H / (2 * z);
    const head = air ? 215 + 90 / z : 200 + 150 / z;
    const foot = 120 / z;
    if (y - head < this.cam.y - halfH) this.cam.y = y - head + halfH;
    if (y + foot > this.cam.y + halfH) this.cam.y = y + foot - halfH;
    const minX = this.cam.x - halfW + ((air ? 0.26 : 0.12) * W) / z;
    const maxX = this.cam.x - halfW + (0.64 * W) / z;
    if (x < minX) this.cam.x += x - minX;
    if (x > maxX) this.cam.x += x - maxX;
    this.applyCamera();
  }

  private updatePortraitCamera(dt: number, x: number, y: number, land: ReturnType<DownhillSim["predictLanding"]>) {
    const host = this.portraitHost(land);
    const t = portraitTarget(host, x, y, land);
    const bigAir = this.sim.mode === "air" && this.predictedAir > 0.9;
    const air = this.sim.mode === "air";
    if (dt > 0) {
      this.camOff += (t.x - x - this.camOff) * damp(5, dt);
      this.cam.x = x + this.camOff;
      const drop = y - this.camCarry;
      if (!air && Math.abs(drop) < 120) this.cam.y += drop;
      this.cam.y += (t.y - this.cam.y) * damp(bigAir ? 3.4 : air ? 2.6 : 3.6, dt);
      this.cam.zoom += (t.zoom - this.cam.zoom) * damp(t.zoom < this.cam.zoom ? (bigAir ? 3.2 : 2.2) : 0.9, dt);
      this.cam.shake = Math.max(0, this.cam.shake - dt);
      this.cam.dipVel += (-this.cam.dip * 120 - this.cam.dipVel * 13) * dt;
      this.cam.dip += this.cam.dipVel * dt;
    }
    portraitClamp(host, this.cam, x, y);
    this.camOff = this.cam.x - x;
    this.camCarry = y;
    this.applyCamera();
  }

  private applyCamera() {
    const shake = this.cam.shake > 0 && !this.bridge.reducedMotion ? this.cam.shake * 26 : 0;
    const sx = shake ? (Math.random() - 0.5) * shake : 0;
    const sy = shake ? (Math.random() - 0.5) * shake : 0;
    const z = this.cam.zoom;
    this.worldCam.setZoom(z);
    this.worldCam.centerOn(this.cam.x + sx, this.cam.y + this.cam.dip + sy);
    const roadScreen = ((this.groundBelow(this.cam.x) - (this.cam.y + this.cam.dip)) * z + this.vh / 2) / this.bgZoom;
    const delta = Math.max(-500, Math.min(1400, roadScreen - this.bridge.camera.roadLine * H));
    const f = Math.max(0, Math.min(1, (this.sampleFadeX + 300 - this.cam.x) / 1800));
    const run = Math.max(0, Math.min(1, ((this.cam.x - this.track.start) / (this.track.finish - this.track.start) - 0.25) / 0.65));
    const dusk = 0.08 + 0.92 * run * run * (3 - 2 * run);
    for (const l of this.parallax) {
      l.strip.scroll(this.cam.x * l.factor);
      l.strip.setY(l.y + delta * l.drift);
      if (l.fade === 2) l.strip.setAlpha(dusk);
      else if (l.fade !== 0) l.strip.setAlpha(l.fade >= 1 ? f : 1 - f);
    }
    for (const l of this.landmarks) {
      const x = l.base - this.cam.x * l.factor;
      const on = x > -400 && x < W + 400;
      l.img.setVisible(on);
      l.img.setPosition(x, l.y + delta * l.drift);
      if (l.light) {
        l.light.setVisible(on && Math.floor(this.time.now / 600) % 2 === 0);
        l.light.setPosition(x, l.img.y - l.img.displayHeight + 4);
      }
    }
    this.sun.y = delta * 0.1;
    for (const f of this.fg) f.sprite.tilePositionX = (this.cam.x * z * f.factor) / this.bgZoom;
    const halfW = this.vw / (2 * z) + 400;
    const i0 = Math.floor((this.cam.x - halfW) / 1800);
    const i1 = Math.floor((this.cam.x + halfW) / 1800);
    const key = `${i0}:${i1}`;
    if (key !== this.visibleChunks) {
      this.visibleChunks = key;
      for (const c of this.chunks) {
        const on = c.x1 >= this.cam.x - halfW && c.x0 <= this.cam.x + halfW;
        for (const o of c.objects) (o as unknown as Phaser.GameObjects.Components.Visible).setVisible(on);
      }
    }
  }

  private gapFor(index: number, x: number, time: number) {
    const t = this.world.rivals[index];
    const rt = timeAtX(t.frames, x);
    return Number.isFinite(rt) ? rt - time : Infinity;
  }

  private updateHud(dt: number, x: number, y: number) {
    const sim = this.sim;
    const tall = this.frame.kind === "tall";
    const u = this.frame.unit;
    const hudBottom = this.phoneHud?.hudBottom ?? 0;
    const phone = this.phone;
    const above = this.toScreen(x + 30, y - 300);
    const anchor = phone ? (above.y >= hudBottom + 60 * u ? above : this.toScreen(x - 60, y + 130)) : above.y >= 410 ? above : this.toScreen(x - 120, y + 170);
    const speed = this.phase === "countdown" ? 0 : sim.speed;
    const tier = tierOf(speed);
    this.lastTier = tier;
    const time = sim.finished ? sim.finishTime : this.phase === "countdown" ? 0 : sim.step * DT;
    const step = this.phase === "countdown" ? 0 : sim.step;
    const markers: Marker[] = [];
    const edges: EdgeTag[] = [];
    const entries: { name: string; color: number; you: boolean; x: number; gap: number; finish: number; flash: number; who: string }[] = [];
    this.edged.clear();
    this.playerFlash = Math.max(0, this.playerFlash - dt * 1.5);
    entries.push({ name: this.copy.you, color: PLAYER_COLOR, you: true, x, gap: 0, finish: sim.finished ? sim.finishTime : Infinity, flash: this.playerFlash, who: this.player });
    {
      for (let ri = 0; ri < this.rivals.length; ri += 1) {
        const r = this.rivals[ri];
        const t = this.world.rivals[ri];
        const rx = this.world.sample(t, "x");
        const ry = this.world.sample(t, "y");
        markers.push({ x: rx, color: r.color, letter: r.letter });
        const rivalFinish = t.finished ? t.finishTime : t.frames.finishTime;
        const gap = this.phase === "countdown" ? 0 : sim.finished ? rivalFinish - sim.finishTime : this.gapFor(ri, x, time);
        r.flash = Math.max(0, r.flash - dt * 1.5);
        entries.push({ name: r.name, color: r.color, you: false, x: rx, gap, finish: t.finished || sim.finished ? rivalFinish : Infinity, flash: r.flash, who: r.id });
        if (this.phase === "race" && !sim.finished) {
          const ahead = rx > x;
          if (this.raceTime < 1.2) r.ahead = ahead;
          else if (ahead !== r.ahead) {
            r.pending += dt;
            if (r.pending > 0.3) {
              r.ahead = ahead;
              r.pending = 0;
              r.flash = 1;
              this.playerFlash = 1;
              if (ahead) {
                this.voice.say(r.id, this.copy.voices[r.id].pass);
                this.shout(`pass-${r.id}`, this.copy.passedBy[r.id], { priority: 3, color: "#ffb08a", size: 50 });
                this.sfx(DOWNHILL_SFX.passDown);
                this.cart.react("passedBy");
                r.view.react("passed");
              } else {
                this.voice.say(r.id, this.copy.voices[r.id].passed);
                this.shout(`pass-${r.id}`, this.copy.passed[r.id], { priority: 3, color: CSS.mint, size: 54 });
                this.sfx(DOWNHILL_SFX.passUp);
                this.cart.react("passed");
                r.view.react("passedBy");
              }
            }
          } else r.pending = 0;
          const sp = this.toScreen(rx, ry - 120);
          const edgeIn = Math.max(30, (r.label.width * r.label.scaleX * this.cam.zoom) / 2 + 8);
          if (!tall && (sp.x > W - edgeIn || sp.x < edgeIn) && Number.isFinite(gap)) {
            this.edged.add(r.id);
            const secs = formatSeconds(Math.abs(gap), this.bridge.locale);
            const side = sp.x > W - edgeIn ? "right" : "left";
            let ty = Math.max(330, Math.min(860, sp.y));
            if (side === "left" && ty > anchor.y - 40) ty = Math.max(250, anchor.y - 40);
            edges.push({ side, y: ty, color: r.color, text: `${r.name.toUpperCase()} ${secs} s` });
          }
        }
      }
    }
    const ghost = this.bridge.form.ghost;
    if (ghost && this.bridge.ghost) markers.push({ x: ghost.frames.x[Math.min(step, ghost.frames.length - 1)], color: 0xffffff, letter: "", ghost: true });
    markers.push({ x, color: PLAYER_COLOR, letter: "", you: true });
    const byGap = this.phase !== "countdown";
    entries.sort((p, q) => {
      if (Number.isFinite(p.finish) || Number.isFinite(q.finish)) return p.finish - q.finish;
      if (byGap && Number.isFinite(p.gap) && Number.isFinite(q.gap) && p.gap !== q.gap) return p.gap - q.gap;
      return q.x - p.x;
    });
    const rows: StandingRow[] = entries.map((e) => {
      let gap = "";
      if (e.you) gap = "";
      else if (this.phase !== "countdown" && Number.isFinite(e.gap)) gap = `${e.gap < 0 ? "−" : "+"}${formatSeconds(Math.abs(e.gap), this.bridge.locale)} s`;
      return { name: e.name, color: e.color, you: e.you, gap, flash: e.flash, who: e.who };
    });
    const showHint = !this.coachPlan?.slow && this.phase !== "done" && time < (this.bridge.form.runs < 2 ? 14 : 6) && !(this.jumpedThisRun && time > 5);
    const pins = tall && this.phase === "race" && !sim.finished ? this.hazardPins(x) : undefined;
    stackEdges(edges, anchor.y);
    const clockSteps = CLOCK_STEPS[this.quality];
    const clock = this.phase === "race" && !sim.finished ? Math.floor(sim.step / clockSteps) * clockSteps * DT : time;
    this.hud.update(dt, { time: clock, rows, speed, tier, trend: this.trend, markers, edges, finishX: this.track.finish, startX: this.track.start, reduced: this.bridge.reducedMotion, showHint, anchor, pins, started: this.phase !== "countdown" });
    const sh = sim.show;
    this.hud.showMeter(dt, { total: sh.total, seq: sh.seq + (sim.posing ? sim.posePending : 0), mult: sh.mult, timer: sh.timer / 300, active: sh.tricks > 0 || sim.posing });
  }

  private hazardPins(x: number): Pin[] {
    const sim = this.sim;
    const speed = Math.max(700, sim.speed);
    const right = this.cam.x + this.vw / (2 * this.cam.zoom) - 30;
    const reach = speed * 1.35;
    const found: { x: number; y: number; kind: Pin["kind"] }[] = [];
    const surface = sim.mode === "ground" ? sim.surface : 0;
    for (const o of this.obstacles) {
      const ob = o.obstacle;
      if (o.lane !== 0 || o.hit || ob.roll || ob.kind === "gold" || ob.x <= right || ob.x - x > reach) continue;
      if (ob.surface !== surface) continue;
      const ground = heightAt(this.track.surfaces[ob.surface], ob.x);
      const duck = ob.low > 40;
      found.push({ x: ob.x, y: ground - (duck ? ob.low + 30 : Math.max(50, ob.high * 0.6)), kind: duck ? "duck" : "jump" });
    }
    for (const lip of this.track.lips) {
      if (lip.surface !== surface || lip.x <= right || lip.x - x > reach) continue;
      found.push({ x: lip.x, y: heightAt(this.track.surfaces[lip.surface], lip.x - 1) - 40, kind: "ramp" });
    }
    found.sort((a, b) => a.x - b.x);
    const edge = right - x;
    return found.slice(0, 2).map((f) => ({ y: this.toScreen(f.x, f.y).y, kind: f.kind, near: Math.max(0, Math.min(1, 1 - (f.x - x - edge) / Math.max(1, reach - edge))) }));
  }

  private updateSound(dt: number) {
    if (dt === 0 || this.phase === "countdown") return;
    const sim = this.sim;
    const speed = sim.speed;
    if (sim.mode !== "air" && speed > 40) {
      this.rollT -= dt;
      if (this.rollT <= 0) {
        this.rollT = 0.06;
        getAudio().play(rollGrain(speed, sim.onCobbles, sim.crouch));
      }
    }
    if (speed > 900) {
      this.windT -= dt;
      if (this.windT <= 0) {
        this.windT = 0.13;
        getAudio().play(windGrain(speed));
      }
    }
    if (sim.mode === "air" && Math.abs(sim.spin) > 3) {
      this.spinT -= dt;
      if (this.spinT <= 0) {
        this.spinT = 0.2;
        this.sfx(DOWNHILL_SFX.spin, 0.8, 0.9 + Math.abs(sim.spin) * 0.03);
      }
    } else this.spinT = 0;
    if (sim.paddling) {
      this.paddleT -= dt;
      if (this.paddleT <= 0) {
        this.paddleT = 0.3;
        this.sfx(PADDLE);
      }
    }
  }
}
