import * as Phaser from "phaser";
import { Angle, ArrowBigDown, ArrowLeftRight, Check, ChevronDown, ChevronUp, Droplet, Maximize2, Minimize2, Minus, Plus, Send, Signal, SignalHigh, SignalLow, SignalMedium, SignalZero, Star } from "lucide";
import { loadIcons, type IconSpec } from "@/games/kit/icons";
import { reportFailedLoads } from "@/games/kit/load";
import type { GameHostContext } from "@/games/types";
import { KID_FRAMES } from "../kidArt";
import { PHASES } from "../phases";
import { DAYLIGHT, HOURS } from "./daylight";
import { CSS } from "@/games/kit/colors";

const BASE = "/assets/dead-end-street/";

export const ASSETS: [key: string, file: string, width: number, height: number][] = [
  ["sky", "sky.svg", 1920, 1080],
  ["sky-afternoon", "sky-afternoon.svg", 1920, 1080],
  ["sky-dusk", "sky-dusk.svg", 1920, 1080],
  ["houses", "houses.svg", 1920, 1080],
  ["yard", "yard.svg", 1920, 1080],
  ["cloud-a", "cloud-a.svg", 280, 120],
  ["cloud-b", "cloud-b.svg", 210, 96],
  ["wagon", "wagon.svg", 280, 300],
  ["fork-front", "fork-front.svg", 280, 300],
  ...(["deco", "lina"] as const).flatMap((kid) => ["", "-cheer", "-worried"].map((mood): [string, string, number, number] => [`${kid}${mood}`, `${kid}${mood}.svg`, KID_FRAMES[kid][2], KID_FRAMES[kid][3]])),
  ["arlindo", "arlindo.svg", 150, 140],
  ["shoe", "shoe.svg", 84, 50],
  ["balloon", "balloon.svg", 70, 80],
  ["tire", "tire.svg", 84, 84],
  ["duck", "duck.svg", 76, 68],
  ["gnome", "gnome.svg", 66, 102],
  ["gnome-gold", "gnome-gold.svg", 66, 102],
  ["flamingo", "flamingo.svg", 72, 152],
  ["mailbox", "mailbox.svg", 96, 70],
  ["birdhouse", "birdhouse.svg", 80, 90],
  ["crate", "crate.svg", 80, 80],
  ["tire-flat", "tire-flat.svg", 140, 44],
  ["trash-can", "trash-can.svg", 80, 110],
  ["plank", "plank.svg", 272, 26],
  ["star", "star.svg", 36, 36],
  ["puff", "puff.svg", 64, 50],
  ["drop", "drop.svg", 20, 26],
  ["feather", "feather.svg", 22, 42],
  ["splinter", "splinter.svg", 26, 12],
  ["cat-sleep", "cat-sleep.svg", 130, 70],
  ["cat-scared", "cat-scared.svg", 130, 100],
  ["trash-can-open", "trash-can-open.svg", 80, 110],
  ["lid", "lid.svg", 84, 30],
  ["junk-banana", "junk-banana.svg", 36, 30],
  ["junk-fish", "junk-fish.svg", 40, 22],
  ["junk-can", "junk-can.svg", 22, 32],
  ["bird", "bird.svg", 56, 44],
  ["bird-down", "bird-down.svg", 56, 44],
  ["letter", "letter.svg", 38, 26],
  ["spark", "spark.svg", 26, 26],
  ["birdhouse-empty", "birdhouse-empty.svg", 80, 90],
  ["arlindo-angry", "arlindo-angry.svg", 150, 140],
  ["arlindo-soaked", "arlindo-soaked.svg", 150, 140],
  ["brick", "brick.svg", 28, 102],
  ["melon", "melon.svg", 62, 62],
  ["bowling-ball", "bowling-ball.svg", 58, 58],
  ["bucket", "bucket.svg", 66, 66],
  ["parasol", "parasol.svg", 230, 222],
  ["faucet", "faucet.svg", 42, 38],
  ["blower", "blower.svg", 104, 80],
  ["sandbag", "sandbag.svg", 66, 72],
  ["sun-gnome", "sun-gnome.svg", 100, 104],
  ["giant-gnome", "giant-gnome.svg", 112, 242],
  ["sprinkler", "sprinkler.svg", 44, 34],
  ["sun-morning", "sun-morning.svg", 220, 220],
  ["sun-afternoon", "sun-afternoon.svg", 220, 220],
  ["sun-dusk", "sun-dusk.svg", 310, 310],
  ["moon", "moon.svg", 64, 64],
  ["cat-nap", "cat-nap.svg", 130, 70],
  ["cat-tail", "cat-tail.svg", 46, 48],
  ["curtain", "curtain.svg", 42, 102],
  ["sill-pots", "sill-pots.svg", 120, 52],
  ["lantern", "lantern.svg", 36, 76],
  ["lantern-lit", "lantern-lit.svg", 36, 76],
  ["laundry-shirt", "laundry-shirt.svg", 46, 38],
  ["laundry-shorts", "laundry-shorts.svg", 34, 32],
  ["laundry-sock", "laundry-sock.svg", 26, 36],
  ["kite", "kite.svg", 66, 84],
  ["kite-tail", "kite-tail.svg", 34, 82],
  ["smoke", "smoke.svg", 50, 96],
  ["leaf", "leaf.svg", 26, 16],
  ["bird-perch", "bird-perch.svg", 56, 44],
  ["nest", "nest.svg", 62, 28],
  ["nest-bird", "nest-bird.svg", 50, 36],
  ["nest-chicks", "nest-chicks.svg", 28, 26],
];

