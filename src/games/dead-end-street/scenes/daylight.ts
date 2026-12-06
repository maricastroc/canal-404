export type Daylight = {
  sky: string;
  top: number;
  high: number;
  clouds?: number;
  houses?: number;
  yard?: number;
  puddle: { fill: number; shine: number };
};

export const DAYLIGHT: Record<1 | 2 | 3, Daylight> = {
  1: { sky: "sky", top: 0x7ccaf3, high: 0x5fb3ec, puddle: { fill: 0x5cb9f0, shine: 0xfffaf0 } },
  2: { sky: "sky-afternoon", top: 0x6fbeec, high: 0x56a9e4, clouds: 0xfff3e4, houses: 0xfff4e6, puddle: { fill: 0x6fbeec, shine: 0xfff3e4 } },
  3: { sky: "sky-dusk", top: 0x7c86d6, high: 0x5f68bf, clouds: 0xffd6c4, houses: 0xffe6d0, yard: 0xfff2e2, puddle: { fill: 0x9d93db, shine: 0xffd8a2 } },
};

export type SkyBand = { y0: number; y1: number; color: number; a0: number; a1: number };

export type Hour = {
  sun: { key: "sun-morning" | "sun-afternoon" | "sun-dusk"; x: number; y: number };
  sky?: SkyBand[];
  wash?: { color: number; alpha: number };
  lit: number;
  tv: boolean;
  lamp: 0 | 1 | 2;
  smoke: boolean;
  sock: boolean;
  stars: boolean;
  nest: 0 | 1 | 2;
};

const NIGHT = 0x37398a;

export const HOURS: Hour[] = [
  { sun: { key: "sun-morning", x: 726, y: 352 }, lit: 0, tv: false, lamp: 0, smoke: true, sock: false, stars: false, nest: 0 },
  { sun: { key: "sun-morning", x: 694, y: 264 }, lit: 0, tv: false, lamp: 0, smoke: true, sock: false, stars: false, nest: 0 },
  { sun: { key: "sun-morning", x: 664, y: 198 }, lit: 0, tv: false, lamp: 0, smoke: true, sock: false, stars: false, nest: 0 },
  { sun: { key: "sun-afternoon", x: 622, y: 206 }, wash: { color: 0xffc27a, alpha: 0.02 }, lit: 0, tv: false, lamp: 0, smoke: false, sock: false, stars: false, nest: 1 },
  { sun: { key: "sun-afternoon", x: 592, y: 252 }, wash: { color: 0xffc27a, alpha: 0.035 }, lit: 0, tv: false, lamp: 0, smoke: false, sock: false, stars: false, nest: 1 },
  { sun: { key: "sun-afternoon", x: 562, y: 300 }, wash: { color: 0xffb46a, alpha: 0.05 }, lit: 0, tv: false, lamp: 0, smoke: false, sock: false, stars: false, nest: 1 },
  { sun: { key: "sun-dusk", x: 566, y: 342 }, wash: { color: 0xff9548, alpha: 0.06 }, lit: 2, tv: true, lamp: 0, smoke: true, sock: false, stars: false, nest: 1 },
  {
    sun: { key: "sun-dusk", x: 536, y: 410 },
    sky: [{ y0: -2200, y1: 380, color: NIGHT, a0: 0.42, a1: 0 }],
    wash: { color: 0xff9548, alpha: 0.07 },
    lit: 5,
    tv: true,
    lamp: 1,
    smoke: true,
    sock: true,
    stars: false,
    nest: 2,
  },
  {
    sun: { key: "sun-dusk", x: 504, y: 476 },
    sky: [
      { y0: -2200, y1: 0, color: NIGHT, a0: 0.62, a1: 0.56 },
      { y0: 0, y1: 440, color: NIGHT, a0: 0.56, a1: 0 },
    ],
    wash: { color: 0xff8d52, alpha: 0.075 },
    lit: 9,
    tv: true,
    lamp: 2,
    smoke: true,
    sock: true,
    stars: true,
    nest: 2,
  },
];
