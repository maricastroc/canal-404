export type FacadeSpot = {
  w: number;
  h: number;
  doors?: [number, number][];
  terrace?: { y: number; x0: number; x1: number };
  windows?: { x: number; y: number; w: number; h: number }[];
  sill?: { x0: number; x1: number; y: number }[];
};

export const FACADE_SPOTS: Record<string, FacadeSpot> = {
  "casa-laje": {
    w: 440,
    h: 680,
    doors: [[24, 116]],
    terrace: { y: 112, x0: 100, x1: 420 },
    windows: [
      { x: 272, y: 188, w: 100, h: 104 },
      { x: 138, y: 486, w: 92, h: 100 },
    ],
    sill: [
      { x0: 262, x1: 382, y: 296 },
      { x0: 128, x1: 240, y: 590 },
    ],
  },
  "casa-loja": {
    w: 380,
    h: 700,
    doors: [[34, 346]],
    terrace: { y: 122, x0: 204, x1: 292 },
    windows: [
      { x: 186, y: 196, w: 104, h: 104 },
      { x: 38, y: 152, w: 86, h: 240 },
    ],
    sill: [
      { x0: 176, x1: 300, y: 304 },
      { x0: 16, x1: 304, y: 328 },
    ],
  },
  "casa-terraco": {
    w: 440,
    h: 500,
    doors: [[58, 148]],
    terrace: { y: 186, x0: 136, x1: 330 },
    windows: [
      { x: 196, y: 290, w: 100, h: 104 },
      { x: 320, y: 290, w: 100, h: 104 },
    ],
    sill: [
      { x0: 186, x1: 306, y: 398 },
      { x0: 310, x1: 430, y: 398 },
    ],
  },
  mercearia: {
    w: 460,
    h: 470,
    doors: [[28, 308]],
    windows: [{ x: 330, y: 214, w: 100, h: 104 }],
    sill: [{ x0: 320, x1: 440, y: 322 }],
  },
  borracharia: { w: 460, h: 420, doors: [[60, 330]] },
  "casa-varanda": {
    w: 480,
    h: 470,
    doors: [[70, 160]],
    windows: [{ x: 338, y: 246, w: 104, h: 112 }],
    sill: [{ x0: 328, x1: 452, y: 362 }],
  },
  "obra-inacabada": { w: 420, h: 640, doors: [[225, 390]] },
  "sobrado-azulejo": {
    w: 320,
    h: 650,
    doors: [[36, 120]],
    windows: [
      { x: 104, y: 104, w: 104, h: 238 },
      { x: 178, y: 446, w: 104, h: 112 },
    ],
    sill: [
      { x0: 74, x1: 242, y: 292 },
      { x0: 168, x1: 292, y: 562 },
    ],
  },
  predinho: {
    w: 300,
    h: 900,
    doors: [[30, 122]],
    windows: [
      { x: 28, y: 404, w: 150, h: 112 },
      { x: 214, y: 150, w: 66, h: 94 },
      { x: 166, y: 690, w: 96, h: 100 },
    ],
    sill: [
      { x0: 18, x1: 188, y: 518 },
      { x0: 204, x1: 290, y: 248 },
      { x0: 156, x1: 272, y: 794 },
    ],
  },
  eletronica: { w: 400, h: 520, doors: [[270, 364]], terrace: { y: 222, x0: 150, x1: 262 } },
  "muro-pipas": { w: 320, h: 270 },
  "muro-portao": { w: 380, h: 330, doors: [[66, 314]] },
  beco: { w: 180, h: 500 },
  bananeira: { w: 240, h: 420 },
};
