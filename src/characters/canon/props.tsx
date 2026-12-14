import type React from "react";
import { Pillow } from "@/components/art/PajamaWarProps";
import { P } from "@/lib/palette";
import { INK, LINE } from "./units";

function HeldPillow({ tint }: { tint: string }) {
  const side = (k: 1 | -1) => `M${k * 26} -15.5 L${k * 30} -19.5 M${k * 26} 15.5 L${k * 30} 19.5`;
  const folds = (k: 1 | -1) => `M${k * 27.5} -0.5 Q${k * 22} -2 ${k * 17.5} -6 M${k * 24} 4 Q${k * 18} 6.5 ${k * 12.5} 6`;
  return (
    <g>
      <path d={`${side(1)} ${side(-1)}`} stroke={INK} strokeWidth={LINE.outline} strokeLinecap="round" />
      <path
        d="M-26 -15.5 Q-13 -20.5 0 -16.5 Q13 -20.5 26 -15.5 Q31 -11 30.2 -4.5 Q28.4 -1 30.4 3 Q32 10.5 26 15.5 Q13 20 0 17 Q-13 20 -26 15.5 Q-32 10.5 -30.4 3 Q-28.4 -1 -30.2 -4.5 Q-31 -11 -26 -15.5 Z"
        fill={tint}
        {...line}
      />
      <path d="M-22 12.5 Q-11 15.5 0 13 Q11 15.5 22 12.5 Q26.5 8 26 3.5 Q22 9 12 9.5 Q0 6.5 -12 9.5 Q-22 9 -26 3.5 Q-26.5 8 -22 12.5 Z" fill="#d8cdf0" opacity={0.8} />
      <path d={`${folds(1)} ${folds(-1)}`} fill="none" stroke={INK} strokeWidth={LINE.fine} strokeLinecap="round" />
    </g>
  );
}

export type PropArt = {
  id: string;
  label: string;
  bounds: { x: number; y: number; w: number; h: number };
  grip: "fist" | "edge";
  draw: (opts?: { tint?: string }) => React.ReactNode;
};

export const FLASHLIGHT_LENS = 29;

const line = { stroke: INK, strokeWidth: LINE.outline, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

function SandwichArt({ at }: { at: string }) {
  return (
    <g transform={at}>
      <path d="M-12 4 L12 4 Q11.5 8.6 0 8.6 Q-11.5 8.6 -12 4 Z" fill={P.sunPale} stroke={INK} strokeWidth={LINE.inner} strokeLinejoin="round" />
      <path d="M-13.4 0.4 L13.4 0.4 L12 4 L-12 4 Z" fill={P.tomato} stroke={INK} strokeWidth={LINE.fine} strokeLinejoin="round" />
      <path d="M-14.6 -3 L14.6 -3 L13.6 -0.4 Q11 1.6 8.6 -0.2 Q6 1.8 3.4 -0.2 Q0.8 1.8 -1.8 -0.2 Q-4.4 1.8 -7 -0.2 Q-9.6 1.8 -12 -0.2 L-13.6 -0.4 Z" fill={P.lime} stroke={INK} strokeWidth={LINE.fine} strokeLinejoin="round" />
      <path d="M-14.6 -3 Q-15.6 -16.6 0 -17.4 Q15.6 -16.6 14.6 -3 Z" fill={P.sunPale} {...line} />
      <path d="M-8.6 -11 Q-4.6 -14 0.4 -13.4" fill="none" stroke={P.cream} strokeWidth={LINE.inner} strokeLinecap="round" />
      <path d="M-15 -3 L-12 -3 L-13.4 0.4 L-12 4 Q-11.5 8.6 0 8.6 Q11.5 8.6 12 4 L13.4 0.4 L12 -3 L15 -3" fill="none" {...line} />
    </g>
  );
}

function Recorder({ pressed }: { pressed: boolean }) {
  return (
    <g>
      <path d="M-21 -14 Q0 -40 21 -14" fill="none" stroke={INK} strokeWidth={LINE.outline * 1.1} strokeLinecap="round" />
      <rect x="-29" y="-17" width="58" height="33" rx="5" fill="#3b3b4a" {...line} />
      <rect x="-21" y="-11" width="42" height="15" rx="3.5" fill={P.plum950} stroke={INK} strokeWidth={LINE.inner} />
      {[-10.5, 10.5].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="-3.5" r="4.8" fill={P.cream} stroke={INK} strokeWidth={LINE.fine * 1.3} />
          <circle cx={cx} cy="-3.5" r="1.3" fill={INK} />
        </g>
      ))}
      {[-18, -12.8, -7.6].map((x) => (
        <rect key={x} x={x} y="7.6" width="3.5" height="3.5" fill={P.plum300} />
      ))}
      <rect x={9} y={pressed ? -19.5 : -22} width="9.6" height={pressed ? 3.5 : 6} rx="1.3" fill={P.tomato} stroke={INK} strokeWidth={LINE.inner} />
    </g>
  );
}

