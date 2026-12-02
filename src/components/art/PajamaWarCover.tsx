import type React from "react";
import type { Locale } from "@/i18n/locales";
import { P } from "@/lib/palette";
import { Room, Rug, TINT } from "./PajamaWarArt";
import { Pillow } from "./PajamaWarProps";
import { PosedKid, type RigPose, type V } from "./PajamaWarRig";

const DECO: RigPose = {
  who: "deco",
  torso: { neck: [-16, -53], tl: [-37, -45], tr: [10, -55], hl: [-24, 7], hr: [25, 10], placket: 0.42, bulge: [2, 3] },
  head: { at: [-16, -52], tilt: -10, face: "normal", flip: true },
  farArm: { a: [-31, -42], b: [-51, -46], c: [-69, -59], w: [6.2, 4.7, 4.2], hand: "release", thumb: -1, turn: -6, size: 1.12 },
  nearArm: { a: [8, -48], b: [27, -38], c: [37, -22], w: [6.2, 4.7, 4.1], hand: "relaxed", thumb: 1 },
  legs: [
    { a: [-10, 3], b: [-25, 16], c: [-29, 33], w: [7.4, 6.2, 5.6], foot: 0, toe: -1 },
    { a: [10, 4], b: [23, 19], c: [37, 27.5], w: [7.4, 6.2, 5.6], foot: 30, toe: -1 },
  ],
  order: ["farArm", "legs", "torso", "head", "nearArm"],
};

const BRUNO: RigPose = {
  who: "bruno",
  torso: { neck: [-13, -55], tl: [-36, -53], tr: [9, -63], hl: [-22, 6], hr: [24, 4], placket: 0.6, bulge: [2.5, 1.5] },
  head: { at: [-14, -51], tilt: -20, face: "wow" },
  farArm: { a: [4, -56], b: [21, -47], c: [26, -69], w: [5.8, 4.6, 4], hand: "open", thumb: 1, turn: -6 },
  nearArm: { a: [-29, -48], b: [-9, -37], c: [3, -57], w: [5.8, 4.6, 4], hand: "open", thumb: 1, turn: -4 },
  order: ["torso", "head", "farArm", "nearArm"],
};

const MILA: RigPose = {
  who: "mila",
  torso: { neck: [-4, -54], tl: [-27, -49], tr: [21, -51], hl: [-23, 7], hr: [26, 8], placket: 0.45, bulge: [2, 2] },
  head: { at: [-5, -53], tilt: -5, face: "sly", flip: true },
  farArm: { a: [-23, -43], b: [-37.5, -28.5], c: [-25.5, -20.4], w: [5.6, 4.5, 3.9], hand: "hold", thumb: 1, size: 1.12 },
  nearArm: { a: [17, -45], b: [37.3, -42.6], c: [26.5, -33], w: [5.6, 4.5, 3.9], hand: "hold", thumb: -1, size: 1.12 },
  legs: [
    { a: [-10, 4], b: [-26, 15], c: [-35, 32], w: [7.2, 6, 5.4], foot: 0, toe: -1 },
    { a: [11, 4], b: [27, 17], c: [25, 33], w: [7.2, 6, 5.4], foot: 0, toe: -1 },
  ],
  order: ["legs", "torso", "head", "front", "farArm", "nearArm"],
};