const ICON_SIZE = 72;

export const ICONS: IconSpec[] = [
  { key: "icon-angle", icon: Angle, size: ICON_SIZE, color: CSS.ink, strokeWidth: 2.6 },
  { key: "icon-force-track", icon: Signal, size: ICON_SIZE, color: "#ffffff", strokeWidth: 2.6 },
  { key: "icon-force-0", icon: SignalZero, size: ICON_SIZE, color: CSS.ink, strokeWidth: 2.6 },
  { key: "icon-force-1", icon: SignalLow, size: ICON_SIZE, color: CSS.ink, strokeWidth: 2.6 },
  { key: "icon-force-2", icon: SignalMedium, size: ICON_SIZE, color: CSS.ink, strokeWidth: 2.6 },
  { key: "icon-force-3", icon: SignalHigh, size: ICON_SIZE, color: CSS.ink, strokeWidth: 2.6 },
  { key: "icon-force-4", icon: Signal, size: ICON_SIZE, color: CSS.ink, strokeWidth: 2.6 },
  { key: "icon-force-max-outline", icon: Signal, size: ICON_SIZE, color: CSS.ink, strokeWidth: 4.4 },
  { key: "icon-force-max", icon: Signal, size: ICON_SIZE, color: CSS.tomato, strokeWidth: 2.6 },
  { key: "icon-check-outline", icon: Check, size: ICON_SIZE, color: CSS.ink, strokeWidth: 6.4 },
  { key: "icon-check", icon: Check, size: ICON_SIZE, color: CSS.lime, strokeWidth: 3.2 },
  { key: "icon-drop-outline", icon: Droplet, size: ICON_SIZE, color: CSS.ink, strokeWidth: 6.4 },
  { key: "icon-drop", icon: Droplet, size: ICON_SIZE, color: CSS.sky, strokeWidth: 3.2, fill: CSS.skyPale },
  { key: "icon-star", icon: Star, size: ICON_SIZE, color: CSS.ink, strokeWidth: 2.4, fill: CSS.sun },
  { key: "icon-up", icon: ChevronUp, size: ICON_SIZE, color: CSS.ink, strokeWidth: 3.4 },
  { key: "icon-down", icon: ChevronDown, size: ICON_SIZE, color: CSS.ink, strokeWidth: 3.4 },
  { key: "icon-plus", icon: Plus, size: ICON_SIZE, color: CSS.ink, strokeWidth: 3.4 },
  { key: "icon-minus", icon: Minus, size: ICON_SIZE, color: CSS.ink, strokeWidth: 3.4 },
  { key: "icon-see-all", icon: Maximize2, size: ICON_SIZE, color: CSS.ink, strokeWidth: 3 },
  { key: "icon-see-back", icon: Minimize2, size: ICON_SIZE, color: CSS.ink, strokeWidth: 3 },
  { key: "icon-launch", icon: Send, size: ICON_SIZE, color: CSS.ink, strokeWidth: 2.8 },
  { key: "icon-swap", icon: ArrowLeftRight, size: ICON_SIZE, color: CSS.cream, strokeWidth: 3 },
  { key: "icon-arrow-down", icon: ArrowBigDown, size: 96, color: CSS.ink, strokeWidth: 2, fill: CSS.sun },
  { key: "icon-arrow-down-soak", icon: ArrowBigDown, size: 96, color: CSS.ink, strokeWidth: 2, fill: CSS.sky },
];

function actArt(act: 1 | 2 | 3) {
  const suns = PHASES.flatMap((p, i) => (p.act === act && HOURS[i] ? [HOURS[i].sun.key] : []));
  return [DAYLIGHT[act].sky, ...new Set(suns)];
}

const ACT_ART = new Set(([1, 2, 3] as const).flatMap(actArt));

function phaseAct(scene: Phaser.Scene) {
  const index = Phaser.Math.Clamp((scene.registry.get("phase") as number | undefined) ?? 0, 0, PHASES.length - 1);
  return PHASES[index].act;
}

export function loadActArt(scene: Phaser.Scene) {
  const keep = actArt(phaseAct(scene));
  for (const key of ACT_ART) if (!keep.includes(key) && scene.textures.exists(key)) scene.textures.remove(key);
  for (const [key, file, width, height] of ASSETS) if (keep.includes(key) && !scene.textures.exists(key)) scene.load.svg(key, BASE + file, { width, height });
}

export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  preload() {
    const ctx = this.registry.get("ctx") as GameHostContext;
    this.load.on("progress", (value: number) => ctx.onProgress(value, "art"));
    for (const [key, file, width, height] of ASSETS) {
      if (!ACT_ART.has(key)) this.load.svg(key, BASE + file, { width, height });
    }
    loadActArt(this);
    loadIcons(this, ICONS);
    reportFailedLoads(this, ctx.onError);
  }

  create() {
    const ctx = this.registry.get("ctx") as GameHostContext;
    ctx.onProgress(1, "scene");
    this.scene.start("play");
  }
}
