import * as Phaser from "phaser";
import { ArrowRight, Check, Ear, Flower2, Heart, Music2, Play, Pointer, ThumbsDown, ThumbsUp, Volume2, VolumeX, X, type IconNode } from "lucide";
import type { Locale } from "@/i18n/locales";
import { loadIcons } from "@/games/kit/icons";
import { reportFailedLoads } from "@/games/kit/load";
import { pressed } from "@/games/kit/press";
import { fillRound } from "@/games/kit/shapes";
import { BALLOON_FONT, cartoonText, evenLines, fitText, plate, speechBalloon, thoughtBalloon } from "@/games/kit/ui";
import { formatNumber } from "@/i18n/format";
import { getAudio } from "@/lib/audio/engine";
import { trackById } from "@/lib/audio/tracks";
import { StingPlayer } from "@/games/kit/sting";
import { AudibleClock, SongPlayer, onBeat, onBeatSound, pitched, toneFreq, type CrowdReaction } from "../audio/player";
import { Studio, type Tune } from "../audio/studio";
import type { Stage } from "../audio/voices";
import { TALENT_COPY, type CrowdLine, type TalentCopy } from "../copy";
import { judge, runScore, STARS, TAP_OFFSET, type JudgeEvent, type Mark, type TapLog, type Verdict } from "../sim/judge";
import { barAt, beatMsAt, type BandMember, type ChartNote, type CompiledSong, type RoundId, type Signal, type SongId } from "../song/notation";
import { compiledSong, roundOf, ROUNDS, SONG_ORDER } from "../song/songs";
import { ART_FILES } from "./artManifest";
import { DEMO_OF, ShowCard, type CardButtonId, type CardContent } from "./card";
import { AD_ORDER, adKeys, CommercialBreak, RoundBumper, type AdId } from "./interstitials";
import { AMP, FEET, HOST_BOX, KID_UNIT } from "./figure";
import { Crowd, type CrowdMode, type Fan } from "./crowd";
import { Jury, plateBase } from "./jury";
import { medleyLook, SONG_LOOKS, StageLights, type LightMode } from "./lights";
import { GRAY, IconPool, MEMBER_COLOR, RING_GAP, TALLY_GAP, drawBeatLine, drawCall, drawEcho, drawNote, drawPop, drawRegion, drawRingBase, drawRingFront, drawSparks, drawTail, drawTailEnd, drawTally, drawTrack, ghostAlpha, hasRoom, noteGaps, ribbon, shade, type PopStrength, type Spark, type TallyState } from "./lane";
import { layoutFor, toWorld, type Layout, type Shape, type Spot } from "./layout";
import { CSS, HEX } from "@/games/kit/colors";

const NOTE_GLYPH: IconNode = Music2.map(([tag, attrs]): IconNode[number] => [tag, tag === "circle" ? { ...attrs, fill: CSS.ink } : attrs]);

export type RunReport = { song: SongId; verdict: Verdict; log: TapLog };
export type Carry = { song: SongId; presses: { down: number; up: number }[]; resumeAt: number };

export type TalentBridge = {
  locale: Locale;
  fonts: { display: string; body: string };
  shape: Shape;
  touch: boolean;
  inlineScore: boolean;
  reducedMotion: boolean;
  tutorial: { seen: () => boolean; done: () => void };
  rounds: { due: (round: RoundId) => boolean; done: (round: RoundId) => void };
  onLoad: (value: number) => void;
  onError: (error: unknown) => void;
  onReady: () => void;
  onRun: (report: RunReport) => void;
  onPauseRequest: () => void;
  onScore: (score: number) => void;
  onSkip: () => void;
  announce: (message: string) => void;
};

type Mode = "idle" | "bumper" | "intro" | "tutorial" | "countin" | "playing" | "paused" | "resuming" | "cut" | "results";
type HostMood = "neutral" | "happy" | "excited" | "surprised" | "sad" | "static" | "wave";
type Pose = "ready" | "hit" | "finish";
type KidFace = "normal" | "happy" | "wow" | "worried";
type Gaze = "left" | "right" | "up";
type Incident = "flicker" | "buzzer" | "flower" | "sign";
type Kid = Exclude<BandMember, "404">;

const BAND: Kid[] = ["deco", "lina", "bruno", "mila"];
const MARK_COLOR: Record<Mark, string> = { perfect: CSS.sun, good: CSS.mint, near: CSS.cream, miss: CSS.tomato, held: CSS.sun, dropped: CSS.tomato, noise: CSS.tomato };
const MARK_TINT: Record<Mark, number> = { perfect: HEX.sun, good: HEX.mint, near: HEX.cream, miss: HEX.tomato, held: HEX.sun, dropped: HEX.tomato, noise: HEX.tomato };
const SONG_FACES: Record<SongId, readonly string[]> = { theme: ["head-deco-happy"], signoff: ["head-lina-happy"], recess: ["head-mila-happy"], street: ["head-bruno-happy"], static: ["host-happy"], medley: BAND.map((kid) => `head-${kid}-happy`), encore: BAND.map((kid) => `head-${kid}-happy`) };
const CUT_STING = [69, 72, 76, 74, 72, 69];
const CARD_MODES: Mode[] = ["intro", "tutorial"];
const OFFSTAGE: Mode[] = ["idle", "bumper", "intro", "tutorial"];
const MISS_FALL_MS = 480;
const SPARK_MS = 380;
const TALK_MS = 2600;
const LISTEN_TAIL_MS = 150;
const POP_MS = 260;
const PRESS_MS = 110;
const MISS_QUIET_MS = 220;
const RECHECK_MS = 300;
const READOUT_MS = 560;
const READOUT_FADE_MS = 140;
const APPLAUSE_MS = 150;
const PLATE_GAP_MS = 450;
const FINALE_TALK_MS = 3600;
const BUMPER_SKIP_MS = 350;
const AD_DELAY_MS = 950;
const BOW_DELAY_MS = 600;
const HEAD_HUG = 90;
const HEAD_GAP = 10;
const STACK_WRAPS = [0.36, 0.4, 0.44, 0.48, 0.52];
const SNUG_FONT = 0.88;
const SNUG_COST = 1500;
const TITLE_LEADING = 0.2;
const SUB_TUCK = 0.12;
const BOW_ORDER: BandMember[] = ["deco", "lina", "404", "bruno", "mila"];
const FANFARE: Record<Exclude<RoundId, "encore">, Tune> = {
  heats: [
    [72, 0, 0.14],
    [76, 0.14, 0.14],
    [79, 0.28, 0.14],
    [84, 0.42, 0.7],
    [76, 0.42, 0.7],
  ],
  semifinal: [
    [67, 0, 0.12],
    [72, 0.12, 0.12],
    [76, 0.24, 0.12],
    [79, 0.36, 0.12],
    [76, 0.48, 0.12],
    [84, 0.6, 0.8],
    [79, 0.6, 0.8],
  ],
  final: [
    [72, 0, 0.11],
    [76, 0.11, 0.11],
    [79, 0.22, 0.11],
    [84, 0.33, 0.11],
    [88, 0.44, 0.11],
    [91, 0.6, 1],
    [84, 0.6, 1],
    [79, 0.6, 1],
  ],
};
const ENCORE_FANFARE: Tune = [
  [76, 0, 0.1],
  [79, 0.1, 0.1],
  [84, 0.2, 0.1],
  [79, 0.3, 0.1],
  [84, 0.4, 0.1],
  [88, 0.5, 0.9],
  [84, 0.5, 0.9],
  [79, 0.5, 0.9],
];
const AD_JINGLE: Tune = [
  [76, 0, 0.1],
  [79, 0.12, 0.1],
  [81, 0.24, 0.1],
  [79, 0.36, 0.1],
  [84, 0.5, 0.45],
];
const BUMPER_CHEER = { mood: "cheer", shouts: 6, claps: 45, seconds: 1.8, whistles: 1, level: 0.6 } as const;
const SKIP_AFTER_MS = 700;
const MAIN_SONGS = ROUNDS.filter((round) => round.id !== "encore").reduce((sum, round) => sum + round.songs.length, 0);
const GLANCE_LEAD_MS = 1300;
const GLANCE_JURY_MS = 1600;
const GLANCE_END_MS = 2600;
const GLANCE_STAGGER_MS = 220;
const WORRY_MS = 1400;
const BREATH = 0.012;
const BREATH_MS = 900;
const FLOAT_RISE = 110;
const INCIDENTS_PER_SONG = 2;
const INCIDENT_DELAY_MS = 1400;
const FLOWER_MS = 1000;
const SIGN_MS = 2800;
const FLOAT_SHORT = 60;
const CLOSE_TALK_MS = 1900;
const CLOSE_FACE_MS = 2600;
const HOP_MS = 170;
const RECORDING_LEVEL = 0.7;
const HOST_HIT_MS = 150;
const CROWD_SOUND_GAP_MS = 2500;
const PATIENT_CROWD = 0.4;
const GROOVE_HIT_BEATS = 0.22;
const COMMENT_GAP_MS = 20000;
const COMMENT_QUIET_MS = 1500;
const LOST_REPEAT_MS = 7000;
const HUNDRED = 100;
const ECHO_CHECK_MS = 300;
const GROOVE: Record<Kid, { every: number; at: number }> = {
  deco: { every: 2, at: 1 },
  lina: { every: 2, at: 0 },
  bruno: { every: 1, at: 0.5 },
  mila: { every: 4, at: 2 },
};

type Pop = { born: number; x: number; color: number; tint: number; strength: PopStrength };
type Chip = { text: string; color: number; heard: boolean };
function fitKid(img: Phaser.GameObjects.Image, key: string) {
  const [x, y, w, h, res] = ART_FILES[key];
  return img.setTexture(key).setOrigin(-x / w, -y / h).setScale(KID_UNIT / res);
}

function tintKid(view: KidView, tint: number) {
  for (const img of [view.hair, view.body, view.head, view.front]) img?.setTint(tint);
}

type KidView = { root: Phaser.GameObjects.Container; body: Phaser.GameObjects.Image; head: Phaser.GameObjects.Image; front: Phaser.GameObjects.Image; hair: Phaser.GameObjects.Image | null; lead: boolean; pose: Pose; poseUntil: number; face: KidFace; flash: KidFace; faceUntil: number; base: KidFace; spot: Spot; finish: boolean; gaze: Gaze; gazeFrom: number; gazeUntil: number; faceKey: string; breath: number };

const weight = (view: KidView) => (view.lead ? "-lead" : "");

function dressKid(id: Kid, view: KidView) {
  const tag = weight(view);
  if (view.hair) fitKid(view.hair, `hair-${id}${tag}`);
  fitKid(view.body, `body-${id}-${view.pose}${tag}`);
  fitKid(view.head, `head-${id}-${view.face}${tag}`);
  fitKid(view.front, `front-${id}-${view.pose}${tag}`);
  view.faceKey = view.face;
}
type Floater = { img: Phaser.GameObjects.Image; born: number; x: number; y: number; drift: number; rise: number };
type ListenSpan = { from: number; to: number; echo: boolean };

type Rect = { x: number; y: number; w: number; h: number };

function overlap(a: Rect, b: Rect) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

function sentence(text: string) {
  return /[.!?…]$/.test(text) ? text : `${text}.`;
}

function byBar(notes: ChartNote[]) {
  const map = new Map<number, ChartNote[]>();
  for (const n of notes) map.set(n.bar, [...(map.get(n.bar) ?? []), n]);
  return map;
}

export class StageScene extends Phaser.Scene {
  private bridge!: TalentBridge;
  private copy!: TalentCopy;
  private L!: Layout;
  private laneY = 0;
  private songId: SongId = "theme";
  private compiled!: CompiledSong;
  private mode: Mode = "idle";
  private modeSince = 0;
  private stage: Stage | null = null;
  private clock: AudibleClock | null = null;
  private player: SongPlayer | null = null;
  private studio: Studio | null = null;
  private bumper!: RoundBumper;
  private commercial!: CommercialBreak;
  private adTurn = Math.floor(Math.random() * AD_ORDER.length);
  private shownAd: AdId = AD_ORDER[this.adTurn];
  private adAt = 0;
  private bowAt = 0;
  private heldAt = 0;
  private bowed = false;
  private confetti: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
  private t0 = 0;
  private tutorialSeen = false;
  private presses: { down: number; up: number | null }[] = [];
  private active = new Map<string, { down: number; up: number | null }>();
  private verdict: Verdict | null = null;
  private marked = new Map<string, number>();
  private markedUntil = -Infinity;
  private platesShown = new Set<number>();
  private displayCrowd = 70;
  private lastSignal: Signal = "clear";
  private segment = 0;
  private lastSongMs = 0;
  private resumeAt = 0;

