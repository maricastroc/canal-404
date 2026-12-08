export type Pt = readonly [number, number];

export type LightLine = { pts: readonly Pt[]; gap: number; palette: "multi" | "warm" | "white" | "gold" };

export type Cascade = { x0: number; x1: number; y: number; len: number; gap: number };

export type HouseSpec = {
  name: string;
  w: number;
  h: number;
  lines: readonly LightLine[];
  cascades?: readonly Cascade[];
  glows: readonly { x: number; y: number; w: number; h: number }[];
};

const STAR_PTS = (cx: number, cy: number, r: number): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i <= 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    out.push([Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr)]);
  }
  return out;
};

export const STAR_WALL = { cx: 300, cy: 170, r: 92 } as const;

export const HOUSES: readonly HouseSpec[] = [
  {
    name: "casa-pisca",
    w: 400,
    h: 370,
    lines: [{ pts: [[-26, 128], [200, 16], [426, 128]], gap: 34, palette: "multi" }],
    glows: [{ x: 34, y: 176, w: 132, h: 112 }],
  },
  {
    name: "sobrado-escalador",
    w: 360,
    h: 640,
    lines: [
      { pts: [[-8, 40], [368, 40]], gap: 32, palette: "multi" },
      { pts: [[-14, 300], [374, 300]], gap: 30, palette: "warm" },
    ],
    cascades: [{ x0: 4, x1: 356, y: 344, len: 70, gap: 26 }],
    glows: [
      { x: 44, y: 120, w: 108, h: 104 },
      { x: 210, y: 120, w: 108, h: 104 },
    ],
  },
  {
    name: "casa-estrela",
    w: 420,
    h: 340,
    lines: [
      { pts: STAR_PTS(STAR_WALL.cx, STAR_WALL.cy, STAR_WALL.r), gap: 22, palette: "gold" },
      { pts: [[-6, 34], [426, 34]], gap: 32, palette: "multi" },
    ],
    glows: [{ x: 40, y: 140, w: 120, h: 96 }],
  },
  {
    name: "sobrado-neve",
    w: 380,
    h: 600,
    lines: [
      { pts: [[-24, 128], [190, 12], [404, 128]], gap: 30, palette: "white" },
      { pts: [[60, 380], [60, 470], [180, 470], [180, 380], [60, 380]], gap: 26, palette: "multi" },
    ],
    glows: [
      { x: 60, y: 200, w: 120, h: 110 },
      { x: 220, y: 200, w: 110, h: 110 },
      { x: 60, y: 380, w: 120, h: 90 },
    ],
  },
  {
    name: "bazar",
    w: 480,
    h: 430,
    lines: [{ pts: [[56, 30], [424, 30], [424, 118], [56, 118], [56, 30]], gap: 28, palette: "warm" }],
    glows: [
      { x: 30, y: 230, w: 150, h: 130 },
      { x: 300, y: 230, w: 150, h: 130 },
    ],
  },
  {
    name: "muro-natal",
    w: 300,
    h: 170,
    lines: [{ pts: [[-4, 14], [304, 14]], gap: 30, palette: "multi" }],
    glows: [],
  },
];

export const SIGN_BOX = { x: 240, y: 74, w: 340 } as const;
