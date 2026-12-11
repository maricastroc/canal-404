import * as Phaser from "phaser";
import { ArrowBigDown, ArrowBigUp, ArrowDown, ArrowLeft, ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Ghost, Lock, RotateCcw, RotateCw, TrendingUp, Trophy } from "lucide";
import type { GameHostContext } from "@/games/types";
import { loadIcons } from "../../kit/icons";
import { reportFailedLoads } from "../../kit/load";
import { artFiles } from "./cart";
import { loadKeyArrows } from "../../kit/keyArrows";
import { CSS } from "@/games/kit/colors";

const BORROWED: [string, string][] = [
  ["arlindo", "dead-end-street/arlindo"],
  ["cat-sleep", "dead-end-street/cat-sleep"],
  ["cat-scared", "dead-end-street/cat-scared"],
  ["gnome", "dead-end-street/gnome"],
  ["p-gnome-gold", "dead-end-street/gnome-gold"],
];

export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  preload() {
    const ctx = this.registry.get("ctx") as GameHostContext;
    const base = "/assets/downhill-derby";
    this.load.on(Phaser.Loader.Events.PROGRESS, (value: number) => ctx.onProgress(0.05 + value * 0.95, "art"));
    for (const f of artFiles()) this.load.svg(f.key, `${base}/${f.file}.svg`, { scale: f.scale });
    for (const f of ["dog-a", "dog-b", "dog-sit", "mascot-wave", "mascot-cheer"]) this.load.svg(f, `${base}/${f}.svg`, { scale: 1 });
    for (const [key, file] of BORROWED) this.load.svg(key, `/assets/${file}.svg`, { scale: 1 });
    loadKeyArrows(this);
    loadIcons(this, [
      { key: "dd-ico-ccw", icon: RotateCcw, size: 128, strokeWidth: 3.2 },
      { key: "dd-ico-cw", icon: RotateCw, size: 128, strokeWidth: 3.2 },
      { key: "dd-ico-crouch", icon: ArrowBigDown, size: 128, strokeWidth: 2.4 },
      { key: "dd-ico-jump", icon: ArrowBigUp, size: 128, strokeWidth: 2.4 },
      { key: "dd-ico-ramp", icon: TrendingUp, size: 128, strokeWidth: 3.2 },
      { key: "dd-ico-ccw-light", icon: RotateCcw, size: 128, color: CSS.paper, strokeWidth: 2.2 },
      { key: "dd-ico-cw-light", icon: RotateCw, size: 128, color: CSS.paper, strokeWidth: 2.2 },
      { key: "dd-ico-trend-up", icon: ChevronUp, size: 64, color: CSS.mint, strokeWidth: 3.4 },
      { key: "dd-ico-trend-down", icon: ChevronDown, size: 64, color: "#ff7a4a", strokeWidth: 3.4 },
      { key: "dd-ico-edge-left", icon: ChevronLeft, size: 64, strokeWidth: 3.4 },
      { key: "dd-ico-edge-right", icon: ChevronRight, size: 64, strokeWidth: 3.4 },
      { key: "dd-ico-key-left", icon: ArrowLeft, size: 96, strokeWidth: 3 },
      { key: "dd-ico-key-right", icon: ArrowRight, size: 96, strokeWidth: 3 },
      { key: "dd-ico-key-down", icon: ArrowDown, size: 96, strokeWidth: 3 },
      { key: "dd-ico-trophy", icon: Trophy, size: 96, strokeWidth: 2.6 },
      { key: "dd-ico-ghost", icon: Ghost, size: 128, fill: CSS.paper, strokeWidth: 2.4 },
      { key: "dd-ico-check", icon: Check, size: 96, strokeWidth: 3.6 },
      { key: "dd-ico-lock", icon: Lock, size: 96, strokeWidth: 2.8 },
    ]);
    reportFailedLoads(this, ctx.onError);
  }

  create() {
    const ctx = this.registry.get("ctx") as GameHostContext;
    ctx.onProgress(1, "scene");
    this.scene.launch("course-art");
    this.scene.start("garage", this.registry.get("attract"));
    ctx.onReady();
  }
}
