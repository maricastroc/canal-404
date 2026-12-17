import * as Phaser from "phaser";
import { ArrowBigDown, Crosshair, Heart, HeartPulse, Play, Star, Timer, Trophy, X, Zap } from "lucide";
import type { GameHostContext } from "@/games/types";
import { loadIcons } from "../../kit/icons";
import { localizeArt, reportFailedLoads } from "../../kit/load";
import { ARENAS } from "../arenas";
import { KIDS, POSES } from "../config";
import { kidTexture } from "../sprites";
import { CSS } from "@/games/kit/colors";

const BASE = "/assets/pajama-war/";
const touchDevice = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches === true;
const density = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
export const KID_RES = touchDevice ? Phaser.Math.Clamp((1.5 * density) / 2.75, 1.05, 1.5) : 1.5;

const PROPS: [string, number, number][] = [
  ["bed-pink", 340, 400],
  ["bed-blue", 340, 400],
  ["nightstand", 150, 160],
  ["lamp", 120, 160],
  ["toy-chest", 230, 190],
  ["beanbag", 210, 160],
  ["rug-round", 580, 272],
  ["window-night", 320, 290],
  ["poster-rocket", 170, 220],
  ["wall-shelf", 290, 150],
  ["teddy", 110, 120],
  ["blocks", 130, 110],
  ["ball", 72, 72],
  ["boombox", 160, 110],
  ["slippers", 120, 70],
  ["books", 110, 80],
  ["sofa", 480, 270],
  ["mattresses", 520, 130],
  ["cushion-a", 88, 86],
  ["cushion-b", 88, 86],
  ["armchair", 230, 230],
  ["tv", 300, 330],
  ["coffee-table", 330, 170],
  ["floor-lamp", 140, 340],
  ["plant-big", 170, 250],
  ["bookshelf", 280, 360],
  ["rug-living", 660, 310],
  ["window-city", 330, 290],
  ["frame-404", 170, 210],
  ["frame-boat", 170, 150],
  ["cat-sleep", 180, 112],
  ["cat-alert", 180, 112],
  ["cat-run", 180, 112],
  ["tent", 460, 330],
  ["tree-trunk", 470, 570],
  ["tree-crown", 470, 570],
  ["tire-swing", 120, 260],
  ["screen", 280, 360],
  ["grill", 160, 190],
  ["picnic", 540, 230],
  ["cooler", 160, 130],
  ["stump", 130, 100],
  ["gnome", 90, 130],
  ["bush", 300, 190],
  ["fence", 200, 172],
  ["moon", 200, 200],
  ["lantern", 80, 110],
  ["window-round", 240, 250],
  ["trunk", 220, 170],
  ["box-stack", 200, 230],
  ["dress-form", 130, 270],
  ["coat-rack", 160, 300],
  ["bulb-hang", 60, 430],
  ["rocking-horse", 210, 180],
  ["suitcases", 190, 150],
  ["rag-rug", 560, 220],
  ...(["", "-sag", "-down"] as const).flatMap((s): [string, number, number][] => [
    [`fort-tipi${s}`, 200, 214],
    [`fort-box${s}`, 200, 190],
    [`fort-chairs${s}`, 300, 190],
    [`fort-table${s}`, 270, 180],
  ]),
  ["xmas-tree", 440, 500],
  ["xmas-star", 80, 88],
  ["cat-peek", 132, 104],
  ["tree-gifts", 308, 100],
  ["window-xmas", 470, 270],
  ["window-xmas-front", 470, 270],
  ["santa-flyby", 190, 86],
  ["sideboard", 464, 190],
  ["nativity", 134, 92],
  ["poinsettia", 92, 106],
  ["santa-snack", 136, 92],
  ["santa-snack-done", 136, 92],
  ["wreath", 132, 142],
  ["xmas-clock", 104, 160],
  ["clock-pendulum", 24, 44],
  ["rug-xmas", 700, 320],
  ["rocking-chair", 184, 236],
  ["clay-filter", 104, 212],
  ["floor-fan", 132, 268],
  ["fan-blades", 100, 100],
  ["fan-grill", 132, 132],
  ["dining-table", 520, 244],
  ["dining-chair", 104, 196],
  ["feast-turkey", 196, 100],
  ["feast-panettone", 116, 108],
  ["feast-soda", 50, 122],
  ["feast-fruit", 138, 136],
  ["feast-toast", 128, 70],
  ["feast-candle", 46, 96],
  ["gift-big", 160, 140],
  ["gift-tall", 124, 156],
  ["gift-round", 156, 132],
  ["gift-wide", 196, 124],
  ["gift-bike", 224, 158],
  ["gift-ball", 136, 140],
  ["gift-bike-wheel", 74, 74],
  ...(["rip1", "rip2"] as const).flatMap((s): [string, number, number][] => [
    [`gift-big-${s}`, 160, 140],
    [`gift-tall-${s}`, 124, 156],
    [`gift-round-${s}`, 156, 132],
    [`gift-wide-${s}`, 196, 124],
    [`gift-bike-${s}`, 224, 158],
    [`gift-ball-${s}`, 136, 140],
  ]),
  ["xmas-baubles", 528, 50],
  ["feast-plates", 300, 36],
  ["feast-toast-one", 56, 32],
  ["garland", 320, 104],
  ["garland-bow", 84, 76],
  ["bow-gold", 96, 60],
  ["bow-red", 96, 60],
  ["pillow", 104, 76],
  ["feather", 48, 22],
];

