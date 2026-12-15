import { localized, type Localized } from "@/i18n/copy";
import type { FeatId } from "./challenges";

export type CallSide = "left" | "right" | "bottom";

export type React = "wobble" | "swing" | "bounce" | "roll" | "tip" | "flap" | "cat" | "billow" | "rustle";

export type PropDef = {
  key: string;
  x: number;
  y: number;
  layer: "wall" | "floor" | "sort";
  scale?: number;
  flip?: boolean;
  angle?: number;
  origin?: [number, number];
  block?: { w: number; h: number; dx?: number; dy?: number; tall?: boolean; shot?: number };
  bounce?: boolean;
  surface?: { x0: number; x1: number; y: number };
  spring?: [number, number, number][];
  react?: React;
  depth?: number;
  glow?: { dx: number; dy: number; r: number; color: number; alpha?: number };
  fort?: number;
  gift?: number;
};

export type ArenaDef = {
  id: string;
  title: Localized<string>;
  goal: Localized<string>;
  feats: readonly [FeatId, FeatId];
  theme: "bedroom" | "living" | "yard" | "attic" | "dining";
  wallBottom: number;
  bounds: { x0: number; y0: number; x1: number; y1: number };
  spawns: [number, number][];
  props: PropDef[];
  floorPillows: [number, number, number, number][];
  ai: number;
  rest: number;
  lights: { y: number; sag: number; from: number; to: number; segments: number }[];
  cat?: [number, number, number][];
  cushions?: { key: string; x: number; y: number; angle: number }[];
  fireflies?: number;
  mechanic?: "ricochet" | "special" | "fort" | "gift";
  call: CallSide;
  special?: boolean;
  specialSpots?: [number, number][];
};

const WARM = 0xffc46b;

