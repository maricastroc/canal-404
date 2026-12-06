import * as Phaser from "phaser";
import { ArrowBigUp, ArrowLeft, ArrowRight, Bell, ChevronLeft, ChevronRight, Flag, Heart, Sword, TriangleAlert, Waves } from "lucide";
import type { GameHostContext } from "@/games/types";
import { loadIcons } from "../../kit/icons";
import { localizeArt, reportFailedLoads } from "../../kit/load";
import { STICKER_IDS } from "../album";
import { HERO_TEX } from "../config";
import { HERO_FACE_SIZE, KID_FRAME } from "../kidArt";
import { LEVELS } from "../levels";
import { CSS } from "@/games/kit/colors";

const BASE = "/assets/operation-recess/";

const SCENERY = [
  "lockers-a",
  "lockers-b",
  "lockers-c",
  "lockers-d",
  "window-yard",
  "door-class-a",
  "door-class-b",
  "door-class-c",
  "poster-virtue",
  "poster-norun",
  "poster-obey",
  "poster-laugh",
  "poster-recess",
  "banner-silence",
  "banner-protest",
  "banner-discipline",
  "paper-pile",
  "paper",
  "ceiling-lamp",
  "lamp-warm",
  "extinguisher",
  "vent",
  "crack",
  "mop-cart",
  "bench-hall",
  "tree-big",
  "trees-far",
  "building-b",
  "kiosk",
  "stairs-bg",
  "picnic-table",
  "hoop",
  "fence-tile",
  "protest-sign",
  "backpack",
  "jump-rope",
  "grass-tuft",
  "lamp-post",
  "flag",
  "column",
  "window-tall",
  "curtain",
  "signpost",
  "principal-a",
  "principal-b",
  "principal-c",
  "bust",
  "banner-order",
  "banner-obey",
  "plant-big",
  "stairs-office",
  "door-admin-a",
  "door-admin-b",
  "big-desk",
  "rules-board",
  "file-cabinet",
  "trophy-shelf",
  "hall-light",
  "honor-roll",
  "door-plain",
  "pennants",
  "bookcase-tall-a",
  "bookcase-tall-c",
  "bookcase-low",
  "reading-table",
  "librarian-desk",
  "card-catalog",
  "globe",
  "book-pile",
  "ladder",
  "sign-library",
  "poster-read",
  "bookcase-tall-d",
  "bookcase-tall-e",
  "bookcase-tall-f",
  "bookcase-mid",
  "bookcase-low-b",
  "board-notices",
  "board-hours",
  "frame-reader",
  "returns-body",
  "returns-door",
  "recess-clock",
];

const HERO = ["idle", "run-a", "run-b", "run-c", "run-d", "jump", "fall", "attack-a", "attack-b", "attack-c", "hurt", "cheer"];
const MON: Record<string, string[]> = {
  common: ["walk-a", "walk-b", "windup", "attack", "hurt", "point"],
  whistle: ["walk-a", "walk-b", "puff", "blow", "hurt"],
  shield: ["walk-a", "walk-b", "block", "bash", "open", "hurt", "order"],
};
const MON_WIDTH: Record<string, number> = { "shield-bash": 312 };
const FACES = ["watch", "spot", "lost"];
const CAST: Record<string, { h: number; poses: string[] }> = {
  guard: { h: 256, poses: ["walk-a", "walk-b", "windup", "attack", "hurt", "point", "cross"] },
  runner: { h: 278, poses: ["walk-a", "walk-b", "windup", "attack", "hurt", "point"] },
};
const BOSS = ["idle", "puff", "blow", "stomp", "raise", "slam", "dizzy", "hurt"];
const BOSS_WIDE = ["dive", "charge"];
const BOSS_RIG: [part: string, width: number, height: number][] = [
  ["torso", 192, 172],
  ["head", 170, 182],
  ["face-stern", 170, 182],
  ["face-shock", 170, 182],
  ["face-daze", 170, 182],
  ["glasses", 170, 182],
  ["nose", 170, 182],
  ["stache", 170, 182],
  ["shoe", 66, 29],
  ["clip", 96, 132],
];
const KIDS = ["deco-a", "deco-b", "mila-a", "mila-b", "lina-a", "lina-b", "lina-rope-a", "lina-rope-b", "mila-rope-a", "mila-rope-b", "bruno-up", "bruno-star", "bruno-squat"];

