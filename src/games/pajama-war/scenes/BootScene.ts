import * as Phaser from "phaser";
import { ArrowBigDown, Crosshair, Heart, HeartPulse, Play, Star, Timer, Trophy, X, Zap } from "lucide";
import type { GameHostContext } from "@/games/types";
import { loadIcons } from "../../kit/icons";
import { reportFailedLoads } from "../../kit/load";
import { KIDS, POSES } from "../config";
import { kidTexture } from "../sprites";
import { CSS } from "@/games/kit/colors";

const BASE = "/assets/pajama-war/";
export const KID_RES = 1.5;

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
  ["frame-family", 210, 170],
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
  ["pillow", 104, 76],
  ["feather", 48, 22],
];

export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  preload() {
    const ctx = this.registry.get("ctx") as GameHostContext;
    this.load.on("progress", (value: number) => ctx.onProgress(value, "art"));
    for (const kid of KIDS) {
      for (const pose of POSES) {
        for (const facing of [1, -1]) {
          const t = kidTexture(kid, pose, facing);
          this.load.svg(t.key, `${BASE}${t.key}.svg`, { width: t.w * KID_RES, height: t.h * KID_RES });
        }
      }
      for (const face of ["normal", "happy", "ouch", "dizzy"]) this.load.svg(`face-${kid}-${face}`, `${BASE}face-${kid}-${face}.svg`, { width: 200, height: 222 });
    }
    for (const [key, width, height] of PROPS) {
      const file = key === "poster-rocket" && ctx.locale === "en" ? "poster-rocket-en" : key;
      this.load.svg(key, `${BASE}${file}.svg`, { width: width * 1.25, height: height * 1.25 });
    }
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
    this.scene.start("arena", { mode: "attract" });
  }
}