export const ARENAS: ArenaDef[] = [
  {
    id: "bedroom",
    title: localized({ "pt-BR": "Quarto", en: "Bedroom" }),
    goal: localized({ "pt-BR": "Aprenda a mirar e desviar.", en: "Learn to aim and dodge." }),
    feats: ["streak", "dodges"],
    theme: "bedroom",
    call: "right",
    wallBottom: 350,
    bounds: { x0: 130, y0: 440, x1: 1790, y1: 1020 },
    spawns: [
      [960, 900],
      [560, 640],
      [1360, 640],
    ],
    ai: 0.3,
    rest: 1500,
    lights: [{ y: 128, sag: 46, from: 110, to: 1810, segments: 5 }],
    props: [
      { key: "poster-rocket", x: 610, y: 320, layer: "wall", scale: 0.92, react: "flap" },
      { key: "window-night", x: 930, y: 338, layer: "wall", scale: 0.86, glow: { dx: 0, dy: -120, r: 260, color: 0x8fa8ff, alpha: 0.18 } },
      { key: "wall-shelf", x: 1250, y: 290, layer: "wall", scale: 0.9 },
      { key: "rug-round", x: 960, y: 760, layer: "floor", scale: 1.3, origin: [0.5, 0.5] },
      { key: "books", x: 210, y: 690, layer: "floor", scale: 0.8 },
      { key: "slippers", x: 1170, y: 1012, layer: "floor", scale: 0.8 },
      { key: "blocks", x: 1500, y: 740, layer: "sort", scale: 0.75, react: "bounce" },
      { key: "bed-pink", x: 330, y: 590, layer: "sort", scale: 0.92, block: { w: 340, h: 190, dx: -20, dy: -6 } },
      { key: "bed-blue", x: 1590, y: 590, layer: "sort", scale: 0.92, block: { w: 340, h: 190, dx: 20, dy: -6 } },
      { key: "nightstand", x: 1340, y: 452, layer: "sort", scale: 0.9, block: { w: 120, h: 40 } },
      { key: "lamp", x: 1360, y: 344, layer: "sort", scale: 0.78, react: "wobble", glow: { dx: 0, dy: -70, r: 300, color: WARM, alpha: 0.32 } },
      { key: "boombox", x: 800, y: 452, layer: "sort", scale: 0.78, react: "bounce" },
      { key: "teddy", x: 1060, y: 470, layer: "sort", scale: 0.85, react: "tip" },
      { key: "ball", x: 700, y: 560, layer: "sort", scale: 0.8, react: "roll" },
      { key: "toy-chest", x: 300, y: 960, layer: "sort", scale: 0.82, block: { w: 170, h: 56 }, react: "bounce" },
      { key: "beanbag", x: 1650, y: 950, layer: "sort", scale: 0.86, block: { w: 200, h: 56, dx: 20 }, react: "bounce" },
    ],
    floorPillows: [
      [470, 820, 0xffd2e6, -14],
      [1430, 880, 0xd9f7e2, 12],
      [690, 1000, 0xe6ddff, 6],
      [1720, 700, 0xfff3b0, -8],
    ],
  },
  {
    id: "living",
    title: localized({ "pt-BR": "Sala de estar", en: "Living room" }),
    goal: localized({ "pt-BR": "Use o sofá e as poltronas para ricochetear.", en: "Use the sofa and armchairs to bounce your throws." }),
    feats: ["bank", "bankKo"],
    theme: "living",
    call: "left",
    wallBottom: 350,
    bounds: { x0: 130, y0: 440, x1: 1790, y1: 1020 },
    spawns: [
      [960, 990],
      [470, 620],
      [1450, 620],
    ],
    ai: 0.45,
    rest: 2500,
    mechanic: "ricochet",
    lights: [],
    props: [
      { key: "window-city", x: 600, y: 336, layer: "wall", scale: 0.84, glow: { dx: 0, dy: -120, r: 250, color: 0x8fa8ff, alpha: 0.16 } },
      { key: "frame-boat", x: 320, y: 230, layer: "wall", scale: 0.74, react: "flap" },
      { key: "frame-404", x: 1250, y: 280, layer: "wall", scale: 0.7, react: "flap" },
      { key: "rug-living", x: 960, y: 790, layer: "floor", scale: 1.25, origin: [0.5, 0.5] },
      { key: "slippers", x: 720, y: 1012, layer: "floor", scale: 0.8 },
      { key: "bookshelf", x: 1650, y: 470, layer: "sort", scale: 0.9, block: { w: 230, h: 36 } },
      { key: "tv", x: 330, y: 525, layer: "sort", scale: 0.92, block: { w: 300, h: 70, dx: -25, tall: true }, react: "bounce" },
      { key: "floor-lamp", x: 1420, y: 470, layer: "sort", scale: 0.9, react: "wobble", glow: { dx: 0, dy: -270, r: 320, color: WARM, alpha: 0.34 } },
      { key: "mattresses", x: 960, y: 414, layer: "sort", scale: 0.96, surface: { x0: 712, x1: 1208, y: 410 }, react: "bounce", spring: [[-210, -96, -16], [220, -94, 14]] },
      { key: "sofa", x: 960, y: 664, layer: "sort", scale: 0.95, block: { w: 440, h: 120, dy: -8, tall: true }, bounce: true, spring: [[-196, -194, -10]] },
      { key: "coffee-table", x: 960, y: 920, layer: "sort", scale: 0.82, block: { w: 260, h: 50 }, react: "bounce" },
      { key: "armchair", x: 380, y: 880, layer: "sort", scale: 0.84, block: { w: 180, h: 60, tall: true }, bounce: true, spring: [[30, -94, 10]] },
      { key: "armchair", x: 1540, y: 880, layer: "sort", scale: 0.84, flip: true, block: { w: 180, h: 60, tall: true }, bounce: true, spring: [[-30, -94, -10]] },
      { key: "plant-big", x: 200, y: 660, layer: "sort", scale: 0.85, react: "wobble", block: { w: 90, h: 34, tall: true } },
      { key: "plant-big", x: 1760, y: 720, layer: "sort", scale: 0.85, flip: true, react: "wobble", block: { w: 90, h: 34, tall: true } },
    ],
    floorPillows: [
      [600, 760, 0xffd2e6, -12],
      [1340, 1000, 0xd9f7e2, 10],
      [1240, 520, 0xe6ddff, 4],
    ],
    cat: [
      [1080, 596, 667],
      [1660, 512, 0],
      [600, 470, 0],
    ],
    cushions: [
      { key: "cushion-a", x: 858, y: 574, angle: -6 },
      { key: "cushion-b", x: 928, y: 575, angle: 6 },
    ],
  },
  {
    id: "yard",
    title: localized({ "pt-BR": "Quintal", en: "Backyard" }),
    goal: localized({ "pt-BR": "Pegue o travesseirão antes dos outros.", en: "Grab the giant pillow before the others do." }),
    feats: ["grabs", "giantKo"],
    theme: "yard",
    call: "bottom",
    wallBottom: 330,
    bounds: { x0: 120, y0: 440, x1: 1800, y1: 1020 },
    spawns: [
      [960, 960],
      [520, 720],
      [1400, 720],
    ],
    ai: 0.62,
    rest: 2500,
    mechanic: "special",
    specialSpots: [
      [960, 700],
      [300, 830],
      [1320, 580],
      [1240, 840],
      [600, 560],
      [1700, 820],
      [800, 850],
    ],
    lights: [{ y: 150, sag: 70, from: 440, to: 1560, segments: 3 }],
    fireflies: 18,
    props: [
      { key: "moon", x: 700, y: 108, layer: "wall", scale: 0.7, origin: [0.5, 0.5], depth: 2.5, glow: { dx: 0, dy: 0, r: 200, color: 0xfff2b0, alpha: 0.24 } },
      { key: "bush", x: 200, y: 430, layer: "wall", scale: 1.05, react: "rustle" },
      { key: "bush", x: 1730, y: 430, layer: "wall", scale: 1.0, flip: true, react: "rustle" },
      { key: "picnic", x: 960, y: 820, layer: "floor", scale: 1.15, origin: [0.5, 0.5] },
      { key: "tree", x: 330, y: 610, layer: "sort", scale: 1, block: { w: 70, h: 36, tall: true }, react: "rustle" },
      { key: "tire-swing", x: 415, y: 335, layer: "sort", scale: 0.9, react: "swing", depth: 611 },
      { key: "tent", x: 960, y: 570, layer: "sort", scale: 1, react: "billow", block: { w: 330, h: 140, tall: true }, glow: { dx: 0, dy: -100, r: 230, color: WARM, alpha: 0.4 } },
      { key: "screen", x: 1570, y: 540, layer: "sort", scale: 0.85, react: "wobble", block: { w: 150, h: 30 }, glow: { dx: 0, dy: -210, r: 240, color: 0x9fd4ff, alpha: 0.24 } },
      { key: "grill", x: 1520, y: 900, layer: "sort", scale: 0.85, react: "wobble", block: { w: 110, h: 40, tall: true } },
      { key: "cooler", x: 640, y: 960, layer: "sort", scale: 0.8, react: "bounce", block: { w: 120, h: 40 } },
      { key: "stump", x: 1250, y: 990, layer: "sort", scale: 0.8, block: { w: 100, h: 64, dy: 30 } },
      { key: "stump", x: 1700, y: 640, layer: "sort", scale: 0.72, block: { w: 130, h: 30, dx: 20 } },
      { key: "gnome", x: 240, y: 930, layer: "sort", scale: 0.9, react: "tip" },
      { key: "lantern", x: 640, y: 480, layer: "sort", scale: 0.8, react: "wobble", glow: { dx: 0, dy: -40, r: 120, color: WARM, alpha: 0.4 } },
      { key: "lantern", x: 1300, y: 480, layer: "sort", scale: 0.8, react: "wobble", glow: { dx: 0, dy: -40, r: 120, color: WARM, alpha: 0.4 } },
      { key: "lantern", x: 190, y: 720, layer: "sort", scale: 0.8, react: "wobble", glow: { dx: 0, dy: -40, r: 120, color: WARM, alpha: 0.4 } },
      { key: "lantern", x: 1790, y: 990, layer: "sort", scale: 0.8, react: "wobble", glow: { dx: 0, dy: -40, r: 120, color: WARM, alpha: 0.4 } },
    ],
    floorPillows: [
      [780, 700, 0xffd2e6, -12],
      [1160, 700, 0xfff3b0, 8],
      [430, 1000, 0xd9f7e2, -4],
    ],
  },
  {
    id: "attic",
    title: localized({ "pt-BR": "Sótão", en: "Attic" }),
    goal: localized({ "pt-BR": "As cabaninhas protegem, mas desabam.", en: "The blanket forts give cover, but they cave in." }),
    feats: ["caveIn", "standing"],
    theme: "attic",
    call: "bottom",
    wallBottom: 350,
    bounds: { x0: 130, y0: 440, x1: 1790, y1: 1020 },
    spawns: [
      [960, 980],
      [330, 650],
      [1590, 650],
    ],
    ai: 0.76,
    rest: 2500,
    mechanic: "fort",
    lights: [],
    props: [
      { key: "window-round", x: 960, y: 312, layer: "wall", glow: { dx: 0, dy: -134, r: 240, color: 0x8fa8ff, alpha: 0.2 } },
      { key: "bulb-hang", x: 1250, y: -200, layer: "wall", react: "swing", glow: { dx: 0, dy: 402, r: 230, color: WARM, alpha: 0.36 } },
      { key: "rag-rug", x: 960, y: 790, layer: "floor", scale: 1.15, origin: [0.5, 0.5] },
      { key: "trunk", x: 236, y: 506, layer: "sort", scale: 0.9, block: { w: 190, h: 56 }, react: "bounce", depth: 431.5 },
      { key: "dress-form", x: 500, y: 470, layer: "sort", scale: 0.95, block: { w: 70, h: 24 }, react: "wobble", depth: 427.5 },
      { key: "coat-rack", x: 1430, y: 470, layer: "sort", scale: 0.95, block: { w: 64, h: 24 }, react: "wobble", depth: 427.5 },
      { key: "box-stack", x: 1620, y: 510, layer: "sort", scale: 0.9, block: { w: 170, h: 50 }, react: "wobble", depth: 441.5 },
      { key: "fort-tipi", x: 760, y: 610, layer: "sort", block: { w: 170, h: 50, tall: true, shot: 110 }, fort: 10, depth: 541.5 },
      { key: "fort-box", x: 1180, y: 610, layer: "sort", block: { w: 170, h: 50, tall: true }, fort: 10, depth: 541.5 },
      { key: "fort-chairs", x: 520, y: 860, layer: "sort", block: { w: 250, h: 60, tall: true }, fort: 11, depth: 781.5 },
      { key: "fort-table", x: 1400, y: 860, layer: "sort", block: { w: 220, h: 60, tall: true }, fort: 11, depth: 781.5 },
      { key: "suitcases", x: 216, y: 1008, layer: "sort", scale: 0.85, block: { w: 160, h: 44 }, react: "bounce", depth: 945.5 },
      { key: "rocking-horse", x: 1680, y: 975, layer: "sort", scale: 0.9, block: { w: 186, h: 40 }, react: "wobble", depth: 916.5 },
    ],
    floorPillows: [
      [640, 720, 0xffd2e6, -10],
      [1290, 740, 0xe6ddff, 8],
      [960, 1000, 0xfff3b0, -4],
    ],
  },
  {
    id: "christmas",
    title: localized({ "pt-BR": "Ceia de Natal", en: "Christmas Dinner" }),
    goal: localized({ "pt-BR": "Acerte um presente e ele desliza em cima de quem estiver na frente.", en: "Hit a gift and it slides right into whoever is in the way." }),
    feats: ["gifts", "giftKo"],
    theme: "dining",
    call: "left",
    special: true,
    wallBottom: 350,
    bounds: { x0: 130, y0: 440, x1: 1790, y1: 1020 },
    spawns: [
      [640, 975],
      [300, 650],
      [1640, 640],
    ],
    ai: 0.36,
    rest: 2000,
    mechanic: "gift",
    lights: [],
    props: [
      { key: "xmas-clock", x: 250, y: 298, layer: "wall", react: "flap" },
      { key: "window-xmas", x: 962, y: 342, layer: "wall", scale: 0.88, glow: { dx: 0, dy: -110, r: 300, color: 0x8fa8ff, alpha: 0.16 } },
      { key: "wreath", x: 1480, y: 246, layer: "wall", scale: 0.74, react: "flap" },
      { key: "rug-xmas", x: 520, y: 800, layer: "floor", scale: 0.92, origin: [0.5, 0.5] },
      { key: "xmas-tree", x: 560, y: 480, layer: "sort", scale: 0.9, react: "rustle", block: { w: 250, h: 70, dy: 18 }, depth: 409.5 },
      { key: "tree-gifts", x: 560, y: 498, layer: "sort", react: "bounce", depth: 409.8 },
      { key: "sideboard", x: 1460, y: 480, layer: "sort", block: { w: 430, h: 52 }, depth: 409.5 },
      { key: "nativity", x: 1340, y: 342, layer: "sort", react: "bounce", depth: 409.7 },
      { key: "santa-snack", x: 1472, y: 344, layer: "sort", react: "bounce", depth: 409.7 },
      { key: "poinsettia", x: 1596, y: 342, layer: "sort", react: "wobble", depth: 409.7 },
      { key: "clay-filter", x: 1742, y: 500, layer: "sort", scale: 0.94, react: "wobble", block: { w: 84, h: 62 }, depth: 419.5 },
      { key: "rocking-chair", x: 232, y: 566, layer: "sort", scale: 0.94, react: "wobble", block: { w: 150, h: 40 }, depth: 507.5 },
      { key: "dining-chair", x: 906, y: 748, layer: "sort", scale: 0.94, react: "wobble", depth: 641.6 },
      { key: "dining-chair", x: 1454, y: 748, layer: "sort", scale: 0.94, flip: true, react: "wobble", depth: 641.6 },
      { key: "dining-table", x: 1180, y: 770, layer: "sort", scale: 0.92, block: { w: 610, h: 110 }, depth: 641.5 },
      { key: "feast-soda", x: 1086, y: 618, layer: "sort", scale: 0.84, depth: 641.7 },
      { key: "feast-candle", x: 1136, y: 612, layer: "sort", scale: 0.84, depth: 641.7 },
      { key: "feast-fruit", x: 1270, y: 620, layer: "sort", scale: 0.84, depth: 641.7 },
      { key: "feast-candle", x: 1350, y: 614, layer: "sort", scale: 0.84, depth: 641.7 },
      { key: "feast-toast", x: 1040, y: 650, layer: "sort", scale: 0.84, depth: 641.8 },
      { key: "feast-turkey", x: 1180, y: 654, layer: "sort", scale: 0.84, depth: 641.8 },
      { key: "feast-panettone", x: 1330, y: 652, layer: "sort", scale: 0.84, depth: 641.8 },
      { key: "floor-fan", x: 1748, y: 792, layer: "sort", scale: 0.92, react: "wobble", block: { w: 76, h: 26 }, depth: 747.5 },
      { key: "gift-big", x: 420, y: 760, layer: "sort", block: { w: 148, h: 56, tall: true, dy: -4 }, gift: 0.92 },
      { key: "gift-tall", x: 770, y: 640, layer: "sort", block: { w: 112, h: 52, tall: true, dy: -4 }, gift: 1 },
      { key: "gift-ball", x: 660, y: 850, layer: "sort", block: { w: 110, h: 46, tall: true, dy: -2 }, gift: 1.2 },
      { key: "gift-wide", x: 1080, y: 920, layer: "sort", block: { w: 182, h: 54, tall: true, dy: -4 }, gift: 0.88 },
      { key: "gift-round", x: 1610, y: 900, layer: "sort", block: { w: 136, h: 54, tall: true, dy: -4 }, gift: 1.06 },
      { key: "gift-bike", x: 270, y: 930, layer: "sort", block: { w: 190, h: 44, tall: true, dy: -4 }, gift: 1.28 },
    ],
    floorPillows: [
      [760, 820, 0xffd2e6, -10],
      [1400, 960, 0xe6ddff, 8],
    ],
  },
];

export const CAMPAIGN = ARENAS.filter((arena) => !arena.special);
