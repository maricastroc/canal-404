import type React from "react";
import { Pillow } from "@/components/art/PajamaWarProps";
import { P } from "@/lib/palette";
import { INK, LINE } from "./units";

export type PropArt = {
  id: string;
  label: string;
  bounds: { x: number; y: number; w: number; h: number };
  grip: "fist" | "edge";
  draw: (opts?: { tint?: string }) => React.ReactNode;
};

const line = { stroke: INK, strokeWidth: LINE.outline, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const PROPS: Record<string, PropArt> = {
  sword: {
    id: "sword",
    label: "Espada de papelão",
    bounds: { x: -12, y: -14, w: 122, h: 28 },
    grip: "fist",
    draw: () => (
      <g>
        <rect x="-11" y="-5.5" width="25" height="11" rx="4" fill="#c9d4e4" {...line} />
        <path d="M-5 -5.5 L-5 5.5 M9 -5.5 L9 5.5" stroke={P.steelDeep} strokeWidth={LINE.fine} />
        <rect x="14" y="-13" width="9" height="26" rx="3" fill="#a96d36" {...line} />
        <path d="M23 -8.5 L92 -8.5 Q105 -8.5 109 0 Q105 8.5 92 8.5 L23 8.5 Z" fill="#d9a066" {...line} />
        <path d="M30 -3 L84 -3 M30 3 L78 3" stroke="#b07a44" strokeWidth={LINE.fine * 1.4} strokeLinecap="round" />
        <path d="M63 -8.5 L57 8.5" stroke="#b07a44" strokeWidth={LINE.fine * 1.6} />
      </g>
    ),
  },
  notebook: {
    id: "notebook",
    label: "Caderno",
    bounds: { x: -4, y: -16, w: 30, h: 32 },
    grip: "edge",
    draw: () => (
      <g>
        <rect x="-2" y="-15" width="26" height="30" rx="3" fill={P.cream} {...line} />
        <path d="M5 -15 L5 15" stroke={P.tomato} strokeWidth={LINE.fine * 1.4} />
        <path d="M9 -7 L19 -7 M9 -1 L19 -1 M9 5 L16 5" stroke="#9cc7ea" strokeWidth={LINE.fine * 1.3} strokeLinecap="round" />
        <path d="M-2 -10 L-5 -10 M-2 -3 L-5 -3 M-2 4 L-5 4 M-2 11 L-5 11" stroke={INK} strokeWidth={LINE.fine * 1.5} strokeLinecap="round" />
      </g>
    ),
  },
  pillow: {
    id: "pillow",
    label: "Travesseiro",
    bounds: { x: -74, y: -17, w: 83, h: 63 },
    grip: "fist",
    draw: (opts) => (
      <g transform="rotate(-36)">
        <Pillow x={-29} y={16.6} w={72} tint={opts?.tint ?? "#ffe0d8"} line={4.2} />
      </g>
    ),
  },
  suitcase: {
    id: "suitcase",
    label: "Mala",
    bounds: { x: -27, y: -6, w: 54, h: 76 },
    grip: "fist",
    draw: () => (
      <g>
        <path d="M-9 4 L-9 20 M9 4 L9 20" stroke={INK} strokeWidth={LINE.outline * 1.2} strokeLinecap="round" />
        <rect x="-13" y="-3.6" width="26" height="7.2" rx="3.6" fill={P.plum700} {...line} />
        <rect x="-25" y="18" width="50" height="48" rx="8" fill={P.mint} {...line} />
        <path d="M16 22 L21 23 L21 62 L16 63 Z" fill={P.mintDeep} opacity="0.7" />
        <path d="M-25 36 L25 36 L25 45 L-25 45 Z" fill={P.sun} stroke={INK} strokeWidth={LINE.inner} />
        <circle cx="-13" cy="28" r="4.6" fill={P.tomato} stroke={INK} strokeWidth={LINE.fine * 1.3} />
        <path d="M0 51 L12 49.5 L13 59 L1 60.5 Z" fill={P.paper} stroke={INK} strokeWidth={LINE.fine * 1.3} strokeLinejoin="round" />
        <rect x="-25" y="18" width="50" height="48" rx="8" fill="none" {...line} />
        <circle cx="-16" cy="68" r="3" fill={INK} />
        <circle cx="16" cy="68" r="3" fill={INK} />
      </g>
    ),
  },
  map: {
    id: "map",
    label: "Mapa",
    bounds: { x: -6, y: -2, w: 54, h: 36 },
    grip: "edge",
    draw: () => (
      <g transform="translate(-2 -16)">
        <path d="M0 2 L15 0 L30 2 L45 0 L45 29 L30 31 L15 29 L0 31 Z" fill={P.skyPale} {...line} />
        <path d="M6 11 Q14 4 23 9 Q33 5 38 13 Q41 22 30 25 Q19 28 10 23 Q2 18 6 11 Z" fill={P.lime} stroke={INK} strokeWidth={LINE.fine * 1.3} strokeLinejoin="round" />
        <path d="M11 19 Q19 12 27 16 Q31 18 33 13" fill="none" stroke={P.tomato} strokeWidth="2.2" strokeDasharray="2.5 3" strokeLinecap="round" />
        <circle cx="33.5" cy="12" r="2.6" fill={P.tomato} stroke={INK} strokeWidth={LINE.fine} />
        <path d="M15 0 L15 29 L30 31 L30 2 Z" fill={INK} opacity="0.12" />
        <path d="M15 0 L15 29 M30 2 L30 31" stroke={INK} strokeWidth={LINE.fine * 1.4} />
      </g>
    ),
  },
  pillowWide: {
    id: "pillowWide",
    label: "Travesseiro (duas mãos)",
    bounds: { x: -40, y: -28, w: 80, h: 56 },
    grip: "edge",
    draw: (opts) => <Pillow x={0} y={0} w={78} tint={opts?.tint ?? "#e6ddff"} line={4.2} />,
  },
  wrench: {
    id: "wrench",
    label: "Chave inglesa",
    bounds: { x: -12, y: -14, w: 66, h: 28 },
    grip: "fist",
    draw: () => (
      <g>
        <rect x="-10" y="-4.5" width="40" height="9" rx="4.5" fill={P.steel} {...line} />
        <path d="M-6 -1.5 L24 -1.5" stroke={P.white} strokeWidth={LINE.fine * 1.4} strokeLinecap="round" opacity="0.7" />
        <path d="M28 -9 Q28 -13 33 -13 L44 -13 Q50 -13 50 -7 L50 -3 L41 -3 L41 3 L50 3 L50 7 Q50 13 44 13 L33 13 Q28 13 28 9 Z" fill={P.steel} {...line} />
        <path d="M33 -7 L37 -7" stroke={P.steelDeep} strokeWidth={LINE.fine * 1.4} strokeLinecap="round" />
      </g>
    ),
  },
};
