import { toMarkup } from "@/characters/canon/export";
import { Figure } from "@/characters/canon/Figure";
import { solve } from "@/characters/canon/skeleton";
import { figureBounds, skullOf } from "@/characters/canon/validate";
import type { Layer } from "@/characters/canon/types";
import { DAD_HEADS } from "@/characters/dad/heads";
import { BEDTIME_BRUNO, BEDTIME_DAD, BEDTIME_FRAME, BEDTIME_GRANDMA, BEDTIME_OUTFIT, BEDTIME_SPRITES, BEDTIME_TAPE_HOLDERS, DAD_BED_UNIT, DAD_SEAT_UNIT, DAD_SPRITES, flashlightLens, GRAN_LENS_POSES, GRAN_SPRITES, GRAN_UNIT, type DadSprite } from "@/characters/sprites/pastBedtime";
import { ink, svg, type Sheet } from "../past-bedtime-art/kit";

const F = BEDTIME_FRAME;
const r1 = (v: number) => Math.round(v * 10) / 10;
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const MARGIN = 10;

export function brunoSheet(): Sheet {
  const sheet: Sheet = {};
  for (const { key, pose, expression, blink } of BEDTIME_SPRITES) {
    const body = toMarkup(<Figure model={BEDTIME_BRUNO} pose={pose} outfit={BEDTIME_OUTFIT} expression={expression} blink={blink} />);
    sheet[key] = { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${F.x} ${F.y} ${F.w} ${F.h}"><g transform="translate(${F.ground[0]} ${F.ground[1]}) scale(${F.unit})">${body}</g></svg>` };
  }
  return sheet;
}

export function brunoTapeHands() {
  const lines = BEDTIME_TAPE_HOLDERS.map((key) => {
    const { pose } = BEDTIME_SPRITES.find((s) => s.key === key)!;
    const [x, y] = solve(BEDTIME_BRUNO.body, pose).arms.far.grip;
    return `  "${key}": [${r3((F.ground[0] + x * F.unit - F.x) / F.w)}, ${r3((F.ground[1] + y * F.unit - F.y) / F.h)}],`;
  });
  return ["export const BRUNO_TAPE_HANDS: Record<string, readonly [number, number]> = {", ...lines, "};", ""].join("\n");
}

function granFrame() {
  const boxes = GRAN_SPRITES.map(({ pose }) => figureBounds(BEDTIME_GRANDMA, pose, solve(BEDTIME_GRANDMA.body, pose)));
  const x = Math.max(...boxes.map((b) => Math.max(-b.x0, b.x1))) + MARGIN;
  const y0 = Math.min(...boxes.map((b) => b.y0)) - MARGIN;
  const y1 = Math.max(...boxes.map((b) => b.y1)) + MARGIN;
  return [r1(-x * GRAN_UNIT), r1(y0 * GRAN_UNIT), r1(2 * x * GRAN_UNIT), r1((y1 - y0) * GRAN_UNIT)] as const;
}

export function grandmaSheet(): Sheet {
  const view = granFrame().join(" ");
  const sheet: Sheet = {};
  for (const { key, pose, expression } of GRAN_SPRITES) {
    const body = toMarkup(<Figure model={BEDTIME_GRANDMA} pose={pose} expression={expression} />);
    sheet[key] = { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}"><g transform="scale(${GRAN_UNIT})">${body}</g></svg>` };
  }
  return sheet;
}

export function grandmaPoints() {
  const at = ([x, y]: readonly [number, number]) => `[${r1(x * GRAN_UNIT)}, ${r1(y * GRAN_UNIT)}]`;
  const lens = (mood: keyof typeof GRAN_LENS_POSES) => {
    const front = flashlightLens(GRAN_LENS_POSES[mood].front);
    return `{ front: ${at(front)}, side: ${at(flashlightLens(GRAN_LENS_POSES[mood].side))}, back: ${at([-front[0], front[1]])} }`;
  };
  const sk = solve(BEDTIME_GRANDMA.body, GRAN_LENS_POSES.walk.front);
  const face = skullOf(BEDTIME_GRANDMA, sk).at;
  const top = figureBounds(BEDTIME_GRANDMA, GRAN_LENS_POSES.walk.front, sk).y0;
  return [
    "export const GRAN_POINTS = {",
    `  lens: { walk: ${lens("walk")}, shock: ${lens("shock")} },`,
    `  face: ${at(face)},`,
    `  top: ${r1(top * GRAN_UNIT)},`,
    "} as const;",
    "",
  ].join("\n");
}

const blanket = (top: number) => `
  <path d="M10 ${top + 8} Q12 ${top} 50 ${top} Q88 ${top} 90 ${top + 8} L92 186 Q50 194 8 186 Z" fill="#5d7cb0" ${ink(3.5)}/>
  <path d="M22 ${top + 12} L22 184 M36 ${top + 8} L36 188 M50 ${top + 8} L50 189 M64 ${top + 8} L64 188 M78 ${top + 12} L78 184" stroke="#7d98c6" stroke-width="3"/>
  <path d="M9 124 L91 124 M9 156 L91 156" stroke="#7d98c6" stroke-width="3"/>`;

const BED_GROUND = 105.3;

function dadFigure({ pose, expression, look }: DadSprite, only?: Layer[]) {
  return toMarkup(<Figure model={BEDTIME_DAD} pose={pose} expression={expression} look={look} only={only} />);
}

function dadLying({ expression }: DadSprite) {
  const head = toMarkup(<g transform={`translate(50 57) scale(${r3(DAD_BED_UNIT * DAD_HEADS.front.box.scale)}) translate(-100 -168)`}>{DAD_HEADS.front.draw({ expression, facing: 1 })}</g>);
  return svg(
    "0 -10 100 210",
    `${head}${blanket(56)}
    <path d="M10 92 L90 92" stroke="#7d98c6" stroke-width="3"/>
    <path d="M30 96 Q50 84 70 96 Q74 150 50 160 Q26 150 30 96 Z" fill="#4a68a0" opacity="0.5"/>
    <path d="M10 64 Q12 56 50 56 Q88 56 90 64 L90 76 Q50 70 10 76 Z" fill="#f6f1e4" ${ink(3)}/>`,
  );
}

function dadInBed(sprite: DadSprite) {
  const at = `translate(50 ${BED_GROUND}) scale(${DAD_BED_UNIT})`;
  return svg("0 -24 100 224", `<g transform="${at}">${dadFigure(sprite, ["hairBack", "torso", "head", "collar"])}</g>${blanket(84)}<g transform="${at}">${dadFigure(sprite, ["arms"])}</g>`);
}

function dadSeated(sprite: DadSprite) {
  return svg("-76 -180 152 186", `<g transform="scale(${DAD_SEAT_UNIT})">${dadFigure(sprite)}</g>`);
}

export function dadSheet(): Sheet {
  const sheet: Sheet = {};
  for (const sprite of DAD_SPRITES) sheet[sprite.key] = { svg: sprite.place === "lying" ? dadLying(sprite) : sprite.place === "bed" ? dadInBed(sprite) : dadSeated(sprite) };
  sheet["dad-head-sleep"] = { svg: svg("30 14 140 160", toMarkup(<g>{DAD_HEADS.front.draw({ expression: "asleep", facing: 1 })}</g>)) };
  return sheet;
}
