import * as Phaser from "phaser";
import { ArrowBigRight, BookOpen, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Circle, CircleDot, Hand, Lightbulb, Map as MapIcon, MapPin, Music2, Pause, Play, Rewind, Star, Target, Users, X, type IconNode } from "lucide";
import type { GameHostContext } from "@/games/types";
import { loadIcons } from "../../kit/icons";
import { reportFailedLoads } from "../../kit/load";
import { CHAR_RES } from "../config";
import type { VacationText } from "../text/pt-BR";
import { paintSigns } from "./signs";
import { loadKeyArrows } from "../../kit/keyArrows";
import { CSS } from "@/games/kit/colors";

const BASE = "/assets/off-air-vacation/";

function paint(icon: IconNode, attrs: Record<string, string | number>, solid: boolean): IconNode {
  return icon.map(([tag, own]): IconNode[number] => [tag, { ...own, ...attrs, fill: solid || tag !== "path" ? attrs.stroke : "none" }]);
}

function sticker(icon: IconNode, color: string): IconNode {
  const fit = (dx: number, dy: number) => `translate(${2.88 + dx} ${2.88 + dy}) scale(0.76)`;
  return [
    ...paint(icon, { stroke: CSS.ink, "stroke-width": 7, transform: fit(1.2, 1.6) }, false),
    ...paint(icon, { stroke: CSS.ink, "stroke-width": 7, transform: fit(0, 0) }, false),
    ...paint(icon, { stroke: color, "stroke-width": 2.4, transform: fit(0, 0) }, false),
  ];
}

function haloed(icon: IconNode): IconNode {
  return [...paint(icon, { stroke: CSS.ink, "stroke-width": 4.7, opacity: 0.35 }, true), ...paint(icon, { stroke: CSS.paper, "stroke-width": 2, opacity: 0.85 }, true)];
}

const DECO_POSES = [
  "idle-f",
  "idle-k",
  "idle-s",
  "act-f",
  "act-k",
  "act-s",
  "cheer",
  "sit",
  ...["a", "b", "c", "d"].flatMap((step) => ["f", "k", "s"].map((dir) => `walk-${step}-${dir}`)),
  ...["idle", "a", "b", "c", "d"].flatMap((step) => ["f", "k", "s"].map((dir) => `bike-${step}-${dir}`)),
];

const DECO = [...DECO_POSES, ...DECO_POSES.filter((pose) => pose.endsWith("-s")).map((pose) => `${pose}-l`)];

const SHADES: [string, number][] = [
  ...DECO.filter((pose) => !pose.endsWith("-k")).map((pose): [string, number] => [`deco-${pose}-shades`, CHAR_RES]),
  ...["normal", "happy", "wow"].map((mood): [string, number] => [`face-deco-${mood}-shades`, 1]),
];

export function queueShades(scene: Phaser.Scene) {
  const missing = SHADES.filter(([key]) => !scene.textures.exists(key));
  for (const [key, scale] of missing) scene.load.svg(key, `${BASE}${key}.svg`, { scale });
  return missing.length;
}

const FOLK_FRAMES: Record<string, string[]> = {
  bigodes: ["normal", "look", "talk", "surprised", "happy", "blink", "gaze-l", "gaze-r", "party", "party-blink"],
  marola: ["sad", "look", "talk", "normal", "talk-w", "happy", "look-w"],
  tilt: ["normal", "look", "talk", "sad", "happy", "surprised", "off", "blink"],
  marisa: ["normal", "look", "talk", "happy", "sit-normal", "sit-look", "sit-talk", "sit-happy"],
  psiu: ["normal", "look", "talk", "happy", "sad"],
  lento: ["walk-a", "walk-b", "talk", "walk-a-nokey", "walk-b-nokey", "talk-nokey", "happy-nokey"],
  mascot: ["sleep", "surprised", "excited", "happy"],
  capi: ["normal", "look", "talk", "happy", "surprised", "shake-a", "shake-b", "blink", "walk-a", "walk-b", "back-a", "back-b"],
  clique: ["normal", "look", "talk", "happy", "sad", "surprised", "shoot", "blink"],
  cavuca: ["walk-a", "walk-b", "look", "talk", "happy", "surprised"],
  chiado: ["normal", "look", "happy", "surprised", "blink"],
  placar: ["normal", "look", "talk", "happy", "surprised", "sad", "blink"],
};