const PROP_SIZE = new Map(PROPS.map(([key, w, h]) => [key, [w, h] as const]));
const SHARED = ["pillow", "feather"];
const PARTS: Record<string, string[]> = {
  tree: ["tree-trunk", "tree-crown"],
  "xmas-tree": ["xmas-tree", "xmas-star", "xmas-baubles", "cat-peek"],
  "dining-table": ["dining-table", "feast-plates", "feast-toast-one"],
  "gift-bike": ["gift-bike", "gift-bike-wheel"],
  "xmas-clock": ["xmas-clock", "clock-pendulum"],
  "window-xmas": ["window-xmas", "window-xmas-front"],
  "floor-fan": ["floor-fan", "fan-blades", "fan-grill"],
  "gift-big": ["gift-big", "bow-gold", "bow-red"],
};

function arenaArt(level: number) {
  const def = ARENAS[Phaser.Math.Clamp(level, 0, ARENAS.length - 1)];
  const keys = new Set(SHARED);
  for (const { key } of def.props) {
    for (const part of PARTS[key] ?? [key]) keys.add(part);
    if (key.startsWith("fort-")) for (const s of ["-sag", "-down"]) keys.add(key + s);
  }
  for (const c of def.cushions ?? []) keys.add(c.key);
  if (def.cat) for (const k of ["cat-sleep", "cat-alert", "cat-run"]) keys.add(k);
  if (def.theme === "yard") keys.add("fence");
  return [...keys].filter((k) => PROP_SIZE.has(k));
}

function loadProps(scene: Phaser.Scene, keys: readonly string[]) {
  localizeArt(scene, (scene.registry.get("ctx") as GameHostContext).locale);
  for (const key of keys) {
    if (scene.textures.exists(key)) continue;
    const [width, height] = PROP_SIZE.get(key)!;
    scene.load.svg(key, `${BASE}${key}.svg`, { width: width * 1.25, height: height * 1.25 });
  }
}

export function loadGarland(scene: Phaser.Scene) {
  loadProps(scene, ["garland", "garland-bow"]);
}

const LATE_MS = 4000;