  private notesG!: Phaser.GameObjects.Graphics;
  private noteIcons!: IconPool;
  private missIcons!: IconPool;
  private ghostG!: Phaser.GameObjects.Graphics;
  private ghostIcons!: IconPool;
  private ringBaseG!: Phaser.GameObjects.Graphics;
  private ringFrontG!: Phaser.GameObjects.Graphics;
  private meterG!: Phaser.GameObjects.Graphics;
  private progressG!: Phaser.GameObjects.Graphics;
  private spotG!: Phaser.GameObjects.Graphics;
  private liveDot!: Phaser.GameObjects.Graphics;
  private livePill!: Phaser.GameObjects.Container;
  private lostTile!: Phaser.GameObjects.TileSprite;
  private weakTile!: Phaser.GameObjects.TileSprite;
  private lostMask!: Phaser.GameObjects.Graphics;
  private weakMask!: Phaser.GameObjects.Graphics;
  private host!: Phaser.GameObjects.Image;
  private hostSpot!: Spot;
  private hostLead = false;
  private hostMood: HostMood = "wave";
  private hostOverride: HostMood | null = null;
  private hostUntil = 0;
  private crowd!: Crowd;
  private jury!: Jury;
  private stageLights!: StageLights;
  private ampCone!: Phaser.GameObjects.Image;
  private ampScale = 1;
  private missRun = 0;
  private lastNoteEnd = 0;
  private noteGap: number[] = [];
  private applauded = false;
  private crowdSoundAt = -Infinity;
  private lastFrame = 0;
  private bubble!: Phaser.GameObjects.Container;
  private bubbleBg!: Phaser.GameObjects.Graphics;
  private bubbleText!: Phaser.GameObjects.Text;
  private bubbleUntil = 0;
  private kids = new Map<Kid, KidView>();
  private titleText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private scoreShown = -1;
  private hint!: Phaser.GameObjects.Container;
  private countText!: Phaser.GameObjects.Text;
  private subtitleText!: Phaser.GameObjects.Text;
  private nameTag!: Phaser.GameObjects.Container;
  private nameTagBg!: Phaser.GameObjects.Graphics;
  private nameTagText!: Phaser.GameObjects.Text;
  private nameTagW = 0;
  private streak!: Phaser.GameObjects.Container;
  private streakBg!: Phaser.GameObjects.Graphics;
  private streakText!: Phaser.GameObjects.Text;
  private streakShown = 0;
  private labels: Phaser.GameObjects.Text[] = [];
  private readout!: Phaser.GameObjects.Container;
  private chipBg!: Phaser.GameObjects.Graphics;
  private chipText!: Phaser.GameObjects.Text;
  private wordText!: Phaser.GameObjects.Text;
  private readoutBorn = -Infinity;
  private readoutUntil = -Infinity;
  private readoutFit = 1;
  private keepReadout = false;
  private pops: Pop[] = [];
  private popIcons!: IconPool;
  private pressAt = -Infinity;
  private actionAt = -Infinity;
  private sparks: Spark[] = [];
  private flash = { born: -Infinity, color: HEX.sun };
  private shakeUntil = 0;
  private missAt = new Map<number, number>();
  private chase: { x: number; y: number }[] = [];
  private floaters: Floater[] = [];
  private card!: ShowCard;
  private pressedButton: CardButtonId | null = null;
  private callsByBar = new Map<number, ChartNote[]>();
  private echoesByBar = new Map<number, ChartNote[]>();
  private listenSpans: ListenSpan[] = [];
  private listenSeen = 0;
  private callSeen = 0;
  private coached = false;
  private ear!: Phaser.GameObjects.Container;
  private talk!: Phaser.GameObjects.Container;
  private talkBg!: Phaser.GameObjects.Graphics;
  private talkText!: Phaser.GameObjects.Text;
  private talkFan: Fan | null = null;
  private talkUntil = 0;
  private talkNext = 0;
  private talkRecent: string[] = [];
  private talkStreak = 0;
  private talkCold = false;
  private lineTurns = new Map<string, number>();
  private commentAt = -Infinity;
  private lostSaidAt = -Infinity;
  private secrets = { antenna: 0, echo: 0 };
  private echoChecked = new Set<number>();
  private hundredSaid = false;
  private recording!: StingPlayer;
  private incidentAt = new Map<number, Incident>();
  private jamBar = -1;
  private props: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super("stage");
  }

  preload() {
    const bridge = this.registry.get("bridge") as TalentBridge;
    this.load.on(Phaser.Loader.Events.PROGRESS, (value: number) => bridge.onLoad(value));
    const { art } = layoutFor(bridge.shape.kind, bridge.shape.W, bridge.shape.H);
    const firstAd = adKeys(AD_ORDER[this.adTurn]);
    for (const name of Object.keys(ART_FILES)) {
      if (/^(studio|jury-desk)-/.test(name) && name !== art.key && name !== art.desk) continue;
      if (name.startsWith("ad-") && !firstAd.includes(name)) continue;
      this.queueArt(name);
    }
    loadIcons(this, [
      { key: "icon-pointer", icon: Pointer, size: 96, color: CSS.ink, fill: CSS.cream, strokeWidth: 2 },
      { key: "icon-play", icon: Play, size: 64, color: CSS.ink, fill: CSS.ink, strokeWidth: 2.4 },
      { key: "icon-next", icon: ArrowRight, size: 64, color: CSS.ink, strokeWidth: 3.2 },
      { key: "icon-sound", icon: Volume2, size: 40, color: CSS.ink, strokeWidth: 2.6 },
      { key: "icon-sound-off", icon: VolumeX, size: 40, color: CSS.ink, strokeWidth: 2.6 },
      { key: "icon-flower", icon: Flower2, size: 96, color: CSS.ink, fill: CSS.bubblegum, strokeWidth: 2 },
      { key: "icon-heart", icon: Heart, size: 116, color: CSS.ink, fill: CSS.bubblegum, strokeWidth: 1.8 },
      { key: "icon-thumbs-up", icon: ThumbsUp, size: 116, color: CSS.ink, fill: CSS.sun, strokeWidth: 1.8 },
      { key: "icon-thumbs-down", icon: ThumbsDown, size: 116, color: CSS.ink, fill: CSS.tomato, strokeWidth: 1.8 },
      { key: "icon-note", icon: NOTE_GLYPH, size: 96, color: CSS.ink, strokeWidth: 2.6 },
      { key: "icon-miss", icon: X, size: 128, color: CSS.tomato, strokeWidth: 2.4 },
      { key: "icon-check", icon: Check, size: 96, color: CSS.ink, strokeWidth: 3.4 },
      { key: "icon-ear", icon: Ear, size: 96, color: CSS.plum300, strokeWidth: 2.6 },
      { key: "icon-ear-ink", icon: Ear, size: 96, color: CSS.ink, strokeWidth: 6 },
    ]);
    reportFailedLoads(this, bridge.onError);
  }

  create() {
    this.bridge = this.registry.get("bridge") as TalentBridge;
    this.copy = TALENT_COPY[this.bridge.locale];
    const shape = this.bridge.shape;
    this.L = layoutFor(shape.kind, shape.W, shape.H);
    this.laneY = this.L.lane.track.y + this.L.lane.track.h / 2;
    this.tutorialSeen = this.bridge.tutorial.seen();
    this.makeStaticTexture();
    this.makeNoteTexture();
    this.buildBackdrop();
    this.jury = new Jury(this, this.L, this.copy.jury, this.copy.host.shh, { name: (size) => this.font("display", size, CSS.ink), grade: this.font("display", 62, CSS.ink), shh: { size: this.L.text.bubble, color: CSS.tomato, font: this.bridge.fonts.display, stroke: 0.19 } }, this.bridge.reducedMotion);
    this.buildHost();
    this.buildBand();
    this.crowd = new Crowd(this, this.L, this.bridge.reducedMotion);
    this.buildTalk();
    this.buildLane();
    this.buildHud();
    const kind = this.L.kind;
    this.card = new ShowCard(
      this,
      this.copy,
      this.bridge.fonts,
      this.L.card,
      { title: this.L.text.cardTitle, body: this.L.text.cardBody, small: this.L.text.cardSmall, tag: this.L.text.demoTag },
      kind === "phone" ? "phone" : kind === "portrait" ? "stacked" : "row",
      this.bridge.reducedMotion,
    );
    this.bumper = new RoundBumper(this, this.L, this.bridge.fonts, this.bridge.reducedMotion);
    this.commercial = new CommercialBreak(this, this.L, this.bridge.fonts, this.bridge.reducedMotion, this.adTurn);
    this.makeConfettiTexture();
    this.setSong("theme");
    this.setMode("idle");
    this.events.once(Phaser.Scenes.Events.CREATE, () => this.bridge.onReady());
    this.recording = new StingPlayer("live", RECORDING_LEVEL);
    const close = () => {
      this.recording.destroy();
      this.player?.dispose();
      this.studio?.dispose();
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, close);
    this.events.once(Phaser.Scenes.Events.DESTROY, () => this.recording.destroy());
  }

  private font(kind: "display" | "body", size: number, color = CSS.cream): Phaser.Types.GameObjects.Text.TextStyle {
    return { fontFamily: this.bridge.fonts[kind], fontSize: `${size}px`, color, fontStyle: kind === "body" ? "700" : undefined };
  }

  private makeStaticTexture() {
    if (this.textures.exists("talent-static")) return;
    const tex = this.textures.createCanvas("talent-static", 96, 48);
    if (!tex) return;
    const ctx = tex.getContext();
    const img = ctx.createImageData(96, 48);
    let seed = 404;
    for (let i = 0; i < 96 * 48; i += 1) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const v = 70 + (seed % 100);
      img.data[i * 4] = v;
      img.data[i * 4 + 1] = v;
      img.data[i * 4 + 2] = v + 12;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    tex.refresh();
    tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }

  private makeConfettiTexture() {
    if (this.textures.exists("confetti")) return;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1).fillRect(0, 0, 16, 9);
    g.generateTexture("confetti", 16, 9);
    g.destroy();
  }

  private makeNoteTexture() {
    if (this.textures.exists("note-glyph")) return;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    const glyph = (grow: number, color: number) => {
      g.fillStyle(color, 1);
      g.fillEllipse(20, 50, 28 + grow * 2, 20 + grow * 2);
      g.fillRect(29 - grow, 8 - grow, 8 + grow * 2, 44 + grow);
      g.fillTriangle(33 - grow, 8 - grow, 54 + grow, 24, 33 - grow, 32 + grow);
    };
    glyph(5, HEX.ink);
    glyph(0, 0xffffff);
    g.generateTexture("note-glyph", 64, 68);
    g.destroy();
  }

  private buildBackdrop() {
    const L = this.L;
    const art = L.art;
    const back = this.add.graphics().setDepth(0);
    if (L.kind === "phone" || L.kind === "wide") back.fillStyle(HEX.plum950, 1).fillRect(0, L.stage.front, L.W, L.H - L.stage.front);
    if (art.sides > 0) {
      const wood = HEX.wood;
      back.fillStyle(wood, 1).fillRect(0, L.stage.top, art.sides + 4, L.stage.front - L.stage.top).fillRect(L.W - art.sides - 4, L.stage.top, art.sides + 4, L.stage.front - L.stage.top);
      back.fillStyle(HEX.woodDark, 1).fillRect(0, L.stage.front - 18 * art.k, L.W, 18 * art.k);
      back.lineStyle(5, HEX.ink, 1).lineBetween(0, L.stage.top, L.W, L.stage.top).lineBetween(0, L.stage.front, L.W, L.stage.front);
    }
    this.add.image(art.x, art.y, art.key).setOrigin(0, 0).setScale(art.k).setDepth(0);
    if (art.sides > 0) {
      const h = L.stage.top + 6;
      const w = art.sides + 24 * art.k;
      this.add.image(0, 0, "curtain-side").setOrigin(0, 0).setDisplaySize(w, h).setDepth(0.5);
      this.add.image(L.W, 0, "curtain-side").setOrigin(1, 0).setFlipX(true).setDisplaySize(w, h).setDepth(0.5);
    }
    if (art.valance > 0) this.add.image(0, 0, "valance-wide").setOrigin(0, 0).setScale(art.valance).setDepth(0.6);
    this.spotG = this.add.graphics().setDepth(1);
    const p = L.performer;
    for (const s of L.spots) {
      this.spotG.fillStyle(HEX.sunPale, 0.11).fillTriangle(s.x - 14, s.y, s.x + 14, s.y, p.x + p.podium, p.y);
      this.spotG.fillTriangle(s.x - 14, s.y, p.x - p.podium, p.y, p.x + p.podium, p.y);
    }
    this.spotG.fillStyle(HEX.sunPale, 0.26).fillEllipse(p.x, p.y, p.podium * 2 - 10, p.podium * 0.3);
    this.stageLights = new StageLights(this, L, this.bridge.reducedMotion, this.spotG);
    const amp = L.amp;
    this.add.image(amp.x, amp.y, "stage-amp").setOrigin(0.5, 1).setScale(amp.scale / 2).setDepth(3.5);
    this.ampScale = amp.scale / 2;
    this.ampCone = this.add
      .image(amp.x + (AMP.cone.x - AMP.w / 2) * amp.scale, amp.y - (AMP.h - AMP.cone.y) * amp.scale, "amp-cone")
      .setScale(this.ampScale)
      .setDepth(3.51);
  }

  private buildHud() {
    const L = this.L;
    const stacked = L.title.wrap !== null;
    this.titleText = cartoonText(this, L.title.x, L.title.y, "", { size: L.title.size, color: CSS.cream, font: this.bridge.fonts.display, stroke: 0.17 }).setOrigin(0, stacked ? 0 : 0.5).setDepth(20);
    this.subtitleText = cartoonText(this, L.title.x, L.title.y + L.title.size * 0.92, "", { size: L.title.sub, color: CSS.cream, font: this.bridge.fonts.display, stroke: 0.17 }).setOrigin(0, stacked ? 0 : 0.5).setDepth(20);
    if (stacked) {
      this.titleText.setLineSpacing(-L.title.size * TITLE_LEADING);
      this.subtitleText.setLineSpacing(-L.title.sub * TITLE_LEADING);
    }
    const live = cartoonText(this, 0, 0, this.copy.live, { size: L.live.size, color: CSS.cream, font: this.bridge.fonts.display, stroke: 0.2, shadow: false }).setOrigin(1, 0.5);
    const w = live.width + 58;
    const h = L.live.size * 1.55;
    const pill = this.add.graphics();
    plate(pill, -w, -h / 2, w, h, { tier: "chip", radius: h / 2, fill: HEX.tomato });
    live.setPosition(-14, 0);
    this.liveDot = this.add.graphics();
    this.liveDot.fillStyle(HEX.cream, 1).fillCircle(-w + 24, 0, 9);
    this.liveDot.lineStyle(3, HEX.ink, 1).strokeCircle(-w + 24, 0, 9);
    this.livePill = this.add.container(L.live.x, L.live.y, [pill, this.liveDot, live]).setDepth(20);

    const m = L.meter;
    const label = cartoonText(this, 0, 0, this.copy.crowd.toUpperCase(), { size: L.text.label, color: CSS.cream, font: this.bridge.fonts.display, stroke: 0.22, shadow: false }).setOrigin(0, 0.5);
    const mg = this.add.graphics();
    plate(mg, 0, 0, m.w, m.h, { tier: "chip", radius: m.h / 2, fill: HEX.plum800 });
    label.setPosition(18, m.h / 2);
    this.meterG = this.add.graphics();
    this.add.container(m.x, m.y, [mg, label, this.meterG]).setDepth(15);
    this.meterG.setData("from", label.width + 32);

    this.progressG = this.add.graphics().setDepth(15);

    this.nameTagBg = this.add.graphics();
    this.nameTagText = cartoonText(this, 0, 0, "", { size: L.text.tag, color: CSS.ink, font: this.bridge.fonts.display, stroke: 0, shadow: false }).setOrigin(0.5);
    this.nameTag = this.add.container(L.performer.x, L.nameTag.y, [this.nameTagBg, this.nameTagText]).setDepth(15);

    this.streakBg = this.add.graphics();
    this.streakText = cartoonText(this, 0, 0, "", { size: L.text.label + 2, color: CSS.ink, font: this.bridge.fonts.display, stroke: 0, shadow: false }).setOrigin(0, 0.5);
    this.streak = this.add.container(L.streak.x, L.streak.y, [this.streakBg, this.streakText]).setDepth(15).setVisible(false);

    this.scoreText = cartoonText(this, L.score.x, L.score.y, "", { size: L.score.size, color: CSS.sun, font: this.bridge.fonts.display, stroke: 0.2, shadow: false })
      .setOrigin(1, 0.5)
      .setDepth(20)
      .setVisible(this.bridge.inlineScore);
    this.setScore(0);

    const lane = this.L.lane;
    const countAt = this.at(lane.hitX + lane.pxPerBeat * 1.7, this.laneY);
    this.countText = cartoonText(this, countAt.x, countAt.y, "", { size: 170, color: CSS.sun, font: this.bridge.fonts.display, stroke: 0.1 }).setOrigin(0.5).setDepth(14).setVisible(false);

    this.hint = this.add.container(0, 0).setDepth(16).setVisible(false);
    if (L.hint && this.bridge.touch) {
      const size = L.text.label;
      const text = cartoonText(this, 0, 0, this.copy.tapAnywhereShort.toUpperCase(), { size, color: CSS.ink, font: this.bridge.fonts.display, stroke: 0, shadow: false }).setOrigin(0, 0.5);
      const icon = this.add.image(0, 0, "icon-pointer").setOrigin(0.5);
      icon.setScale((size * 1.5) / icon.height);
      const w = icon.displayWidth + 12 + text.width + 44;
      const h = size * 1.8;
      const g = this.add.graphics();
      plate(g, -w / 2, -h / 2, w, h, { tier: "chip", radius: h / 2, fill: HEX.sun });
      icon.setPosition(-w / 2 + 22 + icon.displayWidth / 2, 0);
      text.setPosition(icon.x + icon.displayWidth / 2 + 12, 0);
      this.hint.add([g, icon, text]).setPosition(L.hint.x, L.hint.y);
    }
  }

  private count(n: number | null) {
    if (!this.L.lane.vertical) return;
    if (n === null) {
      if (this.countText.visible) this.countText.setVisible(false);
      return;
    }
    if (this.countText.visible && this.countText.text === String(n)) return;
    this.countText.setText(String(n)).setVisible(true).setAlpha(1);
    this.tweens.killTweensOf(this.countText);
    this.countText.setScale(1);
    if (!this.bridge.reducedMotion) this.tweens.add({ targets: this.countText, scale: { from: 1.35, to: 1 }, alpha: { from: 1, to: 0.55 }, duration: 420, ease: "Cubic.easeOut" });
  }

  private setScore(score: number) {
    if (score === this.scoreShown) return;
    this.scoreShown = score;
    this.scoreText.setText(this.copy.points(formatNumber(score, this.bridge.locale)));
    this.bridge.onScore(score);
  }

  private setTitle(title: string, round: string, idea: string) {
    const T = this.L.title;
    const sub = `${round} · ${idea}`;
    if (T.wrap === null) {
      this.titleText.setText(title);
      this.subtitleText.setText(sub);
      return;
    }
    const width = T.wrap;
    this.titleText.setFontSize(T.size).setText(evenLines(this.titleText, title, width));
    fitText(this.titleText, width, T.size, Math.round(T.size * 0.8));
    this.subtitleText.setFontSize(T.sub).setText(sub);
    if (this.subtitleText.width > width) this.subtitleText.setText(`${round}\n${idea}`);
    fitText(this.subtitleText, width, T.sub, Math.round(T.sub * 0.8));
    this.subtitleText.setY(T.y + this.titleText.height - T.size * SUB_TUCK);
  }

  private setNameTag(text: string) {
    this.nameTagText.setText(text.toUpperCase());
    const w = this.nameTagText.width + 48;
    this.nameTagW = w;
    const h = this.L.text.tag * 1.6;
    const g = this.nameTagBg;
    g.clear();
    plate(g, -w / 2, -h / 2, w, h, { tier: "chip", radius: 14, fill: HEX.sun });
    g.fillStyle(HEX.ink, 1).fillTriangle(-10, -h / 2 + 1, 10, -h / 2 + 1, 0, -h / 2 - 12);
  }

  private buildHost() {
    const { x, y, scale } = this.L.host;
    this.hostSpot = { x, y, scale };
    this.host = this.add.image(x, y, "host-wave").setOrigin((100 - HOST_BOX.x) / HOST_BOX.w, (HOST_BOX.feet - HOST_BOX.y) / HOST_BOX.h).setScale(scale / 2).setDepth(7);
    this.bubbleBg = this.add.graphics();
    this.bubbleText = this.add.text(0, 0, "", { ...this.font("display", this.L.text.bubble, CSS.ink), align: "center" }).setOrigin(0, 0.5);
    this.bubble = this.add.container(0, 0, [this.bubbleBg, this.bubbleText]).setDepth(16).setVisible(false);
  }

  private say(text: string, ms = 1400) {
    const L = this.L;
    const spot = this.hostSpot;
    const s = spot.scale;
    const headTop = spot.y - (HOST_BOX.feet - HOST_BOX.y) * s;
    const mouth = { x: spot.x + 30 * s, y: headTop + 150 * s };
    const ceiling = L.ceiling;
    const floor = L.stage.front - 30;
    const blockers = this.bubbleBlockers();
    const phone = L.kind === "phone";
    const options: { lines: number; size: number; inset: number; x: number; y: number; w: number; h: number; score: number }[] = [];
    const snug = Math.round(L.text.bubble * SNUG_FONT);
    const fits = phone
      ? [
          { lines: 1, size: L.text.bubble },
          { lines: 2, size: L.text.bubble },
          { lines: 2, size: snug },
          { lines: 3, size: snug },
        ]
      : [
          { lines: 1, size: L.text.bubble },
          { lines: 2, size: L.text.bubble },
        ];
    for (const { lines, size } of fits) {
      const inset = (22 * size) / L.text.bubble;
      this.bubbleText.setFontSize(size);
      if (!this.wrapBubble(text, lines)) continue;
      const w = this.bubbleText.width + inset * 2;
      const h = Math.max(size * 1.7, this.bubbleText.height + size * 0.7);
      const spots = [
        { x: spot.x + HEAD_HUG * s - w, y: headTop - HEAD_GAP - h / 2 },
        { x: spot.x + (phone ? 95 : 60) * s, y: spot.y - (phone ? 230 : 300) * s },
        { x: spot.x - w / 2, y: headTop - 30 - h / 2 },
        { x: spot.x + 125 * s, y: spot.y - 150 * s },
        { x: spot.x - 125 * s - w, y: spot.y - 150 * s },
        { x: spot.x - w * 0.2, y: headTop - 40 - h * 1.5 },
        { x: 16, y: ceiling + 20 + h / 2 },
        { x: L.W - w - 16, y: ceiling + 20 + h / 2 },
      ];
      spots.forEach((p, i) => {
        const x = Math.max(16, Math.min(L.W - w - 16, p.x));
        const y = Math.max(ceiling + h / 2, Math.min(floor - h / 2, p.y));
        const box = { x, y: y - h / 2, w, h };
        const covered = blockers.reduce((sum, b) => sum + overlap(box, b.box) * b.weight, 0);
        const reach = Math.hypot(mouth.x - Math.max(x, Math.min(x + w, mouth.x)), mouth.y - (y + h / 2));
        options.push({ lines, size, inset, x, y, w, h, score: covered + reach * 4 + i * 400 + (lines - 1) * 2500 + (size < L.text.bubble ? SNUG_COST : 0) });
      });
    }
    const best = options.reduce((a, b) => (b.score < a.score ? b : a));
    this.bubbleText
      .setFontSize(best.size)
      .setWordWrapWidth(best.lines > 1 ? best.w - best.inset * 2 + 2 : null)
      .setText(text)
      .setPosition(best.inset, 0);
    const { w, h } = best;
    const g = this.bubbleBg;
    g.clear();
    speechBalloon(g, 0, -h / 2, w, h, { x: mouth.x - best.x, y: mouth.y - best.y }, { k: L.text.bubble / BALLOON_FONT });
    this.bubble.setPosition(best.x, best.y).setVisible(true);
    this.bubbleUntil = performance.now() + ms;
  }

  private wrapBubble(text: string, lines: number) {
    const full = this.bubbleText.setWordWrapWidth(null).setText(text).width;
    if (lines === 1) return true;
    if (lines === 2) {
      this.bubbleText.setWordWrapWidth(Math.ceil(full * 0.6));
      return this.bubbleText.getWrappedText(text).length >= 2;
    }
    for (const share of STACK_WRAPS) {
      this.bubbleText.setWordWrapWidth(Math.ceil(full * share));
      const count = this.bubbleText.getWrappedText(text).length;
      if (count <= lines) return count === lines;
    }
    return false;
  }

  private bubbleBlockers() {
    const featured = this.featured();
    const out: { box: Rect; weight: number }[] = [];
    this.kids.forEach((view, id) => {
      const s = view.spot.scale;
      const top = view.spot.y - (FEET + 14) * s;
      const neck = view.spot.y - (FEET - 236) * s;
      const lead = id === featured;
      out.push({ box: { x: view.spot.x - 110 * s, y: top, w: 220 * s, h: neck - top }, weight: lead ? 6 : 3 });
      out.push({ box: { x: view.spot.x - 120 * s, y: neck, w: 240 * s, h: view.spot.y - neck }, weight: lead ? 2 : 0.8 });
    });
    const J = this.L.jury;
    const juryTop = J.deskTop - 250 * J.scale;
    out.push({ box: { x: J.x0, y: juryTop, w: J.x1 - J.x0, h: J.deskTop + 20 - juryTop }, weight: 3 });
    out.push({ box: { x: J.x0, y: J.deskTop + 20, w: J.x1 - J.x0, h: J.deskBottom - J.deskTop - 20 }, weight: this.L.kind === "phone" ? 3 : 1 });
    const sign = this.L.sign;
    if (sign) out.push({ box: { x: sign.cx - sign.w / 2, y: sign.cy - sign.h / 2, w: sign.w, h: sign.h }, weight: 0.4 });
    if (this.card.visible) out.push({ box: this.card.bounds(), weight: 8 });
    const h = this.hostSpot;
    const top = h.y - (HOST_BOX.feet - HOST_BOX.y) * h.scale;
    out.push({ box: { x: h.x - 115 * h.scale, y: top, w: 230 * h.scale, h: h.y - top }, weight: 3 });
    return out;
  }

  private hostFlash(mood: HostMood, ms: number) {
    this.hostOverride = mood;
    this.hostUntil = performance.now() + ms;
  }

  private updateHost(now: number, signal: Signal, bob: number) {
    const live = this.mode === "playing" || this.mode === "countin" || this.mode === "resuming";
    let mood: HostMood;
    if (live && signal === "lost") mood = "static";
    else if (this.hostOverride && now < this.hostUntil) mood = this.hostOverride;
    else if (OFFSTAGE.includes(this.mode)) mood = "wave";
    else if (this.mode === "countin" || this.mode === "resuming") mood = "excited";
    else if (this.mode === "cut") mood = "sad";
    else if (this.mode === "results") mood = (this.verdict?.stars ?? 0) >= 2 ? "happy" : (this.verdict?.stars ?? 0) === 1 ? "neutral" : "sad";
    else mood = this.featured() === "404" ? "happy" : "neutral";
    if (mood !== this.hostMood) {
      this.hostMood = mood;
      this.host.setTexture(`host-${mood}`);
    }
    const grooving = this.featured() === "404" || (this.mode === "playing" && !this.bridge.reducedMotion && this.joined("404"));
    if (!this.tweens.isTweening(this.host)) {
      this.host.y = this.hostSpot.y - (grooving ? bob : 0);
      const still = !live && !this.bridge.reducedMotion;
      const base = this.hostSpot.scale / 2;
      this.host.setScale(base, base * (still ? 1 + BREATH * Math.sin(now / BREATH_MS + 3) : 1));
    }
  }

  private buildBand() {
    BAND.forEach((id) => {
      const layer = (key: string) => fitKid(this.add.image(0, 0, key), key);
      const hair = `hair-${id}` in ART_FILES ? layer(`hair-${id}`) : null;
      const body = layer(`body-${id}-ready`);
      const head = layer(`head-${id}-normal`);
      const front = layer(`front-${id}-ready`);
      const root = this.add.container(0, 0, hair ? [hair, body, head, front] : [body, head, front]).setDepth(4);
      this.kids.set(id, { root, body, head, front, hair, lead: false, pose: "ready", poseUntil: 0, face: "normal", flash: "wow", faceUntil: 0, base: "normal", spot: { x: 0, y: 0, scale: 1 }, finish: false, gaze: "right", gazeFrom: 0, gazeUntil: 0, faceKey: "normal", breath: BAND.indexOf(id) * 1.7 });
    });
    for (let i = 0; i < 6; i += 1) this.floaters.push({ img: this.add.image(0, 0, "note-glyph").setDepth(9).setVisible(false), born: -Infinity, x: 0, y: 0, drift: 0, rise: FLOAT_RISE });
  }

  private lookNow() {
    const segment = this.compiled.song.segments[this.segment];
    const source = segment?.source ?? segment?.credit;
    return source ? medleyLook(source, SONG_LOOKS[this.songId]) : SONG_LOOKS[this.songId];
  }

  private placeBand(animate: boolean) {
    this.bowed = false;
    this.stageLights.setLook(this.lookNow());
    const featured = this.featured();
    const L = this.L;
    const performer: Spot = { x: L.performer.x, y: L.performer.y, scale: L.performer.scale };
    const move = (target: Phaser.GameObjects.Container | Phaser.GameObjects.Image, spot: Spot, scale: number) => {
      this.tweens.killTweensOf(target);
      if (!animate || this.bridge.reducedMotion) {
        target.setPosition(spot.x, spot.y).setScale(scale);
        return;
      }
      this.tweens.add({ targets: target, x: spot.x, y: spot.y, scale, duration: 420, ease: "Sine.easeInOut" });
    };
    BAND.forEach((id) => {
      const view = this.kids.get(id);
      if (!view) return;
      const lead = id === featured;
      if (view.lead !== lead) {
        view.lead = lead;
        dressKid(id, view);
      }
      view.spot = lead ? performer : this.backlineSpot(id, featured);
      view.root.setDepth(lead ? 8 : 4);
      tintKid(view, lead ? 0xffffff : 0xd9d2ee);
      move(view.root, view.spot, view.spot.scale);
    });
    const hostLead = featured === "404";
    this.hostLead = hostLead;
    this.hostSpot = hostLead ? { x: performer.x, y: performer.y, scale: L.performer.scale * 1.18 } : { ...L.host };
    this.host.setDepth(hostLead ? 8 : 7);
    move(this.host, this.hostSpot, this.hostSpot.scale / 2);
    const segment = this.compiled.song.segments[this.segment];
    this.setNameTag(this.copy.songs[segment.source ?? segment.credit ?? this.songId].who);
  }

  private backlineSpot(id: Kid, featured: BandMember): Spot {
    const B = this.L.backline;
    const half = B.xs.length / 2;
    const index = BAND.indexOf(id);
    let slot = index;
    if (B.packed) {
      const left = index < half;
      const side = BAND.filter((other) => other !== featured && (BAND.indexOf(other) < half) === left);
      const j = side.indexOf(id);
      slot = left ? half - side.length + j : half + j;
    }
    return { x: B.xs[slot], y: B.y, scale: B.scale };
  }

  private buildTalk() {
    this.talkBg = this.add.graphics();
    this.talkText = this.add.text(0, 0, "", { ...this.font("display", this.L.text.label, CSS.ink), align: "center" }).setOrigin(0.5);
    this.talk = this.add.container(0, 0, [this.talkBg, this.talkText]).setDepth(9.8).setVisible(false);
  }

  private crowdLine(): CrowdLine {
    const lines = this.copy.crowdLines;
    const crowd = this.verdict?.crowd ?? 70;
    const streak = this.verdict?.streak ?? 0;
    const source = this.compiled.song.segments[this.segment].source ?? this.songId;
    const patient = crowd < 40 && this.lastSongMs < this.compiled.graceEnd;
    const mood = patient ? lines.patient : crowd < 40 ? lines.cold : streak >= 10 ? lines.hot : null;
    const roll = Math.random();
    const pool = mood && (patient || Math.random() < 0.5) ? mood : roll < 1 / 3 ? lines.songs[source] : roll < 2 / 3 ? lines.band[this.featured()] : lines.any;
    const fresh = pool.filter((line) => !this.talkRecent.includes(line.text));
    const choices = fresh.length > 0 ? fresh : pool;
    return choices[Math.floor(Math.random() * choices.length)];
  }

  private crowdSay(now: number, said?: CrowdLine) {
    const W = this.L.W;
    const sided = this.L.talk.lanes !== null;
    const head = (f: Fan) => f.y - f.img.displayHeight * 0.66;
    const room = sided ? this.L.text.label * 4 : 0;
    const fans = this.crowd.fans.filter((f) => f.img.visible && f !== this.talkFan && (sided || (f.img.x > W * 0.12 && f.img.x < W * 0.88)) && head(f) > this.talkTop(f.img.x) + room && head(f) < this.L.talk.bottom);
    if (fans.length === 0) {
      this.talkNext = now + 2000;
      return;
    }
    const fan = fans[Math.floor(Math.random() * fans.length)];
    const line = said ?? this.crowdLine();
    this.talkRecent = [line.text, ...this.talkRecent].slice(0, 5);
    this.talkFan = fan;
    this.drawTalk(fan, line);
    this.talkUntil = now + TALK_MS;
    this.talkNext = this.talkUntil + 3000 + Math.random() * 4000;
  }

  private talkTop(x: number) {
    const T = this.L.talk;
    return T.lanes && x > this.L.W / 2 ? T.right : T.top;
  }

  private drawTalk(fan: Fan, line: CrowdLine) {
    const L = this.L;
    const size = L.text.label;
    const lanes = L.talk.lanes;
    const toRight = fan.img.x < L.W / 2;
    const minX = lanes && !toRight ? lanes[1] : 16;
    const maxX = lanes && toRight ? lanes[0] : L.W - 16;
    this.talkText.setWordWrapWidth(lanes ? maxX - minX - 40 : null).setText(line.text);
    const w = this.talkText.width + 40;
    const h = Math.max(size * 1.8, this.talkText.height + size * 0.6);
    const headX = fan.img.x;
    const headY = fan.y - fan.img.displayHeight * 0.66;
    const headR = fan.img.displayWidth * 0.26;
    const above = lanes !== null;
    const top = this.talkTop(headX);
    const y = above ? Math.max(top + h / 2, headY - headR - 28 - h / 2) : Math.max(top + h / 2, Math.min(L.H - 8 - h / 2, headY - h * 0.35));
    const x = Math.max(minX, Math.min(maxX - w, above ? headX - w / 2 : toRight ? headX + headR + 24 : headX - headR - 24 - w));
    const tx = headX + (above ? 0 : toRight ? headR * 0.4 : -headR * 0.4) - x;
    const ty = above ? headY - headR * 0.8 - y : headY - y;
    const g = this.talkBg;
    g.clear();
    const look = { k: size / BALLOON_FONT };
    if (line.think) thoughtBalloon(g, 0, -h / 2, w, h, { x: tx, y: ty }, look);
    else speechBalloon(g, 0, -h / 2, w, h, { x: tx, y: ty }, look);
    this.talkText.setPosition(w / 2, 0);
    this.talk.setPosition(x, y).setAlpha(1).setVisible(true);
    this.tweens.killTweensOf(this.talk);
    this.talk.setScale(1);
    if (!this.bridge.reducedMotion) this.tweens.add({ targets: this.talk, scale: { from: 0.6, to: 1 }, duration: 180, ease: "Back.easeOut" });
  }

  private updateTalk(now: number) {
    const ended = this.mode === "results";
    if (this.mode !== "playing" && !ended) {
      if (this.talk.visible) this.talk.setVisible(false);
      return;
    }
    if (this.talk.visible) {
      const left = this.talkUntil - now;
      if (left <= 0 || !this.talkFan?.img.visible) this.talk.setVisible(false);
      else this.talk.setAlpha(Math.min(1, left / 250));
      return;
    }
    if (!ended && now >= this.talkNext) this.crowdSay(now);
  }

  private framed<T extends Phaser.GameObjects.Components.Transform>(item: T) {
    const f = this.L.lane.frame;
    item.setPosition(f.x, f.y).setRotation(f.rotation);
    return item;
  }

  private at(x: number, y: number) {
    return toWorld(this.L.lane.frame, x, y);
  }

  private icons(depth: number) {
    return new IconPool(() => this.add.image(0, 0, "icon-note").setDepth(depth), (x, y) => this.at(x, y));
  }

  private placeLabel(text: Phaser.GameObjects.Text, x: number, y: number) {
    const p = this.at(x, y);
    text.setPosition(p.x, p.y).setRotation(this.L.lane.frame.rotation).setVisible(true);
  }

  private buildLane() {
    const { housing: H, track } = this.L.lane;
    const r = this.L.lane.r;
    const g = this.framed(this.add.graphics().setDepth(10));
    fillRound(g.fillStyle(HEX.ink, 0.6), H.x + 8, H.y + 12, H.w, H.h, 34);
    fillRound(g.fillStyle(HEX.plum700, 1), H.x, H.y, H.w, H.h, 34);
    g.lineStyle(6, HEX.ink, 1).strokeRoundedRect(H.x, H.y, H.w, H.h, 34);
    g.lineStyle(3, HEX.plum500, 1).strokeRoundedRect(H.x + 7, H.y + 7, H.w - 14, H.h - 14, 28);
    drawTrack(g, track, this.laneY, r);
    g.lineStyle(5, HEX.ink, 1).strokeRoundedRect(track.x, track.y, track.w, track.h, Math.min(26, track.h / 4));
    for (let x = H.x + 40; x < H.x + H.w - 30; x += 46) {
      this.chase.push({ x, y: H.y + 9 }, { x, y: H.y + H.h - 9 });
    }
    for (const b of this.chase) g.fillStyle(HEX.plum600, 1).fillCircle(b.x, b.y, 4.5);
    this.ringBaseG = this.framed(this.add.graphics().setDepth(10.5));
    this.notesG = this.framed(this.add.graphics().setDepth(11));
    this.noteIcons = this.icons(11.2);
    this.missIcons = new IconPool(() => this.add.image(0, 0, "icon-miss").setDepth(11.2), (x, y) => this.at(x, y));
    this.lostMask = this.framed(this.make.graphics({ x: 0, y: 0 }, false));
    this.weakMask = this.framed(this.make.graphics({ x: 0, y: 0 }, false));
    const tile = () => {
      const t = this.add.tileSprite(0, 0, track.w, track.h, "talent-static").setOrigin(0, 0).setTileScale(5).setDepth(11.5);
      const p = this.at(track.x, track.y);
      return t.setPosition(p.x, p.y).setRotation(this.L.lane.frame.rotation);
    };
    this.lostTile = tile();
    this.weakTile = tile();
    this.lostTile.setMask(this.lostMask.createGeometryMask());
    this.weakTile.setMask(this.weakMask.createGeometryMask());
    this.ghostG = this.framed(this.add.graphics().setDepth(11.6));
    this.ghostIcons = this.icons(11.7);
    this.ringFrontG = this.framed(this.add.graphics().setDepth(12));
    this.popIcons = this.icons(12.05);
    const ear = this.at(this.L.lane.hitX, this.laneY);
    this.ear = this.add.container(ear.x, ear.y, [this.add.image(0, 0, "icon-ear-ink"), this.add.image(0, 0, "icon-ear")]).setDepth(12.1).setVisible(false);
    for (let i = 0; i < 8; i += 1) this.labels.push(cartoonText(this, 0, 0, "", { size: this.L.text.label, color: CSS.cream, font: this.bridge.fonts.display, stroke: 0.22, shadow: false }).setDepth(13).setVisible(false));
    this.buildReadout();
  }

  private buildReadout() {
    const L = this.L;
    this.chipBg = this.add.graphics();
    this.chipText = cartoonText(this, 0, 0, "", { size: Math.round(L.text.mark * 0.8), color: CSS.ink, font: this.bridge.fonts.display, stroke: 0, shadow: false }).setOrigin(0, 0.5);
    this.wordText = cartoonText(this, 0, 0, "", { size: L.text.mark, color: CSS.sun, font: this.bridge.fonts.display, stroke: 0.2 }).setOrigin(0, 0.5);
    this.readout = this.add.container(L.readout.x, L.readout.y, [this.chipBg, this.chipText, this.wordText]).setDepth(14).setVisible(false);
  }

  private showReadout(chip: Chip | null, word: string | null, color = CSS.sun) {
    const R = this.L.readout;
    const size = Math.round(this.L.text.mark * 0.8);
    const chipH = Math.round(size * 1.4);
    const gap = 8;
    let chipW = 0;
    this.chipBg.clear();
    this.chipText.setVisible(chip !== null);
    this.wordText.setVisible(word !== null);
    if (chip) {
      this.chipText.setText(chip.text.toUpperCase()).setColor(chip.heard ? CSS.plum300 : CSS.ink);
      chipW = Math.round(this.chipText.width + size * 1.1);
    }
    if (word !== null) this.wordText.setText(word).setColor(color);
    const wordW = word !== null ? this.wordText.width : 0;
    const wordH = word !== null ? this.wordText.height * 0.78 : 0;
    let chipY = 0;
    let wordY = 0;
    if (chip && word !== null) {
      const total = chipH + gap + wordH;
      chipY = -total / 2 + chipH / 2;
      wordY = total / 2 - wordH / 2;
    }
    if (chip) {
      const g = this.chipBg;
      const top = chipY - chipH / 2;
      plate(g, 0, top, chipW, chipH, { tier: "chip", radius: chipH / 2, fill: chip.heard ? HEX.plum950 : chip.color, outline: chip.heard ? chip.color : HEX.ink });
      this.chipText.setPosition(size * 0.55, chipY + 1);
    }
    this.wordText.setPosition(0, wordY);
    const width = Math.max(chipW, wordW);
    const tagLeft = this.nameTag.x - this.nameTagW / 2 - 18;
    const beside = R.x < tagLeft && Math.abs(R.y - this.nameTag.y) < chipH + wordH;
    const room = beside ? Math.min(R.max, tagLeft - R.x) : R.max;
    this.readoutFit = Math.min(1, room / Math.max(1, width));
    this.readoutBorn = performance.now();
    this.readoutUntil = this.readoutBorn + READOUT_MS;
    this.readout.setVisible(true).setAlpha(1).setScale(this.readoutFit);
  }

  private updateReadout(now: number) {
    if (!this.readout.visible) return;
    if (this.keepReadout) this.readoutUntil = Math.max(this.readoutUntil, now + READOUT_FADE_MS + 40);
    const left = this.readoutUntil - now;
    if (left <= 0 || OFFSTAGE.includes(this.mode)) {
      this.readout.setVisible(false);
      return;
    }
    const punch = this.bridge.reducedMotion ? 0 : 0.18 * Math.max(0, 1 - (now - this.readoutBorn) / 120);
    this.readout.setScale(this.readoutFit * (1 + punch)).setAlpha(Math.min(1, left / READOUT_FADE_MS));
  }

  private chipOf(note: ChartNote): Chip {
    const segment = this.compiled.song.segments[this.compiled.segmentOfBar[note.bar]];
    const tone = this.compiled.tones[note.step];
    const text = pitched(segment.tap) ? this.copy.pitches[(tone ?? 72) % 12] : this.copy.drums[segment.tap];
    return { text, color: MEMBER_COLOR[segment.featured], heard: note.kind === "call" };
  }

  private setSong(id: SongId) {
    this.clearProps();
    this.songId = id;
    this.compiled = compiledSong(id);
    this.lastNoteEnd = this.compiled.notes.reduce((end, n) => Math.max(end, n.end), 0);
    const drawn = this.compiled.notes.filter((n) => n.kind === "tap" || n.kind === "hold");
    const gaps = noteGaps(drawn.map((n) => ({ from: this.beatPos(n.at), to: this.beatPos(n.end) })));
    this.noteGap = this.compiled.notes.map(() => Infinity);
    drawn.forEach((n, i) => (this.noteGap[n.index] = gaps[i]));
    const text = this.copy.songs[id];
    this.setTitle(text.title, this.copy.rounds[roundOf(id)], text.idea);
    this.crowd.setRound(roundOf(id));
    this.verdict = null;
    this.setScore(0);
    this.displayCrowd = 70;
    this.lastSignal = "clear";
    this.segment = 0;
    this.lastSongMs = -this.compiled.barStart[1];
    this.missAt.clear();
    this.crowdSoundAt = -Infinity;
    this.lineTurns.clear();
    this.commentAt = -Infinity;
    this.lostSaidAt = -Infinity;
    this.resetSecrets();
    this.streak.setVisible(false);
    this.streakShown = 0;
    this.buildTurns();
    this.placeBand(false);
  }

  private buildTurns() {
    const c = this.compiled;
    this.callsByBar = byBar(c.calls);
    this.echoesByBar = byBar(c.notes.filter((n) => n.kind === "echo"));
    this.listenSpans = [];
    for (let bar = 0; bar < c.bars; bar += 1) {
      if (!this.callsByBar.has(bar) || this.callsByBar.has(bar - 1)) continue;
      let last = bar;
      while (this.callsByBar.has(last + 1)) last += 1;
      const calls = this.callsByBar.get(last) ?? [];
      const start = c.barStart[bar];
      const before = c.notes.filter((n) => n.at < start).at(-1);
      const from = Math.min(start, Math.max(start - beatMsAt(c, start) / 2, before ? before.end + LISTEN_TAIL_MS : -Infinity));
      this.listenSpans.push({ from, to: (calls.at(-1)?.at ?? start) + LISTEN_TAIL_MS, echo: this.echoesByBar.has(last + 1) });
    }
  }

  private listening(shown: number) {
    return this.listenSpans.some((span) => shown >= span.from && shown < span.to);
  }

  private tallyOf(note: ChartNote): TallyState {
    const grade = this.verdict?.grades[note.index] ?? null;
    return grade === null ? "waiting" : grade === "miss" ? "miss" : "done";
  }

  private featured(): BandMember {
    return this.compiled.song.segments[this.segment].featured;
  }

  private introContent(): CardContent {
    const copy = this.copy;
    const song = copy.songs[this.songId];
    return {
      kicker: copy.kicker(copy.rounds[roundOf(this.songId)], SONG_ORDER.indexOf(this.songId) + 1, MAIN_SONGS),
      title: song.title,
      lead: song.who,
      faces: SONG_FACES[this.songId],
      demo: DEMO_OF[this.songId],
      how: song.how,
      primary: { label: copy.begin, icon: "icon-play" },
      ...this.soundFooter(),
    };
  }

  private soundFooter(): Pick<CardContent, "footer" | "footerIcon"> {
    if (!getAudio().sfxOn) return { footer: this.copy.soundOff, footerIcon: "icon-sound-off" };
    return { footer: this.bridge.touch ? this.copy.soundNote : this.copy.soundNoteKeys };
  }

  private tutorialContent(): CardContent {
    const copy = this.copy;
    return {
      kicker: copy.tutorialKicker,
      title: copy.tutorialTitle,
      lead: this.L.lane.vertical ? copy.tutorialLeadDown : copy.tutorialLead,
      faces: [],
      demo: "learn",
      how: copy.tapAnywhere(this.bridge.touch),
      primary: { label: copy.tutorialGo, icon: "icon-play" },
      ...this.soundFooter(),
    };
  }

  private setMode(mode: Mode) {
    this.mode = mode;
    this.heldAt = 0;
    if (mode !== "bumper") this.bumper.hide();
    if (mode !== "cut") {
      this.adAt = 0;
      this.commercial.hide();
      this.onAir(true);
    }
    if (mode !== "results") {
      this.endFinale();
      this.kids.forEach((view) => (view.finish = false));
    }
    this.count(null);
    this.modeSince = performance.now();
    this.pressedButton = null;
    if (mode === "intro" || mode === "tutorial") {
      const content = mode === "intro" ? this.introContent() : this.tutorialContent();
      this.setKidFaces("normal");
      this.card.show(content);
      this.bridge.announce([content.kicker, content.title, content.lead, content.how].map(sentence).join(" "));
    } else {
      this.card.hide();
    }
  }

  private carded() {
    return CARD_MODES.includes(this.mode);
  }

  private buttonAt(pageX: number, pageY: number): CardButtonId | null {
    if (!this.carded() || !this.card.visible) return null;
    return this.card.buttonAt(this.scale.transformX(pageX), this.scale.transformY(pageY));
  }

  private busy() {
    return this.mode === "playing" || this.mode === "countin" || this.mode === "resuming";
  }

  overButton(pageX: number, pageY: number) {
    return this.buttonAt(pageX, pageY) !== null;
  }

  press(timeStamp: number, id: string, pageX = -1, pageY = -1) {
    if (this.mode === "playing" || this.mode === "countin") this.registerDown(timeStamp, id);
    else if (this.carded()) {
      this.pressedButton = this.buttonAt(pageX, pageY);
      this.card.press(this.pressedButton);
    }
  }

  release(timeStamp: number, id: string, pageX = -1, pageY = -1) {
    if (this.mode === "playing" || this.mode === "countin") {
      this.registerUp(timeStamp, id);
      return;
    }
    if (this.mode === "paused" || this.mode === "resuming") {
      this.releaseAtPause(id);
      return;
    }
    if (this.mode === "results" || this.mode === "cut") {
      this.skip();
      return;
    }
    if (this.mode === "bumper") {
      this.skipBumper();
      return;
    }
    if (!this.carded()) return;
    const held = this.pressedButton;
    this.pressedButton = null;
    this.card.press(null);
    if (held) {
      if (this.buttonAt(pageX, pageY) === held) pressed(() => this.advance(true));
      return;
    }
    this.advance(false);
  }

  key(code: string, timeStamp: number) {
    const pauseKey = code === "Escape" || code === "KeyP";
    if (this.busy()) {
      if (pauseKey) this.bridge.onPauseRequest();
      else if (this.mode !== "resuming") this.press(timeStamp, `k${code}`);
      return;
    }
    if (!pauseKey && (this.mode === "results" || this.mode === "cut")) {
      this.skip();
      return;
    }
    if (!pauseKey && this.mode === "bumper") {
      this.skipBumper();
      return;
    }
    if (!this.carded() && this.mode !== "bumper") return;
    if (pauseKey) this.bridge.onPauseRequest();
    else this.advance(false);
  }

  private skip() {
    if (performance.now() - this.modeSince > SKIP_AFTER_MS) this.bridge.onSkip();
  }

  keyUp(code: string, timeStamp: number) {
    if (this.mode === "playing" || this.mode === "countin") this.registerUp(timeStamp, `k${code}`);
    else if (this.mode === "paused" || this.mode === "resuming") this.releaseAtPause(`k${code}`);
  }

  prepare(id: SongId) {
    this.stopPlayer();
    this.recording.stop();
    this.ensureStage();
    this.setSong(id);
    const round = ROUNDS.find((r) => r.songs[0] === id);
    if (round && this.bridge.rounds.due(round.id)) {
      this.bridge.rounds.done(round.id);
      this.setMode("bumper");
      this.bumper.show(this.copy.title, this.copy.rounds[round.id], this.copy.bumperSongs(SONG_ORDER.indexOf(id) + 1, round.songs.length));
      this.bridge.announce(`${this.copy.rounds[round.id]}. ${this.copy.bumperSongs(SONG_ORDER.indexOf(id) + 1, round.songs.length)}`);
      this.studio?.tune(round.id === "encore" ? ENCORE_FANFARE : FANFARE[round.id], 0.11);
      this.studio?.applause(0.15, BUMPER_CHEER);
      return;
    }
    this.modeSince = 0;
    this.setMode(this.tutorialSeen ? "intro" : "tutorial");
    this.modeSince = performance.now() - 450;
  }

  private skipBumper() {
    if (performance.now() - this.modeSince > BUMPER_SKIP_MS) this.endBumper();
  }

  private endBumper() {
    this.bumper.hide();
    this.setMode(this.tutorialSeen ? "intro" : "tutorial");
  }

  restartSong() {
    this.stopPlayer();
    if (this.tutorialSeen) this.startSong();
    else this.setMode("tutorial");
  }

  pause() {
    if (this.busy()) this.pauseSong();
    else if (!this.heldAt) this.heldAt = performance.now();
  }

  resume() {
    if (this.mode === "paused") {
      this.resumeSong();
      return;
    }
    if (!this.heldAt) return;
    const gap = performance.now() - this.heldAt;
    this.heldAt = 0;
    if (this.adAt > 0) this.adAt += gap;
    if (this.bowAt > 0) this.bowAt += gap;
  }

  quit() {
    this.recording.stop();
    this.stopPlayer();
    this.setMode("idle");
  }

  live() {
    return this.busy() || this.mode === "paused";
  }

  private advance(fromButton: boolean) {
    if (!fromButton && performance.now() - this.modeSince < 600) return;
    if (this.mode === "tutorial") {
      this.tutorialSeen = true;
      this.bridge.tutorial.done();
      this.startSong();
    } else if (this.mode === "intro") this.startSong();
  }

  private ensureStage() {
    if (!this.stage) {
      const stage = getAudio().stage();
      if (!stage) return null;
      this.stage = stage;
      this.clock = new AudibleClock(stage.ctx);
      this.studio = new Studio(stage);
    }
    if (this.stage.ctx.state !== "running") this.stage.ctx.resume().catch(() => {});
    return this.stage;
  }

  private startSong() {
    this.card.hide();
    const stage = this.ensureStage();
    if (!stage) return;
    this.recording.stop();
    getAudio().stopMusic();
    this.stopPlayer();
    this.player = new SongPlayer(stage, this.compiled);
    this.t0 = this.player.start(0);
    this.clock?.sample();
    this.presses = [];
    this.resetShow();
    if (this.segment !== 0 || this.bowed) {
      this.segment = 0;
      this.placeBand(true);
    }
    this.stageLights.cue("chase", -4, 4);
    this.stageLights.cue("pulse", -0.25, 2.5);
    this.setMode("countin");
  }

  private resetSecrets() {
    this.secrets = { antenna: 0, echo: 0 };
    this.echoChecked.clear();
    this.hundredSaid = false;
  }

  private resetShow() {
    this.resetSecrets();
    this.active.clear();
    this.verdict = null;
    this.marked.clear();
    this.markedUntil = -Infinity;
    this.platesShown.clear();
    this.displayCrowd = 70;
    this.lastSignal = "clear";
    this.pops = [];
    this.sparks = [];
    this.pressAt = -Infinity;
    this.actionAt = -Infinity;
    this.readout.setVisible(false);
    this.crowd.reset();
    this.missRun = 0;
    this.applauded = false;
    this.missAt.clear();
    this.streakShown = 0;
    this.setScore(0);
    this.listenSeen = 0;
    this.callSeen = 0;
    this.coached = false;
    this.talkFan = null;
    this.talkRecent = [];
    this.talkStreak = 0;
    this.talkCold = false;
    this.talkNext = performance.now() + 6000 + Math.random() * 2000;
    this.jury.reset();
    this.stageLights.clear();
    this.planIncidents();
    this.jamBar = -1;
    this.setKidFaces("normal");
    this.hostOverride = null;
  }

  carry(): Carry | null {
    if (this.busy()) this.pauseSong();
    if (this.mode !== "paused") return null;
    const presses = this.presses.map((p) => ({ down: p.down, up: p.up ?? Math.max(p.down, this.resumeAt) }));
    return { song: this.songId, presses, resumeAt: this.resumeAt };
  }

  restore(carry: Carry) {
    this.stopPlayer();
    if (!this.ensureStage()) return;
    this.setSong(carry.song);
    this.presses = carry.presses.map((p) => ({ ...p }));
    this.resetShow();
    const at = carry.resumeAt;
    this.resumeAt = at;
    this.lastSongMs = at;
    const c = this.compiled;
    const verdict = judge(c, this.judgeInput(), at - TAP_OFFSET);
    this.verdict = verdict;
    this.setScore(runScore(verdict));
    this.displayCrowd = verdict.crowd;
    for (const e of verdict.events) this.marked.set(`${e.mark}:${e.note}:${e.at}`, e.at);
    this.markedUntil = verdict.events.reduce((most, e) => Math.max(most, e.at), -Infinity);
    verdict.sections.forEach((s, i) => s.closed && this.platesShown.add(i));
    const bar = Math.max(0, Math.min(c.bars - 1, barAt(c, at)));
    this.segment = c.segmentOfBar[bar];
    this.placeBand(false);
    this.lastSignal = c.signal[bar] ?? "clear";
    while (this.callSeen < c.calls.length && c.calls[this.callSeen].at <= at) this.callSeen += 1;
    while (this.listenSeen < this.listenSpans.length && this.listenSpans[this.listenSeen].to <= at) this.listenSeen += 1;
    this.coached = this.listenSpans.length > 0 && this.listenSpans[0].from <= at;
    this.applauded = at >= this.lastNoteEnd + APPLAUSE_MS;
    this.setStreak(verdict.streak);
    this.setMode("paused");
  }

  private pauseSong() {
    if (!this.player) return;
    const songMs = Math.max(0, Math.round(this.songNow()));
    this.stopPlayer();
    this.lastSongMs = this.mode === "resuming" ? this.resumeAt : songMs;
    this.resumeAt = this.lastSongMs;
    this.setMode("paused");
  }

  private resumeSong() {
    const stage = this.ensureStage();
    if (!stage) return;
    this.player = new SongPlayer(stage, this.compiled);
    this.t0 = this.player.start(this.resumeAt);
    this.clock?.sample();
    this.setMode("resuming");
  }

  private stopPlayer() {
    this.player?.dispose();
    this.player = null;
  }

  private songNow(perf = performance.now()) {
    if (!this.clock) return -Infinity;
    return (this.clock.at(perf) - this.t0) * 1000;
  }

  private nearestNote(at: number) {
    let best = this.compiled.notes[0];
    for (const n of this.compiled.notes) if (Math.abs(n.at - at) < Math.abs(best.at - at)) best = n;
    return best;
  }

  private registerDown(timeStamp: number, id: string) {
    if (!this.player) return;
    const raw = Math.round(this.songNow(timeStamp));
    const press = { down: raw, up: null };
    let i = this.presses.length;
    while (i > 0 && this.presses[i - 1].down > raw) i -= 1;
    this.presses.splice(i, 0, press);
    const previous = this.active.get(id);
    if (previous && previous.up === null) previous.up = Math.max(previous.down, raw);
    this.active.set(id, press);
    const claimed = this.claimed(raw);
    const segment = this.segmentOf(claimed ? claimed.bar : this.barOf(raw));
    const near = claimed ?? this.nearestNote(raw);
    const freq = toneFreq(near ? this.compiled.tones[near.step] : null);
    const covered = claimed !== null && onBeat(this.compiled, claimed) && this.player.hitOnBeat(claimed);
    if (!covered) this.player.press(segment.tap, freq);
    this.pressAt = performance.now();
    if (!claimed && this.compiled.free[this.barOf(raw)]) this.jamHit();
    this.kidHit(segment.featured);
  }

  private jamHit() {
    const now = performance.now();
    this.flash = { born: now, color: HEX.bubblegum };
    this.sparks.push({ born: now, color: HEX.bubblegum, seed: (now % 1000) / 160, x: this.L.lane.hitX });
    this.crowd.hit("perfect", 0, beatMsAt(this.compiled, this.lastSongMs));
    this.floatNote();
  }

  private barOf(ms: number) {
    return Math.max(0, Math.min(this.compiled.bars - 1, barAt(this.compiled, ms)));
  }

  private segmentOf(bar: number) {
    return this.compiled.song.segments[this.compiled.segmentOfBar[bar]];
  }

  private claimed(raw: number) {
    const at = raw - TAP_OFFSET;
    const events = judge(this.compiled, this.judgeInput(), at).events;
    for (let i = events.length - 1; i >= 0; i -= 1) {
      const e = events[i];
      if (e.at === at && e.error !== null && e.note !== null) return this.compiled.notes[e.note];
    }
    return null;
  }

  private registerUp(timeStamp: number, id: string) {
    const press = this.active.get(id);
    if (!press) return;
    this.active.delete(id);
    press.up = Math.max(press.down, Math.round(this.songNow(timeStamp)));
    if (this.active.size === 0) this.player?.lift();
  }

  private releaseAtPause(id: string) {
    const press = this.active.get(id);
    if (!press) return;
    this.active.delete(id);
    press.up = Math.max(press.down, this.resumeAt);
  }

  private judgeInput() {
    return { taps: this.presses.map((p) => p.down), ups: this.presses.map((p) => p.up), offset: TAP_OFFSET, assist: false };
  }

  private finish() {
    const input = this.judgeInput();
    const verdict = judge(this.compiled, input);
    const log: TapLog = { kind: "talent-taps", version: 2, song: this.songId, offset: TAP_OFFSET, assist: false, taps: input.taps, ups: input.ups };
    this.bridge.onRun({ song: this.songId, verdict, log });
    return verdict;
  }

  private endSong() {
    const verdict = this.finish();
    this.player?.stop(0.4);
    this.setMode("results");
    this.streak.setVisible(false);
    this.setKidFaces(verdict.stars >= 2 ? "happy" : verdict.stars === 0 ? "worried" : "normal");
    this.celebrate(verdict.stars);
    const base = plateBase(verdict.points, verdict.maxPoints);
    const gap = this.bridge.reducedMotion ? 0 : PLATE_GAP_MS;
    const grades = this.jury.plates(base, 4000, gap);
    this.glance("jury", GLANCE_END_MS);
    this.player?.plates(grades, gap / 1000);
    this.applaud(verdict.stars);
    if (verdict.stars > 0) this.studio?.applause(0.9 + verdict.stars * 0.4);
    if (this.songId === "medley" && verdict.stars > 0) {
      this.say(this.copy.host.champions, FINALE_TALK_MS);
      this.crowdSay(performance.now(), this.copy.encore);
      this.talkUntil = performance.now() + FINALE_TALK_MS;
      this.bowAt = performance.now() + gap * 3 + BOW_DELAY_MS;
    }
    const beat = this.beatPos(this.lastSongMs);
    if (verdict.stars >= 2) this.stageLights.cue("chase", beat, 8, verdict.stars >= 3 ? 4 : 2);
    if (verdict.stars >= 1) this.stageLights.cue("pulse", beat, 3);
  }

  private planIncidents() {
    this.incidentAt.clear();
    this.clearProps();
    const signs = this.L.crowdSigns;
    const pool: Incident[] = this.bridge.reducedMotion ? ["buzzer"] : ["flicker", "buzzer", "flower"];
    if (signs) pool.push("sign");
    const shuffle = <T>(list: T[]) => list.map((item) => ({ item, key: Math.random() })).sort((a, b) => a.key - b.key).map((e) => e.item);
    const middle = shuffle(this.compiled.sections.map((_, i) => i).slice(1, -1));
    shuffle(pool)
      .slice(0, Math.min(INCIDENTS_PER_SONG, middle.length))
      .forEach((incident, i) => this.incidentAt.set(middle[i], incident));
  }

  private clearProps() {
    for (const prop of this.props) {
      this.tweens.killTweensOf(prop);
      prop.destroy();
    }
    this.props = [];
  }

  private incident(kind: Incident) {
    if (this.mode !== "playing") return;
    const shown = this.songNow();
    if (this.listening(shown) || (this.compiled.signal[barAt(this.compiled, shown)] ?? "clear") !== "clear") return;
    if (kind === "flicker") {
      this.stageLights.stutter(900);
      this.hostFlash("surprised", 900);
    } else if (kind === "buzzer") this.buzz();
    else if (kind === "flower") this.throwFlower();
    else this.raiseSign();
  }

  private buzz() {
    this.jury.oops();
    this.studio?.buzz();
    const spot = this.jury.buzzerSpot();
    if (!spot) return;
    const J = this.L.jury;
    const text = cartoonText(this, spot.x + 60 * J.scale, J.deskTop - 270 * J.scale, this.copy.buzz, { size: Math.round(this.L.text.label * 1.9), color: CSS.tomato, font: this.bridge.fonts.display, stroke: 0.2 })
      .setOrigin(0.5)
      .setDepth(16)
      .setRotation(-0.12);
    this.props.push(text);
    if (this.bridge.reducedMotion) {
      this.time.delayedCall(900, () => text.setVisible(false));
      return;
    }
    this.tweens.add({ targets: text, y: text.y - 34, scale: { from: 0.6, to: 1.1 }, alpha: { from: 1, to: 0 }, duration: 900, ease: "Cubic.easeOut" });
  }

  private leadSpot() {
    const featured = this.featured();
    return featured === "404" ? this.hostSpot : this.kids.get(featured)?.spot ?? null;
  }

  private throwFlower() {
    const fans = this.crowd.fans.filter((f) => f.img.visible);
    const spot = this.leadSpot();
    if (fans.length === 0 || !spot) return;
    const fan = fans[Math.floor(Math.random() * fans.length)];
    const side = fan.img.x < spot.x ? -1 : 1;
    const from = { x: fan.img.x, y: fan.y - fan.img.displayHeight * 0.8 };
    const to = { x: spot.x + side * (80 + Math.random() * 40) * spot.scale, y: spot.y - 8 };
    const peak = Math.min(from.y, to.y) - 220 * Math.max(0.6, spot.scale);
    const size = 96 * Math.max(0.6, spot.scale);
    const flower = this.add.image(from.x, from.y, "icon-flower").setDisplaySize(size, size).setDepth(12.5);
    this.props.push(flower);
    const path = { k: 0 };
    this.tweens.add({
      targets: path,
      k: 1,
      duration: FLOWER_MS,
      ease: "Linear",
      onUpdate: () => {
        const k = path.k;
        const x = from.x + (to.x - from.x) * k;
        const y = (1 - k) * (1 - k) * from.y + 2 * (1 - k) * k * peak + k * k * to.y;
        flower.setPosition(x, y).setRotation(k * Math.PI * 3 * side);
      },
      onComplete: () => {
        flower.setDepth(8.6).setRotation(side * 0.5);
        this.tweens.add({ targets: flower, y: to.y - 10, duration: 140, yoyo: true, ease: "Sine.easeOut" });
        this.kidFlash(this.featured(), "happy", 1200);
      },
    });
    this.crowdSay(performance.now(), this.copy.flowerLine(this.copy.band[this.featured()]));
  }

  private raiseSign() {
    const fans = this.crowd.fans.filter((f) => f.img.visible && this.crowd.signRoom(f));
    if (fans.length === 0) return;
    const fan = fans[Math.floor(Math.random() * fans.length)];
    const text = cartoonText(this, 0, 0, this.copy.nameSign(this.copy.band[this.featured()]), { size: this.L.text.label, color: CSS.ink, font: this.bridge.fonts.display, stroke: 0, shadow: false }).setOrigin(0.5);
    const w = text.width + 28;
    const h = text.height + 16;
    const top = -fan.img.displayHeight * 0.95 - h;
    const g = this.add.graphics();
    g.lineStyle(8, HEX.ink, 1).lineBetween(0, top + h, 0, top + h + 40);
    g.lineStyle(4, HEX.wood, 1).lineBetween(0, top + h, 0, top + h + 40);
    plate(g, -w / 2, top, w, h, { tier: "chip", radius: 8, fill: HEX.cream });
    text.setPosition(0, top + h / 2);
    const sign = this.add.container(fan.img.x, fan.y, [g, text]).setDepth(fan.img.depth - 0.0004).setRotation(-0.06);
    this.props.push(sign);
    if (this.bridge.reducedMotion) {
      this.time.delayedCall(SIGN_MS, () => sign.setVisible(false));
      return;
    }
    sign.y = fan.y + h;
    this.tweens.add({ targets: sign, y: fan.y, duration: 260, ease: "Back.easeOut" });
    this.tweens.add({ targets: sign, rotation: 0.06, duration: 420, yoyo: true, repeat: 2, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: sign, y: fan.y + h, alpha: 0, delay: SIGN_MS, duration: 300, ease: "Cubic.easeIn", onComplete: () => sign.setVisible(false) });
  }

  private celebrate(stars: number) {
    const featured = this.featured();
    if (stars > 0) {
      if (featured === "404") {
        this.hostFlash("excited", CLOSE_FACE_MS);
        this.host.setScale(this.hostSpot.scale / 2);
        this.hop(this.host, this.hostSpot.y, this.hostSpot.scale);
      } else {
        const view = this.kids.get(featured);
        if (view) {
          view.finish = true;
          view.base = "happy";
          this.hop(view.root, view.spot.y, view.spot.scale);
        }
      }
    }
    if (this.songId === "medley" && stars > 0) return;
    const host = this.copy.host;
    const tier = Math.max(0, Math.min(3, stars)) as 0 | 1 | 2 | 3;
    const lines = featured === "404" && tier > 0 ? host.closeSelf[tier as 1 | 2 | 3] : host.close[tier](this.copy.band[featured]);
    this.say(this.line(`close${tier}`, lines, true), CLOSE_TALK_MS);
  }

  private hop(target: Phaser.GameObjects.Container | Phaser.GameObjects.Image, y: number, scale: number) {
    if (this.bridge.reducedMotion) return;
    this.tweens.killTweensOf(target);
    target.y = y;
    this.tweens.add({ targets: target, y: y - 28 * scale, duration: HOP_MS, yoyo: true, repeat: 1, ease: "Sine.easeOut" });
  }

  private cut() {
    this.finish();
    this.player?.stop(0.25);
    this.player?.sting(CUT_STING, 0.16);
    this.setMode("cut");
    this.streak.setVisible(false);
    this.setKidFaces("worried");
    this.jury.cut();
    this.stageLights.clear();
    this.adAt = performance.now() + AD_DELAY_MS;
  }

  private queueArt(name: string) {
    if (this.textures.exists(name)) return false;
    const pending = [...this.load.list.getArray(), ...this.load.inflight.getArray(), ...this.load.queue.getArray()].some((file) => file.key === name);
    const [, , w, h, res] = ART_FILES[name];
    if (!pending) this.load.svg(name, `/assets/talent-show/${name}.svg`, { width: Math.round(w * res), height: Math.round(h * res) });
    return true;
  }

  private prefetchAd() {
    const keep = [...adKeys(this.shownAd), ...adKeys(this.commercial.upcoming())];
    for (const id of AD_ORDER) for (const key of adKeys(id)) if (!keep.includes(key) && this.textures.exists(key)) this.textures.remove(key);
    let queued = false;
    for (const key of adKeys(this.commercial.upcoming())) queued = this.queueArt(key) || queued;
    if (queued) this.load.start();
  }

  private showCommercial() {
    this.adAt = 0;
    const next = this.commercial.next();
    const id = adKeys(next).every((key) => this.textures.exists(key)) ? next : this.shownAd;
    this.shownAd = id;
    this.commercial.show(id, this.copy.ads[id], this.copy.adTag, this.copy.adBack);
    this.prefetchAd();
    this.onAir(false);
    this.studio?.tune(AD_JINGLE, 0.1);
  }

  private onAir(on: boolean) {
    for (const item of [this.titleText, this.subtitleText, this.livePill, this.nameTag]) item.setVisible(on);
    this.scoreText.setVisible(on && this.bridge.inlineScore);
  }

  private bow() {
    this.bowAt = 0;
    this.bowed = true;
    const L = this.L;
    const s = L.performer.scale * 0.72;
    const spacing = Math.min(262 * s, (L.W - 120) / BOW_ORDER.length);
    const x0 = L.performer.x - spacing * ((BOW_ORDER.length - 1) / 2);
    const still = this.bridge.reducedMotion;
    this.setKidFaces("happy");
    this.setNameTag(this.copy.songs.medley.who);
    BOW_ORDER.forEach((id, i) => {
      const x = x0 + spacing * i;
      const y = L.performer.y;
      const target = id === "404" ? this.host : this.kids.get(id)?.root;
      if (!target) return;
      const scale = id === "404" ? (s * 1.12) / 2 : s;
      if (id === "404") this.hostSpot = { x, y, scale: s * 1.12 };
      else {
        const view = this.kids.get(id);
        if (view) {
          view.spot = { x, y, scale: s };
          view.finish = true;
          tintKid(view, 0xffffff);
        }
      }
      target.setDepth(8);
      this.tweens.killTweensOf(target);
      if (still) {
        target.setPosition(x, y).setScale(scale);
        return;
      }
      this.tweens.add({ targets: target, x, y, scale, duration: 520, delay: i * 50, ease: "Sine.easeInOut" });
      this.tweens.add({ targets: target, y: y + 20 * s, duration: 230, delay: 700 + i * 80, yoyo: true, repeat: 1, ease: "Sine.easeInOut" });
    });
    this.jury.ovation();
    this.recording.play(trackById("live"));
    if (this.bubble.visible) this.say(this.copy.host.champions, Math.max(900, this.bubbleUntil - performance.now()));
    if (!still) {
      this.confetti = this.add
        .particles(0, 0, "confetti", {
          x: { min: 0, max: L.W },
          y: -20,
          speedY: { min: 160, max: 320 },
          speedX: { min: -90, max: 90 },
          gravityY: 120,
          lifespan: { min: 2600, max: 3800 },
          rotate: { min: 0, max: 360 },
          scale: { min: 0.7, max: 1.4 },
          tint: [HEX.sun, HEX.bubblegum, HEX.mint, HEX.sky, HEX.tangerine, HEX.plum300],
          quantity: 4,
          frequency: 45,
        })
        .setDepth(17);
      const confetti = this.confetti;
      this.time.delayedCall(1800, () => confetti.stop());
    }
  }

  private endFinale() {
    this.bowAt = 0;
    this.confetti?.destroy();
    this.confetti = null;
  }

  update() {
    const now = performance.now();
    this.clock?.sample();
    this.updateTransient(now);
    this.card.update(now);
    this.bumper.update(now);
    this.commercial.update();
    if (this.mode === "bumper" && this.bumper.done(now)) this.endBumper();
    if (!this.heldAt && this.mode === "cut" && this.adAt > 0 && now >= this.adAt) this.showCommercial();
    if (!this.heldAt && this.mode === "results" && this.bowAt > 0 && now >= this.bowAt) this.bow();
    this.updateTalk(now);
    let shown: number;
    if (this.mode === "countin" || this.mode === "playing") {
      const songMs = this.songNow(now);
      this.lastSongMs = songMs;
      shown = songMs;
      this.updateSong(songMs, shown);
    } else if (this.mode === "resuming") {
      const songMs = this.songNow(now);
      shown = this.resumeAt;
      const beat = beatMsAt(this.compiled, this.resumeAt);
      const count = Math.floor((songMs - (this.resumeAt - beat * 4)) / beat);
      if (songMs >= this.resumeAt) {
        this.mode = "playing";
        this.count(null);
        this.say(this.copy.host.go, 900);
      } else if (count >= 0 && count < 4) {
        this.count(count + 1);
        if (this.bubbleText.text !== String(count + 1)) this.say(String(count + 1), 700);
      }
    } else {
      shown = this.lastSongMs;
    }
    const moving = this.mode === "playing" || this.mode === "countin";
    const phase = ((this.beatPos(shown) % 1) + 1) % 1;
    const pulse = moving && !this.bridge.reducedMotion ? Math.max(0, 1 - phase * 4) : 0;
    this.drawLane(shown, now, pulse);
    this.drawMeter();
    this.drawProgress(shown);
    this.animateBand(shown, now, pulse);
    this.liveDot.setAlpha(this.bridge.reducedMotion || Math.floor(now / 600) % 2 === 0 ? 1 : 0.25);
    const live = this.mode === "playing" || this.mode === "countin" || this.mode === "resuming";
    const signal = live && shown >= 0 ? (this.compiled.signal[barAt(this.compiled, shown)] ?? "clear") : "clear";
    this.updateShow(shown, now, moving, signal);
    this.updateHint(shown);
    this.updateHost(now, signal, pulse * 10);
  }

  private crowdMood(live: boolean) {
    if (!live) return 0;
    const level = Math.max(0, Math.min(100, this.displayCrowd)) / 100;
    return Math.max(0, Math.min(1, (level - 0.3) / 0.6)) * 0.7 + Math.min(0.3, (this.verdict?.streak ?? 0) / 50);
  }

  private updateShow(shown: number, now: number, moving: boolean, signal: Signal) {
    const dt = Math.min(100, Math.max(0, now - this.lastFrame));
    this.lastFrame = now;
    const ended = this.mode === "results";
    const beat = ended ? this.beatPos(this.lastSongMs) + (now - this.modeSince) / beatMsAt(this.compiled, this.compiled.endMs - 1) : this.beatPos(shown);
    const onAir = moving || this.mode === "paused" || this.mode === "resuming";
    const mood = ended ? Math.max(0.5, this.crowdMood(true)) : this.crowdMood(onAir);
    const stars = this.verdict?.stars ?? 0;
    const lightMode: LightMode = this.mode === "cut" ? "cut" : ended ? (stars >= 2 ? "finale" : "rest") : onAir ? "live" : "rest";
    const crowdMode: CrowdMode = this.mode === "cut" ? "cut" : ended ? "finale" : onAir ? "live" : "rest";
    const level = this.mode === "cut" ? 0 : Math.max(0, Math.min(100, this.displayCrowd)) / 100;
    const present = this.mode !== "cut" && shown < this.compiled.graceEnd ? Math.max(level, PATIENT_CROWD) : level;
    this.stageLights.update({ dt, beat, moving: moving || (ended && stars >= 2), mode: lightMode, mood, signal, featured: this.featured() });
    this.crowd.update(now, beat, crowdMode, present, mood);
    this.jury.update(now, beat, moving, mood, this.verdict?.streak ?? 0);
    const phase = ((beat % 1) + 1) % 1;
    const kick = moving && !this.bridge.reducedMotion ? Math.max(0, 1 - phase * 4) : 0;
    this.ampCone.setScale(this.ampScale * (1 + (roundOf(this.songId) === "final" ? 0.1 : 0.07) * kick));
  }

  private updateHint(shown: number) {
    if (this.hint.length === 0) return;
    const first = this.compiled.notes[0]?.at ?? 0;
    const opensListening = (this.compiled.calls[0]?.at ?? Infinity) < first;
    const on = !opensListening && (this.mode === "countin" || this.mode === "playing" || this.mode === "resuming") && shown < first - 150 && (this.verdict?.events.length ?? 0) === 0;
    if (on !== this.hint.visible) this.hint.setVisible(on);
    if (on) this.hint.setAlpha(this.bridge.reducedMotion ? 1 : 0.75 + 0.25 * Math.abs(Math.sin(performance.now() / 260)));
  }

  private updateSong(songMs: number, shown: number) {
    const copy = this.copy;
    if (this.mode === "countin") {
      const beat = beatMsAt(this.compiled, 0);
      const count = Math.floor((songMs + beat * 4) / beat);
      if (songMs >= 0) {
        this.mode = "playing";
        this.count(null);
        const first = this.compiled.notes[0]?.at ?? 0;
        this.say(copy.host.present[this.songId], Math.max(1200, Math.min(2400, first - 100)));
      } else if (count >= 0 && count < 4) {
        this.count(count + 1);
        if (this.bubbleText.text !== String(count + 1)) this.say(String(count + 1), 700);
      }
    }
    const verdict = judge(this.compiled, this.judgeInput(), shown - TAP_OFFSET);
    this.verdict = verdict;
    this.setScore(runScore(verdict));
    this.markNew(verdict);
    verdict.sections.forEach((s, i) => {
      if (!s.closed || this.platesShown.has(i) || s.max === 0 || this.compiled.sections[i].endMs >= this.compiled.endMs) return;
      this.platesShown.add(i);
      const base = plateBase(s.points, s.max);
      this.jury.plates(base, 1800);
      this.glance("jury", GLANCE_JURY_MS);
      const incident = this.incidentAt.get(i);
      if (incident) {
        this.incidentAt.delete(i);
        this.time.delayedCall(INCIDENT_DELAY_MS, () => this.incident(incident));
      }
      this.crowd.section(base, beatMsAt(this.compiled, shown));
      if (base >= 9) this.crowdSound("section", shown);
      const beat = this.beatPos(shown);
      if (base >= 6) this.stageLights.cue("chase", beat, 4);
      this.stageLights.cue("pulse", beat, 2);
      if (base >= 9 || base <= 4) this.comment(base >= 9, i, shown);
    });
    const bar = barAt(this.compiled, shown);
    if (shown >= 0 && bar < this.compiled.bars) {
      const segment = this.compiled.segmentOfBar[bar];
      if (segment !== this.segment) {
        this.segment = segment;
        this.placeBand(true);
        this.glance("lead", GLANCE_LEAD_MS);
        this.stageLights.cue("chase", this.beatPos(shown), 4);
        const { source, credit, featured } = this.compiled.song.segments[segment];
        if (source) this.say(copy.host.now(copy.songs[source].title), 1800);
        else if (credit) this.say(featured === "404" ? copy.host.turnSelf : copy.host.turn(copy.band[featured]), 1500);
        if (segment > 0 && segment === this.compiled.song.segments.length - 1) {
          this.crowd.section(10, beatMsAt(this.compiled, shown));
          this.stageLights.cue("chase", this.beatPos(shown), 8, 2);
        }
      }
    }
    if (shown >= 0 && this.compiled.free[bar] && bar !== this.jamBar) {
      this.jamBar = bar;
      const featured = this.featured();
      this.say(copy.host.jam(featured === "404" ? copy.band["404"] : copy.band[featured]), 1500);
      this.crowd.section(10, beatMsAt(this.compiled, shown));
    }
    const signal = shown >= 0 ? this.compiled.signal[bar] ?? "clear" : "clear";
    if (this.lastSignal === "lost" && signal !== "lost") this.checkAntenna(bar - 1, verdict);
    if (signal !== this.lastSignal) {
      const now = performance.now();
      if (signal === "lost" && now - this.lostSaidAt > LOST_REPEAT_MS) {
        this.lostSaidAt = now;
        this.say(this.line("lost", copy.host.lost), 1800);
      } else if (signal === "weak" && this.lastSignal === "clear") this.say(this.line("weak", copy.host.weak), 1400);
      else if (signal === "clear" && this.lastSignal !== "clear") this.say(this.line("back", copy.host.back), 1200);
      this.lastSignal = signal;
    }
    this.updateTurns(shown);
    this.checkEchoes(shown, verdict);
    this.updateTalkMood(verdict.streak, verdict.crowd);
    this.setStreak(verdict.streak);
    if (verdict.streak >= HUNDRED && !this.hundredSaid) {
      this.hundredSaid = true;
      this.commentAt = performance.now();
      this.say(copy.secrets.hundred, 1700);
      this.hostFlash("excited", 900);
      this.crowdSound("roar", shown);
    }
    if (verdict.cutAt !== null) this.cut();
    else if (shown >= this.compiled.endMs) this.endSong();
    else if (shown >= this.lastNoteEnd + APPLAUSE_MS) this.applaud(this.starsOf(verdict.precision));
  }

  private line(kind: string, lines: readonly string[], shuffled = false) {
    const turn = this.lineTurns.get(kind) ?? (shuffled ? Math.floor(Math.random() * lines.length) : 0);
    this.lineTurns.set(kind, turn + 1);
    return lines[turn % lines.length];
  }

  private comment(hot: boolean, section: number, shown: number) {
    const now = performance.now();
    const c = this.compiled;
    const to = c.sections[section].to;
    if (now - this.commentAt < COMMENT_GAP_MS || now < this.bubbleUntil + COMMENT_QUIET_MS || this.listening(shown)) return;
    if (to + 1 < c.bars && (c.segmentOfBar[to + 1] !== c.segmentOfBar[to] || c.signal[to + 1] !== c.signal[to])) return;
    const featured = this.featured();
    const host = this.copy.host;
    const lines = hot ? (featured === "404" ? host.hotSelf : host.hot(this.copy.band[featured])) : host.cold;
    this.commentAt = now;
    this.say(this.line(hot ? "hot" : "cold", lines, true), 1600);
    this.hostFlash(hot ? "excited" : "happy", 900);
  }

  private secretLine(kind: "antenna" | "echo") {
    const lines = this.copy.secrets[kind];
    const used = this.secrets[kind];
    if (used >= lines.length) return null;
    this.secrets[kind] = used + 1;
    return lines[used];
  }

  private checkAntenna(bar: number, verdict: Verdict) {
    const notes = this.compiled.notes.filter((n) => n.bar === bar);
    if (notes.length < 2 || !notes.every((n) => verdict.grades[n.index] === "perfect" || verdict.grades[n.index] === "good")) return;
    const line = this.secretLine("antenna");
    if (!line) return;
    this.crowdSay(performance.now(), { text: line, think: false });
    this.hostFlash("excited", 900);
  }

  private checkEchoes(shown: number, verdict: Verdict) {
    for (const [bar, echoes] of this.echoesByBar) {
      if (this.echoChecked.has(bar)) continue;
      const last = echoes[echoes.length - 1];
      if (shown < last.at + ECHO_CHECK_MS) continue;
      this.echoChecked.add(bar);
      if (echoes.length < 3 || !echoes.every((n) => verdict.grades[n.index] === "perfect")) continue;
      const line = this.secretLine("echo");
      if (!line) continue;
      this.crowdSay(performance.now(), { text: line, think: false });
      this.kidFlash("mila", "happy", 1000);
    }
  }

  private starsOf(precision: number) {
    return precision < STARS.one ? 0 : 1 + (precision >= STARS.two ? 1 : 0) + (precision >= STARS.three ? 1 : 0);
  }

  private applaud(stars: number) {
    if (this.applauded) return;
    this.applauded = true;
    this.player?.cheer(stars);
    this.crowd.finale(stars);
  }

  private markNew(verdict: Verdict) {
    const events = verdict.events;
    let i = events.length;
    while (i > 0 && events[i - 1].at >= this.markedUntil - RECHECK_MS) i -= 1;
    for (; i < events.length; i += 1) {
      const e = events[i];
      const key = `${e.mark}:${e.note}:${e.at}`;
      if (this.marked.has(key)) continue;
      this.marked.set(key, e.at);
      this.markedUntil = Math.max(this.markedUntil, e.at);
      this.onMark(e, verdict.streak);
    }
    if (this.marked.size > 48) for (const [key, at] of this.marked) if (at < this.markedUntil - RECHECK_MS * 2) this.marked.delete(key);
  }

  private updateTurns(shown: number) {
    const calls = this.compiled.calls;
    while (this.callSeen < calls.length && calls[this.callSeen].at <= shown) {
      if (shown - calls[this.callSeen].at < 200) {
        this.flash = { born: performance.now(), color: HEX.plum300 };
        this.showReadout(this.chipOf(calls[this.callSeen]), null);
        this.floatNote();
      }
      this.callSeen += 1;
    }
    const spans = this.listenSpans;
    while (this.listenSeen < spans.length && shown >= spans[this.listenSeen].to) {
      const span = spans[this.listenSeen];
      if (span.echo && shown - span.to < 400) this.showReadout(null, this.copy.yourTurnCue);
      this.listenSeen += 1;
    }
    const first = spans[0];
    if (!this.coached && first && shown >= first.from && shown < first.to) {
      this.coached = true;
      this.say(this.copy.host.listen, 1600);
    }
  }

  private updateTalkMood(streak: number, crowd: number) {
    const now = performance.now();
    const cold = crowd < 40;
    const milestone = streak >= 10 && streak % 10 === 0 && streak !== this.talkStreak;
    if (milestone) this.talkStreak = streak;
    if (!this.talk.visible && ((cold && !this.talkCold) || milestone)) this.talkNext = Math.min(this.talkNext, now + 250);
    this.talkCold = cold;
  }

  private setStreak(n: number) {
    if (n < 5) {
      this.streak.setVisible(false);
      this.streakShown = n;
      return;
    }
    if (n === this.streakShown) return;
    this.streakShown = n;
    this.streakText.setText(this.copy.streak(n).toUpperCase()).setPosition(20, 0);
    const w = this.streakText.width + 40;
    const h = this.L.text.label * 1.7;
    const g = this.streakBg;
    g.clear();
    plate(g, 0, -h / 2, w, h, { tier: "chip", radius: h / 2, fill: HEX.sun });
    this.streak.setVisible(true);
    if (!this.bridge.reducedMotion && n % 10 === 0) this.tweens.add({ targets: this.streak, scale: { from: 1.25, to: 1 }, duration: 260, ease: "Back.easeOut" });
  }

  private onMark(event: JudgeEvent, streak: number) {
    const { mark, at } = event;
    const now = performance.now();
    const note = event.note === null ? null : this.compiled.notes[event.note];
    const strength: PopStrength | null = mark === "perfect" || mark === "good" || mark === "near" || mark === "held" ? mark : null;
    const hit = strength !== null && strength !== "held";
    const quiet = mark === "miss" && now - this.actionAt < MISS_QUIET_MS;
    if (mark !== "miss") this.actionAt = now;
    if (!quiet) {
      this.showReadout(note && strength ? this.chipOf(note) : null, this.copy.marks[mark], MARK_COLOR[mark]);
      this.flash = { born: now, color: MARK_TINT[mark] };
    }
    if (mark === "miss" && note) this.missAt.set(note.index, now);
    const offBeat = mark === "miss" ? note !== null && onBeat(this.compiled, note) : mark === "noise" && onBeatSound(this.segmentOf(this.barOf(at)).tap);
    if (offBeat) this.player?.missOnBeat();
    if (note && strength) {
      const lane = this.L.lane;
      const x = hit ? lane.hitX + (this.beatPos(note.at) - this.beatPos(at)) * lane.pxPerBeat : lane.hitX;
      const color = MEMBER_COLOR[this.compiled.song.segments[this.compiled.segmentOfBar[note.bar]].featured];
      this.pops.push({ born: now, x, color, tint: MARK_TINT[mark], strength });
      if (mark === "perfect" || mark === "held") this.sparks.push({ born: now, color: MARK_TINT[mark], seed: (now % 1000) / 160, x });
      if (mark !== "near") this.floatNote();
    }
    if (mark === "noise") {
      this.shakeUntil = now + 240;
      this.jury.noise();
      this.crowd.noise();
    } else if (mark === "miss" || mark === "dropped") {
      this.missRun += 1;
      if (this.missRun === 3) this.crowdSound("groan", at);
      this.jury.miss(this.missRun);
      this.crowd.miss(this.missRun);
      if (this.missRun >= 3) this.kidFlash(this.featured(), "worried", WORRY_MS);
      else this.kidFlash(this.featured(), "wow", 600);
      this.hostFlash("surprised", 600);
    } else if (strength) {
      this.missRun = 0;
      this.jury.hit(mark, streak);
      this.crowd.hit(mark, streak, beatMsAt(this.compiled, at));
      if ((mark === "held" || (streak > 0 && streak % 8 === 0)) && streak >= 16) this.hostFlash("excited", 700);
      if (hit && streak >= 10 && streak % 10 === 0) this.glance("lead", GLANCE_LEAD_MS);
      if (hit && streak > 0 && streak % 20 === 0) {
        this.stageLights.cue("chase", this.beatPos(at), 4);
        this.crowdSound(streak % 40 === 0 ? "roar" : "combo", at);
      }
    }
  }

  private crowdSound(kind: CrowdReaction, at: number) {
    const now = performance.now();
    if (this.mode !== "playing" || now - this.crowdSoundAt < CROWD_SOUND_GAP_MS || this.listening(at)) return;
    this.crowdSoundAt = now;
    this.player?.react(kind);
  }

  private floatNote() {
    if (this.bridge.reducedMotion) return;
    const featured = this.featured();
    const spot = featured === "404" ? this.hostSpot : this.kids.get(featured)?.spot;
    if (!spot) return;
    const first = Math.random() < 0.5 ? -1 : 1;
    const faces = this.faceBoxes(featured);
    const height = featured === "404" ? (HOST_BOX.feet - HOST_BOX.y) * spot.scale : FEET * spot.scale;
    const tries = [first, -first].flatMap((side) => [
      { side, rise: FLOAT_RISE, x: spot.x + side * (60 + Math.random() * 50) * spot.scale, y: spot.y - height * 0.55 },
      { side, rise: FLOAT_RISE, x: spot.x + side * (110 + Math.random() * 40) * spot.scale, y: spot.y - height * 0.4 },
      { side, rise: FLOAT_RISE, x: spot.x + side * (30 + Math.random() * 40) * spot.scale, y: spot.y - height * 1.04 },
      { side, rise: FLOAT_RISE, x: spot.x + side * (80 + Math.random() * 40) * spot.scale, y: spot.y - height * 0.28 },
      { side, rise: FLOAT_SHORT, x: spot.x + side * (80 + Math.random() * 30) * spot.scale, y: spot.y - height * 0.24 },
    ]);
    const pick = tries.find((t) => {
      const drift = t.side * 50;
      const path = { x: Math.min(t.x, t.x + drift) - 28, y: t.y - t.rise - 30, w: Math.abs(drift) + 56, h: t.rise + 60 };
      return faces.every((box) => overlap(path, box) === 0);
    });
    if (!pick) return;
    const floater = this.floaters.reduce((a, b) => (a.born < b.born ? a : b));
    floater.born = performance.now();
    floater.x = pick.x;
    floater.y = pick.y;
    floater.drift = pick.side * (20 + Math.random() * 30);
    floater.rise = pick.rise;
    floater.img.setTint(MEMBER_COLOR[featured]).setVisible(true);
  }

  private updateTransient(now: number) {
    if (this.bubble.visible && now > this.bubbleUntil) this.bubble.setVisible(false);
    this.updateReadout(now);
    for (const f of this.floaters) {
      if (!f.img.visible) continue;
      const k = (now - f.born) / 900;
      if (k >= 1) {
        f.img.setVisible(false);
        continue;
      }
      f.img.setPosition(f.x + Math.sin(k * Math.PI * 2) * 10 + f.drift * k, f.y - k * f.rise).setAlpha(1 - k * k).setScale(0.75 + 0.25 * Math.min(1, k * 5));
    }
  }

  private drawMeter() {
    const target = this.verdict?.crowd ?? 70;
    this.displayCrowd += (target - this.displayCrowd) * 0.15;
    const m = this.L.meter;
    const g = this.meterG;
    const from = (g.getData("from") as number) ?? 120;
    const x = from;
    const w = m.w - from - 10;
    const y = 8;
    const h = m.h - 16;
    g.clear();
    fillRound(g.fillStyle(HEX.plum950, 1), x, y, w, h, h / 2);
    const level = Math.max(0, Math.min(100, this.displayCrowd)) / 100;
    const color = level < 0.3 ? HEX.tomato : level < 0.6 ? HEX.sun : HEX.mint;
    if (level > 0.02) fillRound(g.fillStyle(color, 1), x + 3, y + 3, Math.max(h - 6, (w - 6) * level), h - 6, (h - 6) / 2);
    g.lineStyle(3, HEX.ink, 1).strokeRoundedRect(x, y, w, h, h / 2);
  }

  private drawProgress(shown: number) {
    const P = this.L.progress;
    const g = this.progressG;
    g.clear();
    if (OFFSTAGE.includes(this.mode)) return;
    const end = this.compiled.endMs;
    const k = Math.max(0, Math.min(1, shown / end));
    fillRound(g.fillStyle(HEX.plum950, 1), P.x, P.y - P.h / 2, P.w, P.h, P.h / 2);
    if (k > 0) fillRound(g.fillStyle(HEX.sun, 1), P.x, P.y - P.h / 2, Math.max(P.h, P.w * k), P.h, P.h / 2);
    for (const s of this.compiled.sections) {
      const x = P.x + (P.w * s.endMs) / end;
      g.fillStyle(HEX.cream, 1).fillCircle(x, P.y, P.h * 0.75);
      g.lineStyle(3, HEX.ink, 1).strokeCircle(x, P.y, P.h * 0.75);
    }
    g.lineStyle(3, HEX.ink, 1).strokeRoundedRect(P.x, P.y - P.h / 2, P.w, P.h, P.h / 2);
  }

  private kidFlash(id: BandMember, face: KidFace, ms: number) {
    if (id === "404") return;
    const view = this.kids.get(id);
    if (!view) return;
    view.flash = face;
    view.faceUntil = performance.now() + ms;
  }

  private kidHit(id: BandMember, ms = 120) {
    if (id === "404") {
      this.hostHit();
      return;
    }
    const view = this.kids.get(id);
    if (view) view.poseUntil = performance.now() + ms;
  }

  private hostHit() {
    if (this.hostOverride !== "surprised" || performance.now() >= this.hostUntil) this.hostFlash("excited", HOST_HIT_MS);
    if (this.bridge.reducedMotion || this.tweens.isTweening(this.host)) return;
    const scale = this.hostSpot.scale / 2;
    this.host.setScale(scale * 1.06, scale * 0.95);
    this.tweens.add({ targets: this.host, scaleX: scale, scaleY: scale, duration: HOST_HIT_MS, ease: "Back.easeOut" });
  }

  private setKidFaces(face: KidFace) {
    this.kids.forEach((view) => {
      view.base = face;
      view.faceUntil = 0;
    });
  }

  private animateBand(shown: number, now: number, pulse: number) {
    const featured = this.featured();
    const moving = this.mode === "playing" || this.mode === "countin";
    const bob = pulse * 8;
    const streak = this.verdict?.streak ?? 0;
    const holding = moving && this.active.size > 0;
    const grooving = this.mode === "playing" && shown >= 0 && !this.bridge.reducedMotion;
    const beat = this.beatPos(shown);
    this.kids.forEach((view, id) => {
      const lead = id === featured;
      view.head.y = bob * (lead ? 1 : 0.6);
      if (view.hair) view.hair.y = view.head.y;
      if (!this.tweens.isTweening(view.root)) view.root.y = view.spot.y - (lead ? bob * 0.6 : 0);
      const groove = GROOVE[id];
      const phase = (((beat - groove.at) % groove.every) + groove.every) % groove.every;
      const backline = !lead && grooving && phase < GROOVE_HIT_BEATS && this.joined(id);
      const pose: Pose = view.finish ? "finish" : now < view.poseUntil || (lead && holding) || backline ? "hit" : "ready";
      if (pose !== view.pose) {
        view.pose = pose;
        fitKid(view.body, `body-${id}-${pose}${weight(view)}`);
        fitKid(view.front, `front-${id}-${pose}${weight(view)}`);
      }
      const base: KidFace = moving && lead && streak >= 10 ? "happy" : view.base;
      const face = now < view.faceUntil ? view.flash : base;
      const glancing = !lead && face === "normal" && now >= view.gazeFrom && now < view.gazeUntil;
      const key = glancing ? `${face}-${view.gaze}` : face;
      view.face = face;
      if (key !== view.faceKey) {
        view.faceKey = key;
        fitKid(view.head, `head-${id}-${key}${weight(view)}`);
      }
      const still = !moving && !this.bridge.reducedMotion && !this.tweens.isTweening(view.root);
      const breath = still ? 1 + BREATH * Math.sin(now / BREATH_MS + view.breath) : 1;
      if (!this.tweens.isTweening(view.root)) view.root.setScale(view.spot.scale, view.spot.scale * breath);
    });
    if (this.mode === "playing" && this.compiled.calls.some((c) => Math.abs(c.at - shown) < 30)) this.kidHit("mila", 140);
  }

  private glance(target: "lead" | "jury", ms: number) {
    const now = performance.now();
    const featured = this.featured();
    const leadSpot = featured === "404" ? this.hostSpot : this.kids.get(featured)?.spot;
    const J = this.L.jury;
    const juryX = (J.x0 + J.x1) / 2;
    this.kids.forEach((view) => {
      if (view.lead) return;
      const headTop = view.spot.y - FEET * view.spot.scale;
      if (target === "lead") {
        if (!leadSpot) return;
        view.gaze = leadSpot.x < view.spot.x ? "left" : "right";
      } else view.gaze = J.deskBottom < headTop ? "up" : juryX < view.spot.x ? "left" : "right";
      view.gazeFrom = now + Math.random() * GLANCE_STAGGER_MS;
      view.gazeUntil = view.gazeFrom + ms;
    });
  }

  private faceBoxes(skip: BandMember): Rect[] {
    const out: Rect[] = [];
    this.kids.forEach((view, id) => {
      if (id === skip) return;
      const s = view.spot.scale;
      const top = view.spot.y - (FEET + 14) * s;
      out.push({ x: view.spot.x - 95 * s, y: top, w: 190 * s, h: 250 * s });
    });
    const h = this.hostSpot;
    const top = h.y - (HOST_BOX.feet - HOST_BOX.y) * h.scale;
    if (skip !== "404") out.push({ x: h.x - 100 * h.scale, y: top, w: 200 * h.scale, h: 160 * h.scale });
    const J = this.L.jury;
    out.push({ x: J.x0, y: J.deskTop - 250 * J.scale, w: J.x1 - J.x0, h: 250 * J.scale + 20 });
    return out;
  }

  private joined(id: BandMember) {
    const segments = this.compiled.song.segments;
    if (segments.length < 2 || this.compiled.song.jam) return true;
    return segments.slice(0, this.segment).some((segment) => segment.featured === id);
  }

  private beatPos(ms: number) {
    const c = this.compiled;
    if (ms < 0) return ms / beatMsAt(c, 0);
    if (ms >= c.endMs) return c.bars * 4 + (ms - c.endMs) / beatMsAt(c, c.endMs - 1);
    const bar = barAt(c, ms);
    return (bar + (ms - c.barStart[bar]) / (c.barStart[bar + 1] - c.barStart[bar])) * 4;
  }

  private drawLane(shown: number, now: number, pulse: number) {
    const LN = this.L.lane;
    const S = LN.track;
    const hitX = LN.hitX;
    const laneY = this.laneY;
    const r = LN.r;
    const g = this.notesG;
    const compiled = this.compiled;
    const beatNow = this.beatPos(shown);
    const xOfBeat = (beat: number) => hitX + (beat - beatNow) * LN.pxPerBeat;
    const xOf = (ms: number) => xOfBeat(this.beatPos(ms));
    const left = S.x + 10;
    const right = S.x + S.w - 10;
    g.clear();
    this.ghostG.clear();
    this.noteIcons.begin();
    this.missIcons.begin();
    this.ghostIcons.begin();
    const firstBar = Math.max(0, Math.floor((beatNow - (hitX - left) / LN.pxPerBeat) / 4));
    const lastBar = Math.min(compiled.bars - 1, Math.floor((beatNow + (right - hitX) / LN.pxPerBeat) / 4));
    let label = 0;
    const tallyY = S.y + (laneY - ribbon(r) - S.y) / 2;
    const ringClear = hitX + r + RING_GAP + 40;
    for (let bar = firstBar; bar <= lastBar; bar += 1) {
      const x0 = Math.max(left, xOfBeat(bar * 4));
      const x1 = Math.min(right, xOfBeat(bar * 4 + 4));
      if (x1 <= x0) continue;
      const calls = this.callsByBar.get(bar);
      const items = calls ?? this.echoesByBar.get(bar);
      if (items) {
        const call = calls !== undefined;
        const start = xOfBeat(bar * 4);
        drawRegion(g, x0, x1, laneY, r, call ? HEX.plum600 : HEX.sun, call ? 0.75 : 0.3, call ? null : start);
        const text = this.labels[label];
        const tallyW = items.length * TALLY_GAP + 8;
        if (text) text.setText(call ? this.copy.milaTurn : this.copy.yourTurn);
        const floor = x0 < ringClear ? ringClear : x0 + 12;
        const tx = text ? Math.min(x1 - text.width - tallyW - 10, Math.max(floor, start + 12)) : 0;
        if (text && tx >= floor - 1) {
          label += 1;
          text.setColor(call ? CSS.plum300 : CSS.sun).setOrigin(0, 0.5);
          this.placeLabel(text, tx, tallyY);
          items.forEach((item, i) => {
            const x = tx + text.width + 8 + TALLY_GAP / 2 + i * TALLY_GAP;
            if (x > left + 10 && x < x1 - 10) drawTally(g, x, tallyY, call ? "call" : "echo", call ? (item.at <= shown ? "done" : "waiting") : this.tallyOf(item));
          });
        }
      }
      if (compiled.free[bar]) {
        const start = xOfBeat(bar * 4);
        drawRegion(g, x0, x1, laneY, r, HEX.bubblegum, 0.32, start);
        const text = this.labels[label];
        const floor = x0 < ringClear ? ringClear : x0 + 12;
        if (text) {
          text.setText(this.copy.freeBar).setColor(CSS.bubblegum).setOrigin(0, 0.5);
          const tx = Math.max(floor, start + 12);
          if (tx + text.width < x1 - 8) {
            label += 1;
            this.placeLabel(text, tx, tallyY);
          }
        }
      }
      for (let beat = 0; beat < 4; beat += 1) {
        const x = xOfBeat(bar * 4 + beat);
        if (x < left + 8 || x > right - 8) continue;
        drawBeatLine(g, x, laneY, r, beat === 0);
      }
    }
    label = this.drawStatic(xOfBeat, beatNow, left, right, label);
    const verdict = this.verdict;
    const edgeFade = (x: number) => Math.max(0, Math.min(1, (right - x) / (r * 1.6)));
    for (const call of compiled.calls) {
      const x = xOf(call.at);
      if (x < left - r || x > right + r) continue;
      const alpha = x < hitX ? Math.max(0, 1 - (hitX - x) / 160) : edgeFade(x);
      drawCall(g, x, laneY, r, alpha);
    }
    let holding = false;
    let progress = 0;
    let near = 0;
    const heads: (() => void)[] = [];
    const holdEnds: { x: number; color: number }[] = [];
    for (let n = compiled.notes.length - 1; n >= 0; n -= 1) {
      const note = compiled.notes[n];
      const x = xOf(note.at);
      const xEnd = note.kind === "hold" ? xOf(note.end) : x;
      if (xEnd < left - r * 2 || x > right + r) continue;
      const grade = verdict?.grades[note.index] ?? null;
      const tail = verdict?.tails[note.index] ?? null;
      const signal = compiled.signal[note.bar];
      const ghost = signal !== "clear";
      const layer = ghost ? this.ghostG : g;
      const icons = ghost ? this.ghostIcons : this.noteIcons;
      const signalAlpha = (ghost ? ghostAlpha(signal, note.index, now, this.bridge.reducedMotion, (x - hitX) / LN.pxPerBeat) : 1) * edgeFade(x);
      const color = MEMBER_COLOR[compiled.song.segments[compiled.segmentOfBar[note.bar]].featured];
      const fade = (px: number) => Math.max(0, 1 - Math.max(0, hitX - px) / 200);
      const missed = this.missAt.get(note.index);
      const fall = missed !== undefined ? (now - missed) / MISS_FALL_MS : null;
      if (grade === null && signal !== "lost") near = Math.max(near, 1 - Math.abs(x - hitX) / (LN.pxPerBeat * 0.5));
      if (note.kind === "echo") {
        if (grade === null) heads.push(() => drawEcho(g, x, laneY, r, edgeFade(x)));
        else if (grade === "miss") heads.push(() => this.drawMissed(g, x, laneY, r, fall, fade(x)));
        continue;
      }
      if (note.kind === "hold") {
        const held = grade !== null && grade !== "miss" && tail === null;
        if (grade === null) {
          drawTail(layer, x, xEnd, laneY, r, color, 0.6 * signalAlpha, left, right);
          heads.push(() => drawNote(layer, icons, x, laneY, r, color, signalAlpha, false));
        } else if (grade === "miss") {
          drawTail(g, x, xEnd, laneY, r, GRAY, 0.55 * fade(xEnd), left, right);
          heads.push(() => this.drawMissed(g, x, laneY, r, fall, fade(x)));
        } else if (held) {
          holding = true;
          progress = Math.max(progress, (shown - note.at) / (note.end - note.at));
          if (xEnd > hitX) drawTail(g, hitX, xEnd, laneY, r, color, 0.95, left, right);
          heads.push(() => drawNote(g, this.noteIcons, hitX, laneY, r, color, 1, false));
          if (xEnd >= hitX && xEnd <= right) holdEnds.push({ x: xEnd, color });
        } else if (tail === "dropped") {
          const release = verdict?.releases[note.index];
          const from = release !== null && release !== undefined ? xOf(release) : x;
          drawTail(g, from, xEnd, laneY, r, GRAY, 0.6 * fade(xEnd), left, right);
        }
        continue;
      }
      if (grade === "miss") {
        heads.push(() => this.drawMissed(g, x, laneY, r, fall, fade(x)));
        continue;
      }
      if (grade !== null) continue;
      heads.push(() => drawNote(layer, icons, x, laneY, r, color, signalAlpha, hasRoom(r, this.noteGap[note.index], LN.pxPerBeat)));
    }
    for (const head of heads) head();
    this.noteIcons.end();
    this.missIcons.end();
    this.ghostIcons.end();
    for (let i = label; i < this.labels.length; i += 1) this.labels[i].setVisible(false);
    const base = this.ringBaseG;
    const front = this.ringFrontG;
    base.clear();
    front.clear();
    const flashK = Math.max(0, 1 - (now - this.flash.born) / 260);
    const shakeK = Math.max(0, (this.shakeUntil - now) / 240);
    const shake = this.bridge.reducedMotion ? 0 : Math.sin(now * 0.09) * 8 * shakeK;
    const beatIndex = Math.floor(beatNow);
    const listen = this.listening(shown);
    const press = Math.max(0, 1 - (now - this.pressAt) / PRESS_MS);
    const ring = { pulse, flash: flashK, flashColor: this.flash.color, shake, holding, listen, press, near, progress };
    this.keepReadout = holding;
    const earAt = this.at(hitX + shake, laneY);
    this.ear
      .setVisible(listen)
      .setPosition(earAt.x, earAt.y)
      .setScale((r * (1.2 + 0.2 * flashK)) / 96);
    const moving = this.mode === "playing" || this.mode === "countin" || this.mode === "resuming";
    this.chase.forEach((b, i) => {
      const on = moving && !this.bridge.reducedMotion ? (Math.floor(i / 2) + beatIndex) % 4 === 0 : Math.floor(i / 2) % 4 === 0;
      if (on) base.fillStyle(HEX.sunPale, 1).fillCircle(b.x, b.y, 5.5);
    });
    drawRingBase(base, hitX, laneY, r, ring);
    drawRingFront(front, hitX, laneY, r, ring);
    for (const end of holdEnds) drawTailEnd(front, end.x, laneY, r, end.color, 1, true);
    this.popIcons.begin();
    this.pops = this.pops.filter((p) => now - p.born < POP_MS);
    for (const p of this.pops) drawPop(front, this.popIcons, p.x, laneY, r, p.color, p.tint, p.strength, (now - p.born) / POP_MS, this.bridge.reducedMotion);
    this.popIcons.end();
    this.sparks = this.sparks.filter((s) => now - s.born < SPARK_MS);
    drawSparks(front, hitX, laneY, r, this.sparks, now, SPARK_MS);
  }

  private drawMissed(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, fall: number | null, fade: number) {
    if (fall === null) {
      if (fade > 0) g.fillStyle(GRAY, 0.8 * fade).fillCircle(x, y, r * 0.8);
      return;
    }
    if (fall >= 1) return;
    const d = shade(g, 0, this.bridge.reducedMotion ? 0 : fall * fall * 120);
    const alpha = 1 - fall;
    g.fillStyle(GRAY, alpha).fillCircle(x + d.x, y + d.y, r * 0.85);
    g.lineStyle(4, HEX.ink, alpha).strokeCircle(x + d.x, y + d.y, r * 0.85);
    this.missIcons.place(x + d.x, y + d.y, r * 1.6, alpha);
  }

  private drawStatic(xOfBeat: (beat: number) => number, now: number, left: number, right: number, labelStart: number) {
    const S = this.L.lane.track;
    const half = ribbon(this.L.lane.r) - 3;
    this.lostMask.clear();
    this.weakMask.clear();
    let anyLost = false;
    let anyWeak = false;
    let label = labelStart;
    const compiled = this.compiled;
    let bar = 0;
    while (bar < compiled.bars) {
      const kind = compiled.signal[bar];
      let end = bar;
      while (end + 1 < compiled.bars && compiled.signal[end + 1] === kind) end += 1;
      if (kind !== "clear") {
        const x0 = Math.max(left, xOfBeat(bar * 4));
        const x1 = Math.min(right, xOfBeat((end + 1) * 4));
        if (x1 > x0) {
          (kind === "lost" ? this.lostMask : this.weakMask).fillStyle(0xffffff, 1).fillRect(x0, this.laneY - half, x1 - x0, half * 2);
          if (kind === "lost") anyLost = true;
          else anyWeak = true;
          const text = this.labels[label];
          if (text && x1 - x0 > 140) {
            label += 1;
            text.setText(kind === "lost" ? this.copy.noSignal : this.copy.weakSignal).setColor(CSS.cream).setOrigin(0.5, 0.5);
            this.placeLabel(text, (x0 + x1) / 2, S.y + (this.laneY - half - S.y) / 2);
          }
        }
      }
      bar = end + 1;
    }
    const drift = this.bridge.reducedMotion ? 0 : performance.now() * 0.004;
    for (const tile of [this.lostTile, this.weakTile]) {
      tile.tilePositionX = (now * this.L.lane.pxPerBeat) / 5;
      tile.tilePositionY = drift;
    }
    this.lostTile.setVisible(anyLost).setAlpha(1);
    this.weakTile.setVisible(anyWeak).setAlpha(0.6);
    return label;
  }
}