const FACES = [
  ...["bigodes", "marola", "tilt", "marisa", "psiu", "lento", "capi", "clique", "cavuca", "chiado", "placar"].flatMap((id) => ["normal", "talk", "happy", "surprised", "sad"].map((m) => `face-${id}-${m}`)),
  "face-deco-normal",
  "face-deco-happy",
  "face-deco-wow",
  "face-mascot-normal",
  "face-mascot-surprised",
];

const PROPS = `air-hockey arcade-carpet arcade-front arcade-wall beachball bed big-button bike-parked boardwalk bottle cab-a cab-b cab-c cab-d cab-d-on cab-gold calendar
carousel-horse cartridge chair chandelier claw cliff clock column console counter crab-a crab-b curtain-open curtain deckchair desk-bell dish door-404-open
door-404 doormat duck elevator fall-pool fern flamingo-empty flamingo forest-floor frame-cat frame-sunset frame-tv glint grass gull-a gull-b hedge hibiscus
hotel island item-cartridge item-key item-net item-order item-poster item-remote item-token item-whistle juice-bar key-rack kiosk lantern-post lifeguard-chair
lobby-banner lobby-floor lobby-wall lobby-window-a lobby-window-b log lounge-a lounge-b luggage-cart map-island monitor-wall mug mushrooms neon-sign net-pole
nightstand palm-b palm pier pinball placard plant-small plant-tall pool poster-club poster-ghost poster-summer poster-surf poster-tilt prize-counter rock-a
rock-b room-floor room-wall rug-lobby ruin-arch sand sandcastle shed shell-big shells signpost sofa station-floor station-wall station-window statue-404 stone
ghost-car sprinkler stool stump suitcases guest-book radio flamingo-look flamingo-empty-look chips records poster-pijama surf-a surf-b surf-c tape-deck telescope ticket-booth towel tree-a tree-b tree-c treehouse tv-lobby umbrella-a umbrella-b waterfall-tile wave-sign
room-frieze room-wainscot room-hooks room-shelf on-air on-air-lit lamp-bedside fan-stand fan-back fan-blades fan-cage minibar slippers
tv-room rug-room luggage-room frame-night armchair side-table beach-towel bucket flowerbed bench coin-machine tape-crate tree-d corkboard`
  .split(/\s+/)
  .filter(Boolean);

const ART_SCALE: Record<string, number> = {
  palm: 1.35,
  "palm-b": 1.35,
  "bike-parked": 1.06,
  kiosk: 1.3,
  "ticket-booth": 1.4,
  "surf-a": 1.15,
  "surf-b": 1.15,
  "surf-c": 1.15,
  pool: 0.82,
};