const LEVEL_ART: Record<string, { scenery: string[]; kids: string[]; boss: boolean }> = {
  yard: {
    scenery: ["banner-protest", "tree-big", "trees-far", "building-b", "kiosk", "picnic-table", "hoop", "fence-tile", "protest-sign", "jump-rope", "grass-tuft", "lamp-post", "flag", "poster-read"],
    kids: ["lina-a", "lina-b", "lina-rope-a", "lina-rope-b", "mila-rope-a", "mila-rope-b"],
    boss: false,
  },
  library: {
    scenery: ["lamp-warm", "window-tall", "bookcase-tall-a", "bookcase-tall-c", "bookcase-tall-d", "bookcase-tall-e", "bookcase-tall-f", "bookcase-mid", "bookcase-low", "bookcase-low-b", "reading-table", "librarian-desk", "card-catalog", "globe", "book-pile", "ladder", "sign-library", "poster-read", "board-notices", "board-hours", "frame-reader", "returns-body", "returns-door"],
    kids: ["mila-a", "mila-b"],
    boss: false,
  },
  office: {
    scenery: ["banner-discipline", "lamp-warm", "trees-far", "grass-tuft", "flag", "column", "window-tall", "curtain", "signpost", "principal-a", "principal-b", "principal-c", "bust", "banner-order", "banner-obey", "plant-big", "stairs-office", "door-admin-a", "door-admin-b", "big-desk", "rules-board", "file-cabinet", "trophy-shelf", "hall-light", "recess-clock"],
    kids: ["mila-a", "mila-b", "lina-a", "lina-b", "bruno-up", "bruno-star", "bruno-squat"],
    boss: true,
  },
};
const LATER = new Set(Object.values(LEVEL_ART).flatMap((art) => [...art.scenery, ...art.kids.map((k) => `kid-${k}`)]));

function svg(scene: Phaser.Scene, key: string, url: string, size?: { width: number; height: number }) {
  if (!scene.textures.exists(key)) scene.load.svg(key, url, size);
}

export function loadLevelArt(scene: Phaser.Scene, index: number) {
  const ctx = scene.registry.get("ctx") as GameHostContext;
  localizeArt(scene, ctx.locale);
  const art = LEVEL_ART[LEVELS[Phaser.Math.Clamp(index, 0, LEVELS.length - 1)].id];
  if (!art) return;
  for (const key of art.scenery) svg(scene, key, `${BASE}${key}.svg`);
  for (const k of art.kids) svg(scene, `kid-${k}`, `${BASE}kid-${k}.svg`, { width: KID_FRAME.w, height: KID_FRAME.h });
  if (!art.boss) return;
  for (const p of BOSS) svg(scene, `boss-${p}`, `${BASE}boss-${p}.svg`, { width: 380, height: 446 });
  for (const p of BOSS_WIDE) svg(scene, `boss-${p}`, `${BASE}boss-${p}.svg`, { width: 640, height: 446 });
  for (const [part, width, height] of BOSS_RIG) svg(scene, `boss-rig-${part}`, `${BASE}boss-rig-${part}.svg`, { width, height });
}

const PROPS: [key: string, width: number, height: number][] = [
  ["locker-bank", 250, 242],
  ["locker-bank-b", 250, 242],
  ["door", 160, 252],
  ["board", 260, 170],
  ["poster-quiet", 140, 180],
  ["poster-run", 140, 180],
  ["clock", 100, 100],
  ["fountain", 120, 150],
  ["bin", 100, 116],
  ["boxes", 170, 160],
  ["cone", 90, 130],
  ["puddle", 240, 40],
  ["tree", 320, 420],
  ["bench", 250, 100],
  ["goal", 280, 190],
  ["ball", 76, 76],
  ["building", 900, 420],
  ["cloud", 220, 110],
  ["plant", 110, 180],
  ["portrait", 160, 190],
  ["trophy-case", 240, 230],
  ["desk", 250, 130],
  ["office-door", 220, 300],
  ["tape", 240, 60],
  ["cart", 250, 110],
  ["snack", 72, 60],
  ["sticker", 64, 64],
  ["bell", 90, 210],
  ["bell-on", 90, 210],
  ["slash", 220, 200],
  ["pow", 120, 120],
  ["dust", 64, 50],
  ["wave", 90, 120],
  ["big-wave", 150, 220],
  ["shock", 200, 90],
  ["confetti", 20, 12],
  ["order-pare", 120, 120],
  ["order-siga", 120, 120],
  ["spark", 30, 30],
];