export function loadSpecialLater(scene: Phaser.Scene, level: number) {
  const asked = (scene.registry.get("lateArt") as number | undefined) ?? -Infinity;
  if (performance.now() - asked < LATE_MS) return;
  scene.registry.set("lateArt", performance.now());
  const gifts = ARENAS[level].props.filter((p) => p.gift).map((p) => p.key);
  loadProps(scene, [...gifts.flatMap((key) => [`${key}-rip1`, `${key}-rip2`]), "santa-flyby", "santa-snack-done"]);
  for (const kid of KIDS) {
    for (const facing of [1, -1]) {
      for (const pose of ["sleep", "hush"] as const) {
        const t = kidTexture(kid, pose, facing);
        if (!scene.textures.exists(t.key)) scene.load.svg(t.key, `${BASE}${t.key}.svg`, { width: t.w * KID_RES, height: t.h * KID_RES });
      }
    }
  }
  if (scene.load.list.size > 0) scene.load.start();
}

export function loadArenaArt(scene: Phaser.Scene, level: number) {
  const ctx = scene.registry.get("ctx") as GameHostContext;
  localizeArt(scene, ctx.locale);
  loadProps(scene, arenaArt(level));
}

export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  preload() {
    const ctx = this.registry.get("ctx") as GameHostContext;
    this.load.on("progress", (value: number) => ctx.onProgress(value, "art"));
    localizeArt(this, ctx.locale);
    for (const kid of KIDS) {
      for (const pose of POSES) {
        for (const facing of [1, -1]) {
          const t = kidTexture(kid, pose, facing);
          this.load.svg(t.key, `${BASE}${t.key}.svg`, { width: t.w * KID_RES, height: t.h * KID_RES });
        }
      }
      for (const face of ["normal", "happy", "ouch", "dizzy"]) this.load.svg(`face-${kid}-${face}`, `${BASE}face-${kid}-${face}.svg`, { width: 200, height: 222 });
    }
    loadArenaArt(this, (this.registry.get("level") as number | undefined) ?? 0);
    loadIcons(this, [
      { key: "icon-heart-on", icon: Heart, size: 40, color: CSS.ink, fill: CSS.tomato, strokeWidth: 2.4 },
      { key: "icon-heart-off", icon: Heart, size: 40, color: "#7d6fb0", fill: CSS.inkSoft, strokeWidth: 2.4 },
      { key: "icon-timer", icon: Timer, size: 44, color: CSS.sun, strokeWidth: 2.6 },
      { key: "icon-speed", icon: Zap, size: 34, color: CSS.ink, strokeWidth: 2.6 },
      { key: "icon-attack", icon: Crosshair, size: 34, color: CSS.ink, strokeWidth: 2.6 },
      { key: "icon-regen", icon: HeartPulse, size: 34, color: CSS.ink, strokeWidth: 2.6 },
      { key: "icon-play", icon: Play, size: 40, color: CSS.ink, fill: CSS.ink, strokeWidth: 2.4 },
      { key: "icon-trophy", icon: Trophy, size: 30, color: CSS.ink, strokeWidth: 2.6 },
      { key: "star", icon: Star, size: 44, color: CSS.ink, fill: CSS.sun, strokeWidth: 2.4 },
      { key: "aim-block-ink", icon: X, size: 36, color: CSS.ink, strokeWidth: 4 },
      { key: "aim-block", icon: X, size: 36, color: CSS.paper, strokeWidth: 2 },
      { key: "aim-lock", icon: ArrowBigDown, size: 44, color: CSS.ink, fill: CSS.sun, strokeWidth: 2.4 },
      { key: "aim-reticle-ink", icon: Crosshair, size: 48, color: CSS.ink, strokeWidth: 3.5 },
      { key: "aim-reticle", icon: Crosshair, size: 48, color: "#ffffff", strokeWidth: 1.75 },
    ]);
    reportFailedLoads(this, ctx.onError);
  }

  create() {
    const ctx = this.registry.get("ctx") as GameHostContext;
    ctx.onProgress(1, "scene");
    const next = (this.registry.get("boot") as { key: string; data?: object } | undefined) ?? { key: "arena", data: { mode: "attract" } };
    this.registry.set("booted", true);
    this.scene.start(next.key, next.data);
  }
}