export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  preload() {
    const ctx = this.registry.get("ctx") as GameHostContext;
    this.load.on("progress", (value: number) => ctx.onProgress(value, "art"));
    const svg = (key: string, scale = 1) => this.load.svg(key, `${BASE}${key}.svg`, { scale });
    for (const pose of DECO) svg(`deco-${pose}`, CHAR_RES);
    for (const [id, frames] of Object.entries(FOLK_FRAMES)) for (const f of frames) svg(`${id}-${f}`, CHAR_RES);
    for (const key of FACES) svg(key);
    for (const key of PROPS) svg(key, ART_SCALE[key] ?? 1);
    loadKeyArrows(this);
    loadIcons(this, [
      { key: "ui-journal", icon: BookOpen, size: 52, color: CSS.ink, fill: CSS.sun, strokeWidth: 2.4 },
      { key: "ui-map", icon: MapIcon, size: 52, color: CSS.ink, fill: CSS.lime, strokeWidth: 2.4 },
      { key: "ui-hand", icon: Hand, size: 64, color: CSS.ink, fill: CSS.paper, strokeWidth: 2.4 },
      { key: "ui-close", icon: X, size: 48, color: CSS.ink, strokeWidth: 3 },
      { key: "ui-star", icon: Star, size: 48, color: CSS.ink, fill: CSS.sun, strokeWidth: 2.2 },
      { key: "ui-dot", icon: CircleDot, size: 40, color: CSS.ink, fill: CSS.paper, strokeWidth: 2.4 },
      { key: "ui-pin", icon: MapPin, size: 56, color: CSS.ink, fill: CSS.tomato, strokeWidth: 2.2 },
      { key: "ui-target", icon: Target, size: 52, color: CSS.ink, fill: CSS.sun, strokeWidth: 2.4 },
      { key: "ui-bulb", icon: Lightbulb, size: 44, color: CSS.ink, fill: CSS.screen, strokeWidth: 2.4 },
      { key: "ui-journal-l", icon: BookOpen, size: 96, color: CSS.ink, fill: CSS.sun, strokeWidth: 2.2 },
      { key: "ui-map-l", icon: MapIcon, size: 96, color: CSS.ink, fill: CSS.lime, strokeWidth: 2.2 },
      { key: "ui-hand-l", icon: Hand, size: 128, color: CSS.ink, fill: CSS.paper, strokeWidth: 2.2 },
      { key: "ui-close-l", icon: X, size: 80, color: CSS.ink, strokeWidth: 3 },
      { key: "ui-star-l", icon: Star, size: 80, color: CSS.ink, fill: CSS.sun, strokeWidth: 2.2 },
      { key: "ui-dot-l", icon: CircleDot, size: 64, color: CSS.ink, fill: CSS.paper, strokeWidth: 2.4 },
      { key: "ui-pin-l", icon: MapPin, size: 96, color: CSS.ink, fill: CSS.tomato, strokeWidth: 2.2 },
      { key: "ui-target-l", icon: Target, size: 80, color: CSS.ink, fill: CSS.sun, strokeWidth: 2.4 },
      { key: "ui-bulb-l", icon: Lightbulb, size: 80, color: CSS.ink, fill: CSS.screen, strokeWidth: 2.4 },
      { key: "ui-people-l", icon: Users, size: 80, color: CSS.ink, fill: CSS.bubblegum, strokeWidth: 2.4 },
      { key: "ui-vhs-pause", icon: Pause, size: 112, color: "#ffffff", fill: "#ffffff", strokeWidth: 2 },
      { key: "ui-vhs-play", icon: Play, size: 112, color: "#ffffff", fill: "#ffffff", strokeWidth: 2 },
      { key: "ui-vhs-rewind", icon: Rewind, size: 112, color: "#ffffff", fill: "#ffffff", strokeWidth: 2 },
      { key: "ui-live", icon: Circle, size: 48, color: CSS.ink, fill: CSS.paper, strokeWidth: 3.3 },
      { key: "ui-chev-up", icon: ChevronUp, size: 96, color: "#ffffff", strokeWidth: 3.4 },
      { key: "ui-chev-right", icon: ChevronRight, size: 96, color: "#ffffff", strokeWidth: 3.4 },
      { key: "ui-chev-down", icon: ChevronDown, size: 96, color: "#ffffff", strokeWidth: 3.4 },
      { key: "ui-chev-left", icon: ChevronLeft, size: 96, color: "#ffffff", strokeWidth: 3.4 },
      { key: "ui-music", icon: sticker(Music2, CSS.sunPale), size: 128 },
      { key: "ui-exit", icon: haloed(ArrowBigRight), size: 192 },
    ]);
    reportFailedLoads(this, ctx.onError);
  }

  create() {
    const ctx = this.registry.get("ctx") as GameHostContext;
    const load = this.registry.get("textLoad") as Promise<VacationText>;
    paintSigns(this, ctx.fonts.display, ctx.locale);
    load
      .then((text) => {
        if (!(this.sys.game as Phaser.Game | null)) return;
        this.registry.set("text", text);
        ctx.onProgress(1, "scene");
        const pending = this.registry.get("pending") as object | null;
        this.registry.set("pending", null);
        this.scene.start("world", pending ?? { mode: "attract", area: "pool", spawn: "attract" });
      })
      .catch((error: unknown) => ctx.onError(error));
  }
}
