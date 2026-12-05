export type Daylight = {
  sky: string;
  top: number;
  high: number;
  clouds?: number;
  houses?: number;
  yard?: number;
  wash?: { color: number; alpha: number };
};

export const DAYLIGHT: Record<1 | 2 | 3, Daylight> = {
  1: { sky: "sky", top: 0x7ccaf3, high: 0x5fb3ec },
  2: { sky: "sky-afternoon", top: 0x6fbeec, high: 0x56a9e4, clouds: 0xfff3e4, houses: 0xfff4e6, wash: { color: 0xffc27a, alpha: 0.035 } },
  3: { sky: "sky-dusk", top: 0x7c86d6, high: 0x5f68bf, clouds: 0xffd6c4, houses: 0xffe6d0, yard: 0xfff2e2, wash: { color: 0xff9548, alpha: 0.07 } },
};