function SlingshotArt() {
  const stick = (d: string, fill: string) => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={9} />
      <path d={d} stroke={fill} strokeWidth={4.6} />
    </g>
  );
  const band = (d: string, fill: string) => (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={5.2} />
      <path d={d} stroke={fill} strokeWidth={2.2} />
    </g>
  );
  return (
    <g>
      {stick("M-9 0 L21 0 L45 -12", P.wood)}
      {band("M45 -12 Q38 -6 35 0", P.tomatoDeep)}
      {stick("M21 0 L45 12", P.woodDeep)}
      <circle cx="11" cy="0" r="2" fill={P.steel} stroke={INK} strokeWidth={LINE.fine} />
      <rect x="30.5" y="-4.5" width="7" height="9" rx="2.5" fill={P.woodDeep} stroke={INK} strokeWidth={LINE.fine * 1.2} />
      {band("M45 12 Q38 6 35 0", P.tomato)}
      <circle cx="45" cy="-12" r="3" fill={P.mint} stroke={INK} strokeWidth={LINE.fine} />
      <circle cx="45" cy="12" r="3" fill={P.mint} stroke={INK} strokeWidth={LINE.fine} />
    </g>
  );
}

export const PROPS: Record<string, PropArt> = {
  slingshot: {
    id: "slingshot",
    label: "Estilingue",
    bounds: { x: -14, y: -17, w: 65, h: 34 },
    grip: "fist",
    draw: () => <SlingshotArt />,
  },
  flashlight: {
    id: "flashlight",
    label: "Lanterna",
    bounds: { x: -11, y: -10, w: 42, h: 20 },
    grip: "fist",
    draw: () => (
      <g>
        <rect x="-10" y="-5" width="26" height="10" rx="3.5" fill="#9aa6b8" {...line} />
        <path d="M-3 -5 L-3 5 M3 -5 L3 5" stroke="#6b7590" strokeWidth={LINE.fine} />
        <path d="M15 -5.5 L24 -9 L28 -9 L28 9 L24 9 L15 5.5 Z" fill="#6b7590" {...line} />
        <ellipse cx="28.5" cy="0" rx="2.6" ry="8" fill={P.sunPale} stroke={INK} strokeWidth={LINE.inner} />
      </g>
    ),
  },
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
  vhs: {
    id: "vhs",
    label: "Fita VHS",
    bounds: { x: -4, y: -11, w: 36, h: 22 },
    grip: "edge",
    draw: () => (
      <g>
        <rect x="-2" y="-9.5" width="32" height="19" rx="2" fill="#26213a" {...line} />
        <rect x="3" y="-7" width="22" height="6" rx="1" fill={P.cream} stroke={INK} strokeWidth={LINE.fine} />
        <path d="M6 -4 L20 -4" stroke={P.tomato} strokeWidth={LINE.fine * 1.2} strokeLinecap="round" />
        <rect x="6" y="1" width="16" height="6" rx="2" fill="#4a4266" stroke={INK} strokeWidth={LINE.fine} />
        <circle cx="10" cy="4" r="1.8" fill={P.cream} />
        <circle cx="18" cy="4" r="1.8" fill={P.cream} />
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
  pillowHeld: {
    id: "pillowHeld",
    label: "Travesseiro apertado nas laterais",
    bounds: { x: -36, y: -22, w: 72, h: 43 },
    grip: "edge",
    draw: (opts) => <HeldPillow tint={opts?.tint ?? "#e6ddff"} />,
  },
  bucketDrum: {
    id: "bucketDrum",
    label: "Balde-bateria no caixote",
    bounds: { x: -32, y: -61, w: 64, h: 62 },
    grip: "edge",
    draw: () => (
      <g>
        <rect x="-30" y="-19" width="60" height="19" rx="2.6" fill={P.wood} {...line} />
        <path d="M-30 -9.5 L30 -9.5" stroke={P.woodDeep} strokeWidth={LINE.fine * 1.2} />
        <path d="M-25 -54 L25 -54 L30 -19 L-30 -19 Z" fill="#9aa6b8" {...line} />
        <path d="M13 -54 L25 -54 L30 -19 L18 -19 Z" fill="#6b7590" />
        <path d="M-27.4 -38 L27.4 -38" stroke="#6b7590" strokeWidth={LINE.inner} />
        <path d="M-25 -54 L25 -54 L30 -19 L-30 -19 Z" fill="none" {...line} />
        <ellipse cx="0" cy="-54" rx="26" ry="5.6" fill="#c3ccd9" {...line} />
        <ellipse cx="0" cy="-54" rx="20" ry="3.4" fill="none" stroke="#9aa6b8" strokeWidth={LINE.fine} />
      </g>
    ),
  },
  drumHit: {
    id: "drumHit",
    label: "Batida no balde",
    bounds: { x: -44, y: -14, w: 88, h: 16 },
    grip: "edge",
    draw: () => <path d="M-32 -10 L-41 -14 M-33 -2 L-43 -2 M32 -10 L41 -14 M33 -2 L43 -2" stroke={INK} strokeWidth={LINE.inner} strokeLinecap="round" />,
  },
  spoon: {
    id: "spoon",
    label: "Colher de pau",
    bounds: { x: -6, y: -6, w: 44, h: 12 },
    grip: "fist",
    draw: () => (
      <g>
        <path d="M-4 0 L27 0" stroke={INK} strokeWidth={5.2} strokeLinecap="round" />
        <path d="M-4 0 L27 0" stroke={P.wood} strokeWidth={2.4} strokeLinecap="round" />
        <ellipse cx="31" cy="0" rx="6" ry="4.2" fill={P.wood} {...line} strokeWidth={LINE.inner} />
      </g>
    ),
  },
  keyboard: {
    id: "keyboard",
    label: "Teclado de brinquedo no suporte",
    bounds: { x: -55, y: -20, w: 110, h: 90 },
    grip: "edge",
    draw: () => (
      <g>
        <path d="M-30 18 L-38 68 M30 18 L38 68 M-30 18 L26 56 M30 18 L-26 56" stroke={INK} strokeWidth={LINE.outline * 1.3} strokeLinecap="round" />
        <path d="M-30 18 L-38 68 M30 18 L38 68" stroke="#9aa6b8" strokeWidth={1.2} strokeLinecap="round" />
        <rect x="-52" y="-6" width="104" height="25" rx="5" fill={P.tomato} {...line} />
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={-46.5 + i * 9.3} y="0" width="8.3" height="13.5" rx="1.4" fill={P.white} stroke={INK} strokeWidth={LINE.fine} />
        ))}
        {[0, 1, 3, 4, 5, 7, 8].map((i) => (
          <rect key={i} x={-40.4 + i * 9.3} y="0" width="4.8" height="7.6" rx="1" fill={INK} />
        ))}
        <circle cx="-45" cy="-1.5" r="2.2" fill={P.sun} stroke={INK} strokeWidth={LINE.fine} />
        <circle cx="45" cy="-1.5" r="2.2" fill={P.mint} stroke={INK} strokeWidth={LINE.fine} />
        <rect x="38" y="-19" width="15" height="13" rx="2.6" fill={P.sun} {...line} strokeWidth={LINE.inner} />
        <path d="M46 -17 L43 -12 L47 -12 L44 -7.5" fill="none" stroke={INK} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ),
  },
  shaker: {
    id: "shaker",
    label: "Chocalho de lata",
    bounds: { x: -11, y: -10, w: 33, h: 20 },
    grip: "fist",
    draw: () => (
      <g>
        <rect x="-10" y="-8" width="26" height="16" rx="3.2" fill={P.tomato} {...line} />
        <rect x="-3" y="-8" width="10" height="16" fill={P.sun} stroke={INK} strokeWidth={LINE.fine} />
        <ellipse cx="16" cy="0" rx="2.8" ry="8" fill="#c3ccd9" {...line} strokeWidth={LINE.inner} />
      </g>
    ),
  },
  recorder: {
    id: "recorder",
    label: "Gravador",
    bounds: { x: -30, y: -32, w: 60, h: 50 },
    grip: "edge",
    draw: () => <Recorder pressed={false} />,
  },
  recorderPressed: {
    id: "recorderPressed",
    label: "Gravador com o botão apertado",
    bounds: { x: -30, y: -32, w: 60, h: 50 },
    grip: "edge",
    draw: () => <Recorder pressed />,
  },
  soundWaves: {
    id: "soundWaves",
    label: "Som saindo",
    bounds: { x: -2, y: -16, w: 16, h: 32 },
    grip: "edge",
    draw: () => <path d="M0 -8 Q6 0 0 8 M7 -14 Q15 0 7 14" fill="none" stroke={INK} strokeWidth={LINE.inner} strokeLinecap="round" />,
  },
  sandwich: {
    id: "sandwich",
    label: "Sanduíche",
    bounds: { x: -15, y: -27, w: 30, h: 27 },
    grip: "fist",
    draw: () => <SandwichArt at="translate(0 -9)" />,
  },
  sandwichSide: {
    id: "sandwichSide",
    label: "Sanduíche segurado pela ponta",
    bounds: { x: -4, y: -13, w: 30, h: 27 },
    grip: "fist",
    draw: () => <SandwichArt at="translate(11 4.4)" />,
  },
  pudding: {
    id: "pudding",
    label: "Pudim",
    bounds: { x: -16, y: -30, w: 32, h: 30 },
    grip: "fist",
    draw: () => (
      <g transform="translate(-20.5 -31.6) scale(0.54)" stroke={INK} strokeLinejoin="round" strokeLinecap="round">
        <path d="M10 54 L18 18 Q38 8 58 18 L66 54 Q38 62 10 54 Z" fill={P.sunPale} strokeWidth={LINE.outline / 0.54} />
        <path d="M18 18 Q38 8 58 18 L60 28 Q54 36 50 28 Q46 40 40 30 Q32 40 28 28 Q22 36 16 28 Z" fill="#b5652e" strokeWidth={LINE.inner / 0.54} />
        <path d="M22 44 Q26 50 34 50" fill="none" stroke={P.cream} strokeWidth={LINE.inner / 0.54} />
      </g>
    ),
  },
  napkin: {
    id: "napkin",
    label: "Guardanapo",
    bounds: { x: -20, y: -18, w: 34, h: 36 },
    grip: "edge",
    draw: () => (
      <g>
        <path d="M6 -14 Q-6 -17 -15 -12 Q-20 -2 -17 9 Q-8 16 5 13 Q11 2 6 -14 Z" fill={P.white} {...line} />
        <path d="M-14.6 -6.4 Q-5 -10 6.6 -7.6 M-15.4 5.4 Q-6 8.8 6.4 6.6" fill="none" stroke={P.sky} strokeWidth={LINE.inner} strokeLinecap="round" />
        <path d="M6 -14 Q0 -7 1.4 -0.6 Q0.6 7 5 13 Q11 2 6 -14 Z" fill={P.cream2} stroke={INK} strokeWidth={LINE.inner} strokeLinejoin="round" />
      </g>
    ),
  },
  puddingHead: {
    id: "puddingHead",
    label: "Pudim na cabeça",
    bounds: { x: -54, y: -60, w: 108, h: 70 },
    grip: "edge",
    draw: () => (
      <g>
        <path d="M-38 -36 Q-40 -46 -28 -48 Q-12 -52 0 -50 Q14 -52 28 -48 Q40 -46 38 -36 Q37 -30 33 -26 Q31 -14 30 -6 Q29 0 26 -4 Q24 -14 22 -24 Q14 -27 8 -24 Q7 -18 5 -16 Q3 -19 2 -25 Q-8 -28 -18 -25 Q-21 -16 -24 -2 Q-26 6 -29 -2 Q-30 -14 -31 -26 Q-37 -30 -38 -36 Z" fill={P.sunPale} {...line} />
        <g transform="rotate(-7 0 -44)">
          <path d="M-32 -43 L-25 -55 Q0 -60 25 -55 L32 -43 Q0 -37 -32 -43 Z" fill={P.sunPale} {...line} />
          <path d="M-25 -55 Q0 -60 25 -55 L27 -50.6 Q22.6 -46 18.6 -50.6 Q14 -44.6 9 -50 Q2 -43 -4 -50 Q-9 -44.6 -14 -50.6 Q-19.6 -46 -27 -50.6 Z" fill="#b5652e" stroke={INK} strokeWidth={LINE.inner} strokeLinejoin="round" />
        </g>
        <path d="M-31 -34 Q-32 -40 -26 -42" fill="none" stroke={P.cream} strokeWidth={LINE.inner} strokeLinecap="round" />
        <circle cx="-47" cy="-46" r="3.6" fill={P.sunPale} stroke={INK} strokeWidth={LINE.inner} />
        <circle cx="46" cy="-50" r="3" fill={P.sunPale} stroke={INK} strokeWidth={LINE.inner} />
        <circle cx="37" cy="-56" r="2.2" fill="#b5652e" stroke={INK} strokeWidth={LINE.fine} />
        <path d="M-46 -56 L-40 -52 M47 -40 L53 -38" stroke={INK} strokeWidth={LINE.inner} strokeLinecap="round" />
      </g>
    ),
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