export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  preload() {
    const ctx = this.registry.get("ctx") as GameHostContext;
    this.load.on("progress", (value: number) => ctx.onProgress(value, "art"));
    localizeArt(this, ctx.locale);
    for (const p of HERO) for (const side of ["", "-l"]) this.load.svg(`hero-${p}${side}`, `${BASE}hero-${p}${side}.svg`, { width: HERO_TEX.w, height: HERO_TEX.h });
    for (const [kind, poses] of Object.entries(MON)) {
      for (const p of poses) {
        const width = MON_WIDTH[`${kind}-${p}`] ?? 260;
        this.load.svg(`mon-${kind}-${p}`, `${BASE}mon-${kind}-${p}.svg`, { width, height: 256 });
        if (kind === "shield") this.load.svg(`mon-${kind}-${p}-l`, `${BASE}mon-${kind}-${p}-l.svg`, { width, height: 256 });
      }
    }
    for (const [art, { h, poses }] of Object.entries(CAST)) for (const p of poses) this.load.svg(`mon-${art}-${p}`, `${BASE}mon-${art}-${p}.svg`, { width: 260, height: h });
    for (const f of FACES) for (const frame of ["a", "b", "a-l", "b-l"]) this.load.svg(`mon-shield-face-${f}-${frame}`, `${BASE}mon-shield-face-${f}-${frame}.svg`, { width: 260, height: 256 });
    for (const art of ["common", "whistle", ...Object.keys(CAST)]) for (const f of FACES) this.load.svg(`mon-${art}-face-${f}`, `${BASE}mon-${art}-face-${f}.svg`, { width: 260, height: CAST[art]?.h ?? 256 });
    this.load.svg("hero-face", `${BASE}hero-face.svg`, { width: HERO_FACE_SIZE, height: HERO_FACE_SIZE });
    for (const k of KIDS) if (!LATER.has(`kid-${k}`)) this.load.svg(`kid-${k}`, `${BASE}kid-${k}.svg`, { width: KID_FRAME.w, height: KID_FRAME.h });
    for (const [key, width, height] of PROPS) this.load.svg(key, `${BASE}${key}.svg`, { width, height });
    for (const key of SCENERY) if (!LATER.has(key)) this.load.svg(key, `${BASE}${key}.svg`);
    loadLevelArt(this, (this.registry.get("level") as number | undefined) ?? 0);
    for (const id of STICKER_IDS) this.load.svg(`sticker-${id}`, `${BASE}stickers/${id}.svg`, { width: 96, height: 96 });
    this.load.svg("toy-kite", `${BASE}toys/kite.svg`, { width: 120, height: 120 });
    loadIcons(this, [
      { key: "icon-left", icon: ChevronLeft, size: 80, strokeWidth: 3 },
      { key: "icon-right", icon: ChevronRight, size: 80, strokeWidth: 3 },
      { key: "icon-jump", icon: ArrowBigUp, size: 84, color: CSS.ink, strokeWidth: 2.6 },
      { key: "icon-attack", icon: Sword, size: 90, color: CSS.ink, strokeWidth: 2.8 },
      { key: "icon-heart-on", icon: Heart, size: 44, color: CSS.ink, fill: CSS.tomato, strokeWidth: 2.4 },
      { key: "icon-heart-off", icon: Heart, size: 44, color: "#9a8fbf", strokeWidth: 2.4 },
      { key: "icon-flag", icon: Flag, size: 40, color: CSS.sun, strokeWidth: 2.6 },
      { key: "icon-bell-off", icon: Bell, size: 40, color: "#9a8fbf", strokeWidth: 2.6 },
      { key: "icon-bell-on", icon: Bell, size: 40, color: CSS.ink, fill: CSS.sun, strokeWidth: 2.4 },
      { key: "chip-left", icon: ArrowLeft, size: 34, color: CSS.ink, strokeWidth: 3.2 },
      { key: "chip-right", icon: ArrowRight, size: 34, color: CSS.ink, strokeWidth: 3.2 },
      { key: "chip-pad-left", icon: ChevronLeft, size: 34, color: CSS.ink, strokeWidth: 3.4 },
      { key: "chip-pad-right", icon: ChevronRight, size: 34, color: CSS.ink, strokeWidth: 3.4 },
      { key: "chip-jump", icon: ArrowBigUp, size: 34, color: CSS.ink, strokeWidth: 3 },
      { key: "chip-attack", icon: Sword, size: 34, color: CSS.ink, strokeWidth: 3 },
      { key: "deck-left", icon: ChevronLeft, size: 128, strokeWidth: 3.4 },
      { key: "deck-right", icon: ChevronRight, size: 128, strokeWidth: 3.4 },
      { key: "deck-jump", icon: ArrowBigUp, size: 128, strokeWidth: 2.4 },
      { key: "deck-attack", icon: Sword, size: 128, strokeWidth: 2.6 },
      { key: "hud-heart-on", icon: Heart, size: 64, color: CSS.ink, fill: CSS.tomato, strokeWidth: 2.4 },
      { key: "hud-heart-off", icon: Heart, size: 64, color: "#9a8fbf", strokeWidth: 2.4 },
      { key: "mark-alert", icon: TriangleAlert, size: 88, color: CSS.ink, strokeWidth: 2.6 },
      { key: "mark-shot", icon: Waves, size: 88, color: CSS.ink, strokeWidth: 2.6 },
      { key: "mark-open", icon: Sword, size: 88, color: CSS.ink, strokeWidth: 2.6 },
    ]);
    reportFailedLoads(this, ctx.onError);
  }

  create() {
    const ctx = this.registry.get("ctx") as GameHostContext;
    ctx.onProgress(1, "scene");
    this.scene.start("stage");
  }
}
