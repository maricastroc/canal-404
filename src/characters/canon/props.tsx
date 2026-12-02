import type React from "react";
import { P } from "@/lib/palette";
import { INK, LINE } from "./units";

export type PropArt = {
  id: string;
  label: string;
  bounds: { x: number; y: number; w: number; h: number };
  grip: "fist" | "edge";
  draw: () => React.ReactNode;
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
};
