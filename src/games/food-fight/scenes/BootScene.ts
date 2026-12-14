import * as Phaser from "phaser";
import { ArrowBigDown, Ban, Pointer, Star } from "lucide";
import type { GameHostContext } from "@/games/types";
import { loadIcons } from "../../kit/icons";
import { reportFailedLoads } from "../../kit/load";
import { RIVAL_KINDS, RIVAL_LOOKS, RIVAL_POSES } from "../config";
import { KID_FRAMES } from "../kidArt";
import { hatSize, kidSize } from "../kids";
import { CSS } from "@/games/kit/colors";

const BASE = "/assets/food-fight/";

const ASSETS: [key: string, file: string, width: number, height: number][] = [
  ["cafeteria-bg", "cafeteria-bg.svg", 1920, 1080],
  ["cafeteria-top", "cafeteria-top.svg", 1920, 110],
  ["our-table", "our-table.svg", 680, 210],
  ["rival-table", "rival-table.svg", 380, 170],
  ...Object.keys(KID_FRAMES).map((key): [string, string, number, number] => {
    const { width, height } = kidSize(key);
    return [key, `${key}.svg`, width, height];
  }),
  ...RIVAL_KINDS.flatMap((kind) =>
    RIVAL_LOOKS.flatMap((look) =>
      RIVAL_POSES.map((pose): [string, string, number, number] => [`rival-${kind}-${look}-${pose}`, `rival-${kind}-${look}-${pose}.svg`, 200, 250]),
    ),
  ),
  ...[0, 1, 2, 3].flatMap((i): [string, string, number, number][] => [
    [`lady-walk-${i}`, `lady-walk-${i}.svg`, 220, 520],
    [`lady-angry-${i}`, `lady-angry-${i}.svg`, 220, 520],
  ]),
  ["lady-scold", "lady-scold.svg", 220, 520],
  ["napkin-holder", "napkin-holder.svg", 84, 54],
  ["plates", "plates.svg", 96, 46],
  ["juice", "juice.svg", 52, 104],
  ...["cook-walk-0", "cook-walk-1", "cook-reach", "cook-carry-0", "cook-carry-1", "cook-huff-0", "cook-huff-1"].map((k): [string, string, number, number] => [k, `${k}.svg`, 280, 500]),
  ["pudding-hat", "pudding-hat.svg", hatSize().width, hatSize().height],
  ["pudding", "pudding.svg", 76, 62],
  ["sandwich", "sandwich.svg", 80, 54],
  ["apple", "apple.svg", 54, 60],
  ["grapes", "grapes.svg", 60, 64],
  ["banana", "banana.svg", 80, 48],
  ["banana-peel", "banana-peel.svg", 96, 52],
  ["splat-pudding", "splat-pudding.svg", 180, 130],
  ["splat-food", "splat-food.svg", 170, 120],
  ["splat-apple", "splat-apple.svg", 170, 120],
  ["splat-grapes", "splat-grapes.svg", 170, 120],
  ["splat-banana", "splat-banana.svg", 170, 120],
  ["splat-screen", "splat-screen.svg", 420, 300],
  ["napkin", "napkin.svg", 70, 64],
  ["bell", "bell.svg", 160, 130],
  ["clock", "clock.svg", 150, 150],
  ["star", "star.svg", 36, 36],
  ["spark", "spark.svg", 26, 26],
  ["tray", "tray.svg", 180, 124],
];

export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  preload() {
    const ctx = this.registry.get("ctx") as GameHostContext;
    this.load.on("progress", (value: number) => ctx.onProgress(value, "art"));
    for (const [key, file, width, height] of ASSETS) {
      this.load.svg(key, BASE + file, { width, height });
    }
    loadIcons(this, [
      { key: "icon-duck", icon: ArrowBigDown, size: 160, color: CSS.ink, fill: CSS.paper, strokeWidth: 2.2 },
      { key: "icon-tap-outline", icon: Pointer, size: 160, color: CSS.ink, strokeWidth: 4 },
      { key: "icon-tap", icon: Pointer, size: 160, color: CSS.paper, strokeWidth: 1.8 },
      { key: "icon-ban", icon: Ban, size: 64, color: CSS.tomato, fill: CSS.paper, strokeWidth: 3.2 },
      { key: "icon-dizzy-star", icon: Star, size: 36, color: CSS.ink, fill: CSS.sun, strokeWidth: 2.4 },
    ]);
    reportFailedLoads(this, ctx.onError);
  }

  create() {
    const ctx = this.registry.get("ctx") as GameHostContext;
    ctx.onProgress(1, "scene");
    this.scene.start("lunch");
  }
}