const VP: V = [165, 60];
const DEPTH = 0.16;
const far = ([x, y]: V): V => [Math.round((x + (VP[0] - x) * DEPTH) * 10) / 10, Math.round((y + (VP[1] - y) * DEPTH) * 10) / 10];
const BED = { x0: 8, x1: 150, top: 184, side: 197, rail: 210, floor: 236, head: 114, foot: 166, wood: "#c98552", woodDeep: "#9c5f37", sheet: "#f3ecff", quilt: "#ffa6cf", quiltTop: "#ffbadb" };
const BED_LINE = 2.2;
const ink = { stroke: P.ink, strokeWidth: BED_LINE, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const p = ([x, y]: V) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;

function arc(from: V, via: V, to: V) {
  const at = (t: number): V => [(1 - t) ** 2 * from[0] + 2 * t * (1 - t) * via[0] + t ** 2 * to[0], (1 - t) ** 2 * from[1] + 2 * t * (1 - t) * via[1] + t ** 2 * to[1]];
  const dir = (t: number): V => {
    const d: V = [2 * (1 - t) * (via[0] - from[0]) + 2 * t * (to[0] - via[0]), 2 * (1 - t) * (via[1] - from[1]) + 2 * t * (to[1] - via[1])];
    const l = Math.hypot(d[0], d[1]);
    return [d[0] / l, d[1] / l];
  };
  const span = (t0: number, t1: number) => {
    const k = (i: 0 | 1) => (1 - t0) * (1 - t1) * from[i] + ((1 - t0) * t1 + t0 * (1 - t1)) * via[i] + t0 * t1 * to[i];
    return `M${p(at(t0))} Q${p([k(0), k(1)])} ${p(at(t1))}`;
  };
  return { at, dir, span };
}

function BedBack() {
  const { x0, x1, top, side, floor, head } = BED;
  const farTop = far([x0, top]);
  const farTopR = far([x1, top]);
  const panelTop = far([x0, head + 4]);
  return (
    <g>
      <path d={`M${p([-2, floor])} L${p([x1 + 10, floor])} L${p(far([x1 + 10, floor]))} L${p(far([-2, floor]))} Z`} fill={P.ink} opacity={0.22} />
      <path d={`M${p([x0, head + 2])} Q${p([x0 + 12, head - 8])} ${p(panelTop)} L${p(far([x0, top]))} L${p([x0, top])} Z`} fill={BED.wood} {...ink} />
      <path d="M18 132 Q14 126 11 131 Q9 136 18 144 Q27 135 25 130 Q22 125 18 132 Z" fill={P.bubblegum} stroke={P.ink} strokeWidth={1.5} strokeLinejoin="round" />
      <rect x={panelTop[0] - 1} y={panelTop[1] - 3} width={5} height={farTop[1] - panelTop[1] + 3} rx={2.5} fill={BED.woodDeep} {...ink} />
      <path d={`M${p([x0, top])} L${p([x1, top])} L${p(farTopR)} L${p(farTop)} Z`} fill={BED.sheet} {...ink} />
      <path d={`M${p([x0, top])} L${p([x1, top])} L${p([x1, side])} L${p([x0, side])} Z`} fill={BED.sheet} {...ink} />
      <ellipse cx={39} cy={175} rx={8} ry={2.6} fill="#c9bfe6" />
      <g transform="translate(25 157) rotate(-20)">
        <Pillow x={0} y={0} w={40} tint={P.white} line={4.6} />
      </g>
    </g>
  );
}

function BedFront() {
  const { x0, x1, top, side, rail, floor, foot } = BED;
  const hem = side + 5;
  const n = 7;
  const fold = 34;
  const step = (x1 - fold) / n;
  const scallops = Array.from({ length: n }, (_, i) => {
    const xa = x1 - i * step;
    return `Q${(xa - step / 2).toFixed(1)} ${hem + 6} ${(xa - step).toFixed(1)} ${hem}`;
  }).join(" ");
  const farEdge = far([x1, top])[1];
  const quiltTop = `M${fold} ${top} L40 169 Q49 166 57 167 C61 165.4 64 161.4 69 161.4 C73.4 161.4 75 164.6 79 164.6 C82 164.6 83.2 161.8 86.2 161.8 C89.4 161.8 91 ${farEdge} 95 ${farEdge} L${x1} ${farEdge} L${x1} ${top} Z`;
  const drape = `M${fold} ${top} L${x1} ${top} L${x1} ${hem} ${scallops} Z`;
  return (
    <g>
      <rect x={x0 - 2} y={side} width={x1 - x0 + 6} height={rail - side} rx={2} fill={BED.woodDeep} {...ink} />
      <path d={drape} fill={BED.quilt} {...ink} />
      <path d={quiltTop} fill={BED.quiltTop} {...ink} />
      <path d="M40.5 169.5 Q49 166.6 56.5 167.5" fill="none" stroke={P.white} strokeWidth={3} strokeLinecap="round" />
      <path d="M59 170.6 Q69 167.4 79 168.8 Q88 170.2 98 168.2" fill="none" stroke={P.bubblegumDeep} strokeWidth={1.2} strokeLinecap="round" opacity={0.4} />
      {(
        [
          [46, 191],
          [52, 178],
          [70, 196],
          [96, 171],
          [100, 191],
          [124, 176],
          [130, 195],
          [142, 170],
        ] as const
      ).map(([cx, cy]) => (
        <ellipse key={`${cx}${cy}`} cx={cx} cy={cy} rx={2.6} ry={cy < top ? 1.6 : 2.4} fill={P.bubblegum} />
      ))}
      <rect x={x1} y={foot} width={8} height={floor - foot} rx={4} fill={BED.wood} {...ink} />
      <rect x={x0 - 8} y={BED.head} width={8} height={floor - BED.head} rx={4} fill={BED.wood} {...ink} />
    </g>
  );
}

export function PajamaWarCoverArt({ locale, bruno: brunoArt, deco: decoArt, mila: milaArt }: { locale: Locale; bruno?: React.ReactNode; deco?: React.ReactNode; mila?: React.ReactNode }) {
  const deco = { x: 196, y: 188, s: 0.62 };
  const mila = { x: 258, y: 177, s: 0.56 };
  const bruno = { x: 54, y: 171, s: 0.656 };
  const throwAt = arc([142, 144.5], [86, 110], [44, 108]);
  const pillow = throwAt.at(0.4);
  const heading = throwAt.dir(0.4);
  const back = (k: number, side: number): V => [pillow[0] - heading[0] * k - heading[1] * side, pillow[1] - heading[1] * k + heading[0] * side];
  const spin = (Math.atan2(heading[1], heading[0]) * 180) / Math.PI + 180 - 8;
  return (
    <>
      <Room w={320} h={240} floor={150} window={{ x: 108, y: 20, w: 120 }} poster={{ x: 250, y: 24, w: 52 }} locale={locale} line={1.7} />
      <Rug x={226} y={212} rx={82} line={1.7} />
      {milaArt ?? (
        <>
          <ellipse cx={mila.x} cy={mila.y + 43 * mila.s} rx={22} ry={3.6} fill={P.ink} opacity={0.24} />
          <PosedKid
            pose={MILA}
            {...mila}
            front={
              <g transform="translate(1 -23) rotate(-16)">
                <Pillow x={0} y={0} w={58} tint={TINT.mila} line={5} />
              </g>
            }
          />
        </>
      )}
      {decoArt ?? (
        <>
          <ellipse cx={deco.x + 2} cy={deco.y + 43 * deco.s} rx={32} ry={4.2} fill={P.ink} opacity={0.24} />
          <PosedKid pose={DECO} {...deco} />
        </>
      )}
      <path d={throwAt.span(0.02, 0.25)} fill="none" stroke={P.white} strokeWidth={2.2} strokeLinecap="round" strokeDasharray="0.1 5" opacity={0.95} />
      <path d={`M${p(back(21, -8))} L${p(back(32, -8))} M${p(back(21, 8))} L${p(back(34, 8))}`} stroke={P.white} strokeWidth={1.7} strokeLinecap="round" opacity={0.85} />
      <Pillow x={pillow[0]} y={pillow[1]} w={38} rotate={spin} tint={TINT.deco} line={5} />
      <BedBack />
      {brunoArt ?? <PosedKid pose={BRUNO} {...bruno} />}
      <BedFront />
    </>
  );
}
